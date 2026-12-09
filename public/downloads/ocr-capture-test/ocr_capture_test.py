#!/usr/bin/env python3
"""Does the way a document is uploaded change what OCR reads? Generate pay stubs with known values, turn each
into one of six upload types (flat scan, desktop screenshot, messaging-app screenshot, good phone photo, rough
phone photo, photo of a monitor), OCR them with Tesseract, extract the fields with simple rules, run the checks
and compare with the truth.

  python3 ocr_capture_test.py generate DIR --seed 2026 --per-cell 20
  python3 ocr_capture_test.py ocr DIR --prep none|deskew|flatten
  python3 ocr_capture_test.py score DIR --prep none|deskew|flatten
  python3 ocr_capture_test.py all DIR --seed 2026 --per-cell 20     (generate, then ocr and score all three)

Writes DIR/truth.json, DIR/ocr_<prep>.json, DIR/fields_<prep>.csv (one row per field with truth, OCR value,
confidence, status and every rule that fired), DIR/stubs_<prep>.csv and DIR/results_<prep>.json.

Four layouts (same as our pay stub test). Six upload types ("tier" in the files):
  scan         flat 200 DPI render, as from a flatbed scanner or a PDF page rendered to an image
  screenshot   page shown on screen at about 141 DPI, cropped to the page, lossless PNG
  screenshot_msg  the same page shrunk to about 94 DPI and re-saved as JPEG quality 70, as a messaging app does
  photo_good   phone photo on a desk: small keystone and tilt, mild shading, light blur and noise, JPEG 88
  photo_rough  phone photo: page about 151 DPI, strong keystone, tilt up to 6 degrees, curl, shading, a shadow
               band, a glare hot spot, blur, noise, JPEG 68
  screen_photo phone photo of a monitor: pixel grid, resampling moire, bezel, tilt, glare, JPEG 80
Three ways of reading each image (prep):
  none     Tesseract on the image exactly as uploaded
  deskew   estimate a small tilt and rotate (what our earlier tests did)
  flatten  find the page outline, correct perspective to a flat page, even out the lighting, then deskew
Fields, status and rules are as in the pay stub test (F_amount, F_date, D_order, M_net, M_hours, M_gross,
R_fica, O_net, O_ytd, Y_ytd). Confidence of a field is the lowest Tesseract word score among its words.
Needs Python 3.9+, numpy, pillow, opencv-python and tesseract 5. Our own baseline on generated pages. It is not
a vendor benchmark and not a DocsAPI result.
"""
import argparse, csv, json, math, os, random, re, subprocess, sys, tempfile
from datetime import date, datetime, timedelta
from multiprocessing import Pool
from pathlib import Path

import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFilter, ImageFont

LAYOUTS = ["inv_sans", "inv_serif", "inv_mono", "inv_boxed"]
TIERS = ["scan", "screenshot", "screenshot_msg", "photo_good", "photo_rough", "screen_photo"]
DPI = 200
W, H = int(8.5 * DPI), int(11 * DPI)
FONT_DIRS = ["/System/Library/Fonts/Supplemental/", "/Library/Fonts/", "/usr/share/fonts/truetype/msttcorefonts/",
             "/usr/share/fonts/truetype/dejavu/", "C:/Windows/Fonts/"]
FONT_FILES = {"sans": ["Arial.ttf", "arial.ttf", "DejaVuSans.ttf"], "sansb": ["Arial Bold.ttf", "arialbd.ttf", "DejaVuSans-Bold.ttf"],
              "serif": ["Times New Roman.ttf", "times.ttf", "DejaVuSerif.ttf"], "serifb": ["Times New Roman Bold.ttf", "timesbd.ttf", "DejaVuSerif-Bold.ttf"],
              "mono": ["Courier New.ttf", "cour.ttf", "DejaVuSansMono.ttf"], "monob": ["Courier New Bold.ttf", "courbd.ttf", "DejaVuSansMono-Bold.ttf"],
              "verd": ["Verdana.ttf", "verdana.ttf", "DejaVuSans.ttf"], "verdb": ["Verdana Bold.ttf", "verdanab.ttf", "DejaVuSans-Bold.ttf"]}
_FC = {}


def font(name, pt):
    px = max(8, int(round(pt * DPI / 72)))
    if (name, px) not in _FC:
        f = None
        for fn in FONT_FILES[name]:
            for d in FONT_DIRS:
                if os.path.exists(d + fn):
                    f = ImageFont.truetype(d + fn, px)
                    break
            if f:
                break
        _FC[(name, px)] = f or ImageFont.load_default(px)
    return _FC[(name, px)]



LAYOUTS = ["ps_sans", "ps_serif", "ps_mono_hourly", "ps_verdana_many"]
TIERS = ["scan", "screenshot", "screenshot_msg", "photo_good", "photo_rough", "screen_photo"]
FIRST = ["Maria", "James", "Priya", "Daniel", "Aisha", "Tomas", "Grace", "Omar", "Elena", "Kevin", "Linh", "Robert"]
LAST = ["Alvarez", "Brooks", "Chen", "Dawson", "Edwards", "Fischer", "Gupta", "Hughes", "Ibrahim", "Jensen", "Kowalski", "Lopez"]
CO1 = ["Northwind", "Alder", "Birch", "Cobalt", "Dunmore", "Everly", "Fairhaven", "Granite", "Harlow", "Ironbridge", "Juniper", "Kestrel"]
CO2 = ["Supply", "Logistics", "Industrial", "Packaging", "Hardware", "Freight", "Foods", "Tools", "Textiles", "Machining"]
STREET = ["Mill Road", "Station Lane", "Harbor Street", "Foundry Way", "Elm Avenue", "Canal Row"]
CITY = ["Springfield", "Riverton", "Lakeview", "Fairmont", "Ashland", "Brookline"]


def person(r): return f"{r.choice(FIRST)} {r.choice(LAST)}"
def company(r): return f"{r.choice(CO1)} {r.choice(CO2)}"
def addr(r): return f"{r.randint(2, 980)} {r.choice(STREET)} {r.choice(CITY)}"
def mfmt(c): return f"{c / 100:,.2f}"


# Per layout: pay frequency, date format, whether the earnings are hourly, how deductions are printed,
# the label printed for every row, and the fonts.
DED_ORDER = ["fed", "state", "ss", "med", "k401", "health", "dental", "union"]
LAY = {
    "ps_sans": dict(freq="biweekly", dfmt="%m/%d/%Y", sym="$", hourly=False, ded="plain", f=("sans", "sansb"), pt=10,
                    hdr=["Pay period start", "Pay period end", "Pay date"], heads=("Current", "YTD"),
                    deds=["fed", "state", "ss", "med", "k401", "health"],
                    L={"gross": "Gross pay", "fed": "Federal income tax", "state": "State income tax", "ss": "Social security", "med": "Medicare",
                       "k401": "401(k) contribution", "health": "Health insurance", "net": "Net pay"}),
    "ps_serif": dict(freq="semimonthly", dfmt="%d %b %Y", sym="", hourly=False, ded="paren", f=("serif", "serifb"), pt=11,
                     hdr=["Period begins", "Period ends", "Paid on"], heads=("This period", "Year to date"),
                     deds=["fed", "state", "ss", "med", "k401", "health"],
                     L={"gross": "Total earnings", "fed": "Fed withholding", "state": "State withholding", "ss": "FICA SS", "med": "FICA Medicare",
                        "k401": "Retirement plan", "health": "Medical plan", "net": "Take home pay"}),
    "ps_mono_hourly": dict(freq="weekly", dfmt="%Y-%m-%d", sym="", hourly=True, ded="plain", f=("mono", "monob"), pt=10,
                           hdr=["Week start", "Week end", "Check date"], heads=("Current", "YTD"),
                           deds=["fed", "state", "ss", "med", "k401", "health"],
                           L={"reg": "Regular hrs", "ot": "Overtime hrs", "gross": "Gross", "fed": "Fed tax", "state": "State tax", "ss": "Soc sec",
                              "med": "Medicare", "k401": "401k", "health": "Health", "net": "Net"}),
    "ps_verdana_many": dict(freq="monthly", dfmt="%b %d, %Y", sym="$", hourly=False, ded="minus", f=("verd", "verdb"), pt=10,
                            hdr=["Pay period from", "Pay period to", "Date paid"], heads=("Current", "Year to date"),
                            deds=["fed", "state", "ss", "med", "k401", "health", "dental", "union"],
                            L={"gross": "Gross earnings", "fed": "Federal tax", "state": "State tax", "ss": "Social Security tax", "med": "Medicare tax",
                               "k401": "401(k)", "health": "Health premium", "dental": "Dental premium", "union": "Union dues", "net": "Net pay"}),
}
KIND = {"start": "date", "end": "date", "paydate": "date", "gross": "money", "gross_ytd": "ytd", "net": "money", "reg_hrs": "hours", "reg_rate": "rate",
        "reg_amt": "money", "ot_hrs": "hours", "ot_rate": "rate", "ot_amt": "money"}
for _k in DED_ORDER: KIND[_k] = "deduction"
NICE = {"start": "period start", "end": "period end", "paydate": "pay date", "gross": "gross pay", "gross_ytd": "gross YTD", "net": "net pay",
        "fed": "federal tax", "state": "state tax", "ss": "social security", "med": "medicare", "k401": "401(k)", "health": "health",
        "dental": "dental", "union": "union dues", "reg_hrs": "regular hours", "reg_rate": "hourly rate", "reg_amt": "regular pay",
        "ot_hrs": "overtime hours", "ot_rate": "overtime rate", "ot_amt": "overtime pay"}


def schedule(year, freq):
    if freq in ("weekly", "biweekly"):
        d = date(year, 1, 1)
        while d.weekday() != 4: d += timedelta(days=1)
        out = []
        step = 7 if freq == "weekly" else 14
        while d.year == year:
            out.append(d); d += timedelta(days=step)
        return out
    out = []
    for m in range(1, 13):
        eom = (date(year + (m == 12), m % 12 + 1, 1) - timedelta(days=1))
        if freq == "semimonthly": out.append(date(year, m, 15))
        out.append(eom)
    return out


def k_cal(pd, freq):
    return sum(1 for d in schedule(pd.year, freq) if d <= pd)


def make_stub(r, lay):
    c = LAY[lay]; freq = c["freq"]
    year = r.choice([2025, 2026]); sch = schedule(year, freq)
    ix = r.randrange(len(sch)); pd = sch[ix]; kc = ix + 1
    if freq in ("weekly", "biweekly"):
        end = pd - timedelta(days=5); start = end - timedelta(days=6 if freq == "weekly" else 13)
    elif freq == "semimonthly":
        end = pd; start = date(pd.year, pd.month, 1) if pd.day == 15 else date(pd.year, pd.month, 16)
    else:
        end = pd; start = date(pd.year, pd.month, 1)
    midyear = r.random() < 0.15
    ka = r.randint(1, kc) if midyear and kc > 1 else kc
    t = {"midyear": int(ka != kc), "k_cal": kc, "k_act": ka}
    if c["hourly"]:
        rate = r.randint(1400, 4500); otrate = int(round(rate * 1.5))
        oth = 0.0 if r.random() < 0.25 else r.randint(1, 48) * 0.25
        reg_amt = int(round(40 * rate)); ot_amt = int(round(oth * otrate)); gross = reg_amt + ot_amt
        t.update(reg_hrs=40.0, reg_rate=rate, reg_amt=reg_amt, ot_hrs=oth, ot_rate=otrate, ot_amt=ot_amt)
        ytd = gross + sum(int(round(gross * r.uniform(0.85, 1.15))) for _ in range(ka - 1))
    else:
        annual = r.randint(30000, 140000)
        gross = int(round(annual * 100 / {"biweekly": 26, "semimonthly": 24, "monthly": 12}[freq]))
        ytd = gross * ka
    d = {"fed": int(round(gross * r.choice([0.08, 0.1, 0.12, 0.14, 0.16, 0.18, 0.22]))), "state": int(round(gross * r.uniform(0.03, 0.06))),
         "ss": int(round(gross * 0.062)), "med": int(round(gross * 0.0145)), "k401": int(round(gross * r.uniform(0.03, 0.08))),
         "health": r.randint(6000, 25000), "dental": r.randint(800, 3000), "union": r.randint(2000, 6000)}
    d = {k: d[k] for k in c["deds"]}
    net = gross - sum(d.values())
    t.update(gross=gross, gross_ytd=ytd, net=net, **d)
    t.update(start=start, end=end, paydate=pd)
    return t


def render_values(lay, t):
    """Strings as printed on the page, one per field key, plus extra YTD strings for rows that are not scored."""
    c = LAY[lay]; sym = c["sym"]; k = t["k_act"]
    f = {key: t[key].strftime(c["dfmt"]) for key in ("start", "end", "paydate")}
    f["gross"] = sym + mfmt(t["gross"]); f["gross_ytd"] = sym + mfmt(t["gross_ytd"]); f["net"] = sym + mfmt(t["net"])
    for key in c["deds"]:
        s = mfmt(t[key])
        f[key] = {"plain": s, "paren": f"({s})", "minus": f"-{s}"}[c["ded"]]
    if c["hourly"]:
        f.update(reg_hrs=f"{t['reg_hrs']:.2f}", reg_rate=mfmt(t["reg_rate"]), reg_amt=mfmt(t["reg_amt"]),
                 ot_hrs=f"{t['ot_hrs']:.2f}", ot_rate=mfmt(t["ot_rate"]), ot_amt=mfmt(t["ot_amt"]))
    return f


def truth_strings(lay, t):
    """What the extractor is scored against: money without symbol or sign."""
    c = LAY[lay]; f = {key: t[key].strftime(c["dfmt"]) for key in ("start", "end", "paydate")}
    for key in ["gross", "gross_ytd", "net"] + c["deds"]: f[key] = mfmt(t[key])
    if c["hourly"]:
        f.update(reg_hrs=f"{t['reg_hrs']:.2f}", reg_rate=mfmt(t["reg_rate"]), reg_amt=mfmt(t["reg_amt"]),
                 ot_hrs=f"{t['ot_hrs']:.2f}", ot_rate=mfmt(t["ot_rate"]), ot_amt=mfmt(t["ot_amt"]))
    return f


class Page:
    def __init__(self):
        self.im = Image.new("L", (W, H), 255)
        self.d = ImageDraw.Draw(self.im)

    def t(self, x, y, s, f="sans", pt=10, right=False, center=False):
        fo = font(f, pt)
        tl = self.d.textlength(str(s), font=fo)
        x0 = x - tl if right else (x - tl / 2 if center else x)
        self.d.text((x0, y), str(s), font=fo, fill=0)

    def line(self, x1, y1, x2, y2, w=2):
        self.d.line((x1, y1, x2, y2), fill=0, width=w)


def draw(lay, p, r, t):
    c = LAY[lay]; reg, bold = c["f"]; pt = c["pt"]; sym = c["sym"]
    f = render_values(lay, t); k = t["k_act"]
    p.t(150, 140, company(r), bold, pt + 8); p.t(150, 205, addr(r), reg, pt)
    p.t(W - 150, 150, "EARNINGS STATEMENT" if lay != "ps_serif" else "Pay advice", bold, pt + 4, right=True)
    p.t(150, 290, "Employee " + person(r), reg, pt + 1)
    y = 380
    for lab, key in zip(c["hdr"], ("start", "end", "paydate")):
        p.t(150, y, lab, reg, pt); p.t(850, y, f[key], reg, pt); y += 50
    y += 50
    hourly = c["hourly"]
    xc, xy = (1280, 1550) if hourly else (1150, 1550)
    p.line(150, y - 12, W - 150, y - 12, 3)
    p.t(150, y, "Description", bold, pt)
    if hourly:
        p.t(760, y, "Hours", bold, pt, right=True); p.t(1010, y, "Rate", bold, pt, right=True)
    p.t(xc, y, c["heads"][0], bold, pt, right=True); p.t(xy, y, c["heads"][1], bold, pt, right=True)
    y += 62
    def row(label, cur, ytd, hrs=None, rate=None, b=False):
        nonlocal y
        fo = bold if b else reg
        p.t(150, y, label, fo, pt)
        if hrs is not None: p.t(760, y, hrs, fo, pt, right=True); p.t(1010, y, rate, fo, pt, right=True)
        p.t(xc, y, cur, fo, pt, right=True); p.t(xy, y, ytd, fo, pt, right=True); y += 56
    if hourly:
        row(c["L"]["reg"], f["reg_amt"], mfmt(t["reg_amt"] * k), f["reg_hrs"], f["reg_rate"])
        row(c["L"]["ot"], f["ot_amt"], mfmt(t["ot_amt"] * k), f["ot_hrs"], f["ot_rate"])
    row(c["L"]["gross"], f["gross"], f["gross_ytd"], b=True)
    y += 20
    for key in c["deds"]:
        s = mfmt(t[key] * k)
        row(c["L"][key], f[key], {"plain": s, "paren": f"({s})", "minus": f"-{s}"}[c["ded"]])
    y += 20; p.line(150, y - 12, W - 150, y - 12, 2)
    row(c["L"]["net"], f["net"], sym + mfmt(t["net"] * k), b=True)


CW, CH = 2000, 2600


def _order(pts):
    pts = np.asarray(pts, dtype=np.float32).reshape(4, 2)
    ssum = pts.sum(1); dif = pts[:, 1] - pts[:, 0]
    return np.float32([pts[np.argmin(ssum)], pts[np.argmin(dif)], pts[np.argmax(ssum)], pts[np.argmax(dif)]])


def _place(src, rect_in_src, quad, bg):
    """Warp src into a CW x CH canvas so that src's full area lands on quad. Returns canvas and the image of rect_in_src."""
    sh, sw = src.shape
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [sw, 0], [sw, sh], [0, sh]]), np.float32(quad))
    out = cv2.warpPerspective(src, M, (CW, CH), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=bg)
    pq = cv2.perspectiveTransform(np.float32(rect_in_src).reshape(1, 4, 2), M).reshape(4, 2)
    return out, pq


def _quad_for(w, h, frac, key, rot, r):
    pw = CW * frac; ph = pw * h / w
    cx = CW / 2 + r.uniform(-0.03, 0.03) * CW; cy = CH / 2 + r.uniform(-0.03, 0.03) * CH
    q = np.array([[-pw / 2, -ph / 2], [pw / 2, -ph / 2], [pw / 2, ph / 2], [-pw / 2, ph / 2]], dtype=np.float64)
    t = key * r.uniform(0.5, 1.0) * r.choice([-1, 1])
    q[0, 0] += t; q[1, 0] -= t
    for k in range(4):
        q[k, 0] += r.uniform(-key, key) * 0.5; q[k, 1] += r.uniform(-key, key) * 0.5
    th = math.radians(r.uniform(-rot, rot)); c, sn = math.cos(th), math.sin(th)
    q = q @ np.array([[c, sn], [-sn, c]])
    return q + np.array([cx, cy])


def _finish(a, r, nrng, shade, glare, blur, noise, band=False, glare_sigma=110):
    yy, xx = np.mgrid[0:CH, 0:CW].astype(np.float32)
    ang = r.uniform(0, 2 * math.pi)
    tt = ((xx - CW / 2) * math.cos(ang) + (yy - CH / 2) * math.sin(ang)) / (0.5 * math.hypot(CW, CH))
    a = a.astype(np.float32) * (1 - shade * (tt + 1) / 2)
    if band:
        ang2 = r.uniform(0, 2 * math.pi)
        pr = ((xx - CW / 2) * math.cos(ang2) + (yy - CH / 2) * math.sin(ang2))
        c0 = r.uniform(-250, 250)
        a *= 1 - 0.30 / (1 + np.exp(-(pr - c0) / 45.0))
    if glare:
        cx = CW / 2 + r.uniform(-300, 300); cy = CH / 2 + r.uniform(-400, 400)
        amp = r.uniform(*glare)
        a += amp * np.exp(-(((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * glare_sigma ** 2)))
    a = cv2.GaussianBlur(a, (0, 0), blur)
    a += nrng.normal(0, noise, a.shape)
    return np.clip(a, 0, 255).astype(np.uint8)


def degrade(im, tier, rng, nrng):
    w0, h0 = im.size
    full = [[0, 0], [w0, 0], [w0, h0], [0, h0]]
    if tier == "scan":
        return im, "png", {"quad": full}
    if tier == "screenshot":
        w = 1200; h = int(round(h0 * w / w0))
        return im.resize((w, h), Image.BILINEAR), "png", {"quad": [[0, 0], [w, 0], [w, h], [0, h]], "dpi": 141}
    if tier == "screenshot_msg":
        w = 800; h = int(round(h0 * w / w0))
        return im.resize((w, h), Image.BILINEAR), "jpg", {"quality": 70, "dpi": 94, "quad": [[0, 0], [w, 0], [w, h], [0, h]]}
    src = np.asarray(im, dtype=np.uint8)
    if tier in ("photo_good", "photo_rough"):
        good = tier == "photo_good"
        q = _quad_for(w0, h0, 0.80 if good else 0.64, 30 if good else 90, 2.0 if good else 6.0, rng)
        if not good:
            yy, xx = np.mgrid[0:h0, 0:w0].astype(np.float32)
            A = rng.uniform(5, 9)
            src = cv2.remap(src, xx, yy + A * np.sin(np.pi * xx / w0), cv2.INTER_LINEAR, borderValue=255)
        canvas, pq = _place(src, full, q, 70)
        out = _finish(canvas, rng, nrng, 0.12 if good else 0.35, None if good else (90, 200), 1.0 if good else 1.4,
                      4 if good else 8, band=not good, glare_sigma=90)
        qual = 88 if good else 68
        return Image.fromarray(out), "jpg", {"quality": qual, "quad": pq.round(1).tolist()}
    # screen_photo: the page at about 141 DPI on a dark viewer background, on a monitor with a pixel grid and bezel
    pw = 1200; ph = int(round(h0 * pw / w0))
    page = cv2.resize(src, (pw, ph), interpolation=cv2.INTER_AREA)
    scr = np.full((ph + 160, pw + 240), 90, np.float32); scr[80:80 + ph, 120:120 + pw] = page
    cols = np.tile(np.float32([1.0, 0.94, 0.88]), scr.shape[1] // 3 + 1)[:scr.shape[1]]
    rows = np.where(np.arange(scr.shape[0]) % 3 == 0, 0.96, 1.0).astype(np.float32)
    scr = scr * cols[None, :] * rows[:, None]
    scr = np.pad(scr, 60, constant_values=25)
    rect = [[120 + 60, 80 + 60], [120 + pw + 60, 80 + 60], [120 + pw + 60, 80 + ph + 60], [120 + 60, 80 + ph + 60]]
    q = _quad_for(scr.shape[1], scr.shape[0], 0.64, 40, 3.0, rng)
    canvas, pq = _place(scr.astype(np.float32), rect, q, 25)
    out = _finish(canvas, rng, nrng, 0.15, (60, 150), 0.9, 5, glare_sigma=180)
    return Image.fromarray(out), "jpg", {"quality": 80, "quad": pq.round(1).tolist()}


def generate(a):
    d = Path(a.dir); (d / "images").mkdir(parents=True, exist_ok=True)
    pages = []; n = 0
    for li, lay in enumerate(LAYOUTS):
        for ti, tier in enumerate(TIERS):
            for k in range(a.per_cell):
                sd = a.seed * 1000003 + li * 10007 + ti * 1009 + k
                r = random.Random(sd); nrng = np.random.default_rng(sd)
                t = make_stub(r, lay)
                p = Page(); draw(lay, p, r, t)
                im, ext, par = degrade(p.im, tier, r, nrng)
                pid = f"s{n:04d}"; fn = f"images/{pid}_{lay}_{tier}.{ext}"
                im.save(d / fn, quality=par["quality"]) if ext == "jpg" else im.save(d / fn)
                pages.append({"id": pid, "file": fn, "layout": lay, "tier": tier, "params": par, "fields": truth_strings(lay, t),
                              "midyear": t["midyear"], "k_cal": t["k_cal"], "k_act": t["k_act"]})
                n += 1
    json.dump({"seed": a.seed, "per_cell": a.per_cell, "pages": pages}, open(d / "truth.json", "w"))
    print("stubs", n)


# ------------------------------------------------------------------ extraction
def lab_match(text, label):
    from difflib import SequenceMatcher
    return SequenceMatcher(None, text.lower()[:len(label)], label.lower()).ratio() >= 0.82


def find_row(rows, label, used):
    for i, r in enumerate(rows):
        if i in used: continue
        if lab_match(r["text"], label):
            used.add(i); return r
    return None


def extract(lay, rec):
    c = LAY[lay]; sc = rec["width"] / W
    rows = rows_of(rec["words"], sc); used = set()
    out = {}; conf = {}
    for lab, key in zip(c["hdr"], ("start", "end", "paydate")):
        r = find_row(rows, lab, used)
        if r:
            ws = r["w"][len(lab.split()):]
            if ws: out[key] = " ".join(w["text"] for w in ws); conf[key] = cf(ws)
    order = (["reg", "ot"] if c["hourly"] else []) + ["gross"] + c["deds"] + ["net"]
    for key in order:
        r = find_row(rows, c["L"][key], used)
        if not r: continue
        ws = r["w"][len(c["L"][key].split()):]
        toks = [w for w in ws if re.search(r"\d", w["text"])]
        if len(toks) < 2: continue
        cur = toks[-2]
        if key in ("reg", "ot"):
            if len(toks) >= 4:
                out[key + "_hrs"], conf[key + "_hrs"] = toks[-4]["text"], cf([toks[-4]])
                out[key + "_rate"], conf[key + "_rate"] = toks[-3]["text"], cf([toks[-3]])
            out[key + "_amt"], conf[key + "_amt"] = cur["text"], cf([cur])
        else:
            out[key], conf[key] = cur["text"], cf([cur])
            if key == "gross": out["gross_ytd"], conf["gross_ytd"] = toks[-1]["text"], cf([toks[-1]])
    return out, conf


# ------------------------------------------------------------------ rules
MONEY = re.compile(r"^[\(\-\$]*\d{1,3}(,\d{3})*\.\d{2}\)?$")


def cents(s):
    if s is None: return None
    t = re.sub(r"[\$\(\)\-,\s]", "", s)
    return int(round(float(t) * 100)) if re.match(r"^\d+\.\d{2}$", t) else None


def pdate(s, fmt):
    if s is None: return None
    try: d = datetime.strptime(s, fmt).date()
    except Exception: return None
    return d if 2024 <= d.year <= 2027 else None


RULES = ["F_amount", "F_date", "D_order", "M_net", "M_hours", "M_gross", "R_fica", "O_net", "O_ytd", "Y_ytd"]
TOL = {False: 0.02, True: 0.25}


def run_rules(lay, f, tol=None):
    c = LAY[lay]; fire = {}
    def add(rule, keys):
        for k in keys: fire.setdefault(k, []).append(rule)
    for k, v in f.items():
        if KIND[k] in ("date",):
            if pdate(v, c["dfmt"]) is None: add("F_date", [k])
        elif v is not None and not MONEY.match(v): add("F_amount", [k])
    d = {k: pdate(f.get(k), c["dfmt"]) for k in ("start", "end", "paydate")}
    if all(d.values()):
        sp = (d["end"] - d["start"]).days; lag = (d["paydate"] - d["end"]).days
        if not (d["start"] <= d["end"] <= d["paydate"] and 5 <= sp <= 31 and 0 <= lag <= 10): add("D_order", ["start", "end", "paydate"])
    g = cents(f.get("gross")); net = cents(f.get("net")); y = cents(f.get("gross_ytd"))
    dv = {k: cents(f.get(k)) for k in c["deds"]}
    if g is not None and net is not None and all(v is not None for v in dv.values()):
        if g - sum(dv.values()) != net: add("M_net", ["gross", "net"] + c["deds"])
        if not net < g: add("O_net", ["gross", "net"])
    if g is not None and y is not None:
        if y < g: add("O_ytd", ["gross", "gross_ytd"])
        if d["paydate"]:
            exp = g * k_cal(d["paydate"], c["freq"]); T = TOL[c["hourly"]] if tol is None else tol
            if exp and abs(y - exp) > T * exp: add("Y_ytd", ["gross", "gross_ytd"])
    if g is not None:
        for key, pr in (("ss", 0.062), ("med", 0.0145)):
            v = dv.get(key)
            if v is not None and abs(v - int(round(g * pr))) > 1: add("R_fica", ["gross", key])
    if c["hourly"]:
        for p in ("reg", "ot"):
            h = f.get(p + "_hrs"); rt = cents(f.get(p + "_rate")); am = cents(f.get(p + "_amt"))
            try: hv = float(h)
            except Exception: hv = None
            if hv is not None and rt is not None and am is not None and int(round(hv * rt)) != am: add("M_hours", [p + "_hrs", p + "_rate", p + "_amt"])
        ra, oa = cents(f.get("reg_amt")), cents(f.get("ot_amt"))
        if None not in (ra, oa, g) and ra + oa != g: add("M_gross", ["reg_amt", "ot_amt", "gross"])
    return fire


def norm(k, s):
    if s is None: return None
    if KIND[k] == "date": return re.sub(r"\s+", " ", s.strip())
    cc = cents(s)
    return mfmt(cc) if cc is not None else s


def etype(t, o, others=()):
    o = o or ""
    if norm_s(o) in others: return "neighbouring cell's value"
    a, b = re.sub(r"\D", "", t), re.sub(r"\D", "", o)
    if a == b: return "punctuation changed"
    if cents(o) is None and not re.match(r"^\d{1,2}/\d{1,2}/\d{4}$|^\d{4}-\d\d-\d\d$", o): return "unreadable"
    if len(a) == len(b): return "digit substituted"
    if abs(len(a) - len(b)) <= 2: return "digit dropped or added"
    return "other"


def norm_s(o):
    cc = cents(o)
    return mfmt(cc) if cc is not None else o


def score_pages(a, tol=None):
    d = Path(a.dir); T = json.load(open(d / "truth.json")); O = json.load(open(d / f"ocr_{a.prep}.json"))
    frows = []; srows = []
    for pg in T["pages"]:
        lay = pg["layout"]; ext, conf = extract(lay, O[pg["id"]])
        fire = run_rules(lay, ext)
        miss = 0; wrong = 0; c90any = 0; minc = 100
        for k, tv in pg["fields"].items():
            ov = ext.get(k); cv = conf.get(k)
            if ov is None: st = "missing"; miss += 1
            else:
                st = "ok" if norm(k, ov) == norm(k, tv) else "wrong"; wrong += st == "wrong"
            rl = fire.get(k, [])
            fr = {"stub": pg["id"], "layout": lay, "tier": pg["tier"], "field": k, "kind": KIND[k], "truth": tv, "ocr": ov if ov is not None else "",
                  "conf": cv if cv is not None else "", "status": st, "rules": "|".join(rl), "rule_flag": int(bool(rl)),
                  "c90": int(cv is not None and cv < 90), "c95": int(cv is not None and cv < 95),
                  "etype": etype(tv, ov, {norm_s(v) for kk, v in pg["fields"].items() if kk != k}) if st == "wrong" else "", "midyear": pg["midyear"]}
            frows.append(fr)
            if cv is not None:
                minc = min(minc, cv); c90any |= cv < 90
        fired = int(bool(fire)) or int(miss > 0)
        srows.append({"stub": pg["id"], "layout": lay, "tier": pg["tier"], "wrong": wrong, "missing": miss, "rule_fired": int(bool(fire) or miss > 0),
                      "c90_any": int(c90any), "min_conf": minc, "midyear": pg["midyear"], "rules_all": "|".join(sorted({x for v in fire.values() for x in v}))})
    with open(d / f"fields_{a.prep}.csv", "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(frows[0])); w.writeheader(); w.writerows(frows)
    with open(d / f"stubs_{a.prep}.csv", "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(srows[0])); w.writeheader(); w.writerows(srows)
    res = analyse(frows, srows, T, d)
    res["page_detection"] = page_detection(T, O)
    json.dump(res, open(d / f"results_{a.prep}.json", "w"), indent=1)
    print(json.dumps(res["headline"], indent=1))


def wilson(k, n, z=1.96):
    if n == 0: return [None, None]
    p = k / n; den = 1 + z * z / n; c = (p + z * z / (2 * n)) / den
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / den
    return [round(100 * (c - h), 2), round(100 * (c + h), 2)]


def pct(k, n): return round(100 * k / n, 2) if n else None


def rate_block(rows, pred_num, pred_den=None):
    den = [r for r in rows if (pred_den(r) if pred_den else True)]
    k = sum(1 for r in den if pred_num(r))
    return {"k": k, "n": len(den), "pct": pct(k, len(den)), "wilson": wilson(k, len(den))}


def f_rule(r): return r["rule_flag"] == 1
def f_c90(r): return r["c90"] == 1
def f_c95(r): return r["c95"] == 1


def analyse(frows, srows, T, d):
    wrong = [r for r in frows if r["status"] == "wrong"]
    ok = [r for r in frows if r["status"] == "ok"]
    miss = [r for r in frows if r["status"] == "missing"]
    res = {"seed": T["seed"], "per_cell": T["per_cell"], "stubs": len(srows), "fields": len(frows), "ok": len(ok), "wrong": len(wrong), "missing": len(miss)}
    preds = {"rules": f_rule, "conf90": f_c90, "conf95": f_c95, "rules_or_conf90": lambda r: f_rule(r) or f_c90(r),
             "rules_or_conf95": lambda r: f_rule(r) or f_c95(r), "neither90": lambda r: not f_rule(r) and not f_c90(r)}
    res["wrong_fields_caught"] = {k: rate_block(wrong, p) for k, p in preds.items()}
    res["correct_fields_flagged"] = {k: rate_block(ok, p) for k, p in preds.items() if k != "neither90"}
    def split(key):
        out = {}
        for v in sorted({r[key] for r in frows}):
            w = [r for r in wrong if r[key] == v]; o = [r for r in ok if r[key] == v]; m = [r for r in miss if r[key] == v]
            out[v] = {"ok": len(o), "wrong": len(w), "missing": len(m), "wrong_rate": pct(len(w), len(w) + len(o)),
                      "missing_rate": pct(len(m), len(w) + len(o) + len(m)),
                      "caught": {k: rate_block(w, preds[k]) for k in ("rules", "conf90", "rules_or_conf90", "neither90")},
                      "correct_flagged": {k: rate_block(o, preds[k]) for k in ("rules", "conf90", "rules_or_conf90")}}
        return out
    for key in ("kind", "field", "tier", "layout"): res["by_" + key] = split(key)
    res["by_etype"] = {v: {"wrong": sum(1 for r in wrong if r["etype"] == v),
                           "caught": {k: rate_block([r for r in wrong if r["etype"] == v], preds[k]) for k in ("rules", "conf90", "rules_or_conf90", "neither90")}}
                       for v in sorted({r["etype"] for r in wrong})}
    byrule = {}
    for rl in RULES:
        has = lambda r, rl=rl: rl in r["rules"].split("|")
        only = lambda r, rl=rl: r["rules"] == rl
        byrule[rl] = {"wrong_flagged": rate_block(wrong, has), "wrong_flagged_only_by_this_rule": rate_block(wrong, only),
                      "correct_fields_flagged": rate_block(ok, has), "correct_fields_flagged_pct_of_all_correct": pct(sum(1 for r in ok if has(r)), len(ok))}
    res["by_rule"] = byrule
    fam = {"format_and_order": lambda r: any(x in ("F_amount", "F_date", "D_order", "O_net", "O_ytd") for x in r["rules"].split("|")),
           "arithmetic": lambda r: any(x in ("M_net", "M_hours", "M_gross", "R_fica") for x in r["rules"].split("|")),
           "ytd": lambda r: "Y_ytd" in r["rules"].split("|")}
    res["by_family"] = {k: {"wrong_flagged": rate_block(wrong, p), "correct_flagged": rate_block(ok, p)} for k, p in fam.items()}
    res["no_arithmetic_no_ytd"] = {"wrong_flagged": rate_block(wrong, fam["format_and_order"]), "correct_flagged": rate_block(ok, fam["format_and_order"])}
    bad = [r for r in srows if r["wrong"] + r["missing"] > 0]; good = [r for r in srows if r["wrong"] + r["missing"] == 0]
    ip = {"rules": lambda r: r["rule_fired"] == 1, "conf90": lambda r: r["c90_any"] == 1,
          "rules_or_conf90": lambda r: r["rule_fired"] == 1 or r["c90_any"] == 1, "neither90": lambda r: r["rule_fired"] == 0 and r["c90_any"] == 0}
    wr_s = [r for r in srows if r["wrong"] > 0]
    res["stub_level"] = {"stubs_with_any_error": {"k": len(bad), "n": len(srows), "pct": pct(len(bad), len(srows))},
                         "stubs_with_a_wrong_value": {"k": len(wr_s), "n": len(srows), "pct": pct(len(wr_s), len(srows))},
                         "error_stubs_flagged": {k: rate_block(bad, p) for k, p in ip.items()},
                         "correct_stubs_flagged": {k: rate_block(good, p) for k, p in ip.items()},
                         "by_layout": {l: {"n_bad": sum(1 for r in bad if r["layout"] == l), "n_good": sum(1 for r in good if r["layout"] == l),
                                           "bad_flagged_either": rate_block([r for r in bad if r["layout"] == l], ip["rules_or_conf90"]),
                                           "good_flagged_either": rate_block([r for r in good if r["layout"] == l], ip["rules_or_conf90"])} for l in LAYOUTS}}
    noy = lambda r: r["rule_fired"] == 1 and (r["missing"] > 0 or any(x != "Y_ytd" for x in r["rules_all"].split("|") if x))
    res["stub_level"]["without_Y_ytd"] = {"error_stubs_flagged_rules": rate_block(bad, noy), "correct_stubs_flagged_rules": rate_block(good, noy),
                                          "error_stubs_flagged_rules_or_conf90": rate_block(bad, lambda r: noy(r) or r["c90_any"] == 1),
                                          "correct_stubs_flagged_rules_or_conf90": rate_block(good, lambda r: noy(r) or r["c90_any"] == 1)}
    ymid = [r for r in good if r["midyear"]]; ynon = [r for r in good if not r["midyear"]]
    res["stub_level"]["correct_stubs_flagged_by_midyear"] = {"midyear": rate_block(ymid, lambda r: r["rule_fired"] == 1), "not_midyear": rate_block(ynon, lambda r: r["rule_fired"] == 1)}
    # wrong values that still look like valid money or dates (no format rule fired): the ones that matter
    wf = [r for r in wrong if not any(x.startswith("F_") for x in r["rules"].split("|"))]
    ar = lambda r: bool(r["rules"])
    res["well_formed_wrong"] = {"count": len(wf), "of_wrong": pct(len(wf), len(wrong)), "caught_by_any_rule": rate_block(wf, ar), "caught_by_conf90": rate_block(wf, f_c90),
                                "caught_by_either": rate_block(wf, lambda r: ar(r) or f_c90(r)), "neither": rate_block(wf, lambda r: not ar(r) and not f_c90(r)),
                                "by_etype": {v: {"n": sum(1 for r in wf if r["etype"] == v), "caught_rules": sum(1 for r in wf if r["etype"] == v and ar(r)),
                                                 "caught_conf90": sum(1 for r in wf if r["etype"] == v and f_c90(r))} for v in sorted({r["etype"] for r in wf})},
                                "by_rule_only": {rl: sum(1 for r in wf if r["rules"] == rl) for rl in RULES}}
    sweep = []
    for cut in [0, 70, 80, 85, 90, 93, 95]:
        fc = lambda r, cut=cut: r["conf"] != "" and int(r["conf"]) < cut
        sweep.append({"cutoff": cut, "wrong_caught_cutoff_only": rate_block(wrong, fc), "wrong_caught_rules_or_cutoff": rate_block(wrong, lambda r, fc=fc: f_rule(r) or fc(r)),
                      "correct_flagged_cutoff_only": rate_block(ok, fc), "correct_flagged_rules_or_cutoff": rate_block(ok, lambda r, fc=fc: f_rule(r) or fc(r))})
    res["sweep"] = sweep
    res["slipped_through_rules_and_conf90"] = [{k: r[k] for k in ("stub", "layout", "tier", "field", "truth", "ocr", "conf", "etype")} for r in wrong if not (f_rule(r) or f_c90(r))]
    # YTD check study: only stubs whose gross, ytd and pay date were all read correctly, so any flag is a false alarm
    # caused by the tolerance, not by OCR. Re-run the rule at several tolerances on the true values.
    T2 = json.load(open(d / "truth.json")); tp = {p["id"]: p for p in T2["pages"]}
    ytd = {}
    for tol in [0.0, 0.005, 0.02, 0.05, 0.10, 0.25, 0.40]:
        cell = {}
        for hourly in (False, True):
            tot = fl = mt = mf = 0
            for pid, p in tp.items():
                c = LAY[p["layout"]]
                if c["hourly"] != hourly: continue
                f = p["fields"]; pdt = pdate(f["paydate"], c["dfmt"]); g = cents(f["gross"]); y = cents(f["gross_ytd"])
                exp = g * k_cal(pdt, c["freq"]); bad_ = abs(y - exp) > tol * exp
                tot += 1; fl += bad_
                if p["midyear"]: mt += 1; mf += bad_
            cell["hourly" if hourly else "salaried"] = {"stubs": tot, "flagged_pct": pct(fl, tot), "midyear_stubs": mt, "midyear_flagged_pct": pct(mf, mt),
                                                         "not_midyear_flagged_pct": pct(fl - mf, tot - mt)}
        ytd[str(tol)] = cell
    res["ytd_tolerance_on_true_values"] = ytd
    # catch rate of Y_ytd on wrong gross_ytd / gross
    wy = [r for r in wrong if r["field"] in ("gross", "gross_ytd")]
    res["ytd_rule_on_wrong_gross_fields"] = {"wrong": len(wy), "flagged_by_Y_ytd": sum(1 for r in wy if "Y_ytd" in r["rules"].split("|")),
                                            "flagged_by_O_ytd": sum(1 for r in wy if "O_ytd" in r["rules"].split("|"))}
    # bootstrap by stub for headline
    invs = sorted({r["stub"] for r in frows}); idx = {v: i for i, v in enumerate(invs)}
    A = {k: np.zeros(len(invs)) for k in ("w", "w_rules", "w_c90", "w_either90", "w_neither90", "ok", "ok_rules", "ok_c90", "ok_either90")}
    for r in frows:
        i = idx[r["stub"]]
        if r["status"] == "wrong":
            A["w"][i] += 1; A["w_rules"][i] += f_rule(r); A["w_c90"][i] += f_c90(r)
            A["w_either90"][i] += f_rule(r) or f_c90(r); A["w_neither90"][i] += not (f_rule(r) or f_c90(r))
        elif r["status"] == "ok":
            A["ok"][i] += 1; A["ok_rules"][i] += f_rule(r); A["ok_c90"][i] += f_c90(r); A["ok_either90"][i] += f_rule(r) or f_c90(r)
    rng = np.random.default_rng(7); boots = {}
    for _ in range(1000):
        s = rng.integers(0, len(invs), len(invs))
        for num, den in [("w_rules", "w"), ("w_c90", "w"), ("w_either90", "w"), ("w_neither90", "w"), ("ok_rules", "ok"), ("ok_c90", "ok"), ("ok_either90", "ok")]:
            dd = A[den][s].sum()
            if dd: boots.setdefault(num, []).append(100 * A[num][s].sum() / dd)
    res["bootstrap_95"] = {k: [round(float(np.percentile(v, 2.5)), 2), round(float(np.percentile(v, 97.5)), 2)] for k, v in boots.items()}
    wc = res["wrong_fields_caught"]; cc = res["correct_fields_flagged"]
    res["headline"] = {"wrong": len(wrong), "missing": len(miss), "fields": len(frows), "wrong_rate_pct": pct(len(wrong), len(wrong) + len(ok)),
                       "caught_by_rules_pct": wc["rules"]["pct"], "caught_by_conf90_pct": wc["conf90"]["pct"], "caught_by_either90_pct": wc["rules_or_conf90"]["pct"],
                       "neither90_count": wc["neither90"]["k"], "correct_flagged_rules_pct": cc["rules"]["pct"], "correct_flagged_conf90_pct": cc["conf90"]["pct"],
                       "correct_flagged_either90_pct": cc["rules_or_conf90"]["pct"], "bootstrap": res["bootstrap_95"]}
    return res


def page_detection(T, O):
    out = {}
    for pg in T["pages"]:
        r = O[pg["id"]]
        if "corner_err_pct" not in r: continue
        out.setdefault(pg["tier"], []).append(r)
    res = {}
    for k, v in out.items():
        errs = [x["corner_err_pct"] for x in v if x["corner_err_pct"] is not None]
        res[k] = {"n": len(v), "quad_found_pct": pct(sum(1 for x in v if x["quad_found"]), len(v)),
                  "within_2pct_of_true_corners": pct(sum(1 for e in errs if e <= 2.0), len(v)),
                  "median_corner_error_pct": round(float(np.median(errs)), 2) if errs else None}
    return res


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["generate", "ocr", "score", "all"]); ap.add_argument("dir")
    ap.add_argument("--seed", type=int, default=2026); ap.add_argument("--per-cell", type=int, default=20)
    ap.add_argument("--prep", choices=["none", "deskew", "flatten"], default="none")
    a = ap.parse_args()
    if a.cmd in ("generate", "all"): generate(a)
    if a.cmd == "all":
        for pr in ("none", "deskew", "flatten"):
            a.prep = pr; ocr(a); score_pages(a)
    else:
        if a.cmd == "ocr": ocr(a)
        if a.cmd == "score": score_pages(a)



def estimate_skew(im):
    g = im.convert("L")
    s = 500.0 / g.width
    g = g.resize((500, int(g.height * s)), Image.BILINEAR)
    a = np.asarray(g, dtype=np.float32)
    thr = a.mean() - 0.5 * a.std()
    b = Image.fromarray(((a < thr) * 255).astype("uint8"))
    best, bs = 0.0, -1
    for ang in np.arange(-4.0, 4.01, 0.25):
        rot = np.asarray(b.rotate(float(ang), resample=Image.BILINEAR), dtype=np.float32) / 255
        prof = rot.sum(1)
        sc = float(np.sum(np.diff(prof) ** 2))
        if sc > bs:
            best, bs = float(ang), sc
    return best


def _quad_at(g, thr):
    """Largest bright region above thr as (ordered four corners, is_four_sided, area), or None."""
    h0, w0 = g.shape
    th = ((g > thr) * 255).astype(np.uint8)
    th = cv2.morphologyEx(th, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    cs, _ = cv2.findContours(th, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not cs: return None
    c = max(cs, key=cv2.contourArea); area = cv2.contourArea(c)
    if area < 0.20 * h0 * w0: return None
    ap = cv2.approxPolyDP(c, 0.02 * cv2.arcLength(c, True), True)
    four = len(ap) == 4
    pts = ap.reshape(-1, 2) if four else cv2.boxPoints(cv2.minAreaRect(c))
    return _order(pts), four, area


def flatten(g):
    """Find the page outline, correct perspective to a W x H page, then even out the lighting.
    The outline comes from an Otsu brightness threshold. If a second Otsu threshold inside the bright part gives
    a clean four-sided region of at least half the area that is clearly brighter (a page on a screen, inside the
    screen), that inner region is used. Returns the flat page, whether a four-sided outline was found, the corners."""
    h0, w0 = g.shape
    b = cv2.GaussianBlur(g, (0, 0), 3)
    t1, _ = cv2.threshold(b, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    outer = _quad_at(b, t1)
    quad = None; found = False
    if outer is not None:
        quad, found, a1 = outer
        bright = b[b > t1]
        if bright.size > 1000:
            t2, _ = cv2.threshold(bright.reshape(-1, 1), 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
            inner = _quad_at(b, t2)
            if inner is not None and inner[1] and inner[2] >= 0.5 * a1:
                m1 = np.zeros_like(b); cv2.fillConvexPoly(m1, np.int32(quad), 1)
                m2 = np.zeros_like(b); cv2.fillConvexPoly(m2, np.int32(inner[0]), 1)
                if b[m2 > 0].mean() - b[m1 > 0].mean() >= 25:
                    quad, found = inner[0], True
    if quad is None:
        quad = np.float32([[0, 0], [w0, 0], [w0, h0], [0, h0]])
    M = cv2.getPerspectiveTransform(quad, np.float32([[0, 0], [W, 0], [W, H], [0, H]]))
    w = cv2.warpPerspective(g, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    bg = cv2.GaussianBlur(cv2.dilate(w, np.ones((25, 25), np.uint8)), (0, 0), 30)
    w = np.clip(w.astype(np.float32) / np.maximum(bg, 1) * 255, 0, 255).astype(np.uint8)
    return w, found, quad


def ocr_one(args):
    d, pg, prep = args
    im = Image.open(Path(d) / pg["file"]).convert("L")
    extra = {}
    if prep == "flatten":
        arr, found, quad = flatten(np.asarray(im))
        im = Image.fromarray(arr)
        tq = _order(pg["params"]["quad"]); tw = float(np.linalg.norm(tq[1] - tq[0]))
        extra = {"quad_found": bool(found), "corner_err_pct": round(float(np.mean(np.linalg.norm(quad - tq, axis=1))) / tw * 100, 2)}
    ang = 0.0
    if prep in ("deskew", "flatten"):
        ang = estimate_skew(im)
        if abs(ang) > 0.01:
            im = im.rotate(ang, resample=Image.BICUBIC, fillcolor=255)
    with tempfile.TemporaryDirectory() as td:
        fp = os.path.join(td, "p.png"); im.save(fp)
        env = dict(os.environ, OMP_THREAD_LIMIT="1")
        out = subprocess.run(["tesseract", fp, "stdout", "--psm", "6", "tsv"], capture_output=True, text=True, env=env).stdout
    words = []
    for ln in out.splitlines()[1:]:
        c = ln.split("\t")
        if len(c) < 12 or c[0] != "5" or not c[11].strip():
            continue
        l, t, w, h = int(c[6]), int(c[7]), int(c[8]), int(c[9])
        if not re.search(r"[A-Za-z0-9]", c[11]):
            continue
        words.append({"text": c[11], "conf": float(c[10]), "box": [l, t, l + w, t + h]})
    rec = {"skew_est": ang, "width": im.width, "words": words}
    rec.update(extra)
    return pg["id"], rec


def ocr(a):
    d = Path(a.dir); T = json.load(open(d / "truth.json"))
    with Pool(max(1, (os.cpu_count() or 2) - 1)) as pool:
        res = dict(pool.map(ocr_one, [(str(d), pg, a.prep) for pg in T["pages"]], chunksize=4))
    json.dump(res, open(d / f"ocr_{a.prep}.json", "w"))
    print("ocr pages", len(res), "prep", a.prep)


def rows_of(words, scale):
    ws = sorted(words, key=lambda w: (w["box"][1] + w["box"][3]) / 2)
    tol = 20 * scale
    rows = []
    for w in ws:
        cy = (w["box"][1] + w["box"][3]) / 2
        if rows and abs(cy - rows[-1]["cy"]) <= tol:
            rows[-1]["w"].append(w)
            rows[-1]["cy"] = sum((x["box"][1] + x["box"][3]) / 2 for x in rows[-1]["w"]) / len(rows[-1]["w"])
        else:
            rows.append({"cy": cy, "w": [w]})
    for r in rows:
        r["w"].sort(key=lambda w: w["box"][0])
        r["text"] = " ".join(w["text"] for w in r["w"])
    return rows


def cf(ws):
    return max(0, min(100, int(math.floor(min(w["conf"] for w in ws))))) if ws else None


if __name__ == "__main__":
    main()

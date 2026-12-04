#!/usr/bin/env python3
"""Does an OCR confidence score predict errors? Generate pages with known text, OCR them, score.

  python3 ocr_confidence_test.py generate DIR --seed 2026 --per-cell 25
  python3 ocr_confidence_test.py ocr DIR
  python3 ocr_confidence_test.py score DIR
  python3 ocr_confidence_test.py all DIR --seed 2026 --per-cell 25     (the three steps in a row)

Writes DIR/truth.json, DIR/ocr.json, DIR/items.csv (one row per known item: truth text, OCR text,
confidence, kind, tier, layout, status) and DIR/results.json (every figure used in the post).

Each item is one word of ordinary text or one field value (amount, date, id, name). An item is matched
to the OCR words whose box centre falls inside the item's box. Its text is the matched words joined
by a space, its confidence is the lowest word confidence among them (Tesseract's 0 to 100 word score,
floored to an integer). Item is "ok" when the text equals the truth exactly, "wrong" when text was read but differs,
"missing" when no OCR word landed on it. Missing items have no confidence, so they are reported
separately and left out of the calibration and threshold tables.

Needs Python 3.9+, numpy, pillow and tesseract 5 on PATH. Everything here is our own baseline test on
generated pages. It is not a vendor benchmark and not a DocsAPI result.
To score your own pages: write truth.json in the same shape (see generate) with real page images.
"""
import argparse, csv, json, math, os, random, subprocess, sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

LAYOUTS = ["invoice_sans", "invoice_serif", "receipt", "loan_form"]
TIERS = ["clean", "noise", "skew_blur", "low_res"]
KINDS = ["amount", "date", "id", "name", "text"]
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


class Page:
    def __init__(self):
        self.im = Image.new("L", (W, H), 255)
        self.d = ImageDraw.Draw(self.im)
        self.items = []

    def t(self, x, y, s, f="sans", pt=10, kind="text", right=False, center=False, reg=True):
        """Draw s. kind=text registers each word as its own item; other kinds register the whole string."""
        s = str(s)
        fo = font(f, pt)
        total = self.d.textlength(s, font=fo)
        x0 = x - total if right else (x - total / 2 if center else x)
        if kind == "text":
            sp = self.d.textlength(" ", font=fo)
            cx = x0
            for w in s.split():
                self.d.text((cx, y), w, font=fo, fill=0)
                if reg:
                    self.items.append({"kind": "text", "truth": w, "box": [round(v, 1) for v in self.d.textbbox((cx, y), w, font=fo)]})
                cx += self.d.textlength(w, font=fo) + sp
        else:
            self.d.text((x0, y), s, font=fo, fill=0)
            if reg:
                self.items.append({"kind": kind, "truth": s, "box": [round(v, 1) for v in self.d.textbbox((x0, y), s, font=fo)]})

    def line(self, x1, y1, x2, y2, w=2):
        self.d.line((x1, y1, x2, y2), fill=0, width=w)


def I(pt): return int(pt * DPI / 72)


CO1 = ["Northwind", "Alder", "Birch", "Cobalt", "Dunmore", "Everly", "Fairhaven", "Granite", "Harlow", "Ironbridge", "Juniper", "Kestrel", "Larkspur", "Mercer", "Norfolk", "Oakridge", "Pinecrest", "Quillon", "Ridgeway", "Stonebrook"]
CO2 = ["Supply", "Logistics", "Industrial", "Packaging", "Hardware", "Freight", "Foods", "Tools", "Textiles", "Machining"]
FIRST = ["Maria", "James", "Priya", "Daniel", "Aisha", "Tomas", "Grace", "Omar", "Elena", "Kevin", "Linh", "Robert", "Sofia", "Marcus", "Hannah", "Victor"]
LAST = ["Alvarez", "Brooks", "Chen", "Dawson", "Edwards", "Fischer", "Gupta", "Hughes", "Ibrahim", "Jensen", "Kowalski", "Lopez", "Morgan", "Nguyen", "Okafor", "Patel"]
STREET = ["Mill Road", "Station Lane", "Harbor Street", "Foundry Way", "Elm Avenue", "Canal Row", "Maple Drive", "Cedar Court"]
CITY = ["Springfield", "Riverton", "Lakeview", "Fairmont", "Ashland", "Brookline", "Glenwood", "Westbury"]
ITEMS = ["Thermal paper rolls", "Pipe fittings", "Label ribbon", "Safety gloves", "Pallet wrap", "Bearing set", "Cable ties", "Filter cartridges", "Hex bolts", "Storage bins", "Work lamps", "Drill bits", "Printer toner", "Copy paper", "Cleaning supplies", "Steel brackets"]
GROC = ["Whole milk", "Brown bread", "Eggs", "Bananas", "Chicken breast", "Coffee beans", "Orange juice", "Pasta", "Tomatoes", "Cheddar", "Dish soap", "Batteries"]
MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
BANK = ["Harbor Credit Union", "Summit Savings", "Cedar Trust Bank", "Lakeshore Bank"]


def rn(r, k): return "".join(str(r.randint(0, 9)) for _ in range(k))
def person(r): return f"{r.choice(FIRST)} {r.choice(LAST)}"
def company(r): return f"{r.choice(CO1)} {r.choice(CO2)}"
def addr(r): return f"{r.randint(2, 980)} {r.choice(STREET)} {r.choice(CITY)}"
def amt(r, lo, hi, dollar=False):
    s = f"{r.randint(lo, hi):,}.{r.randint(0, 99):02d}"
    return "$" + s if dollar else s
def amt_of(x, dollar=False):
    s = f"{x:,.2f}"
    return "$" + s if dollar else s
def date_us(r): return f"{r.randint(1, 12):02d}/{r.randint(1, 28):02d}/{r.choice([2025, 2026])}"
def date_txt(r): return f"{r.randint(1, 28)} {r.choice(MON)} {r.choice([2025, 2026])}"


def draw_invoice_sans(p, r):
    dollar = r.random() < 0.5
    p.t(150, 150, company(r), "sansb", 20, "name")
    p.t(150, 215, addr(r), "sans", 10)
    p.t(W - 150, 150, "INVOICE", "sansb", 26, right=True)
    y = 260
    for lab, val, kind in [("Invoice number", "INV-" + rn(r, 5), "id"), ("Invoice date", date_us(r), "date"), ("Due date", date_us(r), "date"), ("PO number", "PO-" + rn(r, 6), "id")]:
        p.t(W - 700, y, lab, "sans", 10)
        p.t(W - 150, y, val, "sans", 10, kind, right=True)
        y += 42
    p.t(150, 330, "Bill to", "sansb", 10)
    p.t(150, 370, person(r), "sans", 11, "name")
    p.t(150, 410, addr(r), "sans", 10)
    y = 560
    p.line(150, y - 10, W - 150, y - 10, 3)
    for x, lab, rt in [(150, "Description", False), (800, "Quantity", False), (1150, "Unit price", True), (W - 150, "Amount", True)]:
        p.t(x, y, lab, "sansb", 10, right=rt)
    y += 60
    sub = 0
    for _ in range(r.randint(6, 10)):
        q = r.randint(1, 40)
        up = r.randint(2, 480) + r.randint(0, 99) / 100
        p.t(150, y, r.choice(ITEMS), "sans", 10)
        p.t(800, y, str(q), "sans", 10, reg=False)
        p.t(1150, y, amt_of(up, dollar), "sans", 10, "amount", right=True)
        p.t(W - 150, y, amt_of(q * up, dollar), "sans", 10, "amount", right=True)
        sub += round(q * up, 2)
        y += 58
    y += 30
    p.line(1250, y - 10, W - 150, y - 10, 2)
    tax = round(sub * 0.08, 2)
    for lab, v in [("Subtotal", sub), ("Tax 8%", tax), ("Total due", sub + tax)]:
        p.t(1250, y, lab, "sansb" if lab == "Total due" else "sans", 11)
        p.t(W - 150, y, amt_of(v, dollar), "sansb" if lab == "Total due" else "sans", 11, "amount", right=True)
        y += 52
    y += 60
    p.t(150, y, "Pay to account", "sans", 10)
    p.t(560, y, rn(r, 10), "sans", 10, "id")
    p.t(150, y + 45, "Payment terms net 30 days", "sans", 10)


def draw_invoice_serif(p, r):
    p.t(W // 2, 140, company(r), "serifb", 22, "name", center=True)
    p.t(W // 2, 205, addr(r), "serif", 11, center=True)
    p.t(150, 300, "Tax invoice", "serifb", 16)
    y = 360
    for lab, val, kind in [("Reference", "REF-" + rn(r, 7), "id"), ("Issued", date_txt(r), "date"), ("Customer", person(r), "name"), ("Customer account", rn(r, 8), "id")]:
        p.t(150, y, lab, "serifb", 11)
        p.t(560, y, val, "serif", 11, kind)
        y += 46
    y += 60
    p.line(150, y - 8, W - 150, y - 8, 3)
    for x, lab, rt in [(150, "Code", False), (400, "Service date", False), (780, "Details", False), (W - 150, "Charge", True)]:
        p.t(x, y, lab, "serifb", 11, right=rt)
    y += 56
    tot = 0.0
    for _ in range(r.randint(6, 10)):
        v = r.randint(15, 4800) + r.randint(0, 99) / 100
        tot += v
        p.t(150, y, r.choice("ABCDEFGH") + rn(r, 6), "serif", 11, "id")
        p.t(400, y, date_us(r), "serif", 11, "date")
        p.t(780, y, r.choice(ITEMS), "serif", 11)
        p.t(W - 150, y, amt_of(v), "serif", 11, "amount", right=True)
        y += 58
    y += 40
    p.t(780, y, "Amount payable", "serifb", 12)
    p.t(W - 150, y, amt_of(tot), "serifb", 12, "amount", right=True)
    p.t(150, y + 140, "Remit to " + company(r), "serif", 10, "text")


def draw_receipt(p, r):
    cx = W // 2
    left, right = cx - 330, cx + 330
    y = 160
    p.t(cx, y, company(r), "monob", 13, "name", center=True)
    p.t(cx, y + 50, addr(r), "mono", 11, center=True)
    y += 130
    p.t(left, y, date_us(r), "mono", 11, "date")
    p.t(right, y, "RC" + rn(r, 7), "mono", 11, "id", right=True)
    y += 70
    tot = 0.0
    for _ in range(r.randint(6, 11)):
        v = r.randint(1, 60) + r.randint(0, 99) / 100
        tot += v
        p.t(left, y, r.choice(GROC), "mono", 11)
        p.t(right, y, amt_of(v), "mono", 11, "amount", right=True)
        y += 48
    y += 20
    tax = round(tot * 0.07, 2)
    for lab, v in [("Subtotal", tot), ("Tax", tax), ("Total", tot + tax)]:
        p.t(left, y, lab, "monob" if lab == "Total" else "mono", 11)
        p.t(right, y, amt_of(v), "monob" if lab == "Total" else "mono", 11, "amount", right=True)
        y += 50
    y += 30
    p.t(left, y, "Card ending", "mono", 11)
    p.t(right, y, rn(r, 4), "mono", 11, "id", right=True)
    p.t(left, y + 50, "Cashier", "mono", 11)
    p.t(right, y + 50, person(r), "mono", 11, "name", right=True)


def draw_loan_form(p, r):
    p.t(150, 140, "Loan application", "verdb", 18)
    p.t(150, 215, r.choice(BANK), "verd", 11, "name")
    rows = [("Applicant", person(r), "name"), ("Co applicant", person(r), "name"), ("Date of birth", date_us(r).replace("2026", "1984").replace("2025", "1979"), "date"),
            ("Application", "LN-" + rn(r, 8), "id"), ("Employer", company(r), "name"), ("Monthly income", amt(r, 1800, 9800, True), "amount"),
            ("Loan amount", amt(r, 5000, 80000, True), "amount"), ("Monthly payment", amt(r, 120, 1900, True), "amount"), ("Account number", rn(r, 10), "id"),
            ("Routing number", rn(r, 9), "id"), ("Date submitted", date_txt(r), "date"), ("Signed on", date_us(r), "date")]
    y = 330
    for lab, val, kind in rows:
        p.t(150, y, lab, "verdb", 10)
        p.t(760, y, val, "verd", 10, kind)
        p.line(150, y + 52, W - 150, y + 52, 1)
        y += 90
    p.t(150, y + 40, "I confirm the details above are correct", "verd", 9)


DRAW = {"invoice_sans": draw_invoice_sans, "invoice_serif": draw_invoice_serif, "receipt": draw_receipt, "loan_form": draw_loan_form}


def degrade(im, items, tier, rng, nrng):
    """Return degraded image, transformed items, file extension, params."""
    w0, h0 = im.size
    if tier == "clean":
        return im, items, "png", {}
    if tier == "noise":
        im = im.filter(ImageFilter.GaussianBlur(0.8))
        a = np.asarray(im, dtype=np.float32) + nrng.normal(0, 20, (h0, w0))
        m = nrng.random((h0, w0))
        a[m < 0.004] = 0
        a[m > 0.996] = 255
        return Image.fromarray(np.clip(a, 0, 255).astype("uint8")), items, "png", {"sigma": 20}
    if tier == "skew_blur":
        ang = rng.choice([-1, 1]) * rng.uniform(1.5, 3.5)
        im = im.rotate(ang, resample=Image.BICUBIC, fillcolor=255).filter(ImageFilter.GaussianBlur(1.1))
        a = np.asarray(im, dtype=np.float32) + nrng.normal(0, 14, (h0, w0))
        # boxes stay in unrotated page coordinates; match() maps OCR boxes back with the inverse rotation
        out = items
        return Image.fromarray(np.clip(a, 0, 255).astype("uint8")), out, "png", {"angle": round(ang, 2)}
    # low_res: 85 dpi, noise, heavy JPEG
    s = 85 / DPI
    im = im.resize((int(w0 * s), int(h0 * s)), Image.BILINEAR)
    a = np.asarray(im, dtype=np.float32) + nrng.normal(0, 8, (im.height, im.width))
    out = [dict(it, box=[round(v * s, 1) for v in it["box"]]) for it in items]
    return Image.fromarray(np.clip(a, 0, 255).astype("uint8")), out, "jpg", {"quality": 50, "dpi": 85}


def generate(a):
    d = Path(a.dir)
    (d / "images").mkdir(parents=True, exist_ok=True)
    truth = []
    n = 0
    for li, lay in enumerate(LAYOUTS):
        for ti, tier in enumerate(TIERS):
            for k in range(a.per_cell):
                r = random.Random(a.seed * 1000003 + li * 10007 + ti * 1009 + k)
                nrng = np.random.default_rng(a.seed * 1000003 + li * 10007 + ti * 1009 + k)
                p = Page()
                DRAW[lay](p, r)
                im, items, ext, par = degrade(p.im, p.items, tier, r, nrng)
                pid = f"p{n:04d}"
                fn = f"images/{pid}_{lay}_{tier}.{ext}"
                if ext == "jpg":
                    im.save(d / fn, quality=par["quality"])
                else:
                    im.save(d / fn)
                truth.append({"id": pid, "file": fn, "layout": lay, "tier": tier, "items": items, "params": par})
                n += 1
    json.dump({"seed": a.seed, "per_cell": a.per_cell, "pages": truth}, open(d / "truth.json", "w"))
    print("pages", n, "items", sum(len(t["items"]) for t in truth))


def ocr_one(args):
    d, pg = args
    env = dict(os.environ, OMP_THREAD_LIMIT="1")
    out = subprocess.run(["tesseract", str(Path(d) / pg["file"]), "stdout", "--psm", "3", "tsv"], capture_output=True, text=True, env=env).stdout
    words = []
    for ln in out.splitlines()[1:]:
        c = ln.split("\t")
        if len(c) < 12 or c[0] != "5" or not c[11].strip():
            continue
        l, t, w, h = int(c[6]), int(c[7]), int(c[8]), int(c[9])
        words.append({"text": c[11], "conf": float(c[10]), "box": [l, t, l + w, t + h], "line": [int(c[2]), int(c[3]), int(c[4])]})
    return pg["id"], words


def ocr(a):
    d = Path(a.dir)
    T = json.load(open(d / "truth.json"))
    with Pool(max(1, (os.cpu_count() or 2) - 1)) as pool:
        res = dict(pool.map(ocr_one, [(str(d), pg) for pg in T["pages"]], chunksize=4))
    json.dump(res, open(d / "ocr.json", "w"))
    print("ocr pages", len(res), "words", sum(len(v) for v in res.values()))


# ------------------------------------------------------------------ scoring
def match(pg, words):
    rows = []
    for it in pg["items"]:
        x1, y1, x2, y2 = it["box"]
        hit = []
        for w in words:
            cx, cy = (w["box"][0] + w["box"][2]) / 2, (w["box"][1] + w["box"][3]) / 2
            ang = pg["params"].get("angle")
            if ang:
                th, mx, my = math.radians(ang), W / 2, H / 2
                dx, dy = cx - mx, cy - my
                cx, cy = mx + dx * math.cos(th) - dy * math.sin(th), my + dx * math.sin(th) + dy * math.cos(th)
            if x1 - 1 <= cx <= x2 + 1 and y1 - 1 <= cy <= y2 + 1:
                hit.append(w)
        hit.sort(key=lambda w: (w["box"][0]))
        if not hit:
            rows.append(dict(it, ocr="", conf=None, status="missing"))
            continue
        txt = " ".join(w["text"] for w in hit)
        conf = int(math.floor(min(w["conf"] for w in hit)))
        rows.append(dict(it, ocr=txt, conf=max(0, min(100, conf)), status="ok" if txt == it["truth"] else "wrong"))
    return rows


def wilson(k, n, z=1.96):
    if n == 0:
        return [None, None]
    p = k / n
    den = 1 + z * z / n
    c = (p + z * z / (2 * n)) / den
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / den
    return [round(100 * (c - h), 2), round(100 * (c + h), 2)]


THR = [50, 60, 70, 80, 85, 90, 93, 95, 97, 98, 99]
BUCKETS = [(0, 49), (50, 69), (70, 79), (80, 89), (90, 94), (95, 96), (97, 98), (99, 100)]


def hists(rows_by_page):
    """Per page histograms over integer confidence 0..100: errors and correct."""
    E = np.zeros((len(rows_by_page), 101))
    O = np.zeros((len(rows_by_page), 101))
    for i, rows in enumerate(rows_by_page):
        for r in rows:
            if r["status"] == "wrong":
                E[i, r["conf"]] += 1
            elif r["status"] == "ok":
                O[i, r["conf"]] += 1
    return E, O


def core(E, O):
    """Figures from summed histograms E (errors) and O (correct), each length 101."""
    ne, no = E.sum(), O.sum()
    n = ne + no
    cumE = np.concatenate([[0], np.cumsum(E)])   # cumE[t] = errors with conf < t
    cumO = np.concatenate([[0], np.cumsum(O)])
    out = {"n": int(n), "errors": int(ne), "error_rate": 100 * ne / n if n else None}
    if not n:
        return out
    out["hidden_ge90"] = 100 * (ne - cumE[90]) / ne if ne else None   # share of errors with conf >= 90
    out["hidden_ge95"] = 100 * (ne - cumE[95]) / ne if ne else None
    out["hidden_ge99"] = 100 * (ne - cumE[99]) / ne if ne else None
    curve = {}
    for t in THR:
        fl_e, fl_o = cumE[t], cumO[t]
        curve[t] = {"review_share": 100 * (fl_e + fl_o) / n if n else None, "errors_caught": 100 * fl_e / ne if ne else None,
                    "correct_sent": 100 * fl_o / no if no else None, "reviewed_per_error_caught": (fl_e + fl_o) / fl_e if fl_e else None,
                    "error_rate_unreviewed": 100 * (ne - fl_e) / (n - fl_e - fl_o) if n - fl_e - fl_o else None}
    out["curve"] = curve
    # rank AUC: chance that a random error has lower confidence than a random correct item
    if ne and no:
        less = 0.0
        cO = np.cumsum(O)
        for c in range(101):
            below = cO[c - 1] if c else 0
            less += E[c] * (no - cO[c] + 0.5 * O[c])   # correct items with higher conf, ties half
        out["auc"] = float(less / (ne * no))
    # smallest threshold (conf < t is reviewed) reaching a target catch rate
    for tgt in (90, 95):
        for t in range(1, 102):
            if ne and 100 * cumE[t] / ne >= tgt and (cumE[t] + cumO[t]) > 0:
                out[f"thr_for_{tgt}"] = {"threshold": t, "review_share": 100 * (cumE[t] + cumO[t]) / n, "correct_sent": 100 * cumO[t] / no}
                break
    return out


def boot(E, O, reps=1000, seed=7):
    """Cluster bootstrap by page. Returns percentile 95% intervals for headline figures."""
    rng = np.random.default_rng(seed)
    P = E.shape[0]
    keys = {}
    for _ in range(reps):
        idx = rng.integers(0, P, P)
        c = core(E[idx].sum(0), O[idx].sum(0))
        for k in ("error_rate", "hidden_ge90", "hidden_ge95", "auc"):
            if c.get(k) is not None:
                keys.setdefault(k, []).append(c[k])
        for t in (80, 90, 95):
            for m in ("review_share", "errors_caught", "correct_sent"):
                v = c["curve"][t][m]
                if v is not None:
                    keys.setdefault(f"{m}@{t}", []).append(v)
    return {k: [round(float(np.percentile(v, 2.5)), 3), round(float(np.percentile(v, 97.5)), 3)] for k, v in keys.items()}


def calibration(rows):
    out = []
    ece_num, N = 0.0, 0
    for lo, hi in BUCKETS:
        s = [r for r in rows if r["status"] in ("ok", "wrong") and lo <= r["conf"] <= hi]
        n = len(s)
        e = sum(r["status"] == "wrong" for r in s)
        mc = float(np.mean([r["conf"] for r in s])) if n else None
        out.append({"bucket": f"{lo} to {hi}", "n": n, "errors": e, "error_rate": round(100 * e / n, 2) if n else None, "error_ci": wilson(e, n),
                    "mean_conf": round(mc, 2) if n else None, "accuracy": round(100 * (n - e) / n, 2) if n else None,
                    "share_of_all_errors": None})
        if n:
            ece_num += n * abs((n - e) / n - mc / 100)
            N += n
    te = sum(b["errors"] for b in out)
    for b in out:
        b["share_of_all_errors"] = round(100 * b["errors"] / te, 2) if te else None
    return out, round(100 * ece_num / N, 2) if N else None


def err_type(r):
    t, o = r["truth"], r["ocr"]
    if o.rstrip(".,:;]") == t and o != t:
        return "extra punctuation after the value"
    if o.lower() == t.lower():
        return "upper or lower case only"
    if " " in o and o.replace(" ", "") == t.replace(" ", ""):
        return "value split by a space"
    if len(o) == len(t):
        return "same length substitution"
    if len(o) < len(t) and (t.endswith(o) or t.startswith(o)):
        return "characters dropped at the start or end"
    if len(o) > len(t) and t in o:
        return "extra text added around the value"
    return "other"


def summarize(rows, pages_rows, label):
    E, O = hists(pages_rows)
    c = core(E.sum(0), O.sum(0))
    c["error_rate_ci"] = wilson(c["errors"], c["n"])
    c["ci"] = boot(E, O)
    c["missing"] = sum(1 for r in rows if r["status"] == "missing")
    c["items_total"] = c["n"] + c["missing"]
    c["missing_rate"] = round(100 * c["missing"] / c["items_total"], 2) if c["items_total"] else None
    c["calibration"], c["ece_points"] = calibration(rows)
    return c


def score(a):
    d = Path(a.dir)
    T = json.load(open(d / "truth.json"))
    O = json.load(open(d / "ocr.json"))
    pages = T["pages"]
    allrows, per_page = [], []
    for pg in pages:
        rs = match(pg, O[pg["id"]])
        for r in rs:
            r.update(page=pg["id"], tier=pg["tier"], layout=pg["layout"])
        per_page.append(rs)
        allrows += rs
    with open(d / "items.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["page", "layout", "tier", "kind", "truth", "ocr", "conf", "status"])
        for r in allrows:
            w.writerow([r["page"], r["layout"], r["tier"], r["kind"], r["truth"], r["ocr"].replace("\u2014", "[em dash]").replace("\u2013", "[en dash]"), "" if r["conf"] is None else r["conf"], r["status"]])
    res = {"seed": T["seed"], "per_cell": T["per_cell"], "pages": len(pages), "items": len(allrows), "overall": summarize(allrows, per_page, "all")}

    def sub(pred):
        pr = [[r for r in rs if pred(r)] for rs in per_page]
        return summarize([r for rs in pr for r in rs], pr, "")
    res["by_tier"] = {t: sub(lambda r, t=t: r["tier"] == t) for t in TIERS}
    res["by_kind"] = {k: sub(lambda r, k=k: r["kind"] == k) for k in KINDS}
    res["by_layout"] = {l: sub(lambda r, l=l: r["layout"] == l) for l in LAYOUTS}
    res["by_kind_tier"] = {f"{k}|{t}": sub(lambda r, k=k, t=t: r["kind"] == k and r["tier"] == t) for k in KINDS for t in TIERS}
    # the same threshold applied to every tier: what each tier pays
    wrong = [r for r in allrows if r["status"] == "wrong"]
    res["error_types"] = {}
    for name, sel in (("conf_lt_90", [r for r in wrong if r["conf"] < 90]), ("conf_ge_90", [r for r in wrong if r["conf"] >= 90])):
        cnt = {}
        for r in sel:
            cnt[err_type(r)] = cnt.get(err_type(r), 0) + 1
        res["error_types"][name] = {"n": len(sel), "counts": cnt}
    cw = {}
    for r in wrong:
        if r["tier"] == "clean":
            key = r["layout"] + "|" + r["kind"]
            cw[key] = cw.get(key, 0) + 1
    res["clean_tier_wrong_by_layout_kind"] = dict(sorted(cw.items(), key=lambda kv: -kv[1]))
    top = sorted(wrong, key=lambda r: -r["conf"])[:20]
    res["highest_confidence_errors"] = [{"kind": r["kind"], "tier": r["tier"], "truth": r["truth"], "ocr": r["ocr"], "conf": r["conf"]} for r in top]
    # page level: pages with at least one error among fields, and review share at page level
    pg_err = [any(r["status"] == "wrong" for r in rs) for rs in per_page]
    res["pages_with_any_error"] = {"pages": len(pg_err), "with_error": int(sum(pg_err)), "ci": wilson(int(sum(pg_err)), len(pg_err))}
    # a field-level rule: fields only (amount, date, id, name), review when min conf below t
    fr = [[r for r in rs if r["kind"] != "text"] for rs in per_page]
    res["fields_only"] = summarize([r for rs in fr for r in rs], fr, "")
    # pages where every field would be auto accepted at t, and how many of those hold an error among fields
    pa = {}
    for t in (80, 90, 95):
        acc = err_acc = 0
        for rs in fr:
            if any(r["status"] == "missing" or (r["status"] != "missing" and r["conf"] < t) for r in rs):
                continue
            acc += 1
            err_acc += any(r["status"] == "wrong" for r in rs)
        pa[t] = {"pages_fully_auto_accepted": acc, "of_which_with_wrong_field": err_acc, "ci": wilson(err_acc, acc)}
    res["page_level_autoaccept_fields"] = pa
    json.dump(res, open(d / "results.json", "w"), indent=1)
    o = res["overall"]
    print(f"items {len(allrows)} read {o['n']} missing {o['missing']} errors {o['errors']} ({o['error_rate']:.2f}%) AUC {o.get('auc'):.3f} ece {o['ece_points']}")
    for t in TIERS:
        x = res["by_tier"][t]
        print(f"  {t:10s} n={x['n']} err={x['errors']} ({x['error_rate']:.2f}%) missing={x['missing']} hidden>=90 {x['hidden_ge90'] if x['hidden_ge90'] is None else round(x['hidden_ge90'],1)}")


def main():
    ap = argparse.ArgumentParser()
    sp = ap.add_subparsers(dest="cmd", required=True)
    for name in ("generate", "all"):
        g = sp.add_parser(name)
        g.add_argument("dir")
        g.add_argument("--seed", type=int, default=2026)
        g.add_argument("--per-cell", type=int, default=25)
    for name in ("ocr", "score"):
        sp.add_parser(name).add_argument("dir")
    a = ap.parse_args()
    if a.cmd in ("generate", "all"):
        generate(a)
    if a.cmd in ("ocr", "all"):
        ocr(a)
    if a.cmd in ("score", "all"):
        score(a)


if __name__ == "__main__":
    main()

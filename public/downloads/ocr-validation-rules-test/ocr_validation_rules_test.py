#!/usr/bin/env python3
"""Do arithmetic and format checks catch OCR errors on invoices? Generate invoices with known values,
OCR them, extract fields with simple rules, run the checks, compare with the truth.

  python3 ocr_validation_rules_test.py generate DIR --seed 2026 --per-cell 30
  python3 ocr_validation_rules_test.py ocr DIR
  python3 ocr_validation_rules_test.py score DIR
  python3 ocr_validation_rules_test.py all DIR --seed 2026 --per-cell 30

Writes DIR/truth.json, DIR/ocr.json, DIR/fields.csv (one row per extracted field with truth, OCR value,
confidence, status and every rule that fired), DIR/invoices.csv and DIR/results.json (every figure in the post).

Pipeline per page: estimate skew with a projection profile and rotate it back, run Tesseract (psm 6, tsv),
group words into rows by vertical position, find fields by label text, parse values.
Fields: invoice number, invoice date, due date, PO number, tax rate, qty / unit price / amount for every
line, subtotal, tax, total.
Status: ok (value equals truth), wrong (a value was read and differs), missing (nothing was extracted).
A leading $ is ignored when comparing amounts. Everything else must match exactly.
Rules (all fire on the extracted values only, never on the truth):
  F_amount  money format  $?1,234.56
  F_qty     1 or 2 digit quantity
  F_id      invoice and PO number pattern for the layout
  F_date    parses as a date in the layout's format, year 2024 to 2027
  F_due     due date 0 to 90 days after invoice date
  M_line    qty x unit price = line amount
  M_sum     line amounts add up to subtotal
  M_total   subtotal + tax = total
  M_rate    subtotal x printed rate = tax, within 5 cents
At invoice level a missing field also counts as a rule failure (a required field check); field level catch rates leave missing fields out.
Confidence of a field is the lowest Tesseract word score among the words that make up its value.
Needs Python 3.9+, numpy, pillow and tesseract 5. Our own baseline on generated pages. It is not a vendor
benchmark and not a DocsAPI result.
"""
import argparse, csv, json, math, os, random, re, subprocess, sys, tempfile
from datetime import date, datetime, timedelta
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

LAYOUTS = ["inv_sans", "inv_serif", "inv_mono", "inv_boxed"]
TIERS = ["clean", "noise", "skew_blur", "low_res"]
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


CO1 = ["Northwind", "Alder", "Birch", "Cobalt", "Dunmore", "Everly", "Fairhaven", "Granite", "Harlow", "Ironbridge", "Juniper", "Kestrel", "Larkspur", "Mercer", "Norfolk", "Oakridge"]
CO2 = ["Supply", "Logistics", "Industrial", "Packaging", "Hardware", "Freight", "Foods", "Tools", "Textiles", "Machining"]
FIRST = ["Maria", "James", "Priya", "Daniel", "Aisha", "Tomas", "Grace", "Omar", "Elena", "Kevin", "Linh", "Robert"]
LAST = ["Alvarez", "Brooks", "Chen", "Dawson", "Edwards", "Fischer", "Gupta", "Hughes", "Ibrahim", "Jensen", "Kowalski", "Lopez"]
STREET = ["Mill Road", "Station Lane", "Harbor Street", "Foundry Way", "Elm Avenue", "Canal Row"]
CITY = ["Springfield", "Riverton", "Lakeview", "Fairmont", "Ashland", "Brookline"]
ITEMS = ["Thermal paper rolls", "Pipe fittings", "Label ribbon", "Safety gloves", "Pallet wrap", "Bearing set", "Cable ties", "Filter cartridges", "Hex bolts", "Storage bins", "Work lamps", "Drill bits", "Printer toner", "Copy paper", "Cleaning supplies", "Steel brackets"]
MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

# per layout: id patterns, date format, rate, symbol, per-line tax rounding
CFG = {
    "inv_sans": {"inv": "INV-", "invn": 5, "po": "PO-", "pon": 6, "dfmt": "%m/%d/%Y", "rate": "8", "sym": "$", "perline": False},
    "inv_serif": {"inv": "REF-", "invn": 7, "po": "ORD-", "pon": 6, "dfmt": "%d %b %Y", "rate": "10", "sym": "", "perline": True},
    "inv_mono": {"inv": "S", "invn": 7, "po": "P", "pon": 6, "dfmt": "%Y-%m-%d", "rate": "7", "sym": "", "perline": False},
    "inv_boxed": {"inv": "BN", "invn": 6, "po": "CPO", "pon": 6, "dfmt": "%b %d, %Y", "rate": "6.5", "sym": "$", "perline": True},
}


def rn(r, k): return "".join(str(r.randint(0, 9)) for _ in range(k))
def person(r): return f"{r.choice(FIRST)} {r.choice(LAST)}"
def company(r): return f"{r.choice(CO1)} {r.choice(CO2)}"
def addr(r): return f"{r.randint(2, 980)} {r.choice(STREET)} {r.choice(CITY)}"
def money(c, sym): return sym + f"{c / 100:,.2f}"


def fmt_date(d, fmt):
    return d.strftime(fmt)  # %b is locale English in the C locale


def make_invoice(r, lay):
    c = CFG[lay]
    d0 = date(2025, 1, 1) + timedelta(days=r.randint(0, 700))
    d1 = d0 + timedelta(days=r.choice([15, 30, 45, 60]))
    rows = []
    for _ in range(r.randint(6, 10)):
        q = r.randint(1, 40)
        unit = r.randint(2, 480) * 100 + r.randint(0, 99)
        rows.append({"desc": r.choice(ITEMS), "qty": q, "unit": unit, "amount": q * unit})
    sub = sum(x["amount"] for x in rows)
    rate = float(c["rate"])
    if c["perline"]:
        tax = sum(int(round(x["amount"] * rate / 100)) for x in rows)
    else:
        tax = int(round(sub * rate / 100))
    sym = c["sym"]
    f = {"inv_no": c["inv"] + rn(r, c["invn"]), "inv_date": fmt_date(d0, c["dfmt"]), "due_date": fmt_date(d1, c["dfmt"]),
         "po_no": c["po"] + rn(r, c["pon"]), "rate": c["rate"], "subtotal": money(sub, sym), "tax": money(tax, sym), "total": money(sub + tax, sym)}
    rr = [{"qty": str(x["qty"]), "unit": money(x["unit"], sym), "amount": money(x["amount"], sym), "desc": x["desc"]} for x in rows]
    return f, rr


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


def draw(lay, p, r, f, rows):
    if lay == "inv_sans":
        p.t(150, 150, company(r), "sansb", 20); p.t(150, 215, addr(r), "sans", 10)
        p.t(W - 150, 150, "INVOICE", "sansb", 26, right=True)
        y = 330
        for lab, k in [("Invoice number", "inv_no"), ("Invoice date", "inv_date"), ("Due date", "due_date"), ("PO number", "po_no")]:
            p.t(150, y, lab, "sans", 10); p.t(W - 150, y, f[k], "sans", 10, right=True); y += 50
        p.t(150, 600, "Bill to", "sansb", 10); p.t(150, 645, person(r), "sans", 11); p.t(150, 690, addr(r), "sans", 10)
        y = 790
        p.line(150, y - 10, W - 150, y - 10, 3)
        for x, lab, rt in [(150, "Description", False), (900, "Quantity", False), (1300, "Unit price", True), (W - 150, "Amount", True)]:
            p.t(x, y, lab, "sansb", 10, right=rt)
        y += 60
        for x in rows:
            p.t(150, y, x["desc"], "sans", 10); p.t(900, y, x["qty"], "sans", 10)
            p.t(1300, y, x["unit"], "sans", 10, right=True); p.t(W - 150, y, x["amount"], "sans", 10, right=True); y += 56
        y += 30; p.line(1150, y - 10, W - 150, y - 10, 2)
        for lab, k in [("Subtotal", "subtotal"), (f"Tax {f['rate']}%", "tax"), ("Total due", "total")]:
            p.t(1150, y, lab, "sansb" if k == "total" else "sans", 11); p.t(W - 150, y, f[k], "sansb" if k == "total" else "sans", 11, right=True); y += 52
        p.t(150, y + 60, "Payment terms net 30 days", "sans", 10)
    elif lay == "inv_serif":
        p.t(W // 2, 140, company(r), "serifb", 22, center=True); p.t(W // 2, 205, addr(r), "serif", 11, center=True)
        p.t(150, 300, "Tax invoice", "serifb", 16)
        y = 380
        for lab, k in [("Reference", "inv_no"), ("Issued", "inv_date"), ("Payment due", "due_date"), ("Order ref", "po_no")]:
            p.t(150, y, lab, "serifb", 11); p.t(620, y, f[k], "serif", 11); y += 50
        p.t(150, 640, "Customer", "serifb", 11); p.t(620, 640, person(r), "serif", 11)
        y = 780
        p.line(150, y - 8, W - 150, y - 8, 3)
        for x, lab, rt in [(150, "Qty", False), (400, "Description", False), (1250, "Unit", True), (W - 150, "Amount", True)]:
            p.t(x, y, lab, "serifb", 11, right=rt)
        y += 56
        for x in rows:
            p.t(150, y, x["qty"], "serif", 11); p.t(400, y, x["desc"], "serif", 11)
            p.t(1250, y, x["unit"], "serif", 11, right=True); p.t(W - 150, y, x["amount"], "serif", 11, right=True); y += 56
        y += 40; p.line(1050, y - 10, W - 150, y - 10, 2)
        for lab, k in [("Net total", "subtotal"), (f"VAT {f['rate']}%", "tax"), ("Amount payable", "total")]:
            p.t(1050, y, lab, "serifb" if k == "total" else "serif", 12); p.t(W - 150, y, f[k], "serifb" if k == "total" else "serif", 12, right=True); y += 54
    elif lay == "inv_mono":
        cx = W // 2; L, R = cx - 440, cx + 440
        p.t(cx, 150, company(r), "monob", 13, center=True); p.t(cx, 205, addr(r), "mono", 10, center=True)
        y = 300
        for lab, k in [("Invoice no", "inv_no"), ("Date", "inv_date"), ("Due", "due_date"), ("PO", "po_no")]:
            p.t(L, y, lab, "mono", 10); p.t(R, y, f[k], "mono", 10, right=True); y += 48
        y += 40
        for x, lab, rt in [(L, "Item", False), (R - 420, "Qty", False), (R - 190, "Price", True), (R, "Amount", True)]:
            p.t(x, y, lab, "monob", 10, right=rt)
        y += 54
        for x in rows:
            p.t(L, y, x["desc"][:18], "mono", 10); p.t(R - 420, y, x["qty"], "mono", 10)
            p.t(R - 190, y, x["unit"], "mono", 10, right=True); p.t(R, y, x["amount"], "mono", 10, right=True); y += 46
        y += 30
        for lab, k in [("Subtotal", "subtotal"), (f"Tax {f['rate']}%", "tax"), ("Total", "total")]:
            p.t(L, y, lab, "monob" if k == "total" else "mono", 10); p.t(R, y, f[k], "monob" if k == "total" else "mono", 10, right=True); y += 48
    else:
        p.t(150, 140, "Invoice", "verdb", 18); p.t(W - 150, 150, company(r), "verdb", 11, right=True)
        y = 260
        for lab, k in [("Bill no.", "inv_no"), ("Bill date", "inv_date"), ("Pay by", "due_date"), ("Customer PO", "po_no")]:
            p.t(150, y, lab, "verdb", 10); p.t(700, y, f[k], "verd", 10); p.line(150, y + 48, W - 150, y + 48, 1); y += 70
        p.t(150, 600, "Sold to " + person(r), "verd", 10)
        y = 720
        p.line(150, y - 10, W - 150, y - 10, 3)
        for x, lab, rt in [(150, "Item", False), (800, "Qty", False), (1250, "Rate", True), (W - 150, "Line total", True)]:
            p.t(x, y, lab, "verdb", 10, right=rt)
        y += 58
        for x in rows:
            p.t(150, y, x["desc"], "verd", 10); p.t(800, y, x["qty"], "verd", 10)
            p.t(1250, y, x["unit"], "verd", 10, right=True); p.t(W - 150, y, x["amount"], "verd", 10, right=True); y += 58
        y += 30; p.line(1000, y - 10, W - 150, y - 10, 2)
        for lab, k in [("Items total", "subtotal"), (f"Sales tax {f['rate']}%", "tax"), ("Balance due", "total")]:
            p.t(1000, y, lab, "verdb" if k == "total" else "verd", 10); p.t(W - 150, y, f[k], "verdb" if k == "total" else "verd", 10, right=True); y += 54


def degrade(im, tier, rng, nrng):
    w0, h0 = im.size
    if tier == "clean":
        return im, "png", {}
    if tier == "noise":
        im = im.filter(ImageFilter.GaussianBlur(0.6))
        a = np.asarray(im, dtype=np.float32) + nrng.normal(0, 12, (h0, w0))
        m = nrng.random((h0, w0)); a[m < 0.002] = 0; a[m > 0.998] = 255
        return Image.fromarray(np.clip(a, 0, 255).astype("uint8")), "png", {"sigma": 12}
    if tier == "skew_blur":
        ang = rng.choice([-1, 1]) * rng.uniform(1.5, 3.5)
        im = im.rotate(ang, resample=Image.BICUBIC, fillcolor=255).filter(ImageFilter.GaussianBlur(1.2))
        a = np.asarray(im, dtype=np.float32) + nrng.normal(0, 12, (h0, w0))
        return Image.fromarray(np.clip(a, 0, 255).astype("uint8")), "png", {"angle": round(ang, 2)}
    s = 100 / DPI
    im = im.resize((int(w0 * s), int(h0 * s)), Image.BILINEAR)
    a = np.asarray(im, dtype=np.float32) + nrng.normal(0, 6, (im.height, im.width))
    return Image.fromarray(np.clip(a, 0, 255).astype("uint8")), "jpg", {"quality": 60, "dpi": 100}


def generate(a):
    d = Path(a.dir); (d / "images").mkdir(parents=True, exist_ok=True)
    pages = []; n = 0
    for li, lay in enumerate(LAYOUTS):
        for ti, tier in enumerate(TIERS):
            for k in range(a.per_cell):
                sd = a.seed * 1000003 + li * 10007 + ti * 1009 + k
                r = random.Random(sd); nrng = np.random.default_rng(sd)
                f, rows = make_invoice(r, lay)
                p = Page(); draw(lay, p, r, f, rows)
                im, ext, par = degrade(p.im, tier, r, nrng)
                pid = f"i{n:04d}"; fn = f"images/{pid}_{lay}_{tier}.{ext}"
                im.save(d / fn, quality=par["quality"]) if ext == "jpg" else im.save(d / fn)
                pages.append({"id": pid, "file": fn, "layout": lay, "tier": tier, "params": par, "fields": f,
                              "rows": [{k2: x[k2] for k2 in ("qty", "unit", "amount")} for x in rows]})
                n += 1
    json.dump({"seed": a.seed, "per_cell": a.per_cell, "pages": pages}, open(d / "truth.json", "w"))
    print("invoices", n)


# ------------------------------------------------------------------ OCR with deskew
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


def ocr_one(args):
    d, pg = args
    im = Image.open(Path(d) / pg["file"]).convert("L")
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
    return pg["id"], {"skew_est": ang, "width": im.width, "words": words}


def ocr(a):
    d = Path(a.dir); T = json.load(open(d / "truth.json"))
    with Pool(max(1, (os.cpu_count() or 2) - 1)) as pool:
        res = dict(pool.map(ocr_one, [(str(d), pg) for pg in T["pages"]], chunksize=4))
    json.dump(res, open(d / "ocr.json", "w"))
    print("ocr pages", len(res))


# ------------------------------------------------------------------ extraction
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


LAB = {"inv_no": r"^(invoice number|reference|invoice no\.?|bill no\.?)", "inv_date": r"^(invoice date|issued|date|bill date)",
       "due_date": r"^(due date|payment due|due|pay by)", "po_no": r"^(po number|order ref|po|customer po)"}
SUBL = r"^(subtotal|net total|items total)\b"
TAXL = r"^(tax|vat|sales tax)\b"
TOTL = r"^(total due|total|amount payable|balance due)\b"
HDR1 = r"\b(unit|price|rate)\b"
HDR2 = r"(amount|qty|quantity|total)"
HASD = re.compile(r"\d")


def extract(rec):
    sc = rec["width"] / W
    rows = rows_of(rec["words"], sc)
    out = {k: None for k in ["inv_no", "inv_date", "due_date", "po_no", "rate", "subtotal", "tax", "total"]}
    conf = dict(out)
    # header block fields: first row matching, value is the words after the label
    for k, pat in LAB.items():
        for r in rows:
            m = re.match(pat, r["text"], re.I)
            if m:
                nl = len(m.group(0).split())
                ws = r["w"][nl:]
                if ws:
                    out[k] = " ".join(w["text"] for w in ws); conf[k] = cf(ws)
                break
    # table
    hi = None
    for i, r in enumerate(rows):
        if re.search(HDR1, r["text"], re.I) and re.search(HDR2, r["text"], re.I) and not re.match(SUBL, r["text"], re.I):
            hi = i; break
    lines = []
    ti = None
    if hi is not None:
        for j in range(hi + 1, len(rows)):
            if re.match(SUBL, rows[j]["text"], re.I):
                ti = j; break
            nums = [w for w in rows[j]["w"] if HASD.search(w["text"])]
            if nums:
                lines.append(nums)
    start = ti if ti is not None else len(rows)
    for j in range(start, len(rows)):
        t = rows[j]["text"]; ws = rows[j]["w"]
        vals = [w for w in ws if HASD.search(w["text"]) and "%" not in w["text"]]
        if re.match(SUBL, t, re.I) and out["subtotal"] is None:
            if vals: out["subtotal"] = vals[-1]["text"]; conf["subtotal"] = cf([vals[-1]])
        elif re.match(TAXL, t, re.I) and out["tax"] is None:
            m = re.search(r"(\d+(?:\.\d+)?)\s*%", t)
            if m:
                out["rate"] = m.group(1)
                pw = [w for w in ws if "%" in w["text"]] or [w for w in ws[:-1] if HASD.search(w["text"])]
                conf["rate"] = cf(pw)
            # a value to the right of the rate; a bare rate token is not the amount
            if vals and (len(vals) > 1 or not m):
                out["tax"] = vals[-1]["text"]; conf["tax"] = cf([vals[-1]])
            elif vals and m and vals[-1]["text"].replace("$", "") != m.group(1):
                out["tax"] = vals[-1]["text"]; conf["tax"] = cf([vals[-1]])
        elif re.match(TOTL, t, re.I) and out["total"] is None:
            if vals: out["total"] = vals[-1]["text"]; conf["total"] = cf([vals[-1]])
    prow = []
    for nums in lines:
        d = {"qty": None, "unit": None, "amount": None}; c = {"qty": None, "unit": None, "amount": None}
        last = nums[-3:]
        names = ["qty", "unit", "amount"][3 - len(last):]
        for nm, w in zip(names, last):
            d[nm] = w["text"]; c[nm] = cf([w])
        prow.append((d, c))
    return out, conf, prow


# ------------------------------------------------------------------ rules
MONEY = re.compile(r"^\$?\d{1,3}(,\d{3})*\.\d{2}$")


def cents(s):
    if s is None: return None
    t = s.replace("$", "").replace(",", "")
    return int(round(float(t) * 100)) if re.match(r"^\d+(\.\d+)?$", t) else None


def pdate(s, fmt):
    if s is None: return None
    try:
        d = datetime.strptime(s, fmt).date()
    except Exception:
        return None
    return d if 2024 <= d.year <= 2027 else None


def run_rules(lay, f, rws):
    """Return dict field_key -> list of rule names that fired and implicate it."""
    c = CFG[lay]; fire = {}
    def add(rule, keys):
        for k in keys: fire.setdefault(k, []).append(rule)
    for k in ("subtotal", "tax", "total"):
        if f[k] is not None and not MONEY.match(f[k]): add("F_amount", [k])
    for i, d in enumerate(rws):
        for nm in ("unit", "amount"):
            if d[nm] is not None and not MONEY.match(d[nm]): add("F_amount", [f"r{i}_{nm}"])
        if d["qty"] is not None and not re.match(r"^\d{1,2}$", d["qty"]): add("F_qty", [f"r{i}_qty"])
    pat = {"inv_no": re.escape(c["inv"]) + r"\d{%d}$" % c["invn"], "po_no": re.escape(c["po"]) + r"\d{%d}$" % c["pon"]}
    for k in ("inv_no", "po_no"):
        if f[k] is not None and not re.match("^" + pat[k], f[k]): add("F_id", [k])
    d0, d1 = pdate(f["inv_date"], c["dfmt"]), pdate(f["due_date"], c["dfmt"])
    if f["inv_date"] is not None and d0 is None: add("F_date", ["inv_date"])
    if f["due_date"] is not None and d1 is None: add("F_date", ["due_date"])
    if d0 and d1 and not (0 <= (d1 - d0).days <= 90): add("F_due", ["inv_date", "due_date"])
    for i, d in enumerate(rws):
        q = int(d["qty"]) if d["qty"] and d["qty"].isdigit() else None
        u, am = cents(d["unit"]), cents(d["amount"])
        if q is not None and u is not None and am is not None and q * u != am:
            add("M_line", [f"r{i}_qty", f"r{i}_unit", f"r{i}_amount"])
    am_all = [cents(d["amount"]) for d in rws]
    sub, tax, tot = cents(f["subtotal"]), cents(f["tax"]), cents(f["total"])
    if rws and sub is not None and all(x is not None for x in am_all) and sum(am_all) != sub:
        add("M_sum", [f"r{i}_amount" for i in range(len(rws))] + ["subtotal"])
    if sub is not None and tax is not None and tot is not None and sub + tax != tot:
        add("M_total", ["subtotal", "tax", "total"])
    try:
        rate = float(f["rate"]) if f["rate"] is not None else None
    except ValueError:
        rate = None
    if sub is not None and tax is not None and rate is not None and abs(int(round(sub * rate / 100)) - tax) > 5:
        add("M_rate", ["subtotal", "tax", "rate"])
    return fire


RULES = ["F_amount", "F_qty", "F_id", "F_date", "F_due", "M_line", "M_sum", "M_total", "M_rate"]
KIND = {"inv_no": "id", "po_no": "id", "inv_date": "date", "due_date": "date", "rate": "rate", "qty": "qty",
        "unit": "amount", "amount": "amount", "subtotal": "amount", "tax": "amount", "total": "amount"}
FNAME = {"inv_no": "invoice number", "po_no": "po number", "inv_date": "invoice date", "due_date": "due date", "rate": "tax rate", "qty": "line qty",
         "unit": "unit price", "amount": "line amount", "subtotal": "subtotal", "tax": "tax", "total": "total"}


def norm(k, s):
    if s is None: return None
    return s.replace("$", "") if KIND[k] == "amount" else s


def etype(t, o):
    if t == o: return "same"
    if len(o) == len(t):
        return "digit for digit" if all(x == y or (x.isdigit() and y.isdigit()) for x, y in zip(t, o)) else "other substitution"
    if len(o) < len(t): return "deletion"
    return "insertion"


def score_pages(a):
    d = Path(a.dir)
    T = json.load(open(d / "truth.json")); O = json.load(open(d / "ocr.json"))
    frows, irows = [], []
    for pg in T["pages"]:
        rec = O[pg["id"]]
        f, cnf, prow = extract(rec)
        rws = [x[0] for x in prow]
        fire = run_rules(pg["layout"], f, rws)
        entries = []  # (key, name, truth, ocr, conf)
        for k, v in pg["fields"].items():
            entries.append((k, k, v, f[k], cnf[k]))
        nt = len(pg["rows"])
        for i in range(max(nt, len(prow))):
            for nm in ("qty", "unit", "amount"):
                tv = pg["rows"][i][nm] if i < nt else None
                ov, cv = (prow[i][0][nm], prow[i][1][nm]) if i < len(prow) else (None, None)
                if tv is None:  # extra extracted row, no truth
                    continue
                entries.append((f"r{i}_{nm}", nm, tv, ov, cv))
        row_mismatch = len(prow) != nt
        nwrong = nmiss = 0; fl_rule = fl_c90 = fl_c95 = False
        for key, nm, tv, ov, cv in entries:
            if ov is None: st = "missing"
            elif norm(nm, ov) == norm(nm, tv): st = "ok"
            else: st = "wrong"
            rl = fire.get(key, [])
            r_fl = bool(rl) or st == "missing"
            frows.append({"inv": pg["id"], "layout": pg["layout"], "tier": pg["tier"], "key": key, "field": nm, "kind": KIND[nm],
                          "truth": tv, "ocr": ov if ov is not None else "", "conf": cv if cv is not None else "", "status": st,
                          "rules": "|".join(sorted(set(rl))), "rule_flag": int(bool(rl)),
                          "c90": int(cv is not None and cv < 90), "c95": int(cv is not None and cv < 95),
                          "etype": etype(norm(nm, tv), norm(nm, ov)) if st == "wrong" else ""})
            nwrong += st == "wrong"; nmiss += st == "missing"
        # extra rows are a structure error even though they have no truth field
        any_rule = bool(fire) or row_mismatch and False
        irows.append({"inv": pg["id"], "layout": pg["layout"], "tier": pg["tier"], "fields": len(entries), "wrong": nwrong, "missing": nmiss,
                      "row_count_mismatch": int(row_mismatch), "rule_fired": int(bool(fire) or nmiss > 0), "rules": "|".join(sorted({x for v in fire.values() for x in v}))})
    with open(d / "fields.csv", "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(frows[0].keys())); w.writeheader(); w.writerows(frows)
    # per invoice c90/c95 flags
    byinv = {}
    for r in frows:
        z = byinv.setdefault(r["inv"], {"c90": 0, "c95": 0, "minc": 101})
        z["c90"] |= r["c90"]; z["c95"] |= r["c95"]
        if r["conf"] != "": z["minc"] = min(z["minc"], int(r["conf"]))
    for r in irows:
        r["c90_any"] = byinv[r["inv"]]["c90"]; r["c95_any"] = byinv[r["inv"]]["c95"]; r["min_conf"] = byinv[r["inv"]]["minc"]
    with open(d / "invoices.csv", "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(irows[0].keys())); w.writeheader(); w.writerows(irows)
    res = analyse(frows, irows, T)
    json.dump(res, open(d / "results.json", "w"), indent=1)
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


def analyse(frows, irows, T):
    wrong = [r for r in frows if r["status"] == "wrong"]
    ok = [r for r in frows if r["status"] == "ok"]
    miss = [r for r in frows if r["status"] == "missing"]
    res = {"seed": T["seed"], "per_cell": T["per_cell"], "invoices": len(irows), "fields": len(frows),
           "ok": len(ok), "wrong": len(wrong), "missing": len(miss)}
    preds = {"rules": f_rule, "conf90": f_c90, "conf95": f_c95, "rules_or_conf90": lambda r: f_rule(r) or f_c90(r),
             "rules_or_conf95": lambda r: f_rule(r) or f_c95(r), "rules_only90": lambda r: f_rule(r) and not f_c90(r),
             "conf90_only": lambda r: f_c90(r) and not f_rule(r), "neither90": lambda r: not f_rule(r) and not f_c90(r),
             "both90": lambda r: f_rule(r) and f_c90(r)}
    res["wrong_fields_caught"] = {k: rate_block(wrong, p) for k, p in preds.items()}
    res["correct_fields_flagged"] = {k: rate_block(ok, p) for k, p in preds.items() if k in ("rules", "conf90", "conf95", "rules_or_conf90", "rules_or_conf95")}
    # by kind, field, tier, layout, etype
    def split(key):
        out = {}
        for v in sorted({r[key] for r in frows}):
            w = [r for r in wrong if r[key] == v]; o = [r for r in ok if r[key] == v]; m = [r for r in miss if r[key] == v]
            out[v] = {"ok": len(o), "wrong": len(w), "missing": len(m),
                      "wrong_rate": pct(len(w), len(w) + len(o)),
                      "caught": {k: rate_block(w, preds[k]) for k in ("rules", "conf90", "rules_or_conf90", "neither90")},
                      "correct_flagged": {k: rate_block(o, preds[k]) for k in ("rules", "conf90", "rules_or_conf90")}}
        return out
    for key in ("kind", "field", "tier", "layout", "etype"):
        res["by_" + key] = split(key) if key != "etype" else {v: {"wrong": sum(1 for r in wrong if r["etype"] == v),
                       "caught": {k: rate_block([r for r in wrong if r["etype"] == v], preds[k]) for k in ("rules", "conf90", "rules_or_conf90", "neither90")}}
                       for v in sorted({r["etype"] for r in wrong})}
    # per rule: wrong fields it flags, and how many only it flags
    byrule = {}
    for rl in RULES:
        has = lambda r, rl=rl: rl in r["rules"].split("|")
        only = lambda r, rl=rl: r["rules"] == rl
        byrule[rl] = {"wrong_flagged": rate_block(wrong, has), "wrong_flagged_only_by_this_rule": rate_block(wrong, only),
                      "correct_fields_flagged": rate_block(ok, has), "kinds_flagged": {}}
        for kd in sorted({r["kind"] for r in wrong}):
            b = rate_block([r for r in wrong if r["kind"] == kd], has)
            if b["k"]: byrule[rl]["kinds_flagged"][kd] = b["k"]
    res["by_rule"] = byrule
    math_only = lambda r: any(x.startswith("M_") for x in r["rules"].split("|"))
    fmt_only = lambda r: any(x.startswith("F_") for x in r["rules"].split("|"))
    res["math_vs_format"] = {"math": rate_block(wrong, math_only), "format": rate_block(wrong, fmt_only),
                             "math_only": rate_block(wrong, lambda r: math_only(r) and not fmt_only(r)),
                             "format_only": rate_block(wrong, lambda r: fmt_only(r) and not math_only(r)), "both": rate_block(wrong, lambda r: fmt_only(r) and math_only(r))}
    # invoice level
    bad = [r for r in irows if r["wrong"] + r["missing"] > 0 or r["row_count_mismatch"]]
    good = [r for r in irows if r not in bad]
    wr_inv = [r for r in irows if r["wrong"] > 0]
    def ib(rows, p): return rate_block(rows, p)
    ip = {"rules": lambda r: r["rule_fired"] == 1, "conf90": lambda r: r["c90_any"] == 1, "conf95": lambda r: r["c95_any"] == 1,
          "rules_or_conf90": lambda r: r["rule_fired"] == 1 or r["c90_any"] == 1, "rules_or_conf95": lambda r: r["rule_fired"] == 1 or r["c95_any"] == 1,
          "neither90": lambda r: r["rule_fired"] == 0 and r["c90_any"] == 0}
    res["invoice_level"] = {"invoices_with_any_error": {"k": len(bad), "n": len(irows), "pct": pct(len(bad), len(irows)), "wilson": wilson(len(bad), len(irows))},
                            "invoices_with_a_wrong_value": {"k": len(wr_inv), "n": len(irows), "pct": pct(len(wr_inv), len(irows))},
                            "error_invoices_flagged": {k: ib(bad, p) for k, p in ip.items()},
                            "correct_invoices_flagged": {k: ib(good, p) for k, p in ip.items()},
                            "by_tier": {t: {"n_bad": sum(1 for r in bad if r["tier"] == t), "n_good": sum(1 for r in good if r["tier"] == t),
                                            "bad_flagged_rules": ib([r for r in bad if r["tier"] == t], ip["rules"]), "bad_flagged_conf90": ib([r for r in bad if r["tier"] == t], ip["conf90"]),
                                            "bad_flagged_either": ib([r for r in bad if r["tier"] == t], ip["rules_or_conf90"]),
                                            "good_flagged_rules": ib([r for r in good if r["tier"] == t], ip["rules"]), "good_flagged_conf90": ib([r for r in good if r["tier"] == t], ip["conf90"])} for t in TIERS}}
    sweep = []
    for T in [0, 50, 60, 70, 80, 85, 90, 93, 95]:
        fc = lambda r, T=T: r["conf"] != "" and int(r["conf"]) < T
        ic = lambda r, T=T: r["min_conf"] < T
        sweep.append({"cutoff": T,
                      "wrong_fields_caught_cutoff_only": rate_block(wrong, fc), "wrong_fields_caught_rules_or_cutoff": rate_block(wrong, lambda r, fc=fc: f_rule(r) or fc(r)),
                      "correct_fields_flagged_cutoff_only": rate_block(ok, fc), "correct_fields_flagged_rules_or_cutoff": rate_block(ok, lambda r, fc=fc: f_rule(r) or fc(r)),
                      "error_invoices_flagged_cutoff_only": rate_block(bad, ic), "error_invoices_flagged_rules_or_cutoff": rate_block(bad, lambda r, ic=ic: r["rule_fired"] == 1 or ic(r)),
                      "correct_invoices_flagged_cutoff_only": rate_block(good, ic), "correct_invoices_flagged_rules_or_cutoff": rate_block(good, lambda r, ic=ic: r["rule_fired"] == 1 or ic(r))})
    res["sweep"] = sweep
    res["slipped_through_rules_and_conf90"] = [{k: r[k] for k in ("inv", "layout", "tier", "field", "truth", "ocr", "conf", "etype")} for r in wrong if not (f_rule(r) or f_c90(r))]
    res["invoice_level"]["row_count_mismatch"] = sum(r["row_count_mismatch"] for r in irows)
    # bootstrap by invoice for headline field-level rates
    invs = sorted({r["inv"] for r in frows}); idx = {v: i for i, v in enumerate(invs)}
    A = {k: np.zeros(len(invs)) for k in ("w", "w_rules", "w_c90", "w_c95", "w_either90", "w_neither90", "ok", "ok_rules", "ok_c90", "ok_either90")}
    for r in frows:
        i = idx[r["inv"]]
        if r["status"] == "wrong":
            A["w"][i] += 1; A["w_rules"][i] += f_rule(r); A["w_c90"][i] += f_c90(r); A["w_c95"][i] += f_c95(r)
            A["w_either90"][i] += f_rule(r) or f_c90(r); A["w_neither90"][i] += not (f_rule(r) or f_c90(r))
        elif r["status"] == "ok":
            A["ok"][i] += 1; A["ok_rules"][i] += f_rule(r); A["ok_c90"][i] += f_c90(r); A["ok_either90"][i] += f_rule(r) or f_c90(r)
    rng = np.random.default_rng(7); boots = {}
    for _ in range(1000):
        s = rng.integers(0, len(invs), len(invs))
        for num, den in [("w_rules", "w"), ("w_c90", "w"), ("w_c95", "w"), ("w_either90", "w"), ("w_neither90", "w"), ("ok_rules", "ok"), ("ok_c90", "ok"), ("ok_either90", "ok")]:
            dd = A[den][s].sum()
            if dd: boots.setdefault(num, []).append(100 * A[num][s].sum() / dd)
    res["bootstrap_95"] = {k: [round(float(np.percentile(v, 2.5)), 2), round(float(np.percentile(v, 97.5)), 2)] for k, v in boots.items()}
    wc = res["wrong_fields_caught"]; cc = res["correct_fields_flagged"]
    res["headline"] = {"wrong_present": len(wrong), "missing": len(miss), "fields": len(frows), "wrong_rate_pct": pct(len(wrong), len(wrong) + len(ok)),
                       "caught_by_rules_pct": wc["rules"]["pct"], "caught_by_conf90_pct": wc["conf90"]["pct"], "caught_by_conf95_pct": wc["conf95"]["pct"],
                       "caught_by_either90_pct": wc["rules_or_conf90"]["pct"], "neither90_pct": wc["neither90"]["pct"],
                       "correct_flagged_rules_pct": cc["rules"]["pct"], "correct_flagged_conf90_pct": cc["conf90"]["pct"], "correct_flagged_either90_pct": cc["rules_or_conf90"]["pct"],
                       "bootstrap": res["bootstrap_95"]}
    return res


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["generate", "ocr", "score", "all"]); ap.add_argument("dir")
    ap.add_argument("--seed", type=int, default=2026); ap.add_argument("--per-cell", type=int, default=30)
    a = ap.parse_args()
    if a.cmd in ("generate", "all"): generate(a)
    if a.cmd in ("ocr", "all"): ocr(a)
    if a.cmd in ("score", "all"): score_pages(a)


if __name__ == "__main__":
    main()

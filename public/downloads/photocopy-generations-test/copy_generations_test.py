#!/usr/bin/env python3
"""Copy-of-a-copy OCR test (generated pages, Tesseract).

Generates a one-page document (body paragraph, fine print, a transaction table),
then simulates photocopying it again and again: each generation takes the previous
output, blurs it, thresholds it like a copier does, adds toner specks and dropout,
re-scans it with a little noise, and applies a small cumulative tilt and shift.
Three copier settings (light, normal, dark) change the threshold and dropout.

This is a software model of a copier, NOT a real photocopier. All text is random.

Usage:
  python3 copy_generations_test.py run   OUTDIR --seed 2026 --n 30
  python3 copy_generations_test.py score OUTDIR

Requires: tesseract 5.x on PATH, numpy, opencv-python, Pillow.
"""
import argparse, csv, json, math, os, random, re, subprocess, tempfile, zlib
from collections import Counter
from multiprocessing import Pool
from pathlib import Path

import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont

ARIAL = "/System/Library/Fonts/Supplemental/Arial.ttf"
TIMES = "/System/Library/Fonts/Supplemental/Times New Roman.ttf"
W, H = 1700, 2200                      # 200 DPI letter page
GENERATIONS = [0, 1, 2, 3, 4, 5, 6, 8, 10]
SETTINGS = {                           # threshold on 0-255 gray, toner dropout probability on ink pixels
    "light": {"thr": 120, "drop": 0.020},
    "normal": {"thr": 140, "drop": 0.008},
    "dark": {"thr": 165, "drop": 0.004},
}

BODY = ("account balance branch payment review monthly notice office customer record update service "
        "history transfer deposit statement receive request message detail period summary current "
        "previous amount credit limit rate fee charge report contact address phone number reference "
        "agreement terms policy copy original signed dated stamp letter file packet document total").split()
FINE = ("pursuant hereto subject modification without liability herein thereof notwithstanding "
        "arbitration governed jurisdiction successors assigns remedies waiver severability amendment "
        "disclosure compliance obligations warranties indemnify covenant schedule exhibit provisions").split()
MERCH = ("HARBOR MILL GROCER FUEL DEPOT CITY WATER POWER LINE TRANSIT MARKET CAFE PHARMACY RENT "
         "INSURANCE PAYROLL TRANSFER HARDWARE BOOKS CLINIC PARKING").split()

# ---------------------------------------------------------------- generation
def money(rng, lo=5, hi=9000):
    v = round(rng.uniform(lo, hi), 2)
    return f"{v:,.2f}"

def make_page(rng):
    body = [" ".join(rng.choice(BODY) for _ in range(rng.randint(9, 12))) for _ in range(9)]
    fine = [" ".join(rng.choice(FINE) for _ in range(rng.randint(12, 15))) for _ in range(5)]
    rows = []
    for i in range(16):
        d = f"{rng.randint(1, 12):02d}/{rng.randint(1, 28):02d}"
        desc = " ".join(rng.sample(MERCH, 2))
        rows.append((d, desc, money(rng), money(rng, 100, 99000)))
    return {"body": body, "fine": fine, "rows": rows}

def render(page, rng):
    img = Image.new("L", (W, H), 255)
    d = ImageDraw.Draw(img)
    f_body = ImageFont.truetype(ARIAL, 28)          # about 10 pt at 200 DPI
    f_fine = ImageFont.truetype(TIMES, 19)          # about 7 pt
    f_head = ImageFont.truetype(ARIAL, 40)
    d.text((120, 100), "ACCOUNT NOTICE", font=f_head, fill=0)
    y = 190
    for ln in page["body"]:
        d.text((120, y), ln, font=f_body, fill=0)
        y += 46
    y += 30
    d.text((120, y), "DATE", font=f_body, fill=0); d.text((300, y), "DESCRIPTION", font=f_body, fill=0)
    d.text((1000, y), "AMOUNT", font=f_body, fill=0); d.text((1350, y), "BALANCE", font=f_body, fill=0)
    y += 50
    for dt, desc, amt, bal in page["rows"]:
        d.text((120, y), dt, font=f_body, fill=0)
        d.text((300, y), desc, font=f_body, fill=0)
        d.text((1000, y), amt, font=f_body, fill=0)
        d.text((1350, y), bal, font=f_body, fill=0)
        y += 46
    y += 60
    for ln in page["fine"]:
        d.text((120, y), ln, font=f_fine, fill=0)
        y += 30
    return np.array(img)

# ---------------------------------------------------------------- one copy generation
def copy_once(a, setting, rng, nrng):
    s = SETTINGS[setting]
    h, w = a.shape
    # tilt and shift (cumulative because each copy uses the previous output)
    M = cv2.getRotationMatrix2D((w / 2, h / 2), rng.uniform(-0.12, 0.12), 1.0)
    M[0, 2] += rng.uniform(-2, 2)
    M[1, 2] += rng.uniform(-2, 2)
    a = cv2.warpAffine(a, M, (w, h), borderMode=cv2.BORDER_CONSTANT, borderValue=255)
    # optical blur, then the copier's black or white decision
    g = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 0.9)
    ink = g < s["thr"]
    # toner dropout inside ink, specks on paper
    ink &= nrng.random(ink.shape) > s["drop"]
    ink |= nrng.random(ink.shape) < 2e-4
    out = np.where(ink, 0, 255).astype(np.float32)
    # the next scan: soft edges, noise, paper tone
    out = cv2.GaussianBlur(out, (0, 0), 0.6)
    out = out * 0.96 + nrng.normal(0, 3, out.shape)
    return np.clip(out, 0, 255).astype(np.uint8)

# ---------------------------------------------------------------- reading and scoring
AMT = re.compile(r"^\d{1,3}(?:,\d{3})*\.\d\d$")

def read(img):
    with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as f:
        p = f.name
    cv2.imwrite(p, img)
    out = subprocess.run(["tesseract", p, "stdout", "--psm", "6", "-l", "eng"], capture_output=True, text=True).stdout
    os.unlink(p)
    return out

def tokens(text):
    return [t for t in text.split()]

def recall(truth, found):
    """Share of truth items (multiset) present exactly in found."""
    ct, cf = Counter(truth), Counter(found)
    hit = sum(min(n, cf[k]) for k, n in ct.items())
    return hit, sum(ct.values())

def score_text(page, text):
    toks = tokens(text)
    words = [re.sub(r"[^a-z]", "", t.lower()) for t in toks]
    words = [w for w in words if w]
    body_t = [w for ln in page["body"] for w in ln.split()]
    fine_t = [w for ln in page["fine"] for w in ln.split()]
    amt_t = [a for r in page["rows"] for a in (r[2], r[3])]
    amt_f = [t for t in toks if AMT.match(t)]
    bh, bn = recall(body_t, words)
    fh, fn = recall(fine_t, words)
    ah, an = recall(amt_t, amt_f)
    line_digits = [re.sub(r"\D", "", ln) for ln in text.splitlines()]
    dig_hit = sum(1 for a in amt_t if any(re.sub(r"\D", "", a) in ld for ld in line_digits))
    # amount-shaped tokens not in the truth, counted only when the integer part has 3+ digits or a comma
    # (this leaves out dates such as 06/28 misread as 06.28)
    extra = sum(n for tok, n in (Counter(amt_f) - Counter(amt_t)).items()
                if len(tok.split(".")[0].replace(",", "")) >= 3 or "," in tok)
    return {"body_hit": bh, "body_n": bn, "fine_hit": fh, "fine_n": fn, "amt_hit": ah, "amt_n": an, "amt_digits_hit": dig_hit, "amt_extra": extra}

def work(args):
    seed, idx, setting = args
    rng = random.Random(f"{seed}-{idx}")
    page = make_page(rng)
    cur = render(page, rng)
    crng = random.Random(f"{seed}-{idx}-{setting}")
    nrng = np.random.default_rng(zlib.crc32(f"{seed}-{idx}-{setting}".encode()))
    out = []
    for g in range(0, max(GENERATIONS) + 1):
        if g > 0:
            cur = copy_once(cur, setting, crng, nrng)
        if g in GENERATIONS:
            r = score_text(page, read(cur))
            r.update({"seed": seed, "idx": idx, "setting": setting, "gen": g})
            out.append(r)
    return out

def run(outdir, seed, n):
    out = Path(outdir)
    out.mkdir(parents=True, exist_ok=True)
    jobs = [(seed, i, s) for i in range(n) for s in SETTINGS]
    with Pool(max(1, (os.cpu_count() or 2) - 1)) as pool:
        res = pool.map(work, jobs, chunksize=1)
    rows = [r for chunk in res for r in chunk]
    json.dump(rows, open(out / f"results_seed{seed}.json", "w"))
    print("wrote", len(rows), "rows")

def wilson(k, n, z=1.96):
    if n == 0:
        return (0.0, 0.0)
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return (100 * (c - h), 100 * (c + h))

def score(outdir):
    rows = []
    for p in sorted(Path(outdir).glob("results_seed*.json")):
        rows += json.load(open(p))
    summary = {}
    for s in SETTINGS:
        for g in GENERATIONS:
            sub = [r for r in rows if r["setting"] == s and r["gen"] == g]
            agg = {k: sum(r[k] for r in sub) for k in ("body_hit", "body_n", "fine_hit", "fine_n", "amt_hit", "amt_n", "amt_digits_hit", "amt_extra")}
            agg["pages"] = len(sub)
            summary[f"{s}|{g}"] = agg
    json.dump(summary, open(Path(outdir) / "summary.json", "w"), indent=1)
    with open(Path(outdir) / "per_page.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    print("setting  gen  pages | body% | fine% | amounts exact% | amount digits survive% | wrong amount tokens")
    for s in SETTINGS:
        for g in GENERATIONS:
            a = summary[f"{s}|{g}"]
            print(f"{s:7} {g:3} {a['pages']:5} | {100*a['body_hit']/a['body_n']:5.1f} | {100*a['fine_hit']/a['fine_n']:5.1f}"
                  f" | {100*a['amt_hit']/a['amt_n']:5.1f} | {100*a['amt_digits_hit']/a['amt_n']:5.1f} | {a['amt_extra']}")

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["run", "score", "sample"])
    ap.add_argument("outdir", nargs="?", default="out")
    ap.add_argument("--seed", type=int, default=2026)
    ap.add_argument("--n", type=int, default=30)
    a = ap.parse_args()
    if a.cmd == "run":
        run(a.outdir, a.seed, a.n)
    elif a.cmd == "score":
        score(a.outdir)
    else:  # write one example page at each generation for each setting
        Path(a.outdir).mkdir(parents=True, exist_ok=True)
        for s in SETTINGS:
            rng = random.Random("sample"); page = make_page(rng); cur = render(page, rng)
            crng = random.Random(f"sample-{s}"); nrng = np.random.default_rng(1)
            for g in range(0, max(GENERATIONS) + 1):
                if g > 0:
                    cur = copy_once(cur, s, crng, nrng)
                if g in GENERATIONS:
                    cv2.imwrite(str(Path(a.outdir) / f"sample_{s}_gen{g}.png"), cur)

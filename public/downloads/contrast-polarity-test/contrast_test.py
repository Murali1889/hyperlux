#!/usr/bin/env python3
"""Contrast and polarity OCR test (generated panels, Tesseract).

Renders a small form panel (a header row and six label/amount rows) with chosen
text and background colors, then reads it with Tesseract. Four families:

  gray_dark   gray text on a white background (text gray 0..200)
  gray_light  white text on a gray or black background (background gray 0..160)
  color_dark  darker colored text on a lighter colored background at a target WCAG contrast ratio
  color_light lighter colored text on a darker colored background at a target WCAG contrast ratio
  color_dark_clean, color_light_clean  the same colors with no noise and no JPEG (control)
  mixed       a normal black-on-white page whose header row is a reversed band at a target ratio

Reads: as_is (the image straight to Tesseract), polarity (background found from the image
border, inverted if dark), adaptive (adaptive threshold, then the same polarity rule).
On mixed pages: as_is, whole_invert (always invert everything), band_fix (invert only rows
whose median is much darker than the page).

All text is random. Usage:
  python3 contrast_test.py run   OUTDIR --seed 2026 --n 25
  python3 contrast_test.py score OUTDIR
Requires tesseract 5.x, numpy, opencv-python, Pillow.
"""
import argparse, csv, json, math, os, random, re, subprocess, tempfile, zlib, colorsys
from collections import Counter
from multiprocessing import Pool
from pathlib import Path

import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont

ARIAL = "/System/Library/Fonts/Supplemental/Arial.ttf"
PW, PH = 1400, 560

WORDS = ("account balance branch payment review monthly notice office customer record update service history "
         "transfer deposit statement receive request message detail period summary current previous amount credit "
         "limit rate fee charge report contact address phone number reference agreement terms policy copy original "
         "signed dated stamp letter file packet document total").split()
HEAD = "NAME ITEM DATE TYPE CODE UNIT BASE PLAN TIER ZONE".split()

GRAY_FG = [0, 70, 110, 140, 170, 200]          # gray text on white
GRAY_BG = [0, 30, 60, 100, 130, 160]           # white text on gray background
RATIOS = [1.5, 2.0, 3.0, 4.5, 7.0, 12.0]       # colored panels
MIXED_RATIOS = [2.0, 3.0, 4.5, 7.0, 12.0]

# ---------------------------------------------------------------- color math
def lin(c):
    c = c / 255.0
    return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4

def lum(rgb):
    r, g, b = rgb
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)

def ratio(a, b):
    la, lb = lum(a), lum(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)

def hsv(h, s, v):
    r, g, b = colorsys.hsv_to_rgb(h, s, v)
    return (int(round(r * 255)), int(round(g * 255)), int(round(b * 255)))

def make_pair(rng, target, dark_text):
    """Random colored background, then a random-hue text color scaled to hit the target ratio."""
    for _ in range(200):
        bh, fh = rng.random(), rng.random()
        if dark_text:
            bg = hsv(bh, rng.uniform(0.15, 0.7), rng.uniform(0.6, 1.0))
        else:
            bg = hsv(bh, rng.uniform(0.3, 0.9), rng.uniform(0.1, 0.55))
        fs = rng.uniform(0.2, 0.9)
        lo, hi = 0.0, 1.0           # search the text color's value channel
        best = None
        for _i in range(40):
            mid = (lo + hi) / 2
            fg = hsv(fh, fs, mid)
            r = ratio(fg, bg)
            best = (fg, r)
            # dark text: lower value raises the ratio; light text: higher value raises the ratio
            if (r < target) == dark_text:
                hi = mid
            else:
                lo = mid
        fg, r = best
        if abs(r - target) / target < 0.04 and ((lum(fg) < lum(bg)) == dark_text):
            return fg, bg, r
    return None

# ---------------------------------------------------------------- rendering
def make_content(rng):
    head = rng.sample(HEAD, 3)
    rows = []
    for _ in range(6):
        label = " ".join(rng.sample(WORDS, 2))
        amt = f"{rng.uniform(100, 99999):,.2f}"
        rows.append((label, amt))
    return {"head": head, "rows": rows}

def render(content, fg, bg, head_fg=None, head_bg=None):
    img = Image.new("RGB", (PW, PH), bg)
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(ARIAL, 30)
    fh = ImageFont.truetype(ARIAL, 32)
    if head_bg is not None:
        d.rectangle([0, 0, PW, 80], fill=head_bg)
    hf = head_fg if head_fg is not None else fg
    xs = [90, 560, 1000]
    for x, w in zip(xs, content["head"]):
        d.text((x, 22), w, font=fh, fill=hf)
    y = 130
    for label, amt in content["rows"]:
        d.text((90, y), label, font=f, fill=fg)
        d.text((1000, y), amt, font=f, fill=fg)
        y += 62
    return np.array(img)

def finish(a, nrng):
    a = a.astype(np.float32) + nrng.normal(0, 2, a.shape)
    a = np.clip(a, 0, 255).astype(np.uint8)
    ok, buf = cv2.imencode(".jpg", cv2.cvtColor(a, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 92])
    return cv2.imdecode(buf, cv2.IMREAD_COLOR)   # BGR

# ---------------------------------------------------------------- reads
def tess(img):
    with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as f:
        p = f.name
    cv2.imwrite(p, img)
    out = subprocess.run(["tesseract", p, "stdout", "--psm", "6", "-l", "eng"], capture_output=True, text=True).stdout
    os.unlink(p)
    return out

def border_dark(gray):
    ring = np.concatenate([gray[:8, :].ravel(), gray[-8:, :].ravel(), gray[:, :8].ravel(), gray[:, -8:].ravel()])
    return np.median(ring) < 128

def polarity(img):
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    return 255 - g if border_dark(g) else g

def adaptive(img):
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    t = cv2.adaptiveThreshold(g, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 41, 12)
    return 255 - t if border_dark(g) else t

def whole_invert(img):
    return 255 - cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

def band_fix(img):
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    page = np.median(g)
    rowmed = np.median(g, axis=1)
    dark = rowmed < page - 25
    out = g.copy()
    h = len(dark)
    i = 0
    while i < h:
        if dark[i]:
            j = i
            while j < h and dark[j]:
                j += 1
            if j - i >= 20:
                out[i:j, :] = 255 - out[i:j, :]
            i = j
        else:
            i += 1
    return out

# ---------------------------------------------------------------- scoring
AMT = re.compile(r"^\d{1,3}(?:,\d{3})*\.\d\d$")

def recall(truth, found):
    ct, cf = Counter(truth), Counter(found)
    return sum(min(n, cf[k]) for k, n in ct.items()), sum(ct.values())

def score_text(content, text):
    toks = text.split()
    words = [re.sub(r"[^a-z]", "", t.lower()) for t in toks]
    words = [w for w in words if w]
    head_t = [w.lower() for w in content["head"]]
    label_t = [w for lab, _ in content["rows"] for w in lab.split()]
    amt_t = [a for _, a in content["rows"]]
    amt_f = [t for t in toks if AMT.match(t)]
    hh, hn = recall(head_t, words)
    lh, ln = recall(label_t, words)
    ah, an = recall(amt_t, amt_f)
    return {"head_hit": hh, "head_n": hn, "label_hit": lh, "label_n": ln, "amt_hit": ah, "amt_n": an}

def conditions():
    c = []
    for g in GRAY_FG:
        c.append(("gray_dark", g))
    for g in GRAY_BG:
        c.append(("gray_light", g))
    for r in RATIOS:
        c.append(("color_dark", r))
        c.append(("color_light", r))
    for r in RATIOS:
        c.append(("color_dark_clean", r))     # same colors, no noise and no JPEG (control)
        c.append(("color_light_clean", r))
    for r in MIXED_RATIOS:
        c.append(("mixed", r))
    return c

def work(args):
    seed, idx = args
    rng = random.Random(f"{seed}-{idx}")
    content = make_content(rng)
    out = []
    for fam, par in conditions():
        crng = random.Random(f"{seed}-{idx}-{fam}-{par}")
        nrng = np.random.default_rng(zlib.crc32(f"{seed}-{idx}-{fam}-{par}".encode()))
        if fam == "gray_dark":
            fg, bg, act = (par,) * 3, (255, 255, 255), None
            arr = render(content, fg, bg)
        elif fam == "gray_light":
            fg, bg, act = (255, 255, 255), (par,) * 3, None
            arr = render(content, fg, bg)
        elif fam.startswith("color_"):
            pair = make_pair(random.Random(f"{seed}-{idx}-{fam.replace('_clean', '')}-{par}"), par, fam.startswith("color_dark"))
            if pair is None:
                continue
            fg, bg, act = pair
            arr = render(content, fg, bg)
        else:
            pair = make_pair(crng, par, False)   # light header text on a darker band
            if pair is None:
                continue
            hfg, hbg, act = pair
            fg, bg = (0, 0, 0), (255, 255, 255)
            arr = render(content, fg, bg, head_fg=hfg, head_bg=hbg)
        if fam in ("gray_dark", "gray_light"):
            act = ratio(fg, bg)
        img = cv2.cvtColor(arr, cv2.COLOR_RGB2BGR) if fam.endswith("_clean") else finish(arr, nrng)
        reads = {"as_is": img}
        if fam == "mixed":
            reads["whole_invert"] = whole_invert(img)
            reads["band_fix"] = band_fix(img)
        else:
            reads["polarity"] = polarity(img)
            reads["adaptive"] = adaptive(img)
        for name, im in reads.items():
            r = score_text(content, tess(im))
            r.update({"seed": seed, "idx": idx, "family": fam, "param": par, "ratio": round(act, 2), "read": name})
            out.append(r)
    return out

def run(outdir, seed, n):
    out = Path(outdir)
    out.mkdir(parents=True, exist_ok=True)
    with Pool(max(1, (os.cpu_count() or 2) - 1)) as pool:
        res = pool.map(work, [(seed, i) for i in range(n)], chunksize=1)
    rows = [r for chunk in res for r in chunk]
    json.dump(rows, open(out / f"results_seed{seed}.json", "w"))
    print("wrote", len(rows), "rows")

def score(outdir):
    rows = []
    for p in sorted(Path(outdir).glob("results_seed*.json")):
        rows += json.load(open(p))
    keys = ["head_hit", "head_n", "label_hit", "label_n", "amt_hit", "amt_n"]
    agg = {}
    for r in rows:
        k = (r["family"], r["param"], r["read"])
        a = agg.setdefault(k, {x: 0 for x in keys} | {"pages": 0, "ratio_sum": 0.0})
        for x in keys:
            a[x] += r[x]
        a["pages"] += 1
        a["ratio_sum"] += r["ratio"]
    summary = {f"{k[0]}|{k[1]}|{k[2]}": v | {"ratio": round(v["ratio_sum"] / v["pages"], 2)} for k, v in agg.items()}
    json.dump(summary, open(Path(outdir) / "summary.json", "w"), indent=1)
    with open(Path(outdir) / "per_page.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    print("family       param ratio read          pages | header% | labels% | amounts%")
    for k in sorted(agg, key=lambda k: (k[0], k[1], k[2])):
        a = agg[k]
        pct = lambda h, n: 100 * a[h] / a[n]
        print(f"{k[0]:11} {k[1]:6} {a['ratio_sum']/a['pages']:5.2f} {k[2]:12} {a['pages']:5} | {pct('head_hit','head_n'):6.1f} | {pct('label_hit','label_n'):6.1f} | {pct('amt_hit','amt_n'):6.1f}")

def sample(outdir):
    Path(outdir).mkdir(parents=True, exist_ok=True)
    rng = random.Random("sample"); content = make_content(rng)
    nrng = np.random.default_rng(3)
    cases = {"gray_dark_170": (((170,) * 3), (255, 255, 255), None, None),
             "gray_light_130": ((255, 255, 255), ((130,) * 3), None, None)}
    for name, (fg, bg, hf, hb) in cases.items():
        cv2.imwrite(str(Path(outdir) / f"{name}.png"), finish(render(content, fg, bg), nrng))
    for fam, dark in (("color_dark", True), ("color_light", False)):
        for r in (2.0, 4.5):
            fg, bg, act = make_pair(random.Random(f"s-{fam}-{r}"), r, dark)
            cv2.imwrite(str(Path(outdir) / f"{fam}_{r}.png"), finish(render(content, fg, bg), nrng))
    hfg, hbg, act = make_pair(random.Random("s-mixed"), 4.5, False)
    cv2.imwrite(str(Path(outdir) / "mixed_4.5.png"), finish(render(content, (0, 0, 0), (255, 255, 255), hfg, hbg), nrng))

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["run", "score", "sample"])
    ap.add_argument("outdir", nargs="?", default="out")
    ap.add_argument("--seed", type=int, default=2026)
    ap.add_argument("--n", type=int, default=25)
    a = ap.parse_args()
    {"run": lambda: run(a.outdir, a.seed, a.n), "score": lambda: score(a.outdir), "sample": lambda: sample(a.outdir)}[a.cmd]()

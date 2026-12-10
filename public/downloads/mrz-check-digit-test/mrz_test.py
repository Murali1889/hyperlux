#!/usr/bin/env python3
"""MRZ OCR and check-digit test (generated passports, Tesseract).

Generates synthetic 2-line, 44-character (TD3) machine readable zones with
valid ICAO 9303 check digits, renders them as strips under four capture
conditions, reads them with Tesseract in two configurations, then scores four
stages: raw read, positional character fix, and check-digit repair.

All names, numbers and dates are random. No real passport data is used.
The font is a monospace stand-in (Courier New), NOT OCR-B, so character
confusions will differ from real passports.

Usage:
  python3 mrz_test.py run   OUTDIR --seed 2026 --n 250
  python3 mrz_test.py score OUTDIR

Requires: tesseract 5.x on PATH, numpy, opencv-python, Pillow.
"""
import argparse, csv, itertools, json, math, os, random, subprocess, tempfile, zlib
from datetime import date, timedelta
from multiprocessing import Pool
from pathlib import Path

import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont

FONT = "/System/Library/Fonts/Supplemental/Courier New.ttf"
FONT_PX = 50            # about 30 px per character, roughly 300 DPI for a 10 cpi MRZ
CONDITIONS = ["clean_300", "clean_200", "scan_200", "photo_good", "photo_rough"]
CONFIGS = ["default", "whitelist"]
ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
ALNUM = ALPHA + "0123456789"
COUNTRIES = ["USA", "GBR", "DEU", "FRA", "IND", "CAN", "AUS", "ESP", "ITA", "BRA", "MEX", "NLD",
             "SWE", "NOR", "IRL", "NZL", "ZAF", "SGP", "JPN", "KOR", "PHL", "POL", "PRT", "CHE", "ARE"]
SYL = ["BA", "LE", "MO", "RI", "SA", "TO", "KE", "NA", "DI", "FU", "GA", "HE", "JO", "LU", "MI", "NO",
       "PE", "RA", "SI", "TA", "VE", "WA", "ZO", "AN", "EL", "IS", "OR", "UM", "BRO", "CHA", "DEL", "STE"]

# ---------------------------------------------------------------- check digits
def cval(c):
    if c.isdigit():
        return int(c)
    if c == "<":
        return 0
    return ord(c) - 55  # A=10

def cdigit(s):
    w = (7, 3, 1)
    return str(sum(cval(c) * w[i % 3] for i, c in enumerate(s)) % 10)

# TD3 line 2 layout (0-indexed): number 0-8 cd 9, nat 10-12, dob 13-18 cd 19, sex 20,
# expiry 21-26 cd 27, personal 28-41 cd 42, composite cd 43.
FIELDS2 = {"number": (0, 9), "dob": (13, 19), "expiry": (21, 27), "personal": (28, 42)}
CD_POS = {"number": 9, "dob": 19, "expiry": 27, "personal": 42}

def composite_src(l2):
    return l2[0:10] + l2[13:20] + l2[21:43]

def check_status(l2):
    """Return dict of check name -> bool (True = passes). Needs a 44-char line 2."""
    out = {}
    for k, (a, b) in FIELDS2.items():
        out[k] = cdigit(l2[a:b]) == l2[CD_POS[k]]
    out["composite"] = cdigit(composite_src(l2)) == l2[43]
    return out

# ---------------------------------------------------------------- generation
def rand_name(rng, lo, hi):
    s = ""
    while len(s) < lo:
        s += rng.choice(SYL)
    return s[:hi]

def make_mrz(rng):
    nat = rng.choice(COUNTRIES)
    while True:
        sur = rand_name(rng, 4, 12)
        given = [rand_name(rng, 3, 10) for _ in range(rng.choice([1, 1, 2]))]
        name = sur + "<<" + "<".join(given)
        if len(name) <= 39:
            break
    l1 = ("P<" + nat + name).ljust(44, "<")
    number = "".join(rng.choice(ALNUM) for _ in range(9))
    dob = date(1950, 1, 1) + timedelta(days=rng.randint(0, 20000))
    exp = date(2027, 1, 1) + timedelta(days=rng.randint(0, 3650))
    sex = rng.choice("MF<")
    personal = ("".join(rng.choice(ALNUM) for _ in range(rng.randint(6, 14))) if rng.random() < 0.5 else "").ljust(14, "<")
    d6 = lambda d: d.strftime("%y%m%d")
    l2 = (number + cdigit(number) + nat + d6(dob) + cdigit(d6(dob)) + sex + d6(exp) + cdigit(d6(exp))
          + personal + cdigit(personal))
    l2 += cdigit(composite_src(l2))
    assert len(l1) == 44 and len(l2) == 44, (l1, l2)
    assert all(check_status(l2).values())
    return l1, l2

# ---------------------------------------------------------------- rendering
def render_clean(l1, l2):
    font = ImageFont.truetype(FONT, FONT_PX)
    cw = int(round(font.getlength("M")))
    W, H = cw * 44 + 120, FONT_PX * 2 + 130
    img = Image.new("L", (W, H), 238)
    d = ImageDraw.Draw(img)
    for i, line in enumerate((l1, l2)):
        for j, ch in enumerate(line):  # fixed 44-cell grid, like a printed MRZ
            d.text((60 + j * cw, 50 + i * (FONT_PX + 8)), ch, font=font, fill=25)
    return np.array(img)

def rot(a, deg, rng):
    h, w = a.shape
    M = cv2.getRotationMatrix2D((w / 2, h / 2), deg, 1.0)
    return cv2.warpAffine(a, M, (w, h), borderMode=cv2.BORDER_REPLICATE)

def degrade(a, cond, rng, nrng):
    h, w = a.shape
    if cond == "clean_300":
        return a
    if cond == "clean_200":
        return cv2.resize(a, (int(w * 2 / 3), int(h * 2 / 3)), interpolation=cv2.INTER_AREA)
    if cond == "scan_200":
        s, deg, blur, noise, q = 2 / 3, rng.uniform(-0.5, 0.5), 0.6, 5, 85
        shade, glare = 0.05, 0
    elif cond == "photo_good":
        s, deg, blur, noise, q = 0.55, rng.uniform(-2, 2), 1.0, 4, 80
        shade, glare = 0.15, 0
    else:
        s, deg, blur, noise, q = 0.50, rng.uniform(-4, 4), 1.2, 6, 65
        shade, glare = 0.30, 1
    a = rot(a, deg, rng)
    a = cv2.resize(a, (int(w * s), int(h * s)), interpolation=cv2.INTER_AREA)
    a = a.astype(np.float32)
    hh, ww = a.shape
    if blur > 0:
        a = cv2.GaussianBlur(a, (0, 0), blur)
    ramp = np.linspace(1 - shade, 1, ww, dtype=np.float32)[None, :]
    if rng.random() < 0.5:
        ramp = ramp[:, ::-1]
    a *= ramp
    if glare:
        cx, cy = rng.uniform(0.2, 0.8) * ww, rng.uniform(0.2, 0.8) * hh
        yy, xx = np.mgrid[0:hh, 0:ww]
        a += rng.uniform(40, 110) * np.exp(-(((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * (0.12 * ww) ** 2)))
    a += nrng.normal(0, noise, a.shape)
    a = np.clip(a, 0, 255).astype(np.uint8)
    ok, buf = cv2.imencode(".jpg", a, [cv2.IMWRITE_JPEG_QUALITY, q])
    return cv2.imdecode(buf, cv2.IMREAD_GRAYSCALE)

# ---------------------------------------------------------------- reading
WL = ALPHA + "0123456789<"

def read_two(path, config):
    cmd = ["tesseract", path, "stdout", "--psm", "6", "-l", "eng"]
    if config == "whitelist":
        cmd += ["-c", "tessedit_char_whitelist=" + WL, "-c", "load_system_dawg=0", "-c", "load_freq_dawg=0"]
    out = subprocess.run(cmd, capture_output=True, text=True).stdout
    lines = ["".join(ch for ch in ln.upper() if not ch.isspace()) for ln in out.splitlines()]
    lines = [ln for ln in lines if ln]
    if len(lines) > 2:  # keep the two longest, preserve order
        keep = sorted(range(len(lines)), key=lambda i: -len(lines[i]))[:2]
        lines = [lines[i] for i in sorted(keep)]
    while len(lines) < 2:
        lines.append("")
    return lines[0], lines[1]

def work(args):
    idx, seed, cond = args
    rng = random.Random(f"{seed}-{idx}")
    l1, l2 = make_mrz(rng)  # same truth for every condition of the same idx
    drng = random.Random(f"{seed}-{idx}-{cond}")
    nrng = np.random.default_rng(zlib.crc32(f"{seed}-{idx}-{cond}".encode()))
    img = degrade(render_clean(l1, l2), cond, drng, nrng)
    with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as f:
        p = f.name
    cv2.imwrite(p, img)
    reads = {c: read_two(p, c) for c in CONFIGS}
    os.unlink(p)
    return {"seed": seed, "idx": idx, "cond": cond, "t1": l1, "t2": l2,
            "reads": {c: list(v) for c, v in reads.items()}}

# ---------------------------------------------------------------- correction
TO_DIGIT = {"O": "0", "Q": "0", "D": "0", "I": "1", "L": "1", "Z": "2", "S": "5", "B": "8", "G": "6", "T": "7"}
TO_ALPHA = {"0": "O", "1": "I", "2": "Z", "5": "S", "8": "B", "6": "G", "7": "T"}
SWAP = {"0": "O", "O": "0", "1": "I", "I": "1", "5": "S", "S": "5", "8": "B", "B": "8", "2": "Z", "Z": "2",
        "6": "G", "G": "6", "<": "K", "K": "<", "D": "0", "Q": "0"}
NUM_POS2 = list(range(9, 10)) + list(range(13, 20)) + list(range(21, 28)) + [42, 43]
ALPHA_POS2 = list(range(10, 13))
SEX_OK = set("MF<")

def positional_fix(l1, l2):
    """Force digits where only digits are allowed and letters where only letters are allowed."""
    a, b = list(l1), list(l2)
    for i in NUM_POS2:
        if i < len(b) and b[i] in TO_DIGIT:
            b[i] = TO_DIGIT[b[i]]
    for i in ALPHA_POS2:
        if i < len(b) and b[i] in TO_ALPHA:
            b[i] = TO_ALPHA[b[i]]
    for i in (0, 1, 2, 3, 4):
        if i < len(a) and a[i] in TO_ALPHA and i != 1:
            a[i] = TO_ALPHA[a[i]]
    return "".join(a), "".join(b)

FILL_SET = set("<KCSXE5\u00a2")

def filler_fix(l1):
    """Cut line 1 at the first run of 4+ filler-like characters after position 5, pad with '<' to 44.
    Can eat a real trailing name letter (K, C, S, X, E): names have no check digit."""
    if len(l1) < 9:
        return l1
    for i in range(5, len(l1) - 3):
        if all(ch in FILL_SET for ch in l1[i:i + 4]):
            return l1[:i].ljust(44, "<")[:44]
    return l1

def repair(l1, l2, max_swaps=2):
    """Try swapping confusable characters inside failing check groups. Accept only a unique fully valid result."""
    if len(l2) != 44:
        return l1, l2, "no_length"
    st = check_status(l2)
    if all(st.values()):
        return l1, l2, "already_ok"
    # candidate positions: every position in a failing group, plus the check digit itself,
    # plus the composite sources when the composite fails
    pos = set()
    for k, (a, b) in FIELDS2.items():
        if not st[k]:
            pos |= set(range(a, b)) | {CD_POS[k]}
    if not st["composite"]:
        pos |= set(range(0, 10)) | set(range(13, 20)) | set(range(21, 43)) | {43}
    pos = sorted(p for p in pos if l2[p] in SWAP)
    found = set()
    for n in range(1, max_swaps + 1):
        for combo in itertools.combinations(pos, n):
            c = list(l2)
            for p in combo:
                c[p] = SWAP[c[p]]
            cs = "".join(c)
            if all(check_status(cs).values()):
                found.add(cs)
        if found:
            break
    if len(found) == 1:
        return l1, found.pop(), "repaired"
    if len(found) > 1:
        return l1, l2, "ambiguous"
    return l1, l2, "no_fix"

# ---------------------------------------------------------------- scoring
def wilson(k, n, z=1.96):
    if n == 0:
        return (0.0, 0.0)
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return (100 * (c - h), 100 * (c + h))

def classify(t1, t2, r1, r2):
    """Outcome of one read: exact / wrong_caught_length / wrong_caught_check / wrong_silent."""
    if r1 == t1 and r2 == t2:
        return "exact"
    if len(r1) != 44 or len(r2) != 44:
        return "wrong_caught_length"
    if not all(check_status(r2).values()):
        return "wrong_caught_check"
    return "wrong_silent"

def field_errors(t1, t2, r1, r2):
    """Names of the fields that differ (both lines length 44)."""
    bad = []
    if r1[0:2] != t1[0:2]: bad.append("doc_type")
    if r1[2:5] != t1[2:5]: bad.append("issuer")
    if r1[5:] != t1[5:]: bad.append("names")
    for k, (a, b) in FIELDS2.items():
        if r2[a:b] != t2[a:b]: bad.append(k)
        if r2[CD_POS[k]] != t2[CD_POS[k]]: bad.append(k + "_cd")
    if r2[10:13] != t2[10:13]: bad.append("nationality")
    if r2[20] != t2[20]: bad.append("sex")
    if r2[43] != t2[43]: bad.append("composite_cd")
    return bad

def score(outdir):
    rows = []
    for p in sorted(Path(outdir).glob("results_seed*.json")):
        rows += json.load(open(p))
    summary, per_row = {}, []
    for cond in CONDITIONS:
        for cfg in CONFIGS:
            sub = [r for r in rows if r["cond"] == cond]
            m = {"n": len(sub),
                 # line 2 (covered by check digits)
                 "l2_len_ok": 0, "l2_exact_raw": 0, "l2_exact_pos": 0, "l2_exact_rep": 0,
                 "l2_wrong_raw": 0, "l2_wrong_caught_len": 0, "l2_wrong_caught_check": 0, "l2_wrong_silent": 0,
                 "rep_fixed": 0, "rep_wrong": 0, "rep_ambiguous": 0, "rep_nofix": 0,
                 "rep1_fixed": 0, "rep1_wrong": 0, "rep1_ambiguous": 0, "rep1_nofix": 0, "l2_exact_rep1": 0,
                 "l2_wrong_after_rep1": 0, "l2_silent_after_rep1": 0,
                 "l2_wrong_after_rep": 0, "l2_silent_after_rep": 0,
                 # line 1 (names, no check digit)
                 "l1_len_ok": 0, "l1_exact_raw": 0, "l1_exact_fill": 0,
                 # whole strip
                 "both_exact_rep": 0, "l2_passes_l1_wrong": 0, "l2_passes": 0}
            conf, conf_total = {}, [0]
            for r in sub:
                t1, t2 = r["t1"], r["t2"]
                r1, r2 = r["reads"][cfg]
                ok2 = len(r2) == 44
                m["l2_len_ok"] += ok2
                m["l1_len_ok"] += len(r1) == 44
                m["l2_exact_raw"] += r2 == t2
                if r2 != t2:
                    m["l2_wrong_raw"] += 1
                    if not ok2:
                        m["l2_wrong_caught_len"] += 1
                    elif not all(check_status(r2).values()):
                        m["l2_wrong_caught_check"] += 1
                    else:
                        m["l2_wrong_silent"] += 1
                p1, p2 = positional_fix(r1, r2) if len(r1) == 44 and ok2 else (r1, r2)
                m["l2_exact_pos"] += p2 == t2
                f1 = filler_fix(p1)
                m["l1_exact_raw"] += r1 == t1
                m["l1_exact_fill"] += f1 == t1
                _, q1_, why1 = repair(f1, p2, max_swaps=1)
                m["l2_exact_rep1"] += q1_ == t2
                if why1 == "repaired":
                    m["rep1_fixed" if q1_ == t2 else "rep1_wrong"] += 1
                elif why1 == "ambiguous":
                    m["rep1_ambiguous"] += 1
                elif why1 == "no_fix":
                    m["rep1_nofix"] += 1
                if q1_ != t2:
                    m["l2_wrong_after_rep1"] += 1
                    if len(q1_) == 44 and all(check_status(q1_).values()):
                        m["l2_silent_after_rep1"] += 1
                _, q2, why = repair(f1, p2)
                m["l2_exact_rep"] += q2 == t2
                if why == "repaired":
                    m["rep_fixed" if q2 == t2 else "rep_wrong"] += 1
                elif why == "ambiguous":
                    m["rep_ambiguous"] += 1
                elif why == "no_fix":
                    m["rep_nofix"] += 1
                passes = len(q2) == 44 and all(check_status(q2).values())
                if q2 != t2:
                    m["l2_wrong_after_rep"] += 1
                    if passes:
                        m["l2_silent_after_rep"] += 1
                if passes:
                    m["l2_passes"] += 1
                    if f1 != t1:
                        m["l2_passes_l1_wrong"] += 1
                m["both_exact_rep"] += (f1 == t1 and q2 == t2)
                if len(r1) == 44:
                    for tc, rc in zip(t1, r1):
                        if tc == "<":
                            conf_total[0] += 1
                            if rc != "<":
                                conf[rc] = conf.get(rc, 0) + 1
                per_row.append({"seed": r["seed"], "idx": r["idx"], "cond": cond, "config": cfg,
                                "truth1": t1, "truth2": t2, "read1": r1, "read2": r2,
                                "line1_after_filler_fix": f1, "line2_after_repair": q2, "repair_step": why,
                                "line2_exact_raw": r2 == t2, "line2_exact_final": q2 == t2, "line1_exact_final": f1 == t1})
            m["filler_misreads"] = dict(sorted(conf.items(), key=lambda x: -x[1])[:8])
            m["filler_chars_seen"] = conf_total[0]
            summary[f"{cond}|{cfg}"] = m
    json.dump(summary, open(Path(outdir) / "summary.json", "w"), indent=1)
    with open(Path(outdir) / "per_strip.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(per_row[0].keys()))
        w.writeheader()
        w.writerows(per_row)
    print("LINE 2 (check digits): exact% raw/pos/repaired | wrong reads: caught by length / by check / silent | repair: fixed / wrong / ambiguous / nofix | silent after repair")
    for cond in CONDITIONS:
        for cfg in CONFIGS:
            m = summary[f"{cond}|{cfg}"]
            n = m["n"]
            print(f"{cond:12} {cfg:9} n={n} | {100*m['l2_exact_raw']/n:5.1f}/{100*m['l2_exact_pos']/n:5.1f}/{100*m['l2_exact_rep']/n:5.1f}"
                  f" | {m['l2_wrong_caught_len']}/{m['l2_wrong_caught_check']}/{m['l2_wrong_silent']} of {m['l2_wrong_raw']}"
                  f" | {m['rep_fixed']}/{m['rep_wrong']}/{m['rep_ambiguous']}/{m['rep_nofix']} | {m['l2_silent_after_rep']} of {m['l2_wrong_after_rep']}")
    print("ONE-SWAP repair: exact% | fixed / wrong / ambiguous / nofix | silent after")
    for cond in CONDITIONS:
        for cfg in CONFIGS:
            m = summary[f"{cond}|{cfg}"]
            n = m["n"]
            print(f"{cond:12} {cfg:9} | {100*m['l2_exact_rep1']/n:5.1f} | {m['rep1_fixed']}/{m['rep1_wrong']}/{m['rep1_ambiguous']}/{m['rep1_nofix']} | {m['l2_silent_after_rep1']} of {m['l2_wrong_after_rep1']}")
    print("LINE 1 (names): exact% raw / after filler fix; both lines exact after fixes; passing line 2 with wrong line 1")
    for cond in CONDITIONS:
        for cfg in CONFIGS:
            m = summary[f"{cond}|{cfg}"]
            n = m["n"]
            print(f"{cond:12} {cfg:9} | {100*m['l1_exact_raw']/n:5.1f} / {100*m['l1_exact_fill']/n:5.1f} | both {100*m['both_exact_rep']/n:5.1f} | l2 passes {m['l2_passes']}, of which l1 wrong {m['l2_passes_l1_wrong']}")

def run(outdir, seed, n):
    out = Path(outdir)
    out.mkdir(parents=True, exist_ok=True)
    jobs = [(i, seed, c) for i in range(n) for c in CONDITIONS]
    with Pool(max(1, (os.cpu_count() or 2) - 1)) as pool:
        res = pool.map(work, jobs, chunksize=8)
    json.dump(res, open(out / f"results_seed{seed}.json", "w"))
    print("wrote", out / f"results_seed{seed}.json", len(res), "strips")

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["run", "score", "selftest"])
    ap.add_argument("outdir", nargs="?", default="out")
    ap.add_argument("--seed", type=int, default=2026)
    ap.add_argument("--n", type=int, default=250)
    a = ap.parse_args()
    if a.cmd == "run":
        run(a.outdir, a.seed, a.n)
    elif a.cmd == "score":
        score(a.outdir)
    else:
        rng = random.Random(1)
        # ICAO 9303 specimen: L898902C3 -> check digit 6
        assert cdigit("L898902C3") == "6", cdigit("L898902C3")
        assert cdigit("740812") == "2" and cdigit("120415") == "9"
        for _ in range(500):
            make_mrz(rng)
        print("selftest ok")

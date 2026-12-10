# Competitive audit: passport MRZ OCR and check digits (post 59)

Date: 2026-12-10. Target: MRZ OCR accuracy, MRZ check digit validation, "passport MRZ OCR Tesseract". Secondary: why OCR reads fail on MRZ lines, what a lender can trust after a check digit passes.

## Why this topic
Our site mentions MRZ in the KYC, fraud and validation posts but never measures it. Posts 55 to 57 measured format, arithmetic and confidence checks on invoices and pay stubs. MRZ is the one document line where the document itself carries a built-in check (ICAO 9303 7-3-1 check digits), so the catch rate can be measured exactly.

## Competitors read (fetched 2026-12-10)
1. Dynamsoft blog, MRZ scanning accuracy (published 2025-08-27, photo section Oct 2025): own SDK only, MIDV-2020, 400 scans (100%) and 400 photos (71% then 95.3% across 4 countries). Counts confusable pairs (0/O, 1/I, 5/S). No check-digit catch rate, no false alarms, no code or data, no other engines.
2. LlamaIndex passport OCR essay (2026-05-21): explanation only. No test, no numbers. The illustrative JSON shows passport number 123456789 with check digit 5 marked valid, but the 7-3-1 rule gives 7 (the example contradicts itself).
3. Dynamsoft Codepool MIDV-500 benchmark (updated 2026-11-06): 3,315 video frames, DCV 52.76% exact, PassportEye 0.27%, FastMRZ 7.30% (Tesseract-based). Scripts published, SDK licensed. Scores raw text, so check digits are not evaluated. States that MIDV-500 specimen check digits do not follow ICAO.

## Angle classification
| Angle | Class |
|---|---|
| Use check digits to verify MRZ reads, 7-3-1 weights | Table stakes. Explained everywhere |
| Preprocess, then validate | Table stakes |
| Vendor SDK exact-match accuracy on MIDV | Overclaim risk and not reproducible. We do not repeat their numbers as findings |
| Check-digit catch rate measured by condition | Unique |
| Reads that pass every check and are still wrong (names, country, sex have no check digit) | Unique |
| Candidate-repair against check digits: how often it fixes, how often it fixes to a wrong value that still passes | Unique |
| Default Tesseract vs character whitelist vs positional fix vs repair, same images | Unique |
| Published script and per-strip CSV | Unique (benchmark script exists but needs licensed SDK and external data) |
| Real passport images | Not covered: generated data only, stated in post |

Verdict: strong_differentiation.

## Plan changes because of the audit
- Do not quote competitor accuracy as findings. Our images are generated and theirs are real, so numbers are not comparable.
- Add the silent-wrong measurement (passes every check, still wrong), since no competitor reports it.
- Add repair mis-correction rate, because repair by check digit can land on a wrong value that passes (a 1-digit check passes 1 time in 10 by chance).
- State the font limit: OCR-B is not installed, so a monospace stand-in is used and confusion pairs will differ from real passports.

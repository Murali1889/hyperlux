# Competitive audit: pay stub OCR accuracy post (post 57)

Date: 2026-12-07. Target keyword: pay stub OCR, with income verification and extract data from pay stubs as secondary terms.

## Competitors read

The results pages are mostly vendor pages. No independent benchmark ranks. The three audited:

1. KlearStack blog on pay stub OCR: verification checks (gross minus deductions equals net, YTD against pay frequency, second source, tampering). Unsourced stats, no data, no downloads.
2. Mindee payslip OCR API page: absolute accuracy figures with no sample size, layout mix or scoring method. The math and YTD checks are suggested and left to the reader. No downloads.
3. Ocrolus paystub extraction docs: 14 fields and 8 ordering rules (current gross not above YTD gross, net below gross, date order). No accuracy numbers.

A fourth result (StubToCSV) could not be fetched; its snippet claims vendor accuracy numbers we treat as unverified.

## Angle classification

| Angle | Class |
|---|---|
| Field list | Table stakes |
| Gross minus deductions equals net | Table stakes as a rule, nobody measures it |
| YTD against periods | One competitor mentions it. We quantify it, including the mid-year hire false alarm |
| Per-field accuracy for each deduction line | Unique |
| Accuracy by layout and by image quality | Unique |
| Catch rates and false alarm rates per check | Unique |
| Published script and CSVs | Unique |
| OCR cannot detect forgery | Said by others. We state it as a limit of this test only |
| Second source match, tamper analysis | Gap. Not covered, said so in the post |

Verdict: strong_differentiation.

## What changed in the plan because of the audit

- Added the Ocrolus style ordering checks (date order, net below gross, YTD at least current). They fired on 0, 3 or 6 wrong values and 0 right ones, which the post reports.
- Added a mid-year hire share and a tolerance sweep for the YTD check.
- Added per-check catch and false alarm counts, and the group of wrong values that still look valid.
- Added a confidence cutoff table.
- No competitor numbers are quoted. Their accuracy figures come from real stubs and ours from generated ones, so a comparison would mislead.

## Post facts

- 960 generated stubs, 2 seeds of 480, 4 layouts, 4 quality tiers, Tesseract 5.5.2, Python 3.9.6, numpy 2.0.2.
- Seed 2026 rerun from generation to scoring: truth, OCR output, fields.csv, stubs.csv and results.json byte for byte identical.
- Title 46 characters, metaTag 55, description 148. About 4,100 words including tables. 0 em or en dashes.
- Reverse links added (no date bumps) in the existing pay stub verification post, posts 55 and 56, and the mortgage OCR post. llms.txt and llms-full.txt entries added.
- Labeled throughout as our own baseline, not a vendor or DocsAPI result. DocsAPI claims limited to the approved list.

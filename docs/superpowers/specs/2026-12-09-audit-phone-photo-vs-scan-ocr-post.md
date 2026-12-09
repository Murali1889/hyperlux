# Competitive audit: phone photo vs scan vs screenshot OCR post (post 58)

Date: 2026-12-09. Target keyword: OCR phone photo vs scan accuracy, with screenshot OCR, "does OCR work on phone photos" and what upload types a lender should accept as secondary terms.

## Why this topic

Our existing posts cover image problems one at a time on text pages (preprocessing post: DPI, blur, tilt, shading, JPEG) and field accuracy on pay stubs, invoices and bank statements. None compares the ways a borrower actually uploads a document: flat scan, screenshot, messaging-app screenshot, phone photo, photo of a monitor. That choice is a real intake decision for a lender, and search results answer it with rules of thumb.

## Competitors read

Search results are vendor posts. The three audited (fetched 2026-12-09):

1. ImageToTable blog, screenshot vs PDF vs photo vs scan comparison (created 2026-06-22, updated 2026-08-31): a comparison table of accuracy ranges (screenshot 96 to 99%, native PDF 95 to 99%, flatbed 93 to 98%, phone photo 75 to 94%, 150 to 200 DPI scanned PDF 80 to 92%, fax 70 to 88%). The page runs no test of its own, names no engine, sample size or method, and its headline numbers come from third-party benchmarks it cites but does not reproduce. No photo-of-a-screen case. No code or data.
2. Apryse blog on Scanbot document straightening (published 2026-07-15, updated 2026-10-23): the only page with its own measured numbers. Tesseract 14.27% to 73.55% and PaddleOCR 42.01% to 79.30% after crop, straighten and shadow removal on an "internal test dataset" with no sample size, no condition breakdown, no metric definition. Product marketing for the Scanbot SDK. No screenshots, glare, flat scans or photos of screens. No code or data.
3. DocuClipper OCR limitations (published 2025-01-21, updated 2026-10-09): rules of thumb (300 DPI, flat, grayscale, ask for digital originals, check against printed totals). Only accuracy figure is a marketing "99.9%". No test, no code or data.

None publishes a script, data or a reproducible test. Nobody covers a photo of a monitor with measured results, and nobody measures whether format and arithmetic checks keep working on photo uploads.

## Angle classification

| Angle | Class |
|---|---|
| Native PDF is best, 300 DPI scan is good, photos are worse | Table stakes. Said everywhere |
| Phone photos lose 10 to 15 points, tilt costs points | Overclaim risk. Rule-of-thumb numbers with no method. We do not repeat them |
| Straightening and shadow removal help | Said by Apryse with unspecified data. We measure it per condition with a published script |
| Six upload types on the same stubs with the same engine | Unique |
| Reading each upload three ways (as uploaded, deskew only, page detection and flatten) | Unique |
| Page detection success rate and corner error per upload type | Unique |
| Catch rate of format and arithmetic checks and a confidence cutoff per upload type | Unique |
| Photo of a monitor (pixel grid, moire, glare) | Gap closed. No competitor covers it |
| Published script, per-field CSVs, per-stub CSVs | Unique |
| Native PDF accuracy | Not measured: a text layer has no OCR error. Said so in the post |

Verdict: strong_differentiation.

## Plan changes because of the audit

- No competitor accuracy numbers are quoted as findings. Their data comes from real pages and unspecified engines and ours from generated pages, so a comparison would mislead. The post says what they publish and what they do not.
- Added three reading methods and page detection error per upload type, because the Apryse result is the closest and is unmeasurable by outsiders.
- Added the check catch rates by upload type, since the useful question for a lender is what to accept, not only what OCR reads.
- The page detector gained a nested-region rule after the monitor photos failed on a smoke run (seed 1). The post discloses that the rule was added after seeing those failures.

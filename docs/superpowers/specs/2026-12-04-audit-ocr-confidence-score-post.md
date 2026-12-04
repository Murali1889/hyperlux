# Competitive audit: OCR confidence score post

Date: 2026-12-04. Process: seo-optimizer reference 35. Target keywords: "ocr confidence score", "tesseract confidence threshold accuracy", "ocr confidence score human review threshold". No post written at audit time.

Verdict: **moderate_differentiation**. Ship only with the harness, the per-item CSVs and the results JSON as downloads. The topic as plain prose is commodity, and our own post 36 (how-does-ocr-work) already holds a pooled word-level confidence table (276,564 words), so the new post must not repeat that table as its main idea.

Suggested slug: `ocr-confidence-score-accuracy`. Title: "OCR Confidence Scores: How Reliable Are They? (2026)".

## Method and limits

Searches (WebSearch, three queries). Three pages fetched with WebFetch (summaries from a small model, not raw reads): Pulse, LlamaIndex, and an arXiv paper. The rest are search snippets only and are not verified (Microsoft Learn OCR characteristics, Huawei Cloud OCR FAQ, TDWI, Veryfi, Extend, Docling, Tesseract Google Group threads, a Tesseract.js guide, theneuralbase tutorials, DigiParser, an arXiv paper on bounding error probability for high precision recognition).

## Competitors loaded

| URL | Date | Angle | Method or data | Assets |
|---|---|---|---|---|
| runpulse.com/blog/confidence-scoring-for-downstream-automation-when-to-trust-when-to-review | Mar 5, 2026 | Vendor thought leadership: calibrated, multi-factor confidence per extraction type | Table of accuracy at 90% raw confidence by type (printed 94%, noisy 86%, handwriting 72%, and so on), routing bands at 0.95, 0.85, 0.70, 0.50, ECE target 0.02. Validation set described only as "large". Charts have no underlying numbers | None; pseudocode and YAML only |
| llamaindex.ai/blog/ocr-document-processing-review-queues | Sep 16, 2026 | Vendor argument: automation rate is set at the routing gate, per-field confidence and citations needed | Idealized model (20 field invoice, 97% per field gives about 54% clean documents), 0.95 cutoff for critical fields, catch rate as the metric. States scores are uncalibrated ranks. No measured sample | None; one code example for its own product |
| arxiv.org/abs/2409.04117 (Confidence-Aware Document OCR Error Detection) | 2024 | Research: ConfBERT adds confidence to token embeddings for post OCR error detection | CORD, SROIE, FUNSD, private set; ECE about 1 to 2 for AWS, Azure, Google vs about 10 to 12 for EasyOCR and PaddleOCR on CORD; a confidence only threshold baseline sometimes beats the model. Code release not stated | Not confirmed |

Search snippet only: forum advice for Tesseract (scores under 95 unreliable, over 99 mostly right, cutoff between 97.5 and 98.5), a Tesseract.js guide (about 90 for legal, about 60 for informal text), a LlamaIndex glossary page (90 and up auto approve, 70 to 89 review, under 70 priority), TDWI (order answers by confidence and measure accuracy at each cutoff; some engines give inconsistent field scores), Huawei FAQ (high score with wrong output can happen).

## Angle diff

| Angle | Pulse | LlamaIndex | arXiv | Us | Class |
|---|---|---|---|---|---|
| Confidence is not a probability, calibrate it | yes | yes | yes | yes | table stakes |
| Set the threshold from your own data | yes | yes | partly | yes | table stakes |
| Example routing bands (95 / 85 / 70) | yes | one cutoff (0.95) | no | only as measured points | table stakes, ours is measured |
| Calibration error figure across engines | target only | no | yes (commercial vs open source) | no, one engine | not our job |
| Measured table with stated sample size, public items | no | no | yes (public sets) | yes, two seeds, intervals | unique to us as an open script |
| Published script, generator and per item CSV | no | no | not confirmed | yes | unique to us |
| Tesseract specifically, with the review cost curve (errors caught vs correct items sent) | no | no | no | yes | unique to us |
| Share of errors hidden at 90+ and 95+ confidence | no | no | no | yes | unique to us |
| Split by field type (amount, date, id, name, plain word) | partly (by extraction type, vendor numbers) | no | no | yes | unique to us |
| Split by quality tier (clean, scan noise, skew and blur, low resolution) | partly (clean vs noisy) | no | no | yes | unique to us |
| Missing words (no confidence at all) counted separately | no | no | no | yes | unique to us |
| Page level effect (pages with all fields auto accepted that hold an error) | no | modeled only | no | yes | unique to us |
| Cost per reviewed item in money | no | no | no | formula only, no invented prices | gap, partial |
| Handwriting | yes | no | no | no | gap, acknowledged |

Overclaims to avoid: we are not the first to say confidence is uncalibrated or that thresholds should come from your data. Post 36 already published a pooled word table, so link to it and say what is new here (field types, tiers, cost curve, hidden errors, script). No DocsAPI confidence result is claimed, and none was measured.

## What the loaded pages tell us

Two vendor pages argue for calibrated confidence with unsourced or modeled numbers, and one paper uses public receipt and form sets with commercial engines. None publishes code and a per item file for the free engine most readers actually run, and none gives a review cost curve (share of errors caught against share of correct items sent to a person).

## Verdict basis

Five unique angles (cost curve, hidden errors by threshold, field type split, quality tier split, missing words) and two concrete assets (script, per item CSVs and JSON). Moderate, not strong: the data are generated, one engine, and the tier damage is our own recipe. Say that in the post.

## Brief for the post

Table stakes (brief): confidence is an engine estimate, not a probability. Full sections: calibration table with intervals, hidden errors, review cost curve, by field type, by tier, page level effect, missing words, how to pick a threshold, how to run it on your own pages. Internal links: post 36 how-does-ocr-work, post 39 how-to-fix-ocr-errors, post 03 ocr-pdf-honest-guide, post 34 ocr-accuracy-benchmark-2026, post 53 invoice-ocr-test-accounts-payable, post 54 document-classification-accuracy-test, /pricing.

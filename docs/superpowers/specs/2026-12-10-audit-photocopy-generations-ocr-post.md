# Competitive audit: copy-of-a-copy OCR post (post 60)

Date: 2026-12-10. Target: "OCR photocopy of a photocopy", "faded photocopy OCR accuracy", "does OCR work on copies". Secondary: what a lender should do with a copy of a copy.

## Topic choice and overlap check
First candidate was proof-of-address name and address matching. Dropped: our own `proof-of-address-verification` post already argues the fuzzy-matching failure modes, so a measured version would overlap an existing post. Rule from the owner (Dec 10): no duplicate content, nothing that matches another blog. Grep of our posts for photocopy, generation loss, copy of a copy found only incidental mentions (fraud, banking, medical fax posts). The fax post covers fax and TIFF conversion, not repeated copying.

## What the web has (searched 2026-12-10, two queries)
- Academic and government papers on degraded text (Hartley and Crumpton, NMSU, noise-based prediction of OCR errors; MITRE on noisy bitonal Arabic scans; a GovInfo OCR accuracy white paper). Photocopies appear as one degradation among several. No page measures accuracy across repeated copy generations.
- Vendor and library pages (Microsoft OCR characteristics, Docsumo low-resolution page) give rules of thumb: scan quality, contrast and resolution affect accuracy. No generation test, no data, no code.
- Nothing found on commas and decimal points disappearing from copies, which is the finding we expect to measure.

## Angle classification
| Angle | Class |
|---|---|
| Copies are worse than originals, scan in grayscale at high resolution | Table stakes |
| "Faded copies lose accuracy" as a generality | Table stakes |
| Accuracy by copy generation (0 to 10) for three copier settings, same pages | Unique |
| Which content dies first: fine print, body text, amount punctuation | Unique |
| Amount digits surviving while commas and decimal points vanish ("3,485.09" read as "3 485 09") | Unique |
| Dark copies adding specks that read as extra amounts | Unique |
| Real photocopier output | Not covered: software model of a copier, stated up front |

Verdict: strong_differentiation, with the caveat that the copier is simulated and the absolute numbers depend on our parameters.

## Plan changes because of the audit
- No competitor accuracy numbers are quoted. None exist for this question.
- The post says plainly that the model is ours, that three settings span a range, and that absolute figures are not predictions for a specific copier.
- Added a separate metric for amount digits that survive without punctuation, after a first sample page showed commas and decimal points vanishing.
- Eased the light setting after the first smoke run killed text by generation 2 (uninformative); disclosed in the post.

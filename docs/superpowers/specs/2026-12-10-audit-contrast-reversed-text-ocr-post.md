# Competitive audit: contrast, colored backgrounds and reversed text (post 61)

Date: 2026-12-10. Target: "OCR white text on dark background", "OCR low contrast text", "OCR colored background". Secondary: what contrast ratio OCR needs, whether to invert before reading.

## Topic choice and overlap check
Owner rule (Dec 10): no duplicate content, nothing that matches another blog. Our post 44 (stamps, watermarks, highlighter) tested dark text on colored and gray backgrounds and says outright it did NOT test colored text on colored backgrounds, gray text or reversed text. This post is that stated gap. Grep of our posts for inverted, white on black, contrast ratio and WCAG found no other coverage. Post 45 (preprocessing) tested low contrast of one gray value only as a degradation inside a bundle, not a sweep.

## Pages read (fetched or searched 2026-12-10)
1. ImageToTable blog on colored backgrounds and watermarks (created 2026-07-01, updated 2026-09-17): four causes (low contrast, watermarks, zebra rows, highlights) and five fixes. No measured accuracy, no sample size, no code or data. It cites Tesseract page segmentation and engine flags as a thresholding fix, which they are not.
2. Aspose OCR invert documentation: says white or light text on a dark background may hurt accuracy and inversion helps, with before and after images and a C# example. No numbers, no sample, no statement of when inversion is unnecessary or harmful.
3. Tesseract user group threads and an Adobe community post: anecdotes. White on red failing in Tesseract 4 but not 3; a user who found a whole-image fix breaks mixed-polarity pages. No measurements.

None publishes accuracy against contrast ratio, none compares reading as-is against inversion or adaptive thresholding on the same images, and none measures the cost of a whole-page inversion fix on a page with both polarities.

## Angle classification
| Angle | Class |
|---|---|
| Dark text on light is best, light on dark is harder, invert it | Table stakes |
| "Low contrast hurts OCR" | Table stakes |
| Accuracy at stated WCAG contrast ratios for gray text, colored text, both polarities, same words | Unique |
| As-is vs polarity fix vs adaptive threshold on the same images | Unique |
| Mixed page (reversed header band on a normal page): whole-image invert vs band fix | Unique |
| Published script and per-page CSV | Unique |
| Real scans or photographs of colored forms | Not covered: generated panels, stated in post |

Verdict: strong_differentiation.

## Plan changes because of the audit
- Report accuracy against WCAG contrast ratio so readers can compare with their own forms.
- Do not quote competitor claims as findings; none contain numbers.
- Include the whole-image inversion fix on a mixed page, since a forum thread reports it breaks them and no page measures it.

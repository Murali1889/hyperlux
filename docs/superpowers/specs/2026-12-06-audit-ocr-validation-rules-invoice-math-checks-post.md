# Competitive audit: OCR validation rules and invoice math checks post

Date: 2026-12-06. Process: seo-optimizer reference 35. Target keywords: "invoice OCR validation rules subtotal tax total", "OCR invoice data validation arithmetic checks accounts payable", "validate OCR extracted invoice fields format checks". No post written at audit time.

Verdict: **moderate_differentiation**. Ship only with the harness, per-field and per-invoice CSVs and the results JSON as downloads. As plain advice the topic is commodity: every page below lists the same three relationships (line items sum to subtotal, subtotal plus tax equals total, quantity times price equals amount) and the same format checks. Our own posts also overlap in part: post 50 (extract-invoice-data-to-excel) reports that its checks flagged 53 of 63 wrong invoices on one 600 invoice set, post 53 reports exception rules on 48 seeded defects, post 49 covers the bank statement balance check, and post 55 covers the confidence cutoff. The new post must not repeat those; its angle is the per rule and per field split, plus what the checks and the cutoff catch together and what both miss.

Suggested slug: `ocr-validation-rules-invoice-math-checks`. Title: "Do Invoice Math Checks Catch OCR Errors? (2026)".

## Method and limits

Three WebSearch queries. Three pages fetched with WebFetch (summaries from a small model, not raw reads): Phacet Labs, invoicedataextraction.com, Nanonets. Other results are search snippets only and not verified (ABBYY FlexiCapture rule docs, Tungsten validation services, IBM Datacap line total validation, a Hugging Face invoice_math.py validator, DEV Community and Filestack receipt validation guides, a 2026 IJCA paper on arithmetic validation, Ramp, Stripe, Tipalti).

## Competitors loaded

| URL | Date | Angle | Method or data | Assets |
|---|---|---|---|---|
| phacetlabs.com/blog/invoice-data-extraction-validation-before-erp | May 4, 2026 | Vendor thought leadership: seven validation layers between extraction and ERP | Lists format, math, confidence bands (95 and 80), vendor master, PO match. Only numbers are customer anecdotes and an invented "95% field accuracy still posts hundreds of corrupt records" scenario | None; no code |
| invoicedataextraction.com/blog/invoice-validation-guide | Feb 24, 2026, updated Mar 25 | Educational AP checklist: six step process, fraud checks, 15 item checklist | Third party survey statistics, Benford's law, tolerance bands (1 to 5%). No measured OCR error data | None; checklist text only |
| nanonets.com/blog/invoice-validation | Oct 1, 2024 | Content marketing: nine strategies, three way match | Cites outside reports (25% of invoice errors undetected, 1 in 5 invoices an exception). No measurement | Product screenshots, PDFs of other people's reports |

Search snippet only: ABBYY and Tungsten document preset amount check rules, a Hugging Face validator allows plus or minus 1 unit on totals, one 2026 paper says the literature mostly ignores arithmetic validation of line item totals and reports that validation reduced numerical inconsistencies (not read in full), Nanonets cites a 25% undetected figure it attributes to Qvalia, vendor blogs suggest 95 to 97% confidence for critical fields.

## Angle diff

| Angle | Phacet | InvoiceDataExtraction | Nanonets | Us | Class |
|---|---|---|---|---|---|
| Line sum, subtotal plus tax, qty times price | yes | yes | partly | yes | table stakes |
| Format checks for dates, ids, amounts | yes | partly | partly | yes | table stakes |
| Layered validation then human review | yes | yes | yes | yes | table stakes |
| Confidence thresholds as a layer | yes (95/80) | no | no | yes, measured, link to post 55 | table stakes, ours is measured |
| Measured catch rate of each rule on real OCR output | no | no | no | yes | unique to us |
| Which field types the rules cannot see (ids, dates, quantity) | no | no | no | yes | unique to us |
| Rules versus confidence cutoff versus both, with misses | no | no | no | yes | unique to us |
| False alarms: correct invoices stopped by each rule and by the cutoff | no | tolerance only | no | yes | unique to us |
| Which wrong value each firing rule actually points at (localisation) | no | no | no | yes | unique to us |
| By quality tier and by layout | no | no | no | yes | unique to us |
| Published generator, script, per field CSV | no | no | no | yes | unique to us |
| Vendor master and PO matching, fraud, Benford | yes | yes | yes | no | gap, acknowledged (out of scope; link post 05, 53) |
| Cost per exception in money | no | no | no | no | gap, no invented prices |

Overclaims to avoid: we are not first to list the three arithmetic checks. We do not claim catch rates for any vendor. Post 50 already published one aggregate flagged count, so link to it and say what is new.

## Verdict basis

Five unique angles (per rule catch, blind spots by field type, rules plus cutoff overlap, false alarms, localisation) and two concrete assets (script, CSVs and JSON). Moderate, not strong: the invoices are generated, one engine, one extraction recipe, and the damage is our own recipe. The post says so.

## Brief for the post

Table stakes (brief): the rule list. Full sections: what we ran, headline catch rates with intervals, per rule table, what no rule can see, rules versus cutoff versus both, false alarms and localisation, by tier, what slipped through both, how to run it on your own invoices. Internal links: post 55 ocr-confidence-score-accuracy, post 50 extract-invoice-data-to-excel, post 49 bank-statement-ocr-errors-balance-check, post 53 invoice-ocr-test-accounts-payable, post 39 how-to-fix-ocr-errors, post 12 data-normalization-extracted-documents, /pricing.

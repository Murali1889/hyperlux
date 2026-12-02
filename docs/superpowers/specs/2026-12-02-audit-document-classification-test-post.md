# Competitive audit: document classification accuracy test post

Date: 2026-12-02. Process: seo-optimizer reference 35. Target keyword: "document classification software" (GSC about 108 impressions at position 31.9 landing on the existing /resources/blogs/document-classification-software). No post written at audit time.

Verdict: **moderate_differentiation**. Ship only with the harness, the generated-set results and the CSVs as downloads. As prose it would be commodity.

Suggested slug: `document-classification-accuracy-test`. Title: "How to Test Document Classification Accuracy (2026)".

## Method and limits

Searches (WebSearch): "document classification software"; "how to test document classification accuracy confidence threshold human review"; "mortgage loan document classification accuracy benchmark". Three pages fetched with WebFetch (summaries from a small model, not raw reads). The rest are search snippets only and are not verified.

## Competitors loaded

| URL | Date | Angle | Method or data | Assets |
|---|---|---|---|---|
| llamaindex.ai/insights/top-document-classification-software-ocr | Apr 22, 2026 | Vendor buyer guide, own product first, six tools | Says "evaluate classification accuracy on your documents". No numbers, no method | None |
| nutrient.io/blog/best-document-classification-platforms | Updated Nov 17, 2026 | Vendor comparison of operating models, six criteria, POC section | Recommends holdout set, macro F1 or per-class precision and recall, unknown-document rejection, page boundary accuracy, label stability, cost per accepted document. States it reports no benchmark scores | None |
| nanonets.com/blog/document-classification | Aug 31, 2025 | Vendor explainer, technology stack, ROI table | Validate on 20 to 30 held-out documents, example 85% review threshold, 10 to 50 samples per class. Vendor-reported accuracy claims. No confusion matrix, learning curve or test-set size | None |

Search snippet only: Klippa, ABBYY, Apryse, Doxis, Parascript, WifiTalents, Gitnux, G2, Capterra, GetApp. Mortgage neighbor: Vontive and Vals AI (extraction, not classification), an Aluma vendor case study (80/20 split, over 80% automation at 99.5%+, unverified), a 2026 arXiv paper on risk-constrained selective automation for financial documents (argues one global threshold is not optimal; risk-coverage curve must be estimated empirically; not read in full by me).

## Angle diff

| Angle | LlamaIndex | Nutrient | Nanonets | Us | Class |
|---|---|---|---|---|---|
| Names the metrics (precision, recall, F1, holdout) | no | yes | partly | yes | table stakes |
| Says to test on your own documents | yes | yes | yes | yes | table stakes |
| Confidence threshold with human review | no | no | yes (85% example) | yes | table stakes, but ours is measured |
| Ran a test with a stated sample size | no | no | no | yes | unique to us |
| Published script, generator and per-page CSV | no | no | no | yes | unique to us |
| Confusion matrix on a lender packet (invoice vs receipt, stub vs statement) | no | no | no | yes | unique to us |
| Error rate among auto-accepted pages at each threshold | no | no | no | yes | unique to us |
| Learning curve: labeled examples per class | no | no | range only (10 to 50), no data | yes | unique to us |
| OCR error vs template difficulty split | no | no | no | yes | unique to us |
| Accuracy by scan quality tier | no | no | no | yes | unique to us |
| Out-of-scope junk pages handled | no | yes (unknown-document rejection, concept only) | no | yes | gap closed |
| Page boundary / splitting | no | yes | no | link to post 51 | gap closed by link |
| Label stability across repeated runs | no | yes | no | trivially deterministic for baselines; say so | gap, acknowledged |
| Cost per accepted document | no | yes | yes | only as a formula, no invented cost | gap, partial |
| Vendor comparison table | yes | yes | no | no (we are not ranking vendors; link to existing guide) | not our job |

Overclaims to avoid: do not say we are the first to discuss thresholds or holdouts. Do not claim any vendor result or any DocsAPI classification accuracy.

## What the loaded pages tell us

All three are vendor content. None ran a test, none published code or a dataset, and none shows a measured threshold curve or learning curve. Sample size advice is 20 to 30 documents (Nanonets) with no reasoning. Our existing page (post 26) is a vendor guide too, so the new post has a clean, non-overlapping job: method and measured numbers.

## Verdict basis

Five unique angles (measured threshold curve, confusion matrix, learning curve, OCR-vs-template split, published harness) and two concrete assets (script, CSVs). That meets "moderate" at minimum and approaches strong; kept at moderate because the data are generated and baselines are ours, not vendor or real lender data.

## Brief for the post

Table stakes (brief): metrics definitions, test on your own documents. Full sections: auto-accepted error rate at each threshold, confusion pairs, learning curve, OCR vs template split, how to run on your own packet, the script. Internal links: post 26, post 51 split-loan-packet-pdf, post 53, post 34 ocr-accuracy-benchmark-2026, /pricing.

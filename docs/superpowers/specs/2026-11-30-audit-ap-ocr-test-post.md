# Competitive audit: AP invoice OCR test method post

Date: 2026-11-30. Process: seo-optimizer reference 35, five steps. No post written.

Verdict: **moderate_differentiation** (upgrades to strong only if the script, generator and a results CSV actually ship with the post, see Step 4). Do not ship as prose. Ship only with the harness and real measured numbers.

Suggested slug: `invoice-ocr-test-accounts-payable`

## Step 1. SERP and what ChatGPT used

Method note: WebSearch (standard mode) returns a result list, not a verified rank order. The list below is what the search tool surfaced, not a Google position report. Re-check in incognito before relying on order.

### Queries run

1. best ocr software for accounts payable
2. how to evaluate invoice ocr accuracy test
3. straight through processing rate invoice data extraction accuracy metrics
4. invoice OCR API for AP automation
5. how to test AP OCR vendors proof of concept invoices

### Top organic by intent

Intent A, "best ocr software for accounts payable" (listicle intent, vendor dominated):
Tipalti (best-ocr-software-for-invoice-processing), DocuClipper (ocr-software-for-accounts), Precoro, AvidXchange (glossary and a second URL), IronSoftware, Yooz, Klippa, G2 category page, IBTimes, PDNob, Gitnux.

Intent B, "how to evaluate / test" (method intent, this is where we compete):
Mindee (how to perform a meaningful OCR benchmark, receipts), Filestack OCR API accuracy benchmark, LlamaIndex ocr-accuracy, imagetotable.ai (how to actually test document extraction accuracy), dev.to iterationlayer (evaluate document extraction APIs), invoicedataextraction.com (two posts), AIMultiple invoice OCR, Planergy ocr-accuracy, DigiParser accuracy by document type, Codesota invoice benchmark, Stampli POC page, Hyperbots POC post, Lido buyer guide, Ramp, Docsumo.

Intent C, STP and metrics:
Hypatos knowledge base (two pages), Stampli (two resource pages), Hyperbots KPIs glossary, invoicedataextraction touchless post, Hackett Group, Corpay, Kognitos (two), imagetotable STP reference, Parascript, IBML.

Intent D, "invoice OCR API for AP automation" (product intent, we should not chase it with this post):
Nanonets, Veryfi (two), Mindee product page, FormX, LlamaIndex, MailSlurp, Masters India, dev.to posts.

### Pages ChatGPT used (from the brief)

Docsumo, ocraccountspayable.com, DocuClipper, StatWharf, ToolNimba, MetaViewer, PineOS, WPLegible, IQInvoice, Fluent, G2. I could confirm only Docsumo, ocraccountspayable.com, DocuClipper and G2 in Google results. StatWharf, ToolNimba, MetaViewer, PineOS, WPLegible, IQInvoice, Fluent did not surface in my searches, so they are taken on trust from the brief and were not loaded.

### Key SERP finding

Two separate SERPs exist. The "best X" SERP is all vendor listicles that we cannot beat by writing another one (we already have one, see Step 3). The "how to test" SERP is thinner and held by small vendor blogs, all of which give a checklist and none of which give a runnable test or measured results (Step 2). That second SERP is the target.

## Step 2. Competitor pages actually loaded

Loaded means a page read through the web-fetch agent (a model extracted view, not raw HTML, so title tags are partly inferred). Everything not in this list was seen only as a search snippet.

### Loaded pages

| Page | Date | Title / H1 pattern | Angle | Evaluation method | Measured data | Real or unsourced | Script or asset |
|---|---|---|---|---|---|---|---|
| ocraccountspayable.com/compare | No date, footer 2026 only | "Best OCR for Accounts Payable in 2026: 9 Tools Compared" / H1 "Best OCR for Accounts Payable in 2026" | Lido first comparison, vendor affiliated in practice | Says "tested against three criteria" (format adaptability, AP features, TCO) with no method; tells readers to try 30 to 50 invoices | None | Qualitative and unsourced; Lido exclusivity and compliance claims unsourced | None |
| docsumo.com/blog/best-accounts-payable-automation-software-comparison | Updated Oct 7, 2026; first Feb 26, 2026 | "Accounts Payable OCR Software: Best AP Automation Tools 2026" / H1 "Accounts payable OCR software in 2026: 13 tools compared, from AP suites to extraction platforms" | Product led comparison, Docsumo first | H2 "What to test before you buy": run about 100 real invoices incl. the 50 hardest, nine checks listed (header, line items, unseen layouts, matching tolerances, cross field checks, routing, ERP write back, supplier channels, security). No scoring method | Ardent Partners (cited, sponsored, $9.84 per invoice, 18.4% exception rate); Docsumo's own "95%+ STP", "99%+ touchless" with no method | Ardent is linked but sponsored; Docsumo numbers unsourced | None |
| docuclipper.com/blog/ocr-software-for-accounts-payable | Published Aug 12, 2024; updated Oct 20, 2026 | "Accounts Payable OCR Software (2026): 6 AP OCR Tools Compared" | Vendor authored listicle, DocuClipper first | "Upload 10 invoices" only | None in body; "99.9% accuracy" only in banners | Unsourced | None |
| invoicedataextraction.com/blog/how-to-test-invoice-automation | Apr 14, 2026; updated Apr 17, 2026 | H1 "How to Test Invoice Automation Before You Buy" | Buyer pilot checklist, closest direct competitor | 20 to 30 invoices; metrics named in prose; qualitative pass and fail table; no formulas | None (one hypothetical 98 of 100 vs 83 example) | Hypothetical, not labeled | None |
| invoicedataextraction.com/blog/invoice-ocr-accuracy-developer-guide | Mar 27, 2026; updated Oct 24, 2026 | H1 "Invoice OCR Accuracy: What Developers Need to Know" | Developer guide: confidence thresholds, review routing, monitoring | Recommends a 50 to 100 doc reference set, does not run one. Defines character, field, document and pipeline level accuracy. Only formula: 97% over 15 fields gives about 36% docs with an error | Tier bands (85 to 95, 95 to 99) with no method; cites AIMultiple and an arXiv study (not verified by me) | Mostly unsourced ranges | None, no code |
| stampli.com/resources/poc-design-with-your-own-invoices | No date | H1 "How do I design a proof of concept for AI invoice processing using my own invoices?" (question H2s) | POC design Q and A | "A few hundred invoices is usually enough"; metrics: field accuracy, invoice level zero error accuracy, touchless rate, touches per invoice, exception resolution time, ERP cleanliness | None | n/a | None |
| blog.hyperbots.com/running-an-accuracy-poc-benchmarking-tipalti-vs-hyperbots-on-real-invoices | Nov 24, 2026 | H1 "Running an Accuracy POC: Benchmarking Tipalti vs Hyperbots on Real Invoices" | Competitive vendor attack disguised as a method post | Proposes 1,000 to 5,000 invoices, same set to both vendors, blind grading, 98% header and 80% STP example targets | "Tipalti OCR tops out 55 to 60%", "99% header in one trial" | Unsourced, and internally inconsistent (body 55 to 60%, FAQ mid to high 80s). Runs no test in the article | None |

### Search snippet only (not loaded)

Tipalti, AvidXchange, Precoro, IronSoftware, Yooz, Klippa, Gitnux, IBTimes, PDNob, G2, Mindee (benchmark how to, says at least 1,000 docs for tight error), Filestack, LlamaIndex, imagetotable.ai (including its STP reference), dev.to iterationlayer, AIMultiple, DigiParser, Codesota, Hypatos, Stampli touchless and benchmark pages, Hackett, Corpay, Kognitos, Lido, Ramp, Nanonets, Veryfi, FormX. Statements about these in this file come from the search tool's snippet summary and are not verified. Notable: the snippet for Mindee claims a 1,000 document minimum, which conflicts with the 200 to 500 range we plan; we handle that with the confidence interval table in Step 5.

### What the 7 loaded pages tell us

- Every one is a checklist or a vendor pitch. Zero ran a test. Zero publish a script, dataset or template.
- Sample size advice ranges from 10 to 5,000 and is unreasoned. The only reasoned sample size math in our space is our own post 21.
- STP is named by 4 of 7 but never defined with a formula, never tied to a stated rule set, and none shows the arithmetic from field accuracy to STP.
- None define "totals reconcile" or "exception catch rate" as measured quantities.
- Freshness: four were touched in Oct and Nov 2026. This is a live, recently refreshed topic, so ours must be dated and sourced.

## Step 3. Our existing posts and overlap

All word counts are file word counts including markup, so they overstate prose.

| Post (slug, file) | Date | Overlap with planned post | Action |
|---|---|---|---|
| invoice-ocr-parallel-run-sample-size (invoice-ap-ocr/21) | Aug 15, 2026 | HIGH on sample size. Already has the 95% confidence interval formula, a table for N = 20, 100, 400, 900, per field sample size logic, a worked example. | Do not repeat the derivation. Link to it for statistics; in the new post show one compact table and say "see parallel run post for derivation". Remove any claim of novelty on sample size. |
| invoice-line-item-ocr (07) | Aug 11, 2026 | MEDIUM. H2 "How to test a vendor's accuracy claim on your own documents": 20 invoices, 5 multi page, manual verification, line sum vs invoice total check. | New post must go well past 20 invoices and automate the scoring. Link both ways. The line total reconcile check is already ours; our new metric "totals reconcile" must reference it. |
| ocr-accuracy-benchmark-2026 (34) | Jul 31, 2026 | MEDIUM. Has "How to run your own benchmark" (50 documents, hand labeled). Source of the approved numbers. | Link both ways. Add the new post as the deeper version of that H2. |
| understanding-ocr-accuracy-metrics... (keyword-pages) | May 28, 2025 | MEDIUM. p to the N character vs field math with a python snippet, character vs field accuracy. | Link, do not redo p^N. New post uses it as the reason for field level scoring. Page is old (2025), so updating it with a link is a cheap refresh. |
| accounts-payable-ocr (30) | Jul 1, 2026 | MEDIUM. Defines touchless rate, cites the approved numbers table. | Link for the "what is AP OCR" basics. |
| best-ocr-software-for-accounts-payable (31) | Jul 4, 2026 | MEDIUM. Has a five test evaluation checklist and "trial 2 to 3 finalists on 20 of your worst invoices". Admits "we have not run a head to head trial, so there are no touchless rates here." | New post is the missing half. Add a link from 31's checklist to the new post and replace "20 invoices" advice with the new method. |
| build-vs-buy-invoice-ocr (18) | Aug 14, 2026 | LOW. Engineering cost of building. | Link in the "build or buy" H2 only. Do not restate costs. |
| 3-way-match-invoice-automation (05) | Aug 10, 2026 | LOW to MEDIUM. Tolerances, exception causes, a section on which exceptions are likely misreads. | Link where STP rules and tolerance are defined. Our harness should use a simple tolerance rule and point there. |
| duplicate-invoice-detection (06) | Aug 10, 2026 | LOW. Duplicate matching logic. | Link in the exception catch rate H2 (duplicate as a seeded exception type). |
| ocr-accounting (21-ocr-accounting) | Jun 18, 2026 | LOW. Broad accounting doc rollout. | Skip, or a single link. |
| ocr-finance (29) | Jun 25, 2026 | LOW to MEDIUM. Has "How do you choose a finance OCR vendor" and an accuracy H2. | Single link from the vendor choice H2. |
| invoice-ap-ocr/01 to 04 (QuickBooks, NetSuite, SAP, Xero) | Aug 2026 | LOW. ERP field maps. | Link from the "what counts as a clean invoice for posting" paragraph; one link, maybe the QuickBooks one. |
| invoice-ap-ocr/19 pricing models, 20 rules vs AI, 17 CFO business case | Aug 2026 | LOW. | 19 for cost per clean invoice; 20 for the rule layer in the script; 17 optional. |
| ocr-pdf-honest-guide (data/new-blogs/03) | earlier | LOW. Measured Tesseract tests on PDFs; established the house pattern of measured local tests. | Link; reuse its Tesseract settings convention for consistency. |

Key point: we already cover about 40 percent of the "how to evaluate" advice in prose (sample size, 20 invoice test, metrics definitions, p^N). So the new post's prose angles are not unique to us versus the web, and are partly duplicates internally. The differentiation must come from the harness and measured results, and the post must not re-teach what 21, 07 and the metrics guide already say.

## Step 3b. Angle diff table

C1 = invoicedataextraction (how to test), C2 = Docsumo, C3 = Stampli POC, C4 = Hyperbots POC, C5 = ocraccountspayable, C6 = DocuClipper. (Loaded pages only. Snippet only pages not counted.)

| Angle | C1 | C2 | C3 | C4 | C5 | C6 | Us (planned) |
|---|---|---|---|---|---|---|---|
| Test on your own invoices not the vendor's samples | yes | yes | yes | yes | yes | yes | yes |
| Include hard cases, multi page, scans | yes | yes | yes | yes | yes | partial | yes |
| Header vs line item scored separately | yes | yes | yes | yes | no | partial | yes |
| STP or touchless rate as a metric | partial | yes (claims) | yes | yes | no | no | yes |
| Same set for every vendor | yes | no | partial | yes | no | no | yes |
| Define success criteria before testing | yes | no | yes | yes | no | no | yes |
| Test ERP posting and approval flow | yes | yes | yes | no | no | no | partial (out of scope locally) |
| Sample size reasoning with confidence intervals | no | no | no | no | no | no | covered by our post 21, link only |
| Field accuracy to document accuracy arithmetic | partial (97% over 15 fields) | no | no | no | no | no | yes, and measured |
| Formal metric definitions with formulas | no | no | no | no | no | no | yes |
| Totals reconcile as a metric | no | partial (cross field checks) | no | no | no | no | yes |
| Exception catch rate with seeded errors | no | no | no | no | no | no | yes |
| Cost per clean invoice formula | no | partial (Ardent cost) | no | partial | no | no | yes |
| Measured results from a run the author did | no | no (claims only) | no | no (claims only) | no | no | yes |
| Runnable script or dataset generator | no | no | no | no | no | no | yes |
| Acknowledges limits of synthetic or baseline data | n/a | n/a | n/a | n/a | n/a | n/a | yes, required |
| Vendor ranking | no | yes | no | yes (own) | yes | yes | no (and should not) |

## Step 4. Classification

### Table stakes (all or nearly all loaded competitors have it; include briefly, do not feature)
- Use your own invoices, not the vendor's demo set.
- Include scans, multi page, and low quality files.
- Score header fields and line items separately.
- Name STP or touchless rate as a headline metric.
- Same set for each vendor; fix pass criteria before testing.

### One competitor unique (worth countering)
- Hyperbots: blind grading by a person who does not know the vendor, 1,000 to 5,000 invoice scale. Counter with a confidence interval table showing what 200 to 500 buys (link post 21).
- invoicedataextraction: the "97% over 15 fields gives about 36% of documents with an error" arithmetic. We do it with measured results and with the independence caveat stated.
- Docsumo: nine item test list including ERP write back. Acknowledge, state we do not test ERP posting locally.

### Unique to us (genuinely uncovered, 3 angles)
1. A runnable harness: generator of invoices with known ground truth, OCR runner, scorer. No loaded competitor ships any code or data.
2. Measured numbers from a run we actually did (Tesseract baseline on generated invoices, split by quality tier), with the arithmetic from field accuracy to STP shown on our own data. Every competitor number we loaded was unsourced or hypothetical.
3. Precise metric definitions with formulas that include totals reconcile, exception catch rate (seeded errors), cost per clean invoice. Competitors name metrics in prose only.

Concrete assets (2): the script/generator, and the results CSV plus table. A third optional asset: a one page scorecard CSV template.

### Gap to close (competitors have it, we do not)
- ERP posting and approval routing test. We cannot measure it locally; state it as out of scope and give the checklist (short), link the QuickBooks, NetSuite, SAP, Xero posts.
- Running the same set against real vendors. We cannot (DocsAPI not callable, no keys). Say so plainly in the post. Provide the adapter interface so a reader can plug a vendor in.
- Larger sample (Hyperbots 1,000 to 5,000, Mindee snippet 1,000). Answer with the confidence interval at 200, 300, 500 and the point that tests should stratify.
- Blind grading. Add one paragraph: let a person who did not pick the vendor score disagreements.

### Overclaim to remove
- Do not claim the sample size statistics as new (our post 21 and Mindee both cover it).
- Do not claim "first to define STP", "first to test", or "the only guide" for the checklist; seven loaded pages already offer one.
- Do not present Tesseract numbers as a vendor result or as typical of "AI invoice OCR". It is a baseline that shows how the metrics behave, not a market benchmark.
- Do not present synthetic invoice results as real world performance. Name the limits: generated layouts, a few template families, injected defects.
- Do not carry over unsupported claims from post 31 such as "SOC 2 Type II mandatory" into the new post.
- Do not state any DocsAPI result from this test. DocsAPI cannot be called.

## Verdict

**moderate_differentiation.**

Reason: three genuine unique angles and two potential assets, but the assets do not exist yet, and our own site already covers the statistics and the 20 invoice test in prose. Per the ship gate, the post is shippable only if the script, generator and results CSV exist and are linked, every stat has a source or our own measured run, and the Tesseract limits are stated. If those are built and the numbers are real, this becomes strong_differentiation for the "how to test" SERP (not for the "best ocr software" SERP, where we should not compete with this post). If the script is not built, STOP: the prose alone is commodity and would likely land in "Crawled, currently not indexed".

Risk to flag: 21 posts in this cluster were already published in Aug 2026 in a similar prose style. Check GSC index status for invoice-ap-ocr/21 and 07 before adding a post that links to them heavily; if they are not indexed, linking adds little.

## Step 5. Blueprint

### Metadata
- Slug: `invoice-ocr-test-accounts-payable`
- Title (51 chars): How to Test Invoice OCR for Accounts Payable (2026)
- metaTag (58 chars): Invoice OCR Test for AP: Method, Script and Results (2026)
- Description (147 chars): How to test invoice OCR for accounts payable on 200 to 500 invoices: seven metrics, how to score them, and a runnable script with measured results.
- Primary target: "how to evaluate invoice ocr", "invoice ocr accuracy test", "how to test AP OCR vendors". Secondary: "straight through processing rate invoice", "invoice data extraction accuracy metrics". Not targeted: "best ocr software for accounts payable" (link to post 31 instead), "invoice OCR API" (product intent).
- Lead: answer in the first 60 words: use 200 to 500 of your own invoices, score seven metrics, and the one that decides cost is STP. Then measured table.

### H2s (question form, 9)
1. How many invoices do you need to test AP OCR, and which ones? (200 to 500, stratified by vendor, quality tier, multi page; one compact CI table, link to post 21 for derivation)
2. Which seven metrics should you score, and how is each one calculated? (definitions table, see below)
3. How do you build a test set when you cannot share real invoices? (generator with known ground truth; anonymized real set; seeded defects)
4. How do you score an OCR result field by field? (normalization rules, header vs line items, tolerance; script section)
5. What did a baseline run look like on 300 generated invoices? (our measured table, by quality tier; Tesseract 5.5.2 and PyMuPDF; labeled baseline)
6. Why does 95 percent field accuracy give a much lower straight through rate? (arithmetic from our own data; independence caveat; link metrics guide)
7. Does the OCR catch the invoices that should be stopped? (exception catch rate with seeded duplicates, wrong totals, missing PO; link 6, 5)
8. What does one clean invoice cost, counting the exceptions? (formula with labeled inputs the reader fills; link pricing post 19; no invented prices)
9. How do you run the same test on a vendor or your own API, and read the result? (adapter interface; blind scoring; acceptance thresholds set before the run; what we did not test: ERP posting, approvals, and DocsAPI)
Optional 10th: What do published benchmarks say, and how do you use them? (only the approved DocsAPI numbers, labeled as HyperVerge's 2026 benchmark on 1,700 real documents, with the CTA)

### What we can measure locally with open source only

Tools: Tesseract 5.5.2 and PyMuPDF are installed; reportlab 5.0.0 is installed (usable to generate PDFs); Faker is not installed (use stdlib random). Confirmed by running the version checks.

Pipeline:
1. Generate 300 invoices (e.g., 3 layout families, 1 to 3 pages, 3 to 25 line items) as PDFs with reportlab, with a ground truth JSON per invoice. Quality tiers: clean digital (text layer), rendered then degraded (noise, 150 dpi, skew, JPEG), photo like (blur and perspective). Include currencies, date formats, decimal commas.
2. Extract: PyMuPDF text layer for digital PDFs (this is "no OCR needed" baseline), Tesseract on rasterized pages for degraded ones. Then a simple, disclosed rule parser to turn text into fields. Be explicit that the parser is ours and that errors come from both OCR and parser.
3. Score against ground truth.
4. Seed exceptions into a labeled 15 to 20 percent subset: wrong total, duplicate invoice number, missing PO number, line sum mismatch.

Caution: because the invoices are our own templates, accuracy will reflect our templates and parser, not the market. The post should publish the number as what the harness measured and show how the numbers move by tier, not as a ranking.

### Metric definitions to publish (exact)

| Metric | Definition | Formula |
|---|---|---|
| Header field accuracy | Share of header fields (vendor, invoice number, date, currency, subtotal, tax, total, PO) exactly right after normalization | correct header fields / total header fields |
| Line item accuracy | Share of ground truth line items matched on description, quantity, unit price and amount; report row recall and row precision | matched rows / ground truth rows |
| Document accuracy | Share of invoices with zero field errors | zero error invoices / invoices |
| Totals reconcile | Share of invoices where extracted line amounts sum to the extracted subtotal and subtotal plus tax equals total, within 0.01 | passing invoices / invoices |
| STP rate | Share of invoices that pass all of: document accuracy on required fields, totals reconcile, no exception flag, with no human touch. Define the rule set up front | STP invoices / eligible invoices |
| Exception catch rate | Of invoices seeded with a defect that must be stopped, share the pipeline flagged. Also report false stop rate on clean invoices | flagged seeded / seeded |
| Cost per clean invoice | Total cost (software plus review minutes times loaded rate plus error cost) divided by invoices that end clean | total cost / clean invoices |
| Time | Seconds per page of processing and minutes of human review per exception | measured |

Note: user brief lists seven metrics plus time; the table above has 8 rows. Publish as "seven metrics plus time" or fold document accuracy into header. Decide at writing time and keep the count consistent in title, H2 and text.

### Table and script that must ship
- Table 1: sample size vs 95 percent margin (200, 300, 500; link post 21 for derivation, do not rederive).
- Table 2: metric definitions (above).
- Table 3: measured results by quality tier (rows: clean digital, degraded scan, photo like; columns: header accuracy, line item accuracy, document accuracy, totals reconcile, STP, exception catch, seconds per page). All numbers from the real run, with N per tier, and Wilson or normal 95 percent intervals.
- Table 4: field accuracy to document accuracy, computed from our data, next to the independence model prediction (this shows the model's gap, which is honest and new).
- Script: single Python file (generate, extract, score, report) plus a `ground_truth` schema, a `vendor_adapter` stub, a seed value for reproducibility, a requirements note. Host as a downloadable file in `public/` and show the scoring function inline (about 40 lines). Do not describe a script that is not linked (ship gate).
- CSV: per invoice results so readers can check.
- Optional scorecard CSV template for vendor comparison.

### Internal links

From the new post to:
- /resources/blogs/invoice-ocr-parallel-run-sample-size (sample size derivation)
- /resources/blogs/invoice-line-item-ocr (line item failure modes, sum check)
- /resources/blogs/ocr-accuracy-benchmark-2026 (approved benchmark numbers)
- /resources/blogs/understanding-ocr-accuracy-metrics-challenges-and-improvement-strategies (character vs field math)
- /resources/blogs/accounts-payable-ocr (basics, touchless)
- /resources/blogs/best-ocr-software-for-accounts-payable (shortlist first, then test)
- /resources/blogs/build-vs-buy-invoice-ocr (if you build)
- /resources/blogs/3-way-match-invoice-automation (tolerances for STP rules)
- /resources/blogs/duplicate-invoice-detection (seeded duplicate defects)
- /resources/blogs/invoice-ocr-pricing-models (cost inputs)
- /resources/blogs/ocr-pdf-honest-guide (Tesseract methodology)
- /tools/which-ocr (shortlist tool)

From existing posts to the new one (edit one sentence each):
- best-ocr-software-for-accounts-payable (in the five test checklist and the "20 worst invoices" line)
- accounts-payable-ocr (in "How do you roll out AP OCR" or the accuracy H2)
- invoice-ocr-parallel-run-sample-size (reciprocal: "the full test method is here")
- invoice-line-item-ocr (in "How to test a vendor's accuracy claim")
- ocr-accuracy-benchmark-2026 (in "How to run your own benchmark")
- understanding-ocr-accuracy-metrics... (in the next steps)
- build-vs-buy-invoice-ocr (before deciding, run the test)
- ocr-finance (in "How do you choose a finance OCR vendor")
Also add the slug to llms entries and the markdown twin list per the house routine, and request indexing only after the 6 to 10 per day inspect first rule.

### DocsAPI rules for this post
- It may not claim to have run DocsAPI. The vendor adapter section should say that the harness can score any vendor, and that DocsAPI has no public API docs or key available to us for this test.
- Approved numbers only (HyperVerge's 2026 benchmark on 1,700 real documents: 97 to 99 percent clean typed English, 93 percent invoice line items, 91 percent multi page bank statement tables, 81 percent multilingual, 78 percent handwritten, 76 percent phone receipts, about 1.1 s per page; from $0.02 per page, volume discounts above 100K pages per month; demo then free 30 day trial for qualified lenders; about 4M pages a month; built by HyperVerge). Place them in one short labeled box near the end. Note that the audience here is AP teams, while the product is aimed at SMB lending and fintech; keep the CTA light and honest about fit.

### Other writing rules carried from memory
- No em or en dashes anywhere; ranges written as "200 to 500".
- Every percentage needs our run or a linked source. Delete the Hyperbots, Docsumo and other unsourced figures; if we cite a competitor claim, cite it as their claim with a link and label it unverified.
- 2,000 words or more, unique data, links both ways, check rendered page before reporting done.
- No invented anecdotes, no persona stories.

## Open items before writing
1. Confirm GSC index status of the Aug 2026 invoice-ap-ocr cluster (21, 07, 05, 06).
2. Build and run the harness; the post cannot be drafted until Table 3 and Table 4 exist.
3. Decide the metric count wording (seven plus time vs eight).
4. Re-run the SERP in incognito to confirm actual rank order; the search tool does not give positions.

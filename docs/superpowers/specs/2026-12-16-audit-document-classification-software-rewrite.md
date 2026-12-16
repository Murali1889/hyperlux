# Rewrite audit: document classification software (post 26)

Date: 2026-12-16. Page: /resources/blogs/document-classification-software. Primary keyword "document classification software". Google crawled it on 2026-12-03 and left it "Crawled - currently not indexed" (a quality verdict). The Nov 9 index audit row had 2,616 words, 14 inlinks, 3 impressions. The Nov 26 AI-feel audit flagged it: templated opener, "actually"/"genuinely" tics, stacked-qualifier sentences, template headings ("The Pipeline I Recommend", "The Way I Explain Document Classification to Non-Engineers", "What I'd Do Today").

## Why a rebuild, not an edit
The old post had no data behind its main claim ("classification lifted downstream OCR accuracy 8 percentage points"), an unsourced "5-15 percentage points", unsourced FAQ figures ("97-99%", "95%+ with 50-200 examples", "$0.005-$0.02 per document"), a mailroom analogy, a receptionist analogy, a first-person pipeline recommendation and two long architecture sections (LayoutLMv3 vs Donut) that answered a question the buyer did not ask. The searcher's question is a buyer's one: what the tools are, what they cost, how to pick. The page now answers that in the first paragraph with prices read today.

## The "8 points" claim
Grep of data/, public/llms*.txt, app/ and components/ for "8 percentage points", "8 points", "accuracy by 8": the only hits for this claim were post 26 itself (excerpt, description, opening paragraph). No test, CSV or benchmark in the repo supports it, and llms-full.txt does not contain it. Removed everywhere in the post. The nearest measured figure is different and is now cited instead: in post 54, reading pages with Tesseract cost the logistic regression baseline 5.0 points of classification accuracy (100.0% on printed text, 95.0% on OCR text). That measures OCR damage to classification, not classification lifting OCR.

## Overlap check
Post 54 (document-classification-accuracy-test) owns the method: sample size, confusion matrices, thresholds, learning curve, unseen layouts, packet arithmetic, script. This page cites five of its numbers in one or two sentences each and links to it three times; it repeats none of its tables. Post 51 (split-loan-packet-pdf) owns splitting; cited once (8 of 120 vs 118 of 120). Post 18 (aws-textract-vs-docsapi) and keyword page invoice-ocr-api own Textract and invoice-extraction prices; linked, not repeated. New here: the classification-only price and limits table for Azure, Google, AWS Comprehend and Textract Analyze Lending, the monthly cost at two volumes, character-pricing math for Comprehend, training-example minimums by vendor, open-model licenses and RVL-CDIP classes, and the classification vs extraction cost ratio.

## Competitive check (top 3 organic, 2026-12-16)
Searched "document classification software" with the WebSearch tool (not a Google incognito session, so ranking order is approximate). Skipped USPTO PDFs, Wikipedia, review directories (Capterra, GetApp, G2) and vendor product pages (ABBYY, Klippa, Parascript, Doxis). The three blog-style pages competing for the same buyer intent:

1. llamaindex.ai/insights/top-document-classification-software-ocr: vendor listicle, about 1,500 words. Six tools (LlamaParse first, Landing AI, Azure, UiPath, DeepSeek-OCR, ABBYY). No prices, no tests, no thresholds, no "other" class, no license names ("open-weights" only).
2. nutrient.io/blog/best-document-classification-platforms: vendor comparison, about 3,500 to 4,000 words. 15+ tools, six criteria, scenario picks, POC advice. Only price quoted is its own ($0.001 a page). Recommends an explicit unknown class. No tests, no other vendor prices, no license terms for "LayoutLM-class models".
3. docsumo.com/blog/document-classification: tutorial plus vendor pitch, about 3,000 words. Methods, a toy TF-IDF Python demo (six training snippets), routing, testing advice. Unsourced "99% field-level accuracy across 250+ document types". No prices beyond a free-credit offer.

What all three say: definition; test on your own documents; confidence and human review; trained vs zero-shot; a vendor list. What all three miss: any hyperscaler list price with a date; Comprehend's per-character pricing and idle endpoint cost; training minimums by vendor; Azure's splitMode default; the LayoutLMv3 non-commercial license; RVL-CDIP's class list; measured data on real or generated pages; the classification vs extraction price ratio.

| Angle | LlamaIndex | Nutrient | Docsumo | Us | Class |
|---|---|---|---|---|---|
| Definition, what it does | yes | yes | yes | yes, one paragraph | Table stakes |
| Vendor list | yes | yes | partial | yes, only vendors with a public price | Table stakes |
| Test on your own documents | yes | yes | yes | yes, linked to post 54 script | Table stakes |
| Unknown / other class advice | no | yes | partial | yes, quoting Azure's docs and our rules result | One-competitor; countered with data |
| Zero-shot / LLM classification | no | yes | yes | yes, Google's Gemini versions named | Table stakes |
| Dated list prices for Azure, Google, AWS, Analyze Lending | no | no | no | yes | Unique |
| Monthly cost at 10K and 100K pages, Comprehend idle endpoint cost | no | no | no | yes | Unique |
| Training minimums by vendor (1 / 5 / 50 per class, Azure cap 100) | no | no | no | yes | Unique |
| Open-model licenses and RVL-CDIP classes | no | no | no | yes | Unique |
| Measured data (480 pages, OCR as cause of errors, threshold, learning curve) | no | no | toy demo | yes, from post 54 | Unique |
| Classification vs extraction cost ratio | no | partial (cost criterion) | no | yes | Unique |
| Accuracy of the cloud products | no | no | unsourced claim | no, stated as not tested | Gap acknowledged |

Verdict: strong_differentiation. Concrete assets: the sourced price and limits table (11 vendor pages read today) and the cost-at-volume table, plus the linked script and CSVs of post 54.

## Sources read on 2026-12-16
- Azure pricing page (HTML data-amount attributes, US East, S0): custom classification $3 per 1,000 pages, batch custom classification $3, custom extraction $30, prebuilt $10, training $3 per hour, F0 500 pages a month. FAQ: neural model training free for the first 10 hours, then $3 an hour. Notice that Document Intelligence and Content Understanding pricing are being merged in Microsoft Foundry. Commitment tiers list custom extraction, prebuilt and read only.
- Microsoft Learn, custom classification model (updated 2026-10-19): two classes and five samples per class minimum, 1,000 classes and 100 samples per class maximum, 2 GB and 25,000 pages of training data, up to 2,000 pages per PDF or TIFF (F0: first two pages), 500 MB (S0) and 4 MB (F0) files, splitMode none / perPage / auto with none the default in v4.0 2024-11-30, recommends a threshold or an "other" class.
- Google Document AI pricing: custom classifier $5.00 for 0 to 1,000,000 and $3.00 above (savings plans $4.50 / $4.00), custom splitter same, custom extractor $30 / $20, custom processor hosting $0.05 an hour ($438 a year in Google's example), Lending document splitter and classifier $0.05 per classified document. The tier column says "count"; the page's own examples price processors per 1,000 pages, which is how the post reads it.
- Google custom classifier docs (docs.cloud.google.com): two labels minimum, one document per type in training and test sets, 10 per label recommended, v1.5 on Gemini 2.5 Flash with zero-shot, v1.6 on Gemini 3.1 Flash and Gemini 3.1 Pro, a custom model option without generative AI. No pricing and no statement on whether hosting applies.
- AWS Comprehend pricing: 100-character units, 3-unit minimum; $0.0005 per unit (the page's Example 3; the table cell renders from a price API); real-time $0.0005 per inference unit per second, 100 characters a second per unit, 60-second minimum, billed until deleted; training $3 an hour; model management $0.50 a month; no free tier for custom models; scanned PDFs call Textract DetectDocumentText ($0.0015 a page in AWS's example).
- AWS Comprehend guidelines and quotas: 2 to 1,000 classes (multi-class), 2 to 100 (multi-label); CSV format 50 training documents per class (multi-class), 10 (multi-label); native document models always train from CSV; native training up to 10,000 pages; real-time native input one page, 10,000 characters; async classification jobs up to 25,000 pages and 25 GB. (The "100 pages per PDF, 500 files" limits on that page belong to custom entity recognition, not classification; a first draft used them by mistake and was corrected.)
- AWS March 2026 availability notice (via search): only topic modeling, event detection and prompt safety classification closed to new customers; custom classification not affected. Not mentioned in the post.
- AWS Textract pricing (default region US West, Oregon): Analyze Lending $0.07 a page to 1 million, $0.055 after, 2,000 pages a month free for three months for new customers; unsupported page types not classified or extracted.
- Hugging Face: microsoft/dit-base-finetuned-rvlcdip (MIT, RVL-CDIP 400,000 images, 16 classes), naver-clova-ix/donut-base-finetuned-rvlcdip (MIT), microsoft/layoutlmv3-base (CC BY-NC-SA 4.0). RVL-CDIP dataset card: the 16 class names, subset of IIT-CDIP from the Legacy Tobacco Document Library. DiT abstract (arXiv 2203.02378): document image classification 91.11 to 92.69.

## Metadata and checks
- metaTag (HTML title) and title (H1) differ in wording, same topic. description in range. dateModified 2026-12-16, last_updated "December 16, 2026". id, slug, author, category, image, date and datePublished unchanged. No `summary` field added, to keep the object shape.
- Old FAQ figures removed: "97-99%", "95%+ with 50-200 examples per class", "$0.005-$0.02". New FAQ answers repeat body figures only.
- External links: 3 (Azure pricing, Google Document AI pricing, AWS Comprehend pricing). Other sources are named in the text without links, per the brief's 2 to 3 external links.
- llms.txt and llms-full.txt have no entry for this slug, so nothing was changed there.
- Reverse links (link-only, dates unchanged): keyword-pages/smb-lending-automation-document-processing.ts (indexed) and keyword-pages/ocr-for-lending-and-underwriting.ts (indexed). Not post 54 and not post 18 (dateModified 2026-12-16).

## For the owner
- The cloud figures are list prices only. Nothing was run against Azure, Google or AWS.
- Google's hosting charge for custom processors ($0.05 an hour) may or may not apply to every classifier version; the post says so instead of guessing.
- The post says classification is included in DocsAPI's per-page price. That is stated in llms-full.txt ("No charge for table extraction or classification: included in base price") and in post 54, but it is outside the short approved-claims list in the brief. Confirm or cut that one sentence.
- Request indexing after deploy. Nothing committed or pushed.

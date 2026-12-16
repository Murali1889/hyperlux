# Rewrite audit: free online OCR tools (post 06)

Date: 2026-12-16. Page: /resources/blogs/free-online-ocr-tools. Primary keyword "free ocr online". The site's highest-impression page for head terms: 3.51K impressions in the 28 days to Dec 14, average position 16 (ocr free 198 at 22.8, free ocr 193 at 19.2, ocr tool 113 at 29.6, free ocr pdf 111 at 18.4, best free ocr online 45 at 7.3, free ocr software 33 at 6.9), plus long AI-style queries ("which ocr tools offer the best free tier for testing?" at 4.1, "what is the best free tool to ocr a pdf?" at 6.8, "how do you ocr scanned pdfs server-side without a cloud api").

## Why a rebuild, not an edit
The old post was fabricated: a "Tuesday, four hours, one coffee shop" story, a 12-page mortgage application nobody tested, scores out of 50, six unnamed tools, "about 92% on typed text" for Smallpdf and "two operations per hour" for iLovePDF. No data existed behind any of it. Owner rule: nothing invented. The page was rebuilt around a test we ran today, with every other fact taken from a page fetched today and linked.

## Overlap check
Grep of data/new-blogs before designing the test. Already covered, so linked and not repeated: phone photo vs scan vs screenshot (58), low contrast and reversed text (61), photocopy generations (60), fax and TIFF formats (40), Tesseract page modes (08), multilingual with language packs (42), preprocessing (45), tables from scanned PDFs (47). New here: four free engines compared on the same pages, tesseract.js (what our browser tool runs) against the Tesseract CLI, Apple's Vision framework, OCRmyPDF, two structure checks, and the free websites' own stated limits. One tension handled in the post: post 08 found Tesseract's default mode interleaved short two-column blocks (about 60 words a column); here it kept full-page columns 6 of 6. The post says so and links 08 rather than claiming columns are safe.

## The test (public/downloads/free-ocr-tools-test/)
54 generated pages, 6 each of: 1x app screenshot, typed letter at 300 DPI, same at 150 DPI, two-column page, invoice with a 10-row table, 203 DPI thermal receipt, 8 point terms page, Spanish letter, mild scan (skew, blur, noise, JPEG). Only eng, osd and snum are installed for Tesseract, so Spanish was read with the English model.
Engines: Tesseract 5.5.2 CLI (Homebrew model is byte-identical to tessdata_fast eng, git blob bbef467), tesseract.js 5.1.1 in Node with createWorker("eng", 1) like the tool (model 4.0.0_best_int, 2,952,873 bytes gz, default page mode 6), Apple Vision VNRecognizeTextRequest accurate (default language en_US, language correction on, revision 3), OCRmyPDF 17.15.1 (installed without Ghostscript, --output-type pdf). Controls: CLI --psm 6, tesseract.js psm 3, Vision with es-ES first.
Rerun from scratch into a second folder: every accuracy column identical (see "Reproducibility" below); only timings differ.

Headline numbers (summary.csv): every engine read every clean typed page type at 99.9% character accuracy or better. Two-column: CLI 99.99% in order, 6/6 kept; tesseract.js 27.66%, 0/6; Vision 94.70%, 5/6. Invoice rows intact: CLI and tesseract.js 100%, OCRmyPDF 59/60, Vision 0% as returned, 86.7% grouped. Screenshot: CLI 59.81%, tesseract.js 88.46%, Vision 99.94% grouped; OCRmyPDF refused all six (DpiError at 72 DPI). Spanish accented words: Tesseract 19.7%, Vision 94.1%. tesseract.js and CLI gave identical text on 21 of 54 pages; with the page mode matched, 0.6% character difference.

## Word count and metadata
- Body 3,382 words of rendered text, FAQ 626, total 4,008. readTime 18 min (site runs about 220 words a minute; post 61 is 2,594 words at 12 min).
- metaTag (renders as the HTML title): "Free OCR Online: Which Tool Reads Best? 54 Pages Tested", 55 chars, primary keyword at the start.
- title (H1): "Free OCR Tools Tested on 54 Pages: Which One to Use", 51 chars. Same meaning as the metaTag. The false "I Tested 11. Only 2 Are Worth Using." is gone.
- description: 158 chars. excerpt 378 chars and summary rewritten to the same findings.
- dateModified 2026-12-16T00:00:00.000Z, last_updated "December 16, 2026" (sitemap takes its date from dateModified). id, slug, author, category, image, date and datePublished unchanged.
- secondary_keywords: free ocr, ocr free, free ocr pdf, ocr pdf free, online ocr free, best free ocr, free ocr software, ocr tool, tesseract.js vs tesseract, apple vision ocr.
- 13 question H2s. Words per section: intro 237, then 225, 271, 186, 307, 232, 225, 171, 240, 289, 210, 221, 172, 283. Three sections sit just under 200.
- FAQ: 8 self-contained answers covering the People Also Ask questions (best free OCR tool, any free OCR software, is Google OCR free, can ChatGPT run OCR) and the long GSC queries (best free tool to OCR a PDF, best free tier for testing), plus columns/tables and file retention. The ChatGPT answer quotes only OpenAI's help page and says we did not test it.
- Zero U+2014 and zero U+2013 in the post, llms.txt, llms-full.txt and every file edited for inbound links.
- `npx tsc --noEmit -p tsconfig.json` exits 0.

## Outlinks
Internal (12 links, 11 targets, 3.5 per 1,000 body words), all slugs resolved against `slug:` in data/:
- /tools/free-ocr twice in the first two paragraphs ("free OCR tool", "browser OCR tool on this site")
- optical-character-reader-2026 ("Tesseract page mode test"), photocopy-of-a-photocopy-ocr-accuracy ("copy-of-a-copy test"), phone-photo-vs-scan-ocr-accuracy ("phone photo, scan and screenshot test"), ocr-low-contrast-reversed-text-test ("low contrast and reversed text test"), multilingual-ocr-guide ("16-language OCR test"), scanned-pdf-searchable ("scanned PDF searchable on Mac, Windows and Linux"), make-pdf-searchable ("making a PDF searchable without Acrobat"), convert-fax-tiff-jpg-png-to-text ("converting fax, TIFF, JPG and PNG to text"), aws-textract-vs-docsapi ("AWS Textract and DocsAPI comparison"), paddleocr-vs-tesseract-vs-docsapi ("PaddleOCR, Tesseract and DocsAPI test"). No repeated anchors.
External (16), each fetched today: Apple VNRecognizeTextRequest docs (via the docs JSON endpoint), OCRmyPDF introduction, tessdata_fast on GitHub, Adobe Acrobat online OCR, OCR.space and its API page, Google Drive help 176692, Smallpdf OCR, iLovePDF OCR, pricing and security pages, onlineocr.net, newocr.com, FreeOCR.AI, Google Cloud Vision pricing, OpenAI image inputs FAQ.
Downloads (8): free_ocr_test.py, tjs_ocr.js, vision_ocr.swift, per_page.csv, per_page_rerun.csv, summary.csv, engine_agreement.csv, run_info.json. Sample image public/images/free-ocr-two-column-sample.png (85 KB, 1200 x 446).
Inbound: 8 posts plus the tool page already link here. Four of them repeated the removed claim and were corrected (see below).

## SERP competitors and what we have that they lack
Page 1 for "free ocr" (Google US, 2026-12-16, from the brief) is all tools: Adobe Acrobat online OCR, ocr.space, freeocr.ai, onlineocr.net, newocr.com, Google Cloud OCR, a Microsoft Store app and a Chrome extension. The AI Overview cites Adobe, OCR.space, a Reddit thread on the Google Docs trick, FreeOCR.AI and SimpleOCR/Tesseract.
What their pages state (fetched today, nothing uploaded): free limits are mostly missing or vague (Adobe, Smallpdf, Drive give no numbers; onlineocr.net 5 files an hour as a guest; FreeOCR.AI 10 images a day; iLovePDF 1 file and 15 MB per task); Adobe requires sign-in to download; deletion promises range from "immediately" (OCR.space) to one hour (Smallpdf) and two hours (iLovePDF); onlineocr.net contradicts itself ("No data is transmitted or stored" vs output stored a month). None publishes an accuracy figure, none says how it handles columns, tables or screenshots except Google's help page, which warns tables and columns are "not likely to be detected".

| Angle | Class |
|---|---|
| A free tool you can use right now | Table stakes (we link our own tool twice in the first screen) |
| "Accurate", "AI-powered" with no numbers | Overclaim on competitor pages; we quote none of it |
| Measured accuracy by page type for four free engines on the same 54 pages | Unique |
| Reading order and table-row checks per engine | Unique |
| Our own tool's engine vs the Tesseract CLI, with the cause (page mode) isolated by controls | Unique |
| A side-by-side of what eight free sites state about limits, sign-in and file retention, each linked | Unique as a set; each fact is on the vendor's own page |
| Script, per-page CSV, rerun CSV | Unique |
| Accuracy of the websites themselves | Not covered: no uploads by rule, stated in the post |

Verdict: strong_differentiation.

## AI-tell read
- Grep over body and FAQ for actually, genuinely, delve, landscape, worth noting, crucial, seamless, robust, leverage, comprehensive, moreover, furthermore, notably, navigate, unlock, pivotal, realm, "what to do next", "in conclusion", "short answer": zero hits.
- No bold-label bullets. No "What to do next" closer; the last section is limits plus rerun instructions. First person is only "we" about this test; no anecdotes.
- Section shapes vary: a decision table, plain lists, an ordered engine list, a figure, a speed table, a vendor table, a code block, short prose sections.
- Read aloud: the answer and the key numbers are in the first paragraph. Sentences that could read as filler were cut or replaced with a number ("Free OCR gives you characters, and it does not mark the wrong ones" is followed by the receipt error rates). The FAQ repeats body numbers on purpose so each answer stands alone.
- One advice sentence that was not tested (zoom before taking a screenshot) is now marked as untested.

## Old claims removed
- Title "Free Online OCR Tools: I Tested 11. Only 2 Are Worth Using." and metaTag "I Tested 11 (Only 2 Worth It)".
- The Tuesday, four hours, coffee shop story; the 12-page mortgage application with tilted pages, a signature, a table on page 7 and a Spanish page; the 50-point scoring.
- Scores: Google Drive 41/50, "ocrmypdf web UI" 40/50, Smallpdf 32/50, iLovePDF 30/50, six unnamed tools under 25/50.
- Google Drive "no file size limit until about 50 pages" (Google's help page says 2 MB), "accurate on typed text", signature page "came through as gibberish".
- A "free hosted version at a few community-run sites" of OCRmyPDF.
- Smallpdf "two documents per day", "about 92% on typed text", "nags constantly"; iLovePDF "two operations per hour", "ad redirects".
- Watermark trap "hit three times", "$9.99/month"; email trap "two of the 11 tools", "added to their training set"; slow lane "$4 premium queue"; two tools whose terms allow AI training.
- "Paid OCR APIs typically run $0.01-$0.05 per page", "$5-$25" a month; the grocery store analogy; "I write about cost math like this often".
- Old FAQ: free tools "most are not" safe; "our benchmark measured 97-99%" applied to free tools (that is the DocsAPI benchmark figure); "None of the free online tools handle tables well"; "$5-25/month".

## Same false claim on other pages, corrected today (no date bumps; one-sentence fixes)
- app/tools/free-ocr/page.tsx: "We tested 11 free tools on one 12-page document, and only 3 were worth using" replaced with what the new test did.
- data/new-blogs/35-best-ocr-software-2026.ts: body sentence (11 tools, 12-page mortgage application, only 3 worth using), a list item ("11-tool free OCR test") and an FAQ answer (11 tools, only 2) replaced.
- data/new-blogs/01-make-pdf-searchable.ts: "ran 11 free online OCR tools on the same scanned document and two held up" replaced.
- data/new-blogs/07-pdf-parser-online.ts: "test of 11 free online OCR tools scrambled layouts" replaced with the measured column and table behavior.
- data/new-blogs/40-convert-fax-tiff-jpg-png-to-text.ts: anchor promised "which ones are safe to upload to"; now "what each free site says it does with your upload".
Grep for "11 free", "tested 11", "11-tool", "11 tools", "12-page mortgage", "only 3 were" across data, app, components and llms files: zero hits.

## Reproducibility
Second run from scratch (same seed, fresh tesseract.js model download) into a separate folder: per-page accuracy and structure columns identical to the published CSV for all 384 rows; timings differ, as expected. One timing claim was changed because of the rerun: Vision's first call took 49.2 s in run one and 0.56 s in run two, so the post calls it a one-time load, not a per-process cost.

## For the owner
- Our browser tool's default (tesseract.js page mode 6) reads straight across two-column pages (0 of 6 in order). Mode 3 fixes that but costs screenshots (88.46% to 69.77%) and receipts (97.39% to 89.17%). A "page has columns" switch in the tool would let users choose. The post states the current behavior plainly.
- For PDFs the tool renders pages at scale 2 (about 144 pixels per inch for a letter page). Fine for 11 to 12 point text in our test; small print at that size was not tested.
- The tool page says the first run "downloads about 10 MB of language data". The English model alone is a 2.95 MB download; the engine files add to that, but we did not measure the total, so this is a check, not a correction.
- Request indexing for the page after deploy. Nothing committed or pushed.

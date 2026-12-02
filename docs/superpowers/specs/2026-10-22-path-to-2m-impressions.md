# Path to 2M impressions in 2 months (docsapi.co), written 2026-10-22

Source: Search Console API pull of 2026-10-22 (data to Oct 19), X and Reddit monitor, skill file `references/40-community-tips.md`.

## Where we are
- Last 7 days: 3,341 impressions, 3 clicks. Previous 7 days: 1,911. Four weeks ago: about 1,000 a week. Impressions are growing, clicks are not.
- About half of impressions come from five accounts-payable queries at positions 72 to 78 (page 8). Nobody clicks there.
- Index status of 219 sitemap URLs: 153 indexed, 50 crawled not indexed, 13 discovered not indexed, 2 unknown, 1 soft 404 (`/documents/financial-docs`).
- The only clicked query is "abbyy finereader alternative" (position about 28).

## The honest math
2M in 60 days is about 33,000 impressions a day. We are at about 480 a day, so the target is roughly 70 times today's rate.
- If weekly impressions double every week for eight weeks (3.3K, 6.6K, 13K, 26K, 53K, 106K, 212K, 424K), the eight-week total is about 840K.
- Doubling every two weeks gives about 230K.
- One community yardstick: a small dev-tool site reports 137K impressions in six months from comparison pages and engineering blogs (self-reported, unverified).
So 2M is a stretch north star, not a forecast. Track the weekly growth rate, and re-forecast after two weeks of the new data. We do not have search volumes for the target queries, which is the missing input for a real forecast.

## What moves impressions, in order
1. **Get the AP cluster off page 8.** It already holds half of all impressions. Done 2026-10-22: the buyer's guide now has published prices and integrations for BILL, Melio and Tipalti with source links, plus 8 new internal links from the invoice cluster. Next: backlinks to it, and a second pass after Google recrawls.
2. **Get the 63 non-indexed pages indexed.** Each indexed page adds long-tail impressions. Strengthened so far: purchase orders, contract abstraction, financial-docs hub, readable-PDF post.
3. **Be citable in AI answers.** Semrush reports AI Overviews on 96% of "best X for Y" queries and rising on "alternatives" and "vs". The AP guide, the benchmark post and the abbyy alternative page are the ones to keep sharp. llms.txt has almost no measured effect, so do not spend more time there.
4. **Third-party presence.** Reddit is a heavy AI citation source. Real answers in the subreddits where buyers ask (owner posts, we draft). The benchmark chart is the asset to pitch for backlinks.
5. **Comparison pages, only where we have data.** Google Document AI is named in the benchmark but has no per-engine numbers, so a "vs Google Document AI" page needs a new test first. We do not write a page without data.

## Daily and weekly loop
- Daily: `~/docsapi-gsc-monitor/run_daily.sh` (GSC), X and Reddit monitor, digest.
- Weekly: compare impressions, clicks and average position by page cluster; recheck AI visibility; request indexing for changed pages; pick the next page from queries at positions 5 to 20.

## Added after the full X and Reddit read (same day)
- **Yardsticks.** Two self-reported small-site cases land at about 100K to 137K impressions in three to six months. That is strong execution, and 2M in two months is about 20 times that pace.
- **Impressions are a weak target on their own.** Three independent reports say AI Overviews can remove clicks even at a top position (a page at position 4.2 with 100K impressions and 105 clicks). Track clicks, demo requests, and whether DocsAPI is named or cited in AI answers. The prompt set is in `2026-10-22-ai-visibility-prompts.md`.
- **Audit before publishing more.** Consistent facts across pages, schema and files matter more than volume. Done today: two posts showed DocsAPI at $0.01 to $0.05 per page (approved: from $0.02), and several older posts carried unsourced case studies and ROI figures (a global insurer story that implied a DocsAPI customer, an 85% processing-time claim, $148K monthly savings, a 71% to 58% neobank anecdote). All removed or relabelled as illustrations.
- **Pace.** Publish at a human pace. Do not mass-publish or mass-translate.
- **Third-party corroboration** is what finance-type answers lean on. This remains the biggest gap and needs the owner.
- **llms.txt** has four independent reports of negligible measured effect. Keep it accurate, do not invest more.

## Open risks
- `/documents/financial-docs` is a soft 404 in Google even though the live page is fine. About half the text blocks render at opacity 0 until scrolled (framer-motion `whileInView`). Unproven cause. Check with a URL Inspection live test.
- The benchmark post says "8 engines" but names 7.
- Anecdote-style first-person openings in several posts are unverified.

## Status 2026-11-17 (day 26 of 60, window ends 2026-12-21). The 2M goal stays.
- Search Console data runs to Nov 15. Cumulative since Oct 22: about 14,700 impressions. Daily: about 500 until Nov 11, 1,360 to 1,690 on Nov 13 to 15 (overlaps the Nov 10 core update, which should finish about Nov 24, so the jump may not hold).
- Required pace to reach 2M by Dec 21: about 55,000 a day. Flat at 1,600 a day gives about 73,000; 4% daily growth gives about 146,000.
- 42% of impressions are accounts payable terms at positions 40 to 80 (AP guide moved to about 15 on Nov 15). Long question queries are only about 2.5% of impressions, so the regex-filter workflow is cheap but small.
- Queries like "what ocr api captures shipment details from packing list files?" rank at 3 to 7 with zero clicks, and look like AI query fan-out rather than human searches.
- Work queue (one audited, tested post at a time; each needs new data, no reuse of the purchase order data): 1 done, `extract-tables-from-scanned-pdf`; 2 done, `duplicate-invoice-detection-ocr` (AP cluster, links both ways to the AP guide); next candidates from AP and invoice queries: invoice number and date field accuracy by layout, scanned invoice to Excel, bank statement OCR errors that break balances.
- Do not edit or judge pages changed Nov 3 to 16 until about Dec 1 (core update rollout plus a week).

## Status 2026-11-20 (day 29 of 60). The 2M goal stays.
- Search Console data runs to Nov 17. Daily impressions held at 1,395 to 1,474 on Nov 14 to 17; average position went from about 60 (Nov 1 to 10) to about 20. Cumulative since Oct 22: about 17,500. Required pace to reach 2M by Dec 21 is now about 58,000 a day; flat at 1,400 a day ends near 65,000.
- The jump is ranking movement on head terms during the core update, not AI Overview citations: only 156 of 5,678 query-attributed impressions in Nov 12 to 17 came from queries that newly reached the top 3. "ocr accounts payable" moved from about 52 to 26, "accounts payable ocr software" 77 to 36, "free ocr" 64 to 25, "fraud detection api" 80 to 20. The update had no completion notice on Nov 20, so this can still reverse.
- Index: Search Console shows 191 indexed and 52 not indexed. 8 of the 9 never-crawled posts from the Nov 9 audit that I inspected are now indexed without a request; the ninth, `know-your-customer-documents`, was crawled Nov 15 and is still not indexed (a quality decision, not a discovery gap). `readable-pdf-vs-image-pdf` and the purchase orders page are still not recrawled since their Nov 13 rewrites (last crawls Sep 24 and Sep 23). Post 49 was indexed within a day.
- Requested indexing Nov 20 (6, then Quota Exceeded): `/use-cases/id-proofing`, `kyc-document-verification`, `/documents/financial-docs/bank-statements`, `invoice-ocr-cfo-business-case`, `3-way-match-invoice-automation`, `duplicate-invoice-detection`. Still to request from the audit's stale list: `personal-loan-document-ocr`, `smarter-invoice-processing-...`, `ocr-pdf-honest-guide`, `pdf-parser-online`, `partial-shipment-invoice-matching`, `ap-clerk-day-before-after-ocr`, `4506-c-tax-transcript-ocr`, `idp-vs-ocr-...`.
- Work queue: 3 done, `bank-statement-ocr-errors-balance-check`; 4 drafted, `extract-invoice-data-to-excel` (600 invoices, merges the "invoice number and date accuracy" and "scanned invoice to Excel" topics; reverse links from `duplicate-invoice-detection` and `invoice-ocr-quickbooks-integration`, both last changed before Nov 3). After Dec 1, add reverse links from `duplicate-invoice-detection-ocr`, `multi-currency-invoice-ocr` and the AP guide, which are inside the freeze window.

## Status 2026-11-26 (day 35 of 60)
- Search Console data runs to Nov 23 (1,502 impressions, 5 clicks that day). Nov 10 to 23: about 18,900 impressions against 6,600 the 14 days before; cumulative since Oct 22 about 24,000 impressions and 67 clicks. Biggest movers: free-online-ocr-tools 2,342 at 22.0 (609 at 58.4 before), paddleocr-vs-tesseract-vs-docsapi 1,107 at 6.1 with 12 clicks. New posts: bank-statement-ocr-errors-balance-check 11 at 7.6, extract-invoice-data-to-excel 6 at 12.2.
- Google docs checked: ranking principles, gen-AI controls (Search generative AI control is a Search Console setting, not a ranking signal), stay-informed (judge an update only when complete plus a week of data), back button FAQ (no issue on this site), Search Analytics API branded and multimodal filters. December core update preannounced, not started.
- Search Console AI features report: about 2,500 impressions Aug 24 to Nov 23 across 103 pages, so the site is included.
- Indexing: post 51, /about and 5 stale posts requested Nov 25 (quota hit at 8); idp-vs-ocr requested Nov 26. ap-clerk-day-before-after-ocr and 4506-c-tax-transcript-ocr wait until today's edits are live.
- AI-feel audit of all 236 sitemap URLs (docs/superpowers/specs/2026-11-26-ai-feel-audit.md). Fixed: stock copy on the home, products, industries, demo, solution, use-case and document pages (219 sentences, 100 component files); 58 templated blog excerpts; 832 filler adverbs in 60 posts; invented case studies and unsourced stats in 4 posts (SBA post retitled). Open: full rewrites of 4 legacy posts and 61 Aug to Sep posts (71 of 84 in that group had no impressions in 14 days), 23 frozen posts after Dec 1.
- No new post today: the day went to the audit the owner asked for. Post 52 moves to the next run.

## Status 2026-11-25 (day 34 of 60). The 2M goal stays.
- Search Console data runs to Nov 22. Daily impressions Nov 18 to 22: 1,275, 1,332, 1,495, 1,243, 1,128 (Nov 21 and 22 are a weekend). Average position slid from 16.7 (Nov 18) to 28.5 (Nov 22). Clicks rose: 33 in Nov 16 to 22 against 8 the week before. Cumulative since Oct 22: about 22,500 impressions and 62 clicks. Required pace to reach 2M by Dec 21 is now about 68,000 a day; flat at 1,300 a day ends near 60,000.
- The November core update finished Nov 24 (Search Status Dashboard). Google preannounced a December 2026 core update the same day, aimed at "longer and more complex questions". Expect a second round of ranking movement in December, so a Dec 1 read of the Nov 3 to 19 edits will be noisy.
- Index: the GSC monitor had been inspecting a frozen Oct 22 sitemap copy (219 of 234 URLs). Refreshed on Nov 25; all 16 missing URLs are indexed, including posts 46 to 50 (`extract-invoice-data-to-excel` crawled and indexed Nov 20). All 6 pages requested Nov 20 were crawled and indexed that day. 30 of the original 219 are still not indexed; the 8 queued stale posts are still "Crawled, currently not indexed" with last crawls from Jul 27 to Nov 3.
- First impressions for new posts (Nov 18 to 22): `bank-statement-ocr-errors-balance-check` 9 at position 7.9, `extract-invoice-data-to-excel` 6 at 12.2, `duplicate-invoice-detection-ocr` 18 at 34.1.
- Google's new "Attribution and factuality in Search generative AI features" doc says to avoid changing a page's date unless the content substantially changed. Stop bumping dates for one-sentence reverse links (done on Nov 20 for `duplicate-invoice-detection` and `invoice-ocr-quickbooks-integration`).
- Work queue: 5 drafted, `split-loan-packet-pdf` (post 51; 540 generated loan packets, 8,419 pages; type-change splitting 8 of 120 fresh packets, the script 118 with both misses flagged; unseen wording 0 of 120 but all flagged). Chosen because GSC shows AI fan-out questions such as "which api can organize mixed loan packet documents for review?" at positions 9 to 10 and no page on splitting. Reverse link added now from `w2-1099-tax-form-ocr-underwriting` (last changed Sep 21; no date bump). After Dec 1: relink the "No document boundaries" bullet in `mortgage-ocr` (it points to a cropping guide), link from the `document-classification-software` FAQ sentence on mixed packets, row 10 of `smb-lending-automation-document-processing`, the "split at document boundaries" line in `bulk-and-high-volume-ocr-processing`, and `pay-stub-income-verification-ocr`.
- Applied Google's Nov 24 AI attribution doc: snippet controls checked (max-snippet -1 site wide, nothing blocks AI features), new `/about` page (who builds DocsAPI, what it does and does not do, benchmark, access and pricing, how our tests are run, author), linked from the footer, sitemap and llms files. Not yet done because Chrome did not respond: confirm the site is included in Search generative AI features in Search Console, read the Generative AI performance report, and request indexing for post 51, `/about` and the 8 queued stale posts.

## Status 2026-12-02

- GSC through Nov 30: 1,506 impressions and 5 clicks (Nov 29: 1,374). Cumulative since Oct 22: 35,646 impressions, 99 clicks. Impressions are flat at about 1,400 to 1,500 a day after the 2,100 peak of Nov 26 and 27; no December core update signal yet.
- The AP cluster is the biggest block: `accounts-payable-ocr` (about 1,030 impressions at position 16 for "ocr accounts payable", plus 960 for the reversed phrase) and `best-ocr-software-for-accounts-payable` (about 5,000 impressions across five queries at positions 40 to 62). Both were updated on Dec 1 with the measured results from post 53 and are live; neither has been recrawled yet (last crawls Nov 19 and Nov 26), so no judgment before about Dec 12.
- Shipped Nov 30 to Dec 2: post 53 (`invoice-ocr-test-accounts-payable`, indexed within a day), post 54 (`document-classification-accuracy-test`, crawled Dec 2, currently "Crawled - currently not indexed", normal for a new page), downloads for both, reverse links, the AP pair update, ocr-finance and 7 more rewrites.
- Index state: `make-pdf-searchable` and `scanned-pdf-searchable` are still "Discovered - currently not indexed" (never crawled); `ocr-pdf-honest-guide` is "Crawled - currently not indexed" since Nov 3 (the rewrite is not recrawled). The Search Console request quota ran out on Dec 1 after 10 requests.
- Next request order (rolling quota): scanned-pdf-searchable, make-pdf-searchable, ocr-pdf-honest-guide, accounts-payable-ocr, best-ocr-software-for-accounts-payable, post 54, invoice-ocr-quickbooks-integration.
- Open owner items: third-party corroboration (other sites and listings that mention DocsAPI) is where agent visibility is still thin and cannot be done from this repo; Reddit API script app for the monitor; Bing index status of docsapi.co.

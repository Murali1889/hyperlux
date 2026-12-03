# Where DocsAPI should get listed or mentioned, researched 2026-12-03

Nothing here was posted, submitted, emailed or committed. No accounts were created. Every claim about a third-party page has the URL I actually opened or saw in a search result. Where I could not open a page I say "not verified".

## How to read the evidence limits (honest section)

- My search tool is a general web search, not Google. Result order is a rough guide to what ranks, not a Google SERP capture. I could not run ChatGPT, Perplexity or Google AI Overviews, so "which domains get cited by AI assistants" is **not verified**. What I can show is which domains the search tool returns for the target queries, which is the same pool those assistants draw from.
- Reddit is blocked for my tools (the search tool refused `reddit.com`, and fetching `www.reddit.com` failed). So Reddit thread URLs, ages and open or closed status are **not verified**. Section C says what to do instead.
- Several directory pages returned 403 to my fetcher (G2 category and seller pages, SourceForge, Software Advice partly). For those I rely on what the search tool showed, and I mark it.
- Source facts about DocsAPI come only from `public/llms-full.txt`. The approved profile facts come from `2026-10-22-third-party-presence-drafts.md`.

## 1. Who ranks for the target queries

Top results as returned by the search tool on 2026-12-03, in the order returned. "Vendor" means the page is written by a company that sells a competing product.

| Query | Domains returned (order) and page type |
|---|---|
| best OCR software for accounts payable 2026 | tipalti.com (vendor listicle), klippa.com (vendor listicle), precoro.com (vendor listicle), softwareadvice.com/ocr (directory category page), dev.to (community post), docsumo.com (vendor, two pages), gitnux.org (rankings site, commission disclosed), zipdo.co (rankings site), learn.g2.com (G2 learn hub article), wifitalents.com (rankings site), g2.com/categories/ocr/themes/ap-automation (G2 category theme page), dokka.com (vendor), guideflow.com (vendor) |
| best invoice OCR API | llamaindex.ai (vendor), nutrient.io (vendor), g2.com/products/invoice-ocr-api (G2 product page), dev.to x4 (edenai, azapi, kevin_meneses, artturijalli), producthunt.com (a competitor's review page), veryfi.com (vendor), edenai.co (vendor), tipalti.com, docuclipper.com, docsumo.com x2, precoro.com, invoicedataextraction.com |
| best OCR API | llamaindex.ai, mixpeek.com, docsumo.com x3, klippa.com, developer.puter.com, dev.to, nanonets.com, rapidapi.com blog and RapidAPI collection page, nordicapis.com, ironsoftware.com, itechguides.com (paid-placement directory), lido.app, hyperverge.co/blog/best-ocr-api, alternativeto.net/software/ocr-space, beam.cloud, nutrient.io |
| bank statement OCR API | learn.microsoft.com (official docs, x4), mindee.com x3, veryfi.com x3, docuclipper.com x3, dev.to x2 (azapi), llamaindex.ai x2, apify.com |
| document classification software | llamaindex.ai, abbyy.com x2, klippa.com, wifitalents.com, getapp.com x2 (feature page), capterra.com (feature page), apryse.com, g2.com/products/document-classification, wikipedia.org x2, nutrient.io, doxis.com, nanonets.com, gitnux.org, softwareone.com, patents |
| OCR vs IDP | techtarget.com, abbyy.com, dev.to x2, appian.com, docsumo.com x3, docuclipper.com, astera.com, naviant.com, nutrient.io x2, provectus.com, netcall.com, rossum.ai, hyperscience.com/.ai, hyperverge.co, g2.com/glossary, infrrd.ai, algodocs.com, scribd.com |
| AWS Textract alternatives | llamaindex.ai, nanonets.com, nutrient.io x2, apryse.com, docsumo.com x2, gartner.com/reviews (alternatives pages), extend.ai, superlinked.com, lido.app, apispine.com, thestartupfounder.com, capterra.com (alternatives page), aiproductivity.ai, fitgap.com x2, alternativeto.net, mindee.com, ironsoftware.com |
| ABBYY FineReader alternatives | gartner.com/reviews, alternativeto.net x2, nanonets.com, g2.com (FineReader Server alternatives), capterra.com (multiple country domains), softwareadvice.com (multiple country domains), setapp.com, getapp.com (multiple), updf.com, wondershare.com |
| PaddleOCR vs Tesseract | arxiv.org x3, slashdot.org, learnopencv.com, ironsoftware.com, best-of-web.builder.io, daily.dev, aclanthology.org, mljourney.com, Google Slides, csdn.net, codesota.com x3, imagetotable.ai x2, pdnob.com, expertbeacon.com, quasa.io (Chinese article that cites DocsAPI), levelup.gitconnected.com (Medium-family), nanonets.com |

What this tells us:

1. Page type mix is vendor blogs first, review directories second (Capterra, GetApp, Software Advice, G2, AlternativeTo, Gartner Peer Insights alternatives pages), and dev.to as the only community platform that shows up repeatedly (4 of the invoice API results, 2 of OCR vs IDP, 1 of AP OCR, 1 of best OCR API).
2. Directory "alternatives" pages dominate the two "alternatives" queries. Those are the most direct place for a product listing to matter, and DocsAPI is on none of them.
3. For "PaddleOCR vs Tesseract" the pool is research papers and benchmark blogs, not directories. Our own post is the right asset there, and one outside article already cites it (see section 3, row B7).
4. No Wikipedia article ranks for the commercial queries. Wikipedia appears only for the generic "document classification" definition.
5. Reddit and Hacker News do not appear in any of the top lists I got, but I cannot see Reddit at all, so absence is not evidence.

## 2. Does DocsAPI already have a listing

Searches run: `DocsAPI HyperVerge OCR site:g2.com`, `DocsAPI docsapi.co OCR site:capterra.com`, `DocsAPI docsapi.co`, `site:producthunt.com`, `site:crunchbase.com`, AlternativeTo, SourceForge, GetApp, Software Advice, and the `"docsapi.co"` exact phrase.

| Place | DocsAPI listing | HyperVerge listing | Evidence |
|---|---|---|---|
| G2 | No | Yes, but for identity verification (60 reviews, 4.7 per search snippet) | https://www.g2.com/sellers/hyperverge, https://g2.com/products/hyperverge-identity-verification/reviews (seen in search results; fetch returned 403) |
| Capterra | No | Yes, listed as "Fintech Platform", Authentication category, 4.5 from 6 reviews, one review titled "Good quality OCR" | https://www.capterra.com/p/218874/Fintech-Platform/ (opened) |
| GetApp, Software Advice | No | Software Advice mirror of the same Fintech Platform page exists | https://www.softwareadvice.co.uk/software/351544/fintech-platform (search result) |
| AlternativeTo | No | not checked | Textract alternatives page lists 19 products, none is DocsAPI: https://alternativeto.net/software/amazon-textract/ (opened) |
| SourceForge | No | A HyperVerge page exists, content not verified (403) | https://sourceforge.net/software/product/HyperVerge/ |
| Product Hunt | No | No | DocAPI (a different product) https://www.producthunt.com/products/docapi-2 and HyperAPI (Hyperbots, not HyperVerge) https://www.producthunt.com/products/hyperapi-2 are unrelated |
| Crunchbase | No | Yes, HyperVerge organization page | https://www.crunchbase.com/organization/hyperverge |
| AWS Marketplace | No | Yes, product "HyperVerge", category Text/OCR, 4.7 from 55 external reviews (all from G2) | https://aws.amazon.com/marketplace/reviews/reviews-list/prodview-twcp67qrmqkno (opened) |
| APIs.io (API Evangelist) | No | Yes, HyperVerge provider profile and KYC OCR API | https://apis.io/providers/hyperverge/ (opened) |
| Software Advice OCR category | No (251 products on the category, none DocsAPI or HyperVerge on page 1) | no | https://www.softwareadvice.com/ocr/ (opened) |

Existing third-party mentions of DocsAPI that I could confirm: one. https://quasa.io/zh/media/paddleocrhuan-shi-tesseractzhong-wen-geng-zhun-chun-ying-wen-que-ke-neng-man-23bei (dated 2026-10-12) cites and links two docsapi.co posts. It calls the benchmark "500 real documents" while `llms-full.txt` says 1,700, so that article has a wrong number. Whether the owner wants to ask for a correction is a small decision; not verified how the site handles corrections.

Everything else the search tool returned for "DocsAPI" was docsapi.co itself or unrelated products (DocAPI at docapi.site, DocsAutomator, a Rust library).

Two side findings that affect any listing, because assistants and reviewers will read the site:

- The search index still shows an old docsapi.co homepage title, "AI-Powered Industry Classification for Small Business Lending". The live page title today is "DocsAPI: Document AI & OCR API for SMB Lending" (checked with curl).
- The code still contains "AI-powered industry classification" copy and quoted results in `components/success-stories.tsx` (line 14), `components/sections/testimonial-section.tsx` (line 26), `components/sections/roi-calculator.tsx` (line 63), `components/products/products-list.tsx` (line 9), and a "99.9% accuracy in data extraction" quote in `app/industries/page.tsx` (line 845). `llms-full.txt` says DocsAPI is not an industry classification tool and the only published accuracy numbers are the 2026 benchmark. I changed nothing. Worth a separate audit before directories point reviewers at the site.
- `hyperlux.vercel.app` pages (for example https://hyperlux.vercel.app/documents/financial-docs/bank-statements) show up in search results as "DocsAPI". A duplicate domain being indexed can split mentions. Direct fetch returned 403 so I could not check it further.

## 3. Ranked target list

Priority 5 is highest. "Owner" means the owner's own account or login. "HV marketing" means HyperVerge's marketing team. "Claude with a go" means I can do it only after an explicit instruction.

### A. Software review directories

| # | Target and URL | Why it matters (evidence) | DocsAPI now | Exact action | Who | Effort | Risk | Priority |
|---|---|---|---|---|---|---|---|---|
| A1 | G2, new product profile in OCR Software. Category: https://www.g2.com/categories/ocr (324 products per search result; category page itself 403). Profile route: https://sell.g2.com/create-a-profile | G2 pages appear for AP OCR (theme page and Learn Hub), invoice OCR API, document classification and FineReader alternatives. HyperVerge already has a G2 seller account, so the owner may be able to add a product under it | No | Submit the "product not on G2" request as "DocsAPI by HyperVerge", category OCR Software, paste section 5 text, then claim it. G2 says research verifies in about 3 to 5 business days and claim approval in 1 to 3 | Owner, with HV marketing approving the seller account | 30 | An empty profile with zero reviews adds little. Do not offer gift cards or other incentives for reviews (rules not read, since the guideline pages were not in the fetch; read G2 Community Guidelines first). Gating reviews to happy customers breaks the rules at most platforms (not verified for G2) | 4 |
| A2 | Capterra (also feeds GetApp and Software Advice per search snippets), OCR Software category https://www.capterra.com/ocr-software/ | Capterra "alternatives" pages rank for both alternatives queries, for example https://www.capterra.com/p/234831/Amazon-Textract/alternatives/ and https://www.capterra.com/p/65868/ABBYY-FineReader/alternatives/. Capterra says listing is free: https://www.capterra.com/vendors/ (seen in search) | No | Create a free listing "DocsAPI" using section 5. Sign-up path now routes through G2 Digital Markets per a secondary source (saascity.io, not verified), so start from the live vendor page | Owner | 30 | Free tier has no website link per a third-party source (not verified). Paid pay-per-click placement is the trap. Software Advice discloses referral fees and bidding-sorted sponsored listings: https://www.softwareadvice.com/ocr/. Listing guidelines require a product site the vendor controls: https://capterra.com/legal/listing-guidelines/ | 4 |
| A3 | AlternativeTo, add DocsAPI as an alternative to Amazon Textract and ABBYY FineReader. https://alternativeto.net/software/amazon-textract/ has an "Add Alternatives" link | Ranks for both alternatives queries. Textract page has 19 alternatives, none DocsAPI | No | Create the app entry, tag it OCR, Document processing, API, then suggest it as an alternative to Textract, ABBYY, Mindee. Their submit URL I tried returned 404, so use the live "Add Alternatives" link | Owner | 20 | Self-submission rules not read. A demo-gated product may be rejected as "not available to try" (not verified) | 3 |
| A4 | SourceForge business directory https://sourceforge.net/software/vendors | HyperVerge page exists https://sourceforge.net/software/product/HyperVerge/. No evidence SourceForge ranks for our queries | No | Optional: claim or create entry later | Owner | 20 | Paid upgraded listing is promoted. Lowest evidence of the directories | 2 |
| A5 | Product Hunt | Competitors DocAPI and HyperAPI have pages, so the category is present. No evidence PH pages rank for our queries | No | Not now. A demo-gated B2B API fits PH poorly (Product Hunt audience tries things immediately, per Lenny's and Nordic APIs advice in search results). Consider launching the free OCR tool at /tools/free-ocr instead | Owner | 60 | Paying for upvotes or hunters gets bans per PH guidance seen in search results | 2 |
| A6 | Crunchbase HyperVerge organization https://www.crunchbase.com/organization/hyperverge | Crunchbase is a common data source for assistants, but no evidence it ranks for our queries | No | Ask HV marketing to add DocsAPI to the HyperVerge description. DocsAPI is a product, so a separate organization page is not appropriate | HV marketing | 10 | Low | 2 |
| A7 | TrustRadius, Gartner Peer Insights | Gartner "alternatives" pages do rank (https://www.gartner.com/reviews/product/abbyy-finereader-pdf/alternatives) | No | Not researched, so process, cost and gating are not verified. Revisit after G2 has reviews | Owner | not verified | Gartner may require review volume | 1 |
| A8 | APIs.io https://apis.io/providers/hyperverge/ | Catalog read by agents (offers an MCP server per the page). Lists HyperVerge KYC OCR API only | No | Ask API Evangelist how providers are added. No contribution route is stated on the page | HV marketing or owner | 15 | Unknown | 2 |

### B. Vendor listicles and comparison posts

| # | URL | Publisher and author | Last updated | DocsAPI in it | Fit and action | Who | Effort | Risk | Priority |
|---|---|---|---|---|---|---|---|---|---|
| B1 | https://www.nutrient.io/blog/best-invoice-data-extraction-apis | Nutrient (vendor), author not stated | 2026-12-02 (front matter) | No (12 tools: Nutrient, Mindee, Veryfi, Textract, Azure, Google, Rossum, Nanonets, ABBYY, Klippa, Eagle Doc, Tabscanner) | Best fit: API list that ranks for "best invoice OCR API". Pitch the benchmark and the two tested-script posts. No submission route is shown | Needs author outreach | 20 | It is a competitor's blog, so low odds. Pitch data, not a placement | 3 |
| B2 | https://hyperverge.co/blog/best-ocr-api/ | HyperVerge, Preeti Kulkarni | 2026-04-19, no update date, title still says 2024 | No. HyperVerge is #1 of 10 and DocsAPI is not linked | Add DocsAPI to the list or link the benchmark. Also appears in the "best OCR API" top results | HV marketing | 30 | HyperVerge markets its own OCR product, so HV decides how DocsAPI is positioned next to it | 5 |
| B3 | https://hyperverge.co/blog/bank-statement-ocr/ | HyperVerge, Nupura Ughade (same author as docsapi.co) | 2026-04-19 | No. Links HyperVerge product pages only | Add a link to docsapi.co bank statement page and the benchmark | HV marketing | 15 | Same as B2 | 5 |
| B4 | https://hyperverge.co/blog/ocr-vs-idp/ | HyperVerge, Preeti Kulkarni | 2024-08-06 byline | No | Add a link for the "OCR vs IDP" query where hyperverge.co already ranks | HV marketing | 15 | Same as B2 | 4 |
| B5 | https://hyperverge.co/blog/best-ocr-software-for-invoice-processing/ | HyperVerge | not verified (not opened) | not verified | Check and add a DocsAPI link if absent | HV marketing | 15 | Same as B2 | 4 |
| B6 | https://tipalti.com/resources/learn/best-ocr-software-for-invoice-processing/ | Tipalti Team (vendor) | 2026-11-13 | No (Tipalti, Rossum, Nanonets, Docsumo, KlearStack, ABBYY FlexiCapture, Docparser, Adobe Acrobat OCR) | Top result for AP OCR, but DocsAPI is a lender API, not an AP tool. No suggestion route exists on the page. Weak fit | Author outreach, low odds | 15 | Do not push a bad fit | 2 |
| B7 | https://quasa.io/zh/media/paddleocrhuan-shi-tesseractzhong-wen-geng-zhun-chun-ying-wen-que-ke-neng-man-23bei | quasa.io | 2026-10-12 | Yes, two links to docsapi.co | Already cites us. Optional: ask for the 1,700 document correction | Owner | 10 | Do not ask for more links | 1 |
| B8 | https://nordicapis.com/10-optical-character-recognition-ocr-apis/ | Nordic APIs, Kristopher Sandoval | 2024-05-30, no update | No | Author invites suggestions in comments for the next update. A comment by an affiliated person must say so | Owner | 10 | Old page, low odds | 2 |
| B9 | https://www.itechguides.com/best/ocr-api-software/ | iTechGuides editors (29 tools) | 2026-11-14 | No | The page sells "Get listed" from $49 a month and top spots, and says paid review can change scores. Do not pay. The page also says readers can suggest tools to editors by email, so a free suggestion is the only acceptable route | Owner | 10 | Paid placement trap | 1 |
| B10 | https://gitnux.org/best/accounts-payable-ocr-software/ | Gitnux, Lukas Bauer | 2026-11-14 | No | Has an "Apply for a Listing" route. The page discloses commissions and says studies are co-funded by vendors. Fees not stated. Skip unless it is confirmed free and editorial | Owner | 15 | Pay-to-play risk | 1 |
| B11 | https://www.docsumo.com/blog/best-invoice-ocr-software, https://www.klippa.com/en/blog/information/best-ocr-ap-invoice-processing/, https://www.llamaindex.ai/insights/best-ocr-for-invoices, https://nanonets.com/blog/amazon-textract-alternatives/ | Competitor vendors | 2026-09-30, 2025-12-23, 2026-05-28, 2024-11-18 | No in all four | Competitors rank their own product first. Do not pitch | none | 0 | Wasted effort | drop |

### C. Reddit threads

Not verified. I could not read Reddit, so I have no thread URLs, ages or open status to give, and I will not guess. Secondhand only: a PDNob page says it cites a Reddit discussion on OCR for accounts payable (https://www.pdnob.com/ocr/best-ocr-software-for-invoice-processing.html, thread not shown) and a search summary said Nanonets is "frequently recommended on Reddit". Neither is a verified thread.

Action, owner only, 30 minutes: search Reddit by hand for the eight queries in section 1 plus "Textract alternative", filter to the last 12 months, list the open threads with more than 5 comments in r/OCR, r/accounting, r/FinancialCareers, r/SaaS, r/lending. Then use the approved Reply Templates A to C in `2026-10-22-third-party-presence-drafts.md`. Priority 3 only after the owner brings back real threads. Risk: self-promotion rules differ per subreddit (not read), so read each sidebar. Disclose affiliation in the first line, no link unless asked.

Hacker News (verified pages): earlier Show HN and Ask HN threads in this space exist, which shows the audience cares, for example https://news.ycombinator.com/item?id=46192664, https://news.ycombinator.com/item?id=45887602, https://news.ycombinator.com/item?id=26683637 (Ask HN from 2021). Whether old threads still accept comments is not verified. Do not reply to old threads.

### D. GitHub awesome lists

Stars and last push come from the GitHub API on 2026-12-03.

| # | List | Stars | Last push | Accepts commercial APIs | Contribution rules | Verdict |
|---|---|---|---|---|---|---|
| D1 | https://github.com/ZumingHuang/awesome-ocr-resources | 447 | 2026-12-03 | Has a "Platforms" category (2 entries) and "Models" (public weights, APIs, official releases) | Data lives in YAML under `data/`, markdown is generated, maintainers review every resource, read CONTRIBUTING.md and CURATION.md first | Best active candidate, but DocsAPI has no public weights and may not fit "Platforms". Priority 3. Needs the owner to approve a pull request under his GitHub account |
| D2 | https://github.com/kba/awesome-ocr | 3,129 | 2024-07-06 | Yes, "OCR as a Service" section | "Contributions are welcome" only. 81 open issues and pull requests | Stale and backlogged. Priority 2 |
| D3 | https://github.com/tstanislawek/awesome-document-understanding | 1,545 | 2023-06-02 | Yes, "Solutions" with "Smaller" providers (Nanonets, Rossum, Instabase) | Entry format in README, no CONTRIBUTING file | Stale. Priority 2 |
| D4 | https://github.com/public-apis/public-apis | 502,687 | 2026-12-02 | No. Paid-only APIs and "marketing attempts" are explicitly rejected (https://github.com/public-apis/public-apis/blob/master/CONTRIBUTING.md) | Strict format, free tier required, about 3,100 open items | Drop. DocsAPI is demo-gated |
| D5 | https://github.com/Yuliang-Liu/AWESOME-OCR-LLM | 753 | 2026-12-01 | Research papers only | n/a | Drop. A benchmark paper would fit, a product does not |
| D6 | https://github.com/techiewonk/awesome-ocr (0 stars, last push 2023), https://github.com/wanghaisheng/awesome-ocr (last push 2022), https://github.com/WalidHadri-Iron/awesome-ocr-2026 (1 star) | tiny or abandoned | stale | n/a | n/a | Drop, no evidence they matter |

Honest note: the strongest asset for GitHub is the two tested scripts and result CSVs from the invoice OCR test and the document classification test. A small public repo with those scripts, linked from the posts, would attract mentions on its own. That is an owner decision (the automation plan already asks whether pull requests under his account are allowed).

### E. API marketplaces and directories

| # | Target | Evidence | Realistic | Notes | Priority |
|---|---|---|---|---|---|
| E1 | RapidAPI Hub | RapidAPI pages appear for "best OCR API" (https://rapidapi.com/nl/collection/ocr-software-api, https://blog-proxy.rapidapi.com/top-5-ocr-apis). Listing is free per its docs: https://docs.rapidapi.com/docs/add-an-api-basics. The Provider Dashboard docs say it is being replaced by Studio | Poor fit | RapidAPI needs a callable public API. DocsAPI is not self-serve, so you would need a sandbox key. Not recommended until a public sandbox exists | 1 |
| E2 | AWS Marketplace | HyperVerge already sells in Text/OCR (55 reviews) | Possible but heavy | SaaS listings need AWS metering and entitlement API integration and at least one price dimension above $0 (docs.aws.amazon.com SaaS guidelines, via search snippets). HV decides whether to add DocsAPI to its existing listing. Weeks, not minutes | 2 |
| E3 | Azure and Google Cloud marketplaces | not researched, not verified | unknown | skip for now | 1 |
| E4 | public-apis, APIs.guru style lists | public-apis rejects paid APIs (see D4). APIs.guru not researched, not verified | no | drop | 0 |

### F. Newsletters, communities and Q&A

| # | Target | Evidence | Rules and honesty notes | Action | Priority |
|---|---|---|---|---|---|
| F1 | dev.to | The only community platform returned repeatedly: 4 invoice OCR API results, 2 for OCR vs IDP, 1 for AP OCR. Example https://dev.to/edenai/top-10-ocr-invoice-parser-api-5cmd (2022, no comments), https://dev.to/dokubrain/idp-vs-ocr-whats-the-difference-and-which-does-your-business-actually-need-3c0j | Dev.to lets authors publish their own posts. I did not read its self-promotion rules this session, so not verified. Disclose that you work on DocsAPI | Publish a short, real summary of the invoice OCR test or the classification test (with its table and script link), rather than a pitch, with a canonical link to the docsapi.co post (canonical support not verified this session) | 4 |
| F2 | Hacker News Show HN https://news.ycombinator.com/showhn.html | Rules read: must be something people can try, "ideally without barriers such as signups", no asking for upvotes, landing pages and sign-up pages are not allowed | DocsAPI itself is demo-gated, so it does not qualify. The free OCR tool (/tools/free-ocr, no signup) or a script repo could | Owner decides. One post, answer comments for hours, disclose affiliation | 2 |
| F3 | Stack Overflow | Page fetch was blocked. Search results and mirrors say affiliation must be disclosed when you mention your own product, and that too much promotion or needless links get flagged as spam (https://stackoverflowteams.com/help/promotion). Exact wording on stackoverflow.com not verified | Answer only if it solves the asker's problem without our product. Likely not worth the effort | Skip unless a question is a genuine match | 1 |
| F4 | Hashnode, Medium, Quora | not researched, not verified | | Skip. Levelup.gitconnected (Medium family) did appear for PaddleOCR vs Tesseract, so Medium could matter there, unverified | 1 |
| F5 | OCR or IDP newsletters | I found no newsletter that takes tool submissions. Search returned vendor content only | | Skip. Revisit with real newsletter names | 0 |

### G. HyperVerge-owned properties, Wikipedia, Wikidata

| # | Target | Evidence | Action | Who | Priority |
|---|---|---|---|---|---|
| G1 | The five hyperverge.co posts and pages in B2 to B5, plus https://hyperverge.co/solutions/ocr-software/ (ranks for OCR queries with HyperVerge's own text, returned in my DocsAPI search) | They rank for the same queries and are written by the same content team (Nupura Ughade also writes on docsapi.co). None links docsapi.co | One contextual link each: "HyperVerge's DocsAPI reads invoices and bank statements for lenders", linking the benchmark. Keep wording honest about DocsAPI being a separate product | HV marketing | 5 |
| G2 | HyperVerge LinkedIn page and HyperVerge blog | not verified (not opened) | Post the benchmark with the chart, including where DocsAPI loses | HV marketing | 3 |
| G3 | https://documentation.hyperverge.co | Ranks for HyperVerge's bank statement OCR API pages. Lists a different, older product line | Add a "see DocsAPI" pointer only if HV agrees the two do not confuse developers | HV marketing | 2 |
| G4 | Wikipedia | Notability needs significant coverage in multiple independent reliable sources. Press releases, directory listings, "best of" lists, paid or self-published material do not count, and employees have a conflict of interest (https://en.wikipedia.org/wiki/Wikipedia:Notability_(organizations_and_companies)). The OCR article has no list of commercial APIs, only a navbox of desktop products (https://en.wikipedia.org/wiki/Optical_character_recognition) | **Not appropriate.** Do not create an article and do not add DocsAPI to existing ones. Revisit only if independent news or analyst coverage appears | none | 0 |
| G5 | Wikidata | Policy not read this session, not verified | Skip for the same reason | none | 0 |

### Top 10 by priority

1. G1/B2/B3/B4/B5: HyperVerge pages linking DocsAPI (5, minutes, HV marketing).
2. A1: G2 profile (4).
3. A2: Capterra, GetApp, Software Advice listing (4).
4. F1: dev.to summary posts (4).
5. B1: Nutrient author outreach with the benchmark (3).
6. A3: AlternativeTo (3).
7. D1: ZumingHuang awesome-ocr-resources (3, low odds).
8. Reddit, after the owner finds real open threads (3).
9. G2 (LinkedIn): HyperVerge posts the benchmark (3).
10. A6/A8: Crunchbase HyperVerge description and APIs.io (2).

## 4. Dropped, with reasons

Paid placement (iTechGuides "Get listed", Gitnux until fees are known), mass directory submissions, public-apis, RapidAPI until a sandbox exists, Wikipedia and Wikidata, competitor listicles with no suggestion route (Docsumo, Klippa, LlamaIndex, Nanonets), the stale one-star awesome lists, and anything where I found no evidence it ranks.

## 5. Ready-to-paste material (approved facts only)

### Facts table

| Field | Value | Status |
|---|---|---|
| Name | DocsAPI | Approved |
| Maker | Built by HyperVerge, https://hyperverge.co | Approved |
| Website | https://docsapi.co | Approved |
| What it is | A cloud API that classifies documents and extracts fields and tables from financial documents (invoices, bank statements, pay stubs, IDs and similar) as JSON | Approved |
| Price | From $0.02 per page, volume discounts above 100K pages a month (https://docsapi.co/pricing) | Approved |
| Access | Book a demo, then a free 30-day trial for qualified lenders. Not self-serve | Approved |
| Security | SOC 2 Type II, ISO 27001, HIPAA-eligible with a BAA, no training on customer documents, short configurable retention | Approved |
| Speed | About 1.1 seconds per page | Approved |
| Accuracy | DocsAPI's own 2026 benchmark on 1,700 real documents: 93% invoice line items, 91% multi-page bank statement tables, 97 to 99% clean typed text, 81% multilingual, 78% handwriting, 76% phone receipts. Link https://docsapi.co/resources/blogs/ocr-accuracy-benchmark-2026. Say "own benchmark", it is not independent | Approved |
| Contact | contact@hyperverge.co | in llms-full.txt, OWNER MUST CONFIRM it can be public on directories |
| Founded | HyperVerge (the company): 2014, per HyperVerge's LinkedIn About text. HyperVerge's about-us timeline only says "2009-14", so use 2014. `llms-full.txt` says 2023, which conflicts: list it as the company year only if the owner says 2023 is the DocsAPI product year | Owner approved using HyperVerge data (Dec 3). Resolve the 2023 vs 2014 wording before submitting |
| Headquarters | Palo Alto, California, US (HyperVerge LinkedIn, address 101 University Ave, Suite 245). Other offices listed: Bengaluru, New York, Ho Chi Minh City, Jakarta. Company size 201-500 employees | Owner approved using HyperVerge data (Dec 3) |
| Default retention period | Not stated anywhere ("short, configurable") | OWNER MUST CONFIRM |
| On-prem or private cloud | Not offered per llms-full.txt ("cloud API"), the drafts list it as unconfirmed | OWNER MUST CONFIRM |
| Named integrations | Not confirmed. The guides show field maps for QuickBooks, Xero, NetSuite, SAP and Salesforce, which are not the same as built integrations | OWNER MUST CONFIRM |
| Customers and logos | None. HSBC, Revolut, Home Credit and Grab are HyperVerge customers, not DocsAPI's | Never list |
| Free trial wording for G2 and Capterra | Free trial is only for qualified lenders, so tick "free trial: no" or "by request" | OWNER MUST CONFIRM which box |

### 25-word description

DocsAPI, built by HyperVerge, is a cloud API that classifies documents and extracts fields and tables from invoices, bank statements and pay stubs as JSON.

### 50-word description

DocsAPI is a cloud API from HyperVerge that classifies documents and extracts fields and tables from invoices, bank statements and pay stubs as JSON. It takes about 1.1 seconds per page and starts at $0.02 per page. Access starts with a demo, then a free 30-day trial for qualified lenders.

### 150-word description

DocsAPI is a cloud API built by HyperVerge for lenders and fintech teams. It classifies each document in a packet and returns fields and tables as JSON, including multi-page bank statement tables and invoice line items. It also covers pay stubs, purchase orders and ID documents such as passports and driver's licenses. Reading takes about 1.1 seconds per page. Pricing starts at $0.02 per page, with volume discounts above 100K pages a month. DocsAPI is not self-serve. Access starts with a demo, then a free 30-day trial for qualified lenders. Security: SOC 2 Type II, ISO 27001, HIPAA-eligible with a BAA, and no training on customer documents. In DocsAPI's own 2026 benchmark of 1,700 real documents, invoice line items read at 93%, multi-page bank statements at 91%, clean typed text at 97 to 99%, handwriting at 78% and phone receipts at 76%. The benchmark also lists the weak spots openly.

### Category and tags to pick

- G2: OCR Software (https://www.g2.com/categories/ocr). Secondary category: an Intelligent Document Processing category if G2 lists one (not verified, check in the form).
- Capterra and Software Advice: OCR Software (https://www.capterra.com/ocr-software/). Features to tick only if true: document classification, data extraction, API.
- AlternativeTo: tags OCR, document processing, API. Alternative to: Amazon Textract, ABBYY FineReader, Mindee.
- Crunchbase (HyperVerge page): add "document AI" and "OCR" to the description.

### Disclosure wording for community posts

Short form for the first line of any Reddit, Hacker News, dev.to or Stack Overflow post:

"Disclosure: I work on DocsAPI, which is built by HyperVerge."

Longer form for a dev.to post or a repo README:

"I work on DocsAPI, a document API built by HyperVerge. The numbers below come from our own test, which I wrote and ran, so treat them as one vendor's result. The script and raw files are linked so you can rerun it on your own documents."

Rules to follow every time: say the weak spots (handwriting 78%, phone receipts 76%, multilingual 81%, and that PaddleOCR beat us on phone photos and multilingual per the approved Template A), do not claim customers, do not link in the first reply unless asked, one thread per answer, never copy and paste between threads.

## 6. One-week sequence

Max 6 actions a day. Nothing outward-facing happens until the owner says go for that item.

| Day | Actions |
|---|---|
| 1 | 1. Owner answers every OWNER MUST CONFIRM row in the facts table. 2. Owner decides who may use the G2 seller login and whether the contact email is public. 3. Claude (with a go) refreshes the 25, 50 and 150 word text with the confirmed answers. 4. Fix the "AI-powered industry classification" copy and the 99.9% quote found in section 2 (separate task, owner go). 5. Baseline run of the 8 tracking prompts (section 7). 6. Record the GSC referring domains baseline. |
| 2 | 1. HV marketing adds a DocsAPI link and one sentence to hyperverge.co/blog/best-ocr-api (B2). 2. Same for bank-statement-ocr (B3). 3. Same for ocr-vs-idp (B4). 4. Open and check best-ocr-software-for-invoice-processing (B5), add the link if absent. 5. Owner checks hyperlux.vercel.app indexing. 6. Request indexing of the changed hyperverge.co pages only if HV owns Search Console. |
| 3 | 1. Owner submits the G2 "product not on G2" request (A1). 2. Owner starts the free Capterra listing (A2). 3. Owner adds the AlternativeTo entry (A3). 4. Owner records every submission and ticket number in a sheet. 5. HV marketing posts the benchmark chart on the HyperVerge LinkedIn page (G2 row). 6. Claude with a go drafts the dev.to post from the invoice OCR test. |
| 4 | 1. Owner publishes the dev.to post (F1) with disclosure. 2. Owner finds 5 open Reddit threads by hand (section C). 3. Owner posts at most 2 genuine answers with disclosure. 4. Check G2 and Capterra approval status. 5. Owner decides whether to claim the SourceForge page (A4). 6. Owner decides on the awesome-ocr-resources pull request (D1). |
| 5 | 1. Send the benchmark outreach email to the Nutrient author team (B1), personalised. 2. Ask HV marketing to update the Crunchbase HyperVerge description (A6). 3. Ask API Evangelist how to add DocsAPI to APIs.io (A8). 4. If approved, open the D1 pull request from the owner's account. 5. 1 more Reddit answer. 6. Finish G2 and Capterra claim steps. |
| 6 | 1. Second dev.to post (document classification test). 2. 1 more Reddit answer. 3. Check that no listing carries a wrong fact (price, customers, accuracy). 4. Fix any wrong facts in the directories. 5. Update the mention log. 6. Decide whether the free OCR tool is a Show HN candidate. |
| 7 | 1. Weekly run of the 8 prompts. 2. Pull the GSC Links report and compare with the day 1 baseline. 3. List every new referring domain and mention. 4. Mark which targets were accepted, pending or rejected. 5. Drop any target that was rejected twice. 6. Plan the next week from what worked. |

## 7. Measurement plan

Fixed prompts, taken from `2026-10-22-ai-visibility-prompts.md` (numbers match that file). Run each in ChatGPT, Perplexity, Gemini and Google AI Mode signed out, once a week at the same time, and three runs on different days in the first month because answers vary run to run.

1. #1 What is the best OCR software for accounts payable?
2. #2 Best OCR software for invoice processing in 2026
3. #4 Which OCR is most accurate for multi-page bank statements?
4. #5 PaddleOCR vs Tesseract: which is better?
5. #6 ABBYY FineReader alternatives for developers
6. #7 AWS Textract pricing and alternatives
7. #9 What is the best OCR API for lenders reading bank statements?
8. #10 Best document OCR for SMB lending

Log per run: engine, named (DocsAPI appears), cited (a docsapi.co page linked), or missing, which domains were cited instead, and any wrong fact (price, customers, who built it, accuracy). Judge by trend over 4 weeks, not one answer.

Other signals, all weekly:

| Signal | Where | What to record |
|---|---|---|
| Referring domains | Search Console, Links report (and Bing Webmaster Tools if set up) | New linking domains and which docsapi.co page they point to. Healthy pace for a young domain is 5 to 15 new domains a month, per the Oct 28 plan |
| Queries | Search Console Performance | Position and impressions for the five AP queries (page 8 on Oct 28) plus the 8 prompt topics. Compare week to week |
| Brand searches | Search Console, queries containing "docsapi" | A rise means mentions are working |
| Unlinked mentions | Search for "DocsAPI" and the benchmark title weekly (the Oct 28 plan's link monitor) | New mentions, with or without a link |
| Directory status | A sheet | Submitted, pending, live, with date and fact check |
| Wrong facts | The prompt log | Source page that caused it, then fix at the source |

A mention helped if, within about 4 weeks, either a cited domain in the prompt log now includes a page where we added DocsAPI, or the AP queries move up while referring domains grow. Do not call anything a win after 4 days.

## 8. What I could not verify

- Which domains ChatGPT, Perplexity and Google AI Overviews actually cite (no access to those products).
- All Reddit threads, subreddit self-promotion rules, and Hacker News thread status.
- G2, SourceForge, Software Advice page contents that returned 403, G2 review-solicitation rules, whether G2 and Capterra share one submission now.
- TrustRadius, Gartner Peer Insights, Azure and GCP marketplaces, APIs.guru, Hashnode, Quora, Medium, Wikidata rules.
- Stack Overflow's own wording (fetch blocked, rules come from search results and mirrors).
- HyperVerge LinkedIn and the content of hyperverge.co/blog/best-ocr-software-for-invoice-processing.
- Whether the hyperlux.vercel.app pages are still served (403 to curl, shown in search).
- dev.to canonical URL and self-promotion rules, checked from memory only, not in this session.

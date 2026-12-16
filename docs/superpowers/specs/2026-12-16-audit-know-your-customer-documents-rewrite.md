# Rewrite audit: know your customer documents (post 17)

Date: 2026-12-16. Page: /resources/blogs/know-your-customer-documents. Primary keyword "know your customer documents" (also "kyc documents", "documents required for kyc"). Index status: Google crawled it on Nov 15, 2026 and left it "Crawled - currently not indexed". The Nov 9 index audit had it as "URL is unknown to Google" with 10 inlinks and 0 impressions. The Nov 26 AI-feel audit flagged it: templated opener, long stacked-qualifier sentences, template headings ("The Way I Explain Modern KYC to Non-Tech People", "What I'd Do Today"). No GSC numbers for this page were available (API pull broken since ~Dec 7).

## Why a rebuild, not an edit
The old post was about 1,500 words of unsourced claims: "Financial institutions operating in Europe must accept EUDI Wallet credentials for KYC", "About 15 states issued mDLs as of 2025", "Federal acceptance (TSA, etc.) has been live since 2023", utility bills "usually dated within 3 months", "Auditors check all five", an airport analogy and a first-person "What I'd Do Today". It also overlapped two siblings (post 14 on the verification process, and the ocr-for-kyc-verification keyword page). Searchers for this query want one thing: which documents are accepted, for whom, and what each proves. The page was rebuilt around that, with every rule claim quoted from a primary source read today and linked.

## Overlap check
Read before writing: 14-kyc-document-verification (audit evidence, failure modes, pipeline, cost), keyword-pages/ocr-for-kyc-verification (nine check layers, MRZ worked example, CIP and AMLR record keeping and retention, Articles 22/23/77 timing and retention), ocr-for-passports-id-cards-and-drivers-licenses (ID formats, MRZ, AAMVA), 02-beneficial-ownership-verification (prongs and math), 03-kyb-verification (good standing, 1010.230 summary, CTA change), 12-proof-of-address-verification (address matching, PDF forensics, a vague "two-month ceiling in some regional KYC requirements"), 19-kyc-record-retention-requirements, 18-cross-border-kyc-compliance.
Not repeated, linked instead: verification steps (14), OCR check layers and MRZ math (keyword page, MRZ test 59), retention periods (19), BO prongs and indirect ownership math (02), good standing (03), reliance (18), expiry automation (16), liveness (11).
New here: which documents each rule text names and for whom; what each document proves and does not prove; identity vs address vs ID number vs entity existence separated; expiry, copy and certification rules only where a text states them; digital ID treatment per jurisdiction; India's 2025 per-entity KYC Directions replacing the 2016 Master Direction; the June 2025 FinCEN TIN order; 1010.230's photocopy allowance for beneficial owners; India's lower BO thresholds against the US and EU 25%.

## Sources read today (the information gain)
All read on 2026-12-16 from the primary source; quotes in the post are verbatim.
- US: 31 CFR 1020.220 and 1010.230 via the eCFR versioner API (title 31 up to date as of 2026-12-14). Version history: 1020.220 last amended 2020-11-16, 1010.230 last amended 2017-09-28. FinCEN news release of June 27, 2025 on the CIP TIN exemption order (plus the July 31, 2025 Fed order noted on the same page). Used: (a)(2)(i)(A)(1)-(4), note to (4)(ii), (a)(2)(ii)(A)(1)-(2), (B), (a)(3)(i)(B); 1010.230(b)(1)-(2), (d).
- India: RBI "Know Your Customer Directions, 2025" for commercial banks (RBI/DOR/2025-26/169), page id=13141, "Updated as on November 27, 2026". Paragraph 80 repeals earlier KYC instructions for commercial banks. The RBI master directions list shows ten entity-specific KYC Directions, 2025. Used: para 5(1)(iv) BO definitions, (v) certified copy, (x) equivalent e-document, (xiv) OVD with provisos (b)-(d) and the name change explanation; para 23; paras 26-27 (V-CIP); paras 30-37; para 42(1) and 42(5)(i). The old 2016 MD page (id=11566, updated Aug 14, 2025) was also read to confirm the OVD wording is unchanged.
- EU: Regulation (EU) 2024/1624 OJ text (L series, 19.6.2024) from publications.europa.eu (EUR-Lex returned an empty 202 to both curl and WebFetch). Used: Articles 22(1), 22(6), 22(7), 23(4), 28(1), 51, 52(1), 90. Directive (EU) 2015/849 consolidated text of 30.06.2021, Article 13(1)(a). AMLA consultation page on the draft CDD RTS under Article 28(1): open 9 Feb to 8 May 2026, closed. No final RTS was read; the post says so.
- UK: legislation.gov.uk (MLR 2017 reg 28) returned empty 202s and JMLSG returned 403, so neither is summarized. Used two gov.uk pages via the content API: HMRC "Your responsibilities under money laundering supervision" (updated 23 May 2025) and HM Treasury and DSIT "Using digital identities with the Money Laundering Regulations" (26 Feb 2026, "approved guidance for the purposes of compliance with the MLRs").

## Word count and metadata
- Body 4,448 words of rendered text (about 1,100 of it in three tables), FAQ 670, total 5,118. readTime 23 min (site runs about 222 words a minute; post 06 is 4,008 words at 18 min).
- metaTag (HTML title): "Know Your Customer (KYC) Documents: What the Rules Accept", 57 chars, primary keyword first.
- title (H1): "Which KYC Documents Are Accepted? US, India, EU and UK Rules Compared", 69 chars, different phrasing, same topic.
- description: 155 chars. excerpt (shown under the H1, since the post has no summary field) 289 chars. No summary field added, to keep the object shape.
- dateModified 2026-12-16T00:00:00.000Z, last_updated "December 16, 2026". id, slug, author, category, image, date and datePublished unchanged.
- primary_keyword changed from "meaning of know your customer" to "know your customer documents"; secondary_keywords: kyc documents, documents required for kyc, kyc documents list, kyc documents for business, officially valid documents for kyc, proof of address for kyc, cip documents, kyc documents india, amlr customer identification.
- 12 question H2s plus the sources section. Words per section: intro 261, then 497 (table), 647 (comparison table), 524, 256, 471, 326 (table), 439, 211, 229, 132, 125, 215.
- FAQ: 8 answers, each consistent with the body (documents required, utility bill, India OVDs, business documents, expired passport, copies, digital ID, SSN/PAN).
- Zero U+2014 and zero U+2013 in the post, the CSV, llms-full.txt, and the edited lines in data/blogs.ts and post 12. Note: the RBI's official title contains an en dash between "Commercial Banks" and "Know Your Customer"; the post writes it as "Know Your Customer Directions, 2025 for commercial banks".
- `npx tsc --noEmit -p tsconfig.json` exits 0.

## Outlinks
Internal (15 links, 15 targets, 3.37 per 1,000 body words), all slugs resolved against `slug:` in data/, no repeated anchors:
kyc-document-verification, ocr-for-kyc-verification, ocr-for-passports-id-cards-and-drivers-licenses, mrz-ocr-check-digit-accuracy-test, national-id-verification-ocr, customer-due-diligence-process, kyc-record-retention-requirements, ein-verification-kyc, beneficial-ownership-verification, kyb-verification, cross-border-kyc-compliance, perpetual-kyc-monitoring, kyc-document-expiry-automation, proof-of-address-verification, liveness-detection-kyc.
External (10), each fetched today and returning 200 except EUR-Lex (linked, read via the Publications Office): eCFR 1020.220, eCFR 1010.230, FinCEN TIN order release, RBI KYC Directions 2025 (commercial banks), RBI master directions list, EUR-Lex AMLR, EUR-Lex consolidated Directive 2015/849, AMLA consultation page, HMRC guidance, HM Treasury/DSIT guidance.
Download (1): public/downloads/kyc-documents-by-jurisdiction/kyc-documents-rules-2026-12-16.csv, 8 rows by 4 jurisdictions with section or paragraph numbers and source URLs per cell.
Inbound added today (link-only, no date changes):
- data/new-blogs/kyc-aml-compliance-ocr/12-proof-of-address-verification.ts (indexed): one sentence at the end of the recency paragraph naming India's two-month utility bill rule, anchor "comparison of KYC documents under US, Indian, EU and UK rules".
- data/blogs.ts, passport-ocr-revolutionizing-identity-verification-with-automated-data-extraction (indexed): its sentence said our "know your customer documents playbook" covered selfie liveness and watchlist screening, which the rewrite no longer does. Replaced with anchor "KYC documents compared across four sets of rules" plus links to liveness-detection-kyc and watchlist-screening-automation.
Existing inbound kept: post 14, post 59, ocr-for-kyc-verification, ocr-for-passports-id-cards-and-drivers-licenses, ocr-integration-with-accounting-crm-erp, app/documents/identity-docs.

## SERP competitors and what we have that they lack
Searched "know your customer documents", "documents required for KYC" and "KYC documents list for individuals and businesses" (WebSearch tool, US; not a Google SERP export). Blog-style results that recur: Entrust "What are the KYC Documents for a Bank?" (403 to both WebFetch and curl, not read), Stripe "KYC documents: what companies in Germany need to know", Bajaj Finserv "Documents required for KYC", binderr "What Documents Are Needed for KYC? Complete Checklist". Read: Stripe, Bajaj Finserv, binderr.
- Stripe (updated 19 Apr 2025): German GwG only, linked to the German statute; ID card or passport, proof of residence (says the law does not require it), proof of income; business list (register entry "not older than three months", unsourced; 25% shareholder list, unsourced). No AMLR.
- Bajaj Finserv: India only; lists the six OVDs and PAN/Form 60, mentions the RBI framework without a link or paragraph; no two-month bill rule, no three-month follow-up, no business documents; ends "In conclusion".
- binderr (31 Jul 2026): generic global checklist, no primary citations; long business and source-of-funds lists; says there is no universal three-month address rule but cites nothing.

| Angle | Class |
|---|---|
| ID plus proof of address for a person; formation documents plus owners for a business | Table stakes (covered in the opening paragraph and first table) |
| India's OVD list and PAN/Form 60 | One competitor (Bajaj); we add the deemed-OVD address list, the two-month and three-month rules, certified copy definition and e-documents, quoted with paragraph numbers |
| Business document lists | Two competitors (Stripe for Germany, binderr generic); we give the US and Indian lists from the rule text |
| Side-by-side of what US, Indian, EU and UK texts say, dated and quoted | Unique |
| What each document proves and does not prove | Unique |
| US CIP rule text: documents are examples, non-documentary methods allowed, no address document named, five fields to record | Unique |
| FinCEN June 2025 TIN order; 1010.230 photocopies for beneficial owners | Unique |
| RBI's 2025 per-entity KYC Directions replacing the 2016 Master Direction | Unique (Bajaj does not name either) |
| EU AMLR Articles 22, 23(4), 52 and its 10 July 2027 date, plus the current directive wording | Unique |
| BO thresholds compared (India 10/15% vs US and EU 25%) | Unique |
| Digital ID treatment per jurisdiction | Unique as a set |
| Downloadable CSV of the comparison with section numbers | Unique asset |
| Source of funds and wealth document lists | Not covered on purpose (not what the query asks; aml-document-checks covers it) |

Verdict: strong_differentiation. Two concrete assets (the dated comparison table and the CSV), seven unique angles.

## AI-tell read
- Grep over body and FAQ for delve, landscape, robust, seamless, leverage, navigate, crucial, worth noting, in conclusion, actually, genuinely, comprehensive, moreover, furthermore, notably: zero hits. (The RBI's V-CIP definition contains "seamless"; it is not quoted.)
- No first-person stories, no analogies, no "What I'd do" closer. "We" appears only for reading the sources. The last section is sources and limits.
- Section shapes vary: two comparison tables, a two-column entity table, bulleted rule lists, quoted rule lists, short prose sections of 125 to 230 words.
- Answer first: the opening paragraph answers the query and names the three biggest differences between rule texts.
- Claims scoped to what was read: "the texts we read", "Articles 22 and 23", "on the pages we read"; nothing generalized to the whole AMLR or to UK law.

## Old claims removed
- Title "Know Your Customer Documents: The Practical 2026 Playbook", metaTag "Know Your Customer Documents: 2026 Playbook".
- "Financial institutions operating in Europe must accept EUDI Wallet credentials for KYC"; FAQ "EUDI Wallet is mandated under eIDAS 2.0... Most large institutions will support digital ID by 2027".
- mDL claims: "Accepted federally in the US", "About 15 states issued mDLs as of 2025", "Federal acceptance (TSA, etc.) has been live since 2023", "by financial institutions for KYC in 2026".
- Utility bills and bank statements "usually dated within 3 months"; "Beneficial ownership form (FinCEN CDD rule)" listed as a Tier 3 supporting document.
- "Static selfies are dead for KYC"; "Selfie liveness checks are required, not optional"; "Auditors check all five".
- "Specialized vendors (Jumio, Onfido, DocsAPI) handle these correctly".
- The airport analogy, "What I'd Do Today", "I write about regulatory document trends regularly".
- FAQ "the most common KYC document fraud in 2026 is synthetic identity".

## Same claim on other pages
- data/blogs.ts (passport OCR post): the "playbook" covering selfie liveness and watchlist screening, corrected as above.
- Not changed: post 14's anchor reads "know your customer documents (2026 playbook)" and ocr-for-passports-id-cards-and-drivers-licenses says "playbook covers which documents to accept". Both still point to the right topic; the word "playbook" is stale. The passport/ID page has dateModified 2026-12-16, so it was left alone by rule.

## For the owner
- Post 14 (kyc-document-verification) was "Crawled - currently not indexed" in the Nov 9 audit; the brief calls it indexed. Worth an inspect before treating it as an indexed linking source.
- UK coverage is thin by design: JMLSG and legislation.gov.uk refused automated access. If someone can open JMLSG Part I chapter 5 by hand, the UK row can be filled in properly.
- The EU AMLA CDD standards (Article 28) may be adopted in 2027 and could add document specifics (for example on reliable sources). The post says it did not rely on them; recheck after adoption.
- Request indexing for the page after deploy. Nothing committed or pushed.

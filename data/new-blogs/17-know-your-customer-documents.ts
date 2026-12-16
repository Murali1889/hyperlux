import type { BlogPost } from "@/types/resources"
import { nupuraUghade } from "../authors"

export const blog17: BlogPost = {
  id: "new-17",
  title: "Which KYC Documents Are Accepted? US, India, EU and UK Rules Compared",
  slug: "know-your-customer-documents",
  excerpt:
    "Which documents count for KYC, for people and for businesses, and what each one proves. We read the US CIP and beneficial ownership rules, India's 2025 RBI KYC Directions, the EU AML Regulation and UK guidance on December 16, 2026 and set out what each text says, side by side, with links.",
  description:
    "KYC documents for people and businesses: what US, Indian, EU and UK rules accept, what each document proves, and their expiry and copy rules, with sources.",
  metaTag: "Know Your Customer (KYC) Documents: What the Rules Accept",
  content: `
    <p>KYC (know your customer) documents are what a bank, lender or fintech collects to prove a customer is who they say they are. For a person, the core is one government-issued photo ID, such as a passport, driving licence or national ID card, which proves name, date of birth and identity. Address comes from that ID when it prints one, or from a second document such as a utility bill where the rules allow it. For a business, the core is a document showing the entity exists (a certificate of incorporation, articles, a partnership deed, a trust deed or a business licence), plus ID for the people who own it, control it or sign for it. The details are set by each regulator, and the texts differ more than most checklists suggest. The US bank rule names no proof of address document at all. India's names six "officially valid documents" and puts a two-month limit on utility bills. The EU's AML Regulation, which applies from 10 July 2027, asks for "an identity document, passport or equivalent" or a qualifying electronic ID.</p>

    <p>We read each of those rules from its primary source on December 16, 2026, and the claims below link to the text. This page is about which documents count and what each one proves. Checking a document once it arrives is covered in our <a href="/resources/blogs/kyc-document-verification">KYC document verification guide</a>, and what OCR can and cannot prove about an ID is in <a href="/resources/blogs/ocr-for-kyc-verification">OCR for KYC verification</a>. Nothing here is legal advice. It is a summary of what the texts say.</p>

    <h2>Which KYC documents are accepted, and what does each one prove?</h2>

    <p>Each row is a document type, who usually provides it, and which of the four rule sets we read names it. The "does not prove" column matters as much as the rest, because it tells you which second document or check you still need.</p>

    <table>
      <thead><tr><th>Document</th><th>Usually from</th><th>What it proves</th><th>What it does not prove</th><th>Named in</th></tr></thead>
      <tbody>
        <tr><td>Passport</td><td>Individuals, including foreign nationals</td><td>Name, date of birth, nationality and a photo, with check digits in the machine readable zone</td><td>A current address, which most passports do not print</td><td>US bank rule (as an example), India's OVD list, EU AMLR, HMRC guidance</td></tr>
        <tr><td>Driving licence</td><td>Individuals</td><td>Name, date of birth and a photo; many licences also print an address</td><td>Nationality</td><td>US bank rule (as an example), India's OVD list</td></tr>
        <tr><td>National identity card</td><td>Individuals</td><td>Name, date of birth, a photo and usually nationality</td><td>Address, unless the card prints one</td><td>EU AMLR ("identity document"); fits the US rule's general description of a government photo ID</td></tr>
        <tr><td>Aadhaar proof of possession, voter ID card, NREGA job card, National Population Register letter</td><td>Individuals in India</td><td>Identity, and address where the document shows it</td><td>Anything outside India; these are India-specific</td><td>India's OVD list</td></tr>
        <tr><td>Utility bill</td><td>Individuals</td><td>That a service was billed to that name at that address on a date</td><td>Identity</td><td>India (address only, no more than two months old, as a stand-in), HMRC guidance</td></tr>
        <tr><td>Bank statement</td><td>Individuals</td><td>That a bank sends statements to that name at that address</td><td>Identity</td><td>HMRC guidance</td></tr>
        <tr><td>Tax number: US TIN, India PAN</td><td>Individuals and businesses</td><td>A number the tax authority issued, which can be matched to its records</td><td>That the person presenting it is the holder</td><td>US bank rule (as information to collect), India (PAN or Form No. 60)</td></tr>
        <tr><td>Certificate of incorporation, articles, business licence, register extract</td><td>Companies</td><td>The entity exists, with its legal name, number and registered office</td><td>Who owns or controls it</td><td>US bank rule (as examples), India, EU AMLR (proof of registration)</td></tr>
        <tr><td>Partnership deed, trust deed</td><td>Partnerships and trusts</td><td>The arrangement exists, and who the partners or trustees are</td><td>Who is in control in practice</td><td>US bank rule (as examples), India</td></tr>
        <tr><td>Board resolution, power of attorney</td><td>Companies and associations</td><td>Who may act for the entity</td><td>That person's identity, which needs its own ID</td><td>India</td></tr>
        <tr><td>Beneficial ownership certification</td><td>Legal entities</td><td>Who the entity says owns 25% or more, and who controls it</td><td>That the statement is true</td><td>US beneficial ownership rule (its appendix A form)</td></tr>
      </tbody>
    </table>

    <p>No single document answers every question. A passport proves identity well and address not at all; a utility bill is the reverse. The fields each ID carries, and where they sit on the card or page, are in our guide to <a href="/resources/blogs/ocr-for-passports-id-cards-and-drivers-licenses">OCR for passports, ID cards and driver's licenses</a>. What a passport's check digits catch, and what they miss, is measured in our <a href="/resources/blogs/mrz-ocr-check-digit-accuracy-test">MRZ check digit test</a>. For US driver's licenses, our <a href="/resources/blogs/national-id-verification-ocr">national ID verification guide</a> explains why the barcode on the back is a better source than the printed front.</p>

    <h2>Do the US, Indian, EU and UK rules ask for the same KYC documents?</h2>

    <p>They agree on the core and split on the details. Every text wants a government photo ID or an equivalent for a person, and evidence that a company exists. They differ on address, ID numbers, expiry, copies and digital IDs. Each cell below is what the cited text says, read on December 16, 2026. "Not stated" means we read that text and it does not address the point. A bank's own policy may still require it, often depending on the customer's risk rating (see <a href="/resources/blogs/customer-due-diligence-process">CDD vs EDD risk tiers</a>).</p>

    <table>
      <thead><tr><th>Question</th><th>US banks: 31 CFR 1020.220 and 1010.230</th><th>India, commercial banks: RBI KYC Directions, 2025</th><th>EU: AML Regulation 2024/1624, from 10 July 2027</th><th>UK: HMRC and HM Treasury guidance</th></tr></thead>
      <tbody>
        <tr><td>ID document for a person</td><td>"Unexpired government-issued identification" with "a photograph or similar safeguard, such as a driver's license or passport" (examples, not a closed list)</td><td>One of six OVDs: passport, driving licence, proof of possession of Aadhaar number, voter ID, NREGA job card, NPR letter</td><td>"An identity document, passport or equivalent"</td><td>A "photograph on an official document which confirms their identity", such as a passport</td></tr>
        <tr><td>Proof of address</td><td>The address must be collected; no address document is named</td><td>The OVD. If its address is out of date, a utility bill no more than two months old or another listed stand-in, then an OVD with the current address within three months</td><td>The "usual place of residence" must be collected; no address document is named</td><td>Utility bills and bank statements are listed</td></tr>
        <tr><td>ID number</td><td>TIN for a US person; for anyone else a TIN, passport number, alien ID card number or another government ID number</td><td>PAN or Form No. 60</td><td>National ID number "where applicable", tax number where available</td><td>Not stated</td></tr>
        <tr><td>Expiry</td><td>The ID must be unexpired</td><td>Documents found expired at a periodic update mean redoing KYC as for a new customer</td><td>Not stated for a person's ID. A company needs "valid proof of registration or a recently issued excerpt of the register"</td><td>Not stated</td></tr>
        <tr><td>Copies</td><td>Photocopies allowed for beneficial owners' ID documents</td><td>Certified copy: a bank officer compares it with the original and records that on the copy</td><td>Not stated</td><td>Not stated</td></tr>
        <tr><td>Without a paper document</td><td>Non-documentary methods, such as checking a consumer reporting agency or public database</td><td>Aadhaar authentication, digitally signed e-documents (including DigiLocker), video KYC, the central KYC registry</td><td>Electronic ID at eIDAS assurance level "substantial" or "high"</td><td>Digital verification services that are certified and on the government register</td></tr>
        <tr><td>Proof a company exists</td><td>Examples: certified articles of incorporation, a government-issued business licence, a partnership agreement, a trust instrument</td><td>Certificate of incorporation, memorandum and articles, the company's PAN, board resolution and power of attorney, and more</td><td>Legal form, name, registered office, legal representatives; proof of registration or a recent register excerpt</td><td>Not stated on the pages we read</td></tr>
        <tr><td>Beneficial owner threshold</td><td>25% or more of the equity, plus one person with significant control</td><td>More than 10% for companies and partnerships, more than 15% for unincorporated associations</td><td>25% or more (Article 52), plus control by other means</td><td>Not stated on the pages we read</td></tr>
      </tbody>
    </table>

    <p>Three things stand out. Neither the US rule nor the EU Regulation's identification articles name a utility bill or a bank statement: address is a fact to collect and verify, and the method is left to each firm's procedures. India is the most specific of the four, with named documents, a two-month bill, a three-month deadline and a defined certified copy. And a three-month window for proof of address, a common checklist rule, is not in any of the texts we read. India's limit is two months, and it applies only to utility bills used as stand-ins.</p>

    <p>The same table, with the section or paragraph number behind every cell, is available as a CSV: <a href="/downloads/kyc-documents-by-jurisdiction/kyc-documents-rules-2026-12-16.csv">kyc-documents-rules-2026-12-16.csv</a>. It is meant as a starting point for writing document acceptance rules, not a substitute for the texts.</p>

    <h2>What does the US CIP rule require banks to collect?</h2>

    <p>Four pieces of information before the account opens, then verification within a reasonable time after, with narrow exceptions for customers who have applied for a TIN and for credit card accounts. The customer identification program (CIP) rule for banks, <a href="https://www.ecfr.gov/current/title-31/subtitle-B/chapter-X/part-1020/subpart-B/section-1020.220">31 CFR 1020.220</a>, lists them:</p>

    <ul>
      <li>Name.</li>
      <li>Date of birth, for an individual.</li>
      <li>Address. For an individual, a residential or business street address. For someone without one, an Army or Fleet Post Office box number, or the street address of next of kin or another contact. For a company, partnership or trust, "a principal place of business, local office, or other physical location".</li>
      <li>An identification number. For a US person, a taxpayer identification number (TIN). For anyone else, one or more of a TIN, a passport number and country of issuance, an alien identification card number, or the number and country of issuance of another government-issued document "evidencing nationality or residence and bearing a photograph or similar safeguard".</li>
    </ul>

    <p>For verification, the rule says a bank's documents "may include", for an individual, "unexpired government-issued identification evidencing nationality or residence and bearing a photograph or similar safeguard, such as a driver's license or passport". Those are examples. Each bank writes its own list into its program, and the test its procedures have to meet is whether they let the bank "form a reasonable belief that it knows the true identity of each customer".</p>

    <p>Documents are not the only route. The rule allows non-documentary methods: contacting the customer, comparing what they provided with information from "a consumer reporting agency, public database, or other source", checking references with other financial institutions, and obtaining a financial statement. A bank's program also has to say what it does when someone has no unexpired photo ID, presents a document the bank does not recognize, or opens an account without appearing in person.</p>

    <p>Nothing in the section names a utility bill, a lease or a bank statement. Address is information the bank collects and verifies like the rest. A bank may still ask for a bill, but that is its policy, not the rule.</p>

    <p>One change sits outside the section's text, which eCFR's history shows was last amended in 2020. On June 27, 2025, FinCEN, with the OCC, the FDIC and the NCUA, issued an order that lets a bank "obtain TIN information from a third-party rather than from the customer", provided it otherwise complies with the CIP rule (<a href="https://www.fincen.gov/news/news-releases/fincen-permits-banks-use-alternative-collection-method-obtaining-tin-information">FinCEN's announcement</a>). A separate order for banks under the Federal Reserve followed on July 31, 2025. FinCEN adds: "The use of this exemption by banks is optional."</p>

    <p>The rule also tells you which fields to take from each ID. The record of a document the bank relied on must note "the type of document, any identification number contained in the document, the place of issuance and, if any, the date of issuance and expiration date". Those five fields are the minimum to capture from every ID a US bank accepts. How long to keep them is in <a href="/resources/blogs/kyc-record-retention-requirements">KYC record retention requirements</a>. Broker-dealers, mutual funds and futures firms have parallel CIP sections (1023.220, 1024.220 and 1026.220); we read only the bank version.</p>

    <h2>What extra documents does a US business customer need?</h2>

    <p>Two sets: documents showing the entity exists, under the CIP rule, and identification of the people behind it, under the customer due diligence (CDD) rule for legal entities.</p>

    <p>For existence, the CIP rule's examples are "certified articles of incorporation, a government-issued business license, a partnership agreement, or trust instrument". A US company's identification number is its TIN, usually an employer identification number (our <a href="/resources/blogs/ein-verification-kyc">EIN verification guide</a> covers what an IRS TIN match compares). A foreign business with no identification number is a special case: the bank "must request alternative government-issued documentation certifying the existence of the business or enterprise".</p>

    <p>The CDD rule, <a href="https://www.ecfr.gov/current/title-31/subtitle-B/chapter-X/part-1010/subpart-B/section-1010.230">31 CFR 1010.230</a>, adds the owners. When the account opens, the bank identifies each beneficial owner of a legal entity customer, either with the certification form in the rule's appendix A or by collecting the same information another way, with the person opening the account certifying it. It then verifies each owner's identity using the same elements it uses for individual customers. One difference matters for document handling: for those owners, a bank "may use photocopies or other reproductions" of the ID documents the CIP rule lists. So a copy of an owner's passport is enough for documentary verification of that owner.</p>

    <p>Who counts as a beneficial owner (the 25% ownership test and the single control person) and how indirect stakes add up are worked through in our <a href="/resources/blogs/beneficial-ownership-verification">beneficial ownership verification guide</a>. What a certificate of good standing does and does not tell you about a company is in <a href="/resources/blogs/kyb-verification">KYB verification</a>.</p>

    <h2>Which documents are officially valid for KYC in India?</h2>

    <p>Six. The Reserve Bank of India defines an Officially Valid Document (OVD) as "the passport, the driving licence, proof of possession of Aadhaar number, the Voter's Identity Card that the Election Commission of India issues, the job card that NREGA issues and an officer of the State Government duly signs, and the letter that the National Population Register issues containing details of name and address".</p>

    <p>That wording comes from the RBI's <a href="https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=13141">Know Your Customer Directions, 2025 for commercial banks</a>, updated as on November 27, 2026. For commercial banks it replaced the 2016 Master Direction on KYC: paragraph 80 says the earlier KYC instructions "stand repealed". The RBI's <a href="https://www.rbi.org.in/Scripts/BS_ViewMasterDirections.aspx">list of master directions</a> now shows ten separate KYC Directions, one for each type of regulated entity, including small finance banks, payments banks, NBFCs and co-operative banks. We read the commercial bank version. Check the one that matches your licence.</p>

    <p>From an individual, paragraph 23 asks for one route to identity and address: an Aadhaar number for authentication in limited cases, proof of possession of Aadhaar, any OVD or its signed electronic equivalent, or a KYC Identifier with consent to download the customer's record from the central KYC registry. Then "PAN or the equivalent e-document thereof or Form No. 60", plus anything else the bank needs on the customer's business and finances.</p>

    <p>Address is where India is unusually precise. If the OVD does not show the current address, the bank treats the following as OVDs "for the limited purpose of proof of address":</p>

    <ul>
      <li>a "utility bill which is not more than two months old" for electricity, telephone, post-paid mobile, piped gas or water</li>
      <li>a property or municipal tax receipt</li>
      <li>a pension payment order from a government department or public sector undertaking, if it shows the address</li>
      <li>an accommodation allotment letter from a listed kind of employer, such as a government department, a scheduled commercial bank or a listed company</li>
    </ul>

    <p>The customer then has to "submit OVD with current address within a period of three months". A foreign national whose OVD has no address can use documents from their own government's departments or a letter from their embassy or mission in India. A name changed after the document was issued is fine if a marriage certificate or a Gazette notification backs it.</p>

    <p>Copies have a defined meaning too. A certified copy means the bank compared the copy with the original and an authorised officer recorded that on the copy. For non-resident Indians, persons of Indian origin and foreign portfolio investors, the copy may instead be certified abroad by, among others, a notary public, a court magistrate, a judge, or the Indian embassy or consulate. An "equivalent e-document" is one its issuer signed digitally, including documents in the customer's DigiLocker account. The bank must verify that signature and take a live photo of the customer.</p>

    <h2>What do Indian banks ask a company, partnership or trust for?</h2>

    <p>Certified copies or signed e-documents of the following, from paragraphs 30 to 36 of the commercial bank Directions:</p>

    <table>
      <thead><tr><th>Customer</th><th>Documents</th></tr></thead>
      <tbody>
        <tr><td>Company</td><td>Certificate of incorporation; memorandum and articles of association; the company's PAN; a board resolution and power of attorney for the people who will transact; ID documents of beneficial owners and attorney holders; names of senior management; registered office and principal place of business</td></tr>
        <tr><td>Partnership firm</td><td>Registration certificate; partnership deed; the firm's PAN; ID documents of beneficial owners and attorney holders; names of all partners; registered office and principal place of business</td></tr>
        <tr><td>Trust</td><td>Registration certificate; trust deed; PAN or Form No. 60; ID documents of beneficial owners and attorney holders; names of beneficiaries, trustees, settlor, protector and authors; registered office; list of trustees, with ID documents for those who act for the trust</td></tr>
        <tr><td>Sole proprietorship</td><td>The proprietor's own KYC, plus any two of eight proofs of business in the firm's name, such as a Udyam registration certificate, a Shop and Establishment licence, a GST certificate, tax returns, an Importer Exporter Code or utility bills. One is allowed if two are not possible, with a contact point verification.</td></tr>
        <tr><td>Unincorporated association</td><td>Resolution of the managing body; PAN or Form No. 60; power of attorney; ID documents of beneficial owners and attorney holders; whatever else establishes that it exists</td></tr>
      </tbody>
    </table>

    <p>The ownership thresholds are lower than in the US or the EU. A beneficial owner of a company is anyone with "more than 10 percent of the shares or capital or profits", or control through other means. For a partnership it is more than 10% of capital or profits, and for an unincorporated association more than 15%. For a trust, the bank identifies the author, the trustees, beneficiaries with 10% or more and anyone else with ultimate control. So a person holding 12% of a company is a beneficial owner for an Indian bank and is not caught by the 25% test in the US rule or the EU Regulation.</p>

    <h2>What will the EU AML Regulation require, and what applies until then?</h2>

    <p>From 10 July 2027, one text for every member state. Regulation (EU) 2024/1624, the AML Regulation or AMLR, "shall apply from 10 July 2027" under Article 90, with 10 July 2029 for two categories of firm listed in Article 3. Until then, each country's own law, built on a 2015 directive, still applies.</p>

    <p>Article 22(1) of the <a href="https://eur-lex.europa.eu/eli/reg/2024/1624/oj/eng">AMLR</a> lists what to collect. For a person: "all names and surnames"; "place and full date of birth"; nationalities and "the national identification number, where applicable"; and "the usual place of residence", with a tax identification number where available. For a legal entity: its legal form and name, its registered office and principal place of business, its country of creation, the names of its legal representatives, where available its registration number, tax number and Legal Entity Identifier, and the names of anyone holding shares or a directorship as a nominee.</p>

    <p>Article 22(6) says a customer's identity is verified through either:</p>

    <ul>
      <li>"the submission of an identity document, passport or equivalent and, where relevant, the acquisition of information from reliable and independent sources, whether accessed directly or provided by the customer"; or</li>
      <li>"the use of electronic identification means which meet the requirements of Regulation (EU) No 910/2014 with regard to the assurance levels 'substantial' or 'high'", together with the relevant qualified trust services.</li>
    </ul>

    <p>For companies, Article 23(4) adds a document. When a relationship starts with an entity that must register its beneficial owners, the firm "shall collect valid proof of registration or a recently issued excerpt of the register". The beneficial owners themselves are verified under Article 22(7), and the firm must also "verify the information on the beneficial owners by consulting the central registers". Under Article 52, an ownership interest means 25% or more.</p>

    <p>Articles 22 and 23 name no utility bill and set no expiry rule for a person's ID. More detail is on the way: Article 28 tells AMLA, the new EU anti-money laundering authority, to draft technical standards naming "the reliable and independent sources of information" firms may use. AMLA <a href="https://www.amla.europa.eu/policy/public-consultations/consultation-draft-rts-customer-due-diligence_en">consulted on its draft</a> from 9 February to 8 May 2026. We did not read a final version, and nothing on this page relies on one.</p>

    <p>Until July 2027, the rule in force is national law built on Directive (EU) 2015/849. Its <a href="https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:02015L0849-20210630">Article 13(1)(a)</a> asks firms to verify identity "on the basis of documents, data or information obtained from a reliable and independent source, including, where available, electronic identification means". It lists no documents. The lists come from each member state's law and regulator. If you plan to rely on another firm's checks across borders, read <a href="/resources/blogs/cross-border-kyc-compliance">cross-border KYC reliance</a> first.</p>

    <h2>What does UK guidance say about KYC documents?</h2>

    <p>Less than the other three, at least on the pages we could read. UK firms work under the Money Laundering Regulations 2017. The regulation text on legislation.gov.uk and the JMLSG guidance that UK banks follow both refused our requests, so this section uses two official gov.uk pages only.</p>

    <p><a href="https://www.gov.uk/guidance/money-laundering-regulations-your-responsibilities">HMRC's guidance</a> for the businesses it supervises says customer due diligence means obtaining a customer's name, a "photograph on an official document which confirms their identity", and their residential address and date of birth. It says the best way is to ask for "a government issued document like a passport", utility bills, bank statements or other official documents, and it names the electoral register and credit reference agencies as other sources. It is the only one of the four texts that lists a bank statement.</p>

    <p><a href="https://www.gov.uk/government/publications/using-digital-identities-with-the-money-laundering-regulations/using-digital-identities-with-the-money-laundering-regulations">Guidance from HM Treasury and the Department for Science, Innovation and Technology</a>, published on 26 February 2026, covers digital identity. It describes itself as "approved guidance for the purposes of compliance with the MLRs" and says firms can meet their Regulation 28 duty to verify individuals, and can verify company directors, with digital verification services certified against the UK trust framework and listed on the government register. Services that are not certified "cannot reliably be deemed suitable".</p>

    <h2>Does a KYC document have to be unexpired, recent or certified?</h2>

    <p>Only where a rule says so, and the four say different things:</p>

    <ul>
      <li>US banks: an individual's ID used for documentary verification must be "unexpired", and the record notes its expiration date.</li>
      <li>India: a utility bill used for address can be no more than two months old, and an OVD with the current address must follow within three months. KYC is updated at least every two years for high-risk customers, every eight for medium risk and every ten for low risk. If the documents on file have expired at that update, the bank redoes KYC as for a new customer. Event-driven reviews between those dates are covered in <a href="/resources/blogs/perpetual-kyc-monitoring">perpetual KYC monitoring</a>.</li>
      <li>EU, from 2027: a company's proof of registration must be "valid", or the register excerpt "recently issued". Articles 22 and 23 set no expiry rule for a person's identity document.</li>
      <li>UK: the HMRC page states no expiry or recency rule.</li>
    </ul>

    <p>Certification follows the same pattern. India defines a certified copy, the US lets banks use photocopies for beneficial owners, and the EU and UK texts we read say nothing about copies. In practice, date checks belong in rules set per jurisdiction, not one global setting. Tracking when each accepted document expires is its own job, covered in <a href="/resources/blogs/kyc-document-expiry-automation">KYC document expiry automation</a>, and checking that a bill is genuine and recent is in <a href="/resources/blogs/proof-of-address-verification">proof of address verification</a>.</p>

    <h2>Do digital IDs and e-documents count as KYC documents?</h2>

    <p>In three of the four, yes, each in its own way. India accepts digitally signed e-documents, including DigiLocker documents, as equivalents of the paper ones, along with Aadhaar authentication, the central KYC registry and video-based customer identification, which the Directions treat "on par with face-to-face CIP". The EU AMLR accepts electronic identification at eIDAS level "substantial" or "high". UK guidance accepts digital verification services that are certified and on the government register. The US bank rule does not mention digital identity documents. It speaks of documents and of non-documentary methods.</p>

    <p>A signed credential is different evidence from a photo of a card. There is nothing to OCR; you verify the issuer's signature instead. India's rule pairs the e-document with a live photo of the customer, which is where <a href="/resources/blogs/liveness-detection-kyc">liveness detection</a> comes in.</p>

    <h2>Where does DocsAPI fit?</h2>

    <p>DocsAPI reads documents like those in the first table and returns their fields as JSON. It extracts and checks passports, driver's licenses and ID documents, and processes beneficial ownership forms and source of funds documents. It does not decide which documents your policy accepts; that comes from the rules above and your compliance team. It does not make lending or credit decisions either. DocsAPI is built by HyperVerge and processes about 4 million pages a month. Its accuracy figures come from our own 2026 benchmark on 1,700 real documents. Pricing starts from $0.02 a page, and access starts with a demo, then a free 30-day trial for qualified lenders. It holds SOC 2 Type II and ISO 27001, and it is HIPAA-eligible with a BAA.</p>

    <h2>Sources, dates and what we left out</h2>

    <ul>
      <li>US: 31 CFR 1020.220 and 31 CFR 1010.230 on eCFR, current to December 14, 2026, and FinCEN's June 27, 2025 announcement of the TIN order.</li>
      <li>India: the RBI's Know Your Customer Directions, 2025 for commercial banks, updated as on November 27, 2026 (paragraphs 5, 23, 30 to 38, 42 and 80), and the RBI's list of master directions.</li>
      <li>EU: Regulation (EU) 2024/1624, Articles 22, 23, 28, 52 and 90, as published in the Official Journal on 19 June 2024; Directive (EU) 2015/849, consolidated text of 30 June 2021, Article 13; AMLA's consultation page. EUR-Lex refused automated requests, so we read the Official Journal text from the EU Publications Office and link the EUR-Lex pages.</li>
      <li>UK: HMRC's money laundering supervision guidance (last updated 23 May 2025) and the HM Treasury and DSIT guidance on digital identities (26 February 2026).</li>
    </ul>

    <p>What this does not cover: for the US, only the bank CIP rule; for India, only the commercial bank Directions, as the other nine may differ in places we did not check; for the EU, the AMLR as published, not AMLA's coming standards or any member state's current law; for the UK, two gov.uk pages, not the regulations themselves or JMLSG. Rules change, so check the current text before you rely on any cell in the tables.</p>
  `,
  image: "/passport-mrz-highlight.png",
  featuredImage: "/passport-mrz-highlight.png",
  category: "Compliance",
  date: "June 17, 2026",
  datePublished: "2026-06-17T00:00:00.000Z",
  dateModified: "2026-12-16T00:00:00.000Z",
  last_updated: "December 16, 2026",
  readTime: "23 min read",
  author: nupuraUghade,
  primary_keyword: "know your customer documents",
  secondary_keywords: [
    "kyc documents",
    "documents required for kyc",
    "kyc documents list",
    "kyc documents for business",
    "officially valid documents for kyc",
    "proof of address for kyc",
    "cip documents",
    "kyc documents india",
    "amlr customer identification",
  ],
  tags: ["KYC", "compliance", "CIP", "RBI", "AMLR", "identity documents"],
  cluster: "compliance",
  faq: [
    {
      question: "What documents are required for KYC?",
      answer:
        "For a person, a government-issued photo ID such as a passport, driving licence or national ID card, plus an address, which the ID may show or a second document may prove where the rules allow. For a business, documents showing it exists (certificate of incorporation, articles, partnership or trust deed, business licence) plus ID for its beneficial owners and the people who act for it. Each regulator sets the exact list: the US bank rule gives examples, India names six officially valid documents, and the EU AML Regulation asks for an identity document, passport or equivalent, or a qualifying electronic ID.",
    },
    {
      question: "Is a utility bill required as proof of address for KYC?",
      answer:
        "Not under the US bank rule (31 CFR 1020.220) or Article 22 of the EU AML Regulation, which require an address but name no address document. India accepts a utility bill no more than two months old as a stand-in when the customer's ID shows an old address, and the customer must then give an ID with the current address within three months. HMRC's UK guidance lists utility bills and bank statements. Many banks ask for a bill anyway, as their own policy.",
    },
    {
      question: "What are the officially valid documents for KYC in India?",
      answer:
        "The RBI's KYC Directions, 2025 list six: passport, driving licence, proof of possession of Aadhaar number, voter ID card, NREGA job card signed by a State Government officer, and a National Population Register letter with name and address. Alongside one of these, the customer gives a PAN or Form No. 60. Digitally signed e-documents, including DigiLocker documents, count as equivalents.",
    },
    {
      question: "What KYC documents does a business need?",
      answer:
        "At a US bank, documents showing the entity exists, such as certified articles of incorporation, a government-issued business licence, a partnership agreement or a trust instrument, plus identification of each beneficial owner under 31 CFR 1010.230. An Indian commercial bank asks a company for certified copies of its certificate of incorporation, memorandum and articles, PAN, board resolution and power of attorney, and ID for beneficial owners. From 10 July 2027 the EU AML Regulation also asks for valid proof of registration or a recently issued register excerpt.",
    },
    {
      question: "Can an expired passport be used for KYC?",
      answer:
        "Not for documentary verification at a US bank: the CIP rule describes the ID as unexpired. India's KYC Directions require a bank to redo KYC as for a new customer if the documents on file have expired at a periodic update. Articles 22 and 23 of the EU AML Regulation and the HMRC page we read set no expiry rule for a person's ID, so the firm's own policy decides there.",
    },
    {
      question: "Are photocopies or scans accepted for KYC?",
      answer:
        "It depends on the rule. US banks may use photocopies or other reproductions of ID documents to verify a business customer's beneficial owners. In India, a certified copy means a bank officer compared the copy with the original and recorded that on it, and digitally signed e-documents count as equivalents. The EU and UK texts we read say nothing about copies.",
    },
    {
      question: "Can a digital ID replace physical KYC documents?",
      answer:
        "In India, in the EU from 2027 and in the UK, yes, within limits. India accepts signed e-documents, Aadhaar authentication and video KYC. The EU AML Regulation accepts electronic identification at eIDAS assurance level substantial or high. UK guidance accepts digital verification services that are certified and on the government register. The US bank rule does not mention digital IDs, but it allows non-documentary verification, such as checks against a consumer reporting agency or public database.",
    },
    {
      question: "Do I need a Social Security number or PAN for KYC?",
      answer:
        "A US bank must collect a taxpayer identification number from a US person, though a June 2025 FinCEN order lets it obtain the number from a third party instead of the customer. A non-US person can give a passport number and country of issuance or another listed number instead. An Indian bank needs a PAN or Form No. 60 from an individual customer.",
    },
  ],
}

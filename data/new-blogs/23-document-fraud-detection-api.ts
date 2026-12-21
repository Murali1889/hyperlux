import type { BlogPost } from "@/types/resources"
import { nupuraUghade } from "../authors"

export const blog23: BlogPost = {
  id: "new-23",
  title: "Document Fraud Detection API, Honest Builder Guide",
  slug: "document-fraud-detection-api",
  excerpt:
    "Document fraud detection is mostly five deterministic checks run in order, whatever the AI label says. The five checks, what each one catches, and the order to run them.",
  description:
    "Document fraud detection API, the five checks every fraud pipeline needs, the vendors worth using, and what to build versus buy in 2026.",
  metaTag: "Document Fraud Detection API, Builder's Guide",
  content: `
    <p>Most of what is sold as AI fraud detection for documents is five deterministic checks running in order. Vendors charge a premium for the AI label, but the underlying work is mostly rules. This guide walks through the five checks in the order they should run.</p>
    <p>If you are building a workflow that needs to verify a document is real before trusting it, KYC, AML, lending, insurance, payments, read this before paying anyone six figures.</p>

    <h2>What "Document Fraud Detection API" Actually Means</h2>
    <p>A document fraud detection API takes a document image (driver's license, passport, utility bill, pay stub, bank statement) and returns a verdict: is this document authentic, or has it been altered or fabricated? Modern APIs combine OCR, computer vision, and a panel of fraud checks to produce a confidence score and field-level flags.</p>
    <p>The simple way to describe it: a security guard who looks at every document, knows what a real one looks like, and points to anything suspicious. The guard checks every document the same way and never gets tired.</p>
    <p>For the broader OCR foundation, our <a href="/resources/blogs/optical-character-reader-2026">optical character reader 2026 piece</a> is the easier starting point. Come back here when fraud detection is the specific need.</p>

    <h2>The Five Checks Every Document Fraud Pipeline Needs</h2>
    <p>Modern fraud is creative but predictable. These five checks cover the most common tampering and reuse patterns. Run them in order.</p>

    <h3>1. Template Mismatch</h3>
    <p>Every issued document, passport, driver's license, national ID, has a standardized template per jurisdiction. Real documents match the template within tolerance. Fakes often use templates from the wrong year, wrong state, or wrong country. A template-matching pass catches obviously synthetic documents in milliseconds.</p>

    <h3>2. MRZ Checksum Validation</h3>
    <p>The machine readable zone on a passport protects the document number, birth date and expiry date with check digits: each character becomes a number, is multiplied by the repeating weights 7, 3, 1, and the remainder after dividing by 10 is the check digit. The math is public and simple, so a careful forger gets it right, and a failed check digit is a reason to read the strip again before calling it fraud. In <a href="/resources/blogs/mrz-ocr-check-digit-accuracy-test">our test of 2,500 generated MRZ strips</a>, the check digits and a length rule flagged 96.4% of the wrong second lines Tesseract returned, and every one of those was a misread, not a fake. The <a href="/resources/blogs/mrz-passport-verification">MRZ checksum guide</a> works the math through.</p>

    <h3>3. Tampering Detection</h3>
    <p>Computer vision models trained on real and altered documents can spot subtle artifacts: copy-paste boundaries, font inconsistencies within the same field, JPEG compression patterns that suggest digital editing. These models are now table stakes; any vendor without them is behind. For bank statement PDFs, the file's metadata, fonts and running balance give more signals, which <a href="/resources/blogs/detect-edited-bank-statement-pdf">our test of 980 bank statement PDFs for signs of editing</a> measured.</p>

    <h3>4. Cross-Field Consistency</h3>
    <p>A name on the document, a date of birth on the document, an issue date, an expiry date. These fields should all be internally consistent. Document says born in 2005 but issued at age 14 in 2010? Flag. Expiry before issue? Flag. Modern fraud increasingly uses real templates with altered fields; cross-field checks catch these.</p>

    <h3>5. External Reference Validation</h3>
    <p>For US driver's licenses, the AAMVA standard publishes per-state document specifications. For passports, ICAO publishes standards. For utility bills, the issuing utility's known formats can be compared. Cross-referencing against authoritative sources catches sophisticated fakes that pass the other four checks.</p>

    <p>The <a href="/resources/blogs/kyc-document-verification">KYC document verification guide</a> covers what auditors look for after these checks pass.</p>

    <h2>What the Five Checks Miss (And Why That's OK)</h2>
    <p>Some fraud needs deeper analysis: synthetic identities, deepfake selfies, social engineering, document substitution mid-transaction. These need different tooling, fraud database cross-reference, velocity analysis, behavioral signals, and human review. Do not let your vendor sell you "100% fraud catch rate" because no such product exists.</p>

    <h2>Which document fraud detection APIs are there?</h2>
    <p>Here are seven document fraud detection APIs and what each vendor's own pages say about them, read on December 21, 2026. We have not tested them, so treat the table as a shortlist to run your own documents through, not a ranking.</p>
    <table>
      <thead>
        <tr><th>API</th><th>Documents it names</th><th>What comes back</th><th>Price and access</th></tr>
      </thead>
      <tbody>
        <tr><td>Resistant AI (Documents)</td><td>Bank statements, pay stubs, utility bills, tax forms, invoices, IDs and passports</td><td>A verdict (Trusted, Warning or High Risk) with evidence, not a risk score</td><td>No price published; demo first</td></tr>
        <tr><td>Inscribe</td><td>Bank statements, pay stubs and tax forms, plus credit card statements, IDs and utility bills in some workflows</td><td>A risk level, with a description of each finding</td><td>Custom pricing by document volume; free four-week pilot; demo first</td></tr>
        <tr><td>Ocrolus</td><td>Bank statements, pay stubs and tax forms, for lenders</td><td>Reasons and evidence behind each flag. Its site says the fraud detection is powered by Resistant AI</td><td>No price published</td></tr>
        <tr><td>Veryfi</td><td>Receipts, invoices, bills, checks, bank statements, driver's licenses and other IDs</td><td>A color (green, yellow or red), a score and the reasons, under meta.fraud</td><td>On the sales-assisted Growth plan, not on Free or Starter</td></tr>
        <tr><td>Klippa (Doxis AI.dp)</td><td>Passports, ID cards, driving licenses, bank statements, invoices and receipts</td><td>Flags irregularities such as copied image regions, file metadata and mismatched fonts</td><td>Priced by volume, as an annual license or per document; demo first</td></tr>
        <tr><td>Cloudmersive</td><td>Any PDF, Office file or image, including DOCX, PDF, PNG and JPG</td><td>A fraud risk level from 0.0 to 1.0, a clean or not result, and a written rationale on the advanced endpoint</td><td>Self-serve sign-up; 600 free API calls a month</td></tr>
        <tr><td>Microblink</td><td>Passports, national IDs, driver's licenses, residence permits and visas, in 195+ countries and territories by its own count</td><td>Checks for tampering, screen replays, photocopies and AI-generated documents</td><td>No price published</td></tr>
      </tbody>
    </table>
    <p>The split that matters is who the API was built for. Inscribe, Resistant AI and Ocrolus sell to lenders and fintechs, read the documents an underwriter sees, and start with a demo. Veryfi, Klippa and Cloudmersive add fraud flags to a general extraction or file API, which suits receipts, invoices and expense claims. Microblink is identity verification: it checks that an ID is genuine, which is a different job from checking that a bank statement was not edited. For that second job, our guides to <a href="/resources/blogs/detect-edited-bank-statement-pdf">spotting an edited bank statement PDF</a> and <a href="/resources/blogs/bank-statement-fraud-detection">bank statement fraud detection</a> cover the file-level signals, and <a href="/resources/blogs/invoice-fraud-detection">invoice fraud detection</a> covers the AP side.</p>

    <h3>Looking for a fraud detection API for payments or sign-ups?</h3>
    <p>Many searches for "fraud detection API" are about a different product. A transaction fraud API scores an event, such as a card payment, a sign-up or a login, from signals like the IP address, device, email and payment details. It never looks at a document. Three examples, from their own pages on December 21, 2026:</p>
    <ul>
      <li>Stripe Radar screens payments made through Stripe.</li>
      <li>MaxMind minFraud scores transactions, account creations and logins. Pay-as-you-go prices are $0.005 per query for minFraud Score, $0.015 for Insights and $0.020 for Factors.</li>
      <li>SEON checks sign-ups, logins and payments. Its Starter plan is $699 a month for 2,500 fraud checks.</li>
    </ul>
    <p>If your risk is a fake pay stub or an edited invoice, you need a document API from the table above. If it is a stolen card or a bot sign-up, you need one of these. A lender can need both: one checks the applicant's documents, the other checks the application itself.</p>

    <h2>What an Honest Vendor Demo Should Include</h2>
    <p>If you are evaluating a document fraud API, ask the vendor to run these tests live on your screen:</p>
    <ul>
      <li>A real, valid driver's license from your home state</li>
      <li>The same license with the photo replaced</li>
      <li>The same license with the date of birth altered</li>
      <li>A photocopy of the license (no security features visible)</li>
      <li>A printout of the license from a screenshot</li>
      <li>A passport from a country other than the US</li>
      <li>A utility bill that you forged with two fields changed</li>
    </ul>
    <p>A good vendor passes the real license and the real passport and flags the other five. Write down every miss and every false alarm, because those tell you more than the vendor's own demo files.</p>

    <h2>The Build vs. Buy Decision</h2>
    <p>If you process under 10,000 documents per month: buy. The engineering cost of building, maintaining, and updating fraud models exceeds vendor fees. If you are choosing a vendor, DocsAPI is built by HyperVerge as a document intelligence API for SMB lending and fintech, and a <a href="/book-demo">demo</a> comes first.</p>
    <p>If you process 10K-100K documents per month: hybrid. Use a vendor API for the five checks above. Build internal velocity, fraud database cross-reference, and behavioral signals because these depend on your unique data.</p>
    <p>If you process 100K+ documents per month: still hybrid. Vendors offer better template and tampering detection than you can build, but your fraud data is more valuable for vendor selection than vendor data is for yours.</p>

    <h2>The Pipeline That Survives Audits</h2>
    <p>For regulated industries, the fraud check pipeline must produce an audit trail. Here is the shape:</p>
    <ol>
      <li><strong>Receive document</strong>, image or PDF</li>
      <li><strong>Pre-process</strong>, deskew, rotate, crop (our <a href="/resources/blogs/document-detection-before-ocr">document detection piece</a>)</li>
      <li><strong>Classify</strong>, what type of document is this?</li>
      <li><strong>Extract fields</strong>, name, DOB, document number, expiry, etc.</li>
      <li><strong>Run the five checks</strong>, template, MRZ checksum, tampering, cross-field, external</li>
      <li><strong>Score</strong>, combine check results into a fraud risk score (0-100)</li>
      <li><strong>Decide</strong>, approve, deny, route to human review</li>
      <li><strong>Log everything</strong>, every check input, output, score, and decision with timestamps</li>
    </ol>
    <p>Step 8 is the one most projects skip. Regulators ask for it within the first week of an examination. Build it from day one.</p>

    <h2>Where Vision-Language Models Fit (And Where They Don't)</h2>
    <p>A general vision-language model can be asked whether a document looks altered, and it will point at obvious edits. The catch is speed, cost and repeatability: each page is a model call that takes seconds and costs several times what a dedicated API charges, and the answer can change between runs, which is hard to defend in an audit.</p>
    <p>Use VLMs for the few cases that pass the five-check pipeline but still feel off. Use dedicated APIs for the routine cases. Our <a href="/resources/blogs/vlm-vs-ocr">VLM vs OCR piece</a> covers the cost math in detail.</p>

    <h2>The Way I Explain Document Fraud Detection to Non-Engineers</h2>
    <p>Imagine the security guard at a bank entrance. The guard looks at every ID, knows what real IDs from your state look like, and notices when the photo seems off, when the date of birth does not fit the person standing there, or when the card feels wrong. A perfect fake still gets through now and then, but the obvious ones stop at the door.</p>
    <p>A document fraud detection API is that guard, applied to every document your company receives. The bank is still the bank. The decisions are still yours. The obvious fraud just stops being your problem.</p>

    <p>For one narrow case, duplicate invoices, we measured how often each matching rule catches a re-sent invoice from OCR reads in <a href="/resources/blogs/duplicate-invoice-detection-ocr">duplicate invoice detection with OCR</a>.</p>

    <h2>What I'd Do Today</h2>
    <p>If you are starting a KYC workflow from scratch: pick a vendor with the five checks and proven banking customers. Do not build your own.</p>
    <p>If you have an existing KYC system with weak fraud detection: add a fraud check API in front of your existing workflow. The five checks alone will catch most of what you are missing.</p>
    <p>If you are at a fintech with growing fraud loss: stop guessing which checks matter. Pull last quarter's actual fraud losses, categorize them by failure mode, and pick a vendor whose checks address your top three categories. (<a href="/author/nupura-ughade">I write about fraud architecture decisions often.</a>)</p>

    <p>Related guides: <a href="/resources/blogs/ocr-for-kyc-verification">OCR for KYC verification</a> and <a href="/resources/blogs/real-time-document-validation-api">Real-time document validation API</a>.</p>
  `,
  image: "/passport-mrz-highlight.png",
  featuredImage: "/passport-mrz-highlight.png",
  category: "Compliance",
  date: "June 18, 2026",
  datePublished: "2026-06-18T00:00:00.000Z",
  dateModified: "2026-12-21T00:00:00.000Z",
  last_updated: "December 21, 2026",
  readTime: "10 min read",
  author: nupuraUghade,
  primary_keyword: "document fraud detection api",
  secondary_keywords: [
    "document fraud detection",
    "document forgery detection api",
    "document authentication api",
    "document verification api",
    "fraud detection api",
    "kyc fraud detection",
    "document tampering detection",
    "fraud detection api tools",
    "receipt fraud detection api",
    "document fraud detection api pricing",
  ],
  tags: ["fraud detection", "KYC", "compliance", "API"],
  cluster: "compliance",
  faq: [
    {
      question: "What is a document fraud detection API?",
      answer:
        "A document fraud detection API takes a document image and returns a verdict on whether the document is authentic. Modern APIs combine OCR, computer vision, MRZ checksum validation, tampering detection, and cross-field consistency checks to produce a fraud risk score.",
    },
    {
      question: "How accurate is document fraud detection in 2026?",
      answer:
        "There is no independent benchmark that compares vendors. Test each one on your own documents: real ones, copies you altered yourself and photocopies, and count both misses and false alarms. Fraud that a document check cannot see, such as synthetic identities, needs velocity checks, fraud databases and human review.",
    },
    {
      question: "Can fraud detection be done in real-time?",
      answer:
        "Yes. Template, check digit and cross-field checks are simple rules that run as soon as the fields are extracted. Image forensics adds time, so ask each vendor for response times on your own file sizes.",
    },
    {
      question: "What document types does fraud detection cover?",
      answer:
        "It depends on the vendor. Lending-focused APIs such as Inscribe and Resistant AI cover bank statements, pay stubs and tax forms. Veryfi covers receipts, invoices, checks, bank statements and IDs. Microblink covers government IDs and says it supports 195+ countries and territories. Check each list against your own document mix.",
    },
    {
      question: "How much does a document fraud detection API cost?",
      answer:
        "Few vendors publish a price. When we checked on December 21, 2026, Inscribe and Klippa priced by volume on request, Veryfi included fraud detection only on its sales-assisted Growth plan, and Cloudmersive listed 600 free API calls a month. Transaction fraud scorers publish more: MaxMind minFraud Score was $0.005 per query.",
    },
    {
      question: "Is document fraud detection enough for full KYC?",
      answer:
        "No. KYC requires document fraud detection plus identity verification (face match, liveness), sanctions and PEP screening, address verification, and an audit trail. Fraud detection is one component.",
    },
  ],
}

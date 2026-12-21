import type { BlogPost } from "@/types/resources"
import { nupuraUghade } from "../authors"

export const blog25: BlogPost = {
  id: "new-25",
  title: "Credit Card Statement OCR: Extract and Reconcile",
  slug: "credit-card-statement-ocr",
  excerpt:
    "Extract the transactions, then check them against the statement's own totals: previous balance plus charges, fees and interest, minus payments and credits, must equal the new balance. If not, send it to review.",
  description:
    "How credit card statement OCR works: the fields to extract, a totals check with a worked example, merchant normalization, and what to build or buy.",
  metaTag: "Credit Card Statement OCR: Fields and Totals Check",
  content: `
    <p>Extract the transaction list, then prove it with the statement's own arithmetic: previous balance plus new charges, fees and interest, minus payments and credits, must equal the new balance. If it does not, a number was misread or a row is missing, and the statement goes to a person. Everything else in a credit card statement pipeline, from categorization to expense matching, depends on that check passing first.</p>

    <p>This guide covers which fields to pull, the reconciliation check with a worked example, how the work differs from bank statement OCR, and where these projects go wrong.</p>

    <h2>What does credit card statement OCR extract?</h2>

    <p>It reads a card statement, as a PDF or a photo, and returns structured data: statement period, cardholder, account number, transactions, totals, fees, interest and due date. The output is JSON or CSV for an accounting tool, an expense system or an underwriting model. For the accounting side, <a href="/resources/blogs/ocr-accounting">OCR for accounting</a> covers which documents to automate first.</p>

    <p>US card statements carry a predictable set of items. Regulation Z, the rule behind them, requires a periodic statement to show the previous balance, each transaction and credit, interest charged and fees with their totals, the closing date and new balance, and the payment due date. You can read the list in <a href="https://www.consumerfinance.gov/rules-policy/regulations/1026/7/" rel="nofollow noopener" target="_blank">12 CFR 1026.7</a> at the CFPB. Layouts differ by issuer, but these items are always somewhere on the page.</p>

    <h2>Which fields matter most?</h2>

    <p>Five groups of fields carry most of the value, and the last one is what makes validation possible.</p>

    <ol>
      <li>Statement period: opening and closing dates, used to check that every transaction falls inside the window.</li>
      <li>Cardholder and account: to match the right person and to catch the same statement uploaded twice.</li>
      <li>Transactions: posting date, merchant descriptor, amount and sign. This is the bulk of the data.</li>
      <li>Totals: previous balance, payments, credits, purchases, fees, interest and new balance.</li>
      <li>Due date: needed for account management, collections and lending reviews.</li>
    </ol>

    <h2>How do you check that the extraction is right?</h2>

    <p>Use the totals block as an answer key. The statement prints the previous balance, the new balance and the total of each category, so you can test the extracted rows against them without any outside data.</p>

    <h3>A hypothetical example</h3>

    <p>Say a statement shows a previous balance of 2,450.00, purchases of 3,180.40, fees of 39.00, interest of 41.15, payments of 2,450.00 and credits of 120.00. The new balance should be 2,450.00 + 3,180.40 + 39.00 + 41.15 minus 2,450.00 minus 120.00, which is 3,140.55. The printed new balance reads 3,140.55, so the totals block is read correctly.</p>

    <p>Now sum the extracted purchase rows. Suppose they come to 3,108.40, which is 72.00 short of the printed 3,180.40. Either one row was dropped or one amount was misread, perhaps 172.00 read as 100.00. The statement fails the check and goes to review, with the gap of 72.00 shown to the reviewer. The numbers here are invented to show the method. The method works on any real statement.</p>

    <p>Run two more checks while you are at it. Every transaction date should fall inside the statement period, and a credit or payment should carry a negative sign or sit in its own column. A lost sign is the quiet error here, because the row still looks plausible.</p>

    <h2>What do CR and DR mean on a credit card statement?</h2>

    <p>CR means credit: an amount that lowers what you owe, such as a payment, a refund or a reversed fee. DR means debit: an amount that adds to what you owe. When CR sits next to the balance itself, the account is in credit. You paid more than you owed, and the card issuer owes you the difference.</p>

    <p>US rules do not require the letters. Regulation Z says only that a credit balance must be shown "so as to inform the consumer that it is a credit balance" (official comment 7(b)(1)-1 at the <a href="https://www.consumerfinance.gov/rules-policy/regulations/1026/7/" rel="nofollow noopener" target="_blank">CFPB</a>). So each issuer picks its own marker: CR after the amount, a minus sign, brackets, or a separate column for payments and credits.</p>

    <p>A credit balance is money you can get back. Under <a href="https://www.consumerfinance.gov/rules-policy/regulations/1026/11/" rel="nofollow noopener" target="_blank">12 CFR 1026.11</a>, when a credit balance over $1 builds up, the issuer must refund it within seven business days of a written request, and must make a good faith effort to refund any credit balance still on the account after six months.</p>

    <p>Bank statements use the same letters from the account holder's side. CR is money paid into the account, DR is money taken out, and a balance marked DR means the account is overdrawn. On both kinds of statement, CR is the entry in your favour: on a bank account it adds to your money, and on a card it cuts your debt.</p>

    <h3>How should OCR handle CR and DR?</h3>

    <p>Treat the marker as part of the number. A reader that keeps 120.00 and drops the CR beside it turns a refund into a charge, and the row still looks normal. With charges stored as positive and credits as negative, these are the forms to expect:</p>

    <table>
      <thead>
        <tr><th>Printed on the statement</th><th>What it is</th><th>Store as</th></tr>
      </thead>
      <tbody>
        <tr><td>120.00 CR</td><td>Credit: payment, refund or reversal</td><td>-120.00</td></tr>
        <tr><td>120.00- (trailing minus) or -120.00</td><td>Credit</td><td>-120.00</td></tr>
        <tr><td>(120.00)</td><td>Credit</td><td>-120.00</td></tr>
        <tr><td>120.00 in a Payments and Credits column</td><td>Credit</td><td>-120.00</td></tr>
        <tr><td>120.00 DR, or a plain 120.00 when only credits carry a marker</td><td>Charge</td><td>120.00</td></tr>
        <tr><td>New balance 3,140.55 CR</td><td>Credit balance: the issuer owes the cardholder</td><td>-3,140.55</td></tr>
      </tbody>
    </table>

    <p>The last row matters most in lending. A parser that drops the CR on the balance line reports a debt the applicant does not have.</p>

    <p>The totals check catches a lost CR, and the size of the gap tells you which mistake you are looking at. Take the example above and rebuild the new balance from the rows: 2,450.00, plus 3,260.55 of purchases, fees and interest, minus 2,570.00 of payments and credits, gives the printed 3,140.55. Now suppose the 120.00 credit loses its CR and is read as a charge. The rebuilt balance becomes 3,380.55, and the gap is 240.00, exactly twice the row. A gap of twice one amount points to a flipped sign. A gap equal to one amount points to a dropped or extra row.</p>

    <p>Our free <a href="/tools/bank-statement-converter">bank statement converter</a> reads all of the forms in the table, including Cr and Dr printed in their own column. For card statements, which rarely have a running balance column, it compares the previous and new balance from the summary with the transactions in between, when the statement prints both.</p>

    <h2>Why do some statements read worse than others?</h2>

    <p>Difficulty tracks capture quality and layout, not the card brand. Four cases come up in practice.</p>

    <ul>
      <li>Digital PDFs with a text layer are the easy case. Read the embedded text directly where you can, and fall back to OCR only for image-only pages.</li>
      <li>Smaller issuers and credit unions use dense, small-font tables. Check each issuer's layout on a sample before trusting it.</li>
      <li>Phone photos need rotation and perspective correction first. See the <a href="/resources/blogs/document-detection-before-ocr">document detection guide</a>, and note that a page scanned sideways or upside down is the hardest case in our <a href="/resources/blogs/ocr-upside-down-sideways-pages">rotation tests</a>.</li>
      <li>Long statements run a transaction table over many pages. A reader that treats each page as its own table loses the link between rows, so test with a statement of 10 or more pages.</li>
    </ul>

    <p>The DocsAPI team's 2026 benchmark on 1,700 real documents put multi-page bank statement tables at 91% and clean typed English at 97 to 99%. We did not publish a separate figure for credit card statements, so test your own issuers rather than assuming those numbers carry over.</p>

    <h2>How is it different from bank statement OCR?</h2>

    <p>The table extraction is the same job. The extra work is in the fields around it. A card statement adds interest charged, fees, a due date and sometimes a rewards summary, and a lender may care about those more than the transactions. A tool tuned only for bank statements will often read the table and skip these blocks, so check that your vendor returns them. For the bank side, see the <a href="/resources/blogs/ocr-bank-statement-technology-revolutionizing-financial-data-processing">bank statement OCR guide</a>.</p>

    <h2>How should you categorize transactions?</h2>

    <p>Categorization is a separate step after extraction. It needs a clean merchant name, so normalize first. A single vendor can appear as "AMZN MKTP US", "AMAZON.COM" and "AMZN PRIME", and if you categorize the raw strings the spend splits across buckets.</p>

    <p>Keep a merchant master list that maps each raw descriptor to one entity, then attach a category to the entity. Send unknown descriptors to a person once and add them to the list. The <a href="/resources/blogs/data-normalization-extracted-documents">data normalization guide</a> covers the cleanup steps in more detail.</p>

    <h2>Which mistakes break these projects?</h2>

    <p>Three mistakes account for most of the trouble.</p>

    <p>The first is skipping the totals check. Without it, a dropped row or a misread digit flows straight into your books and nobody sees it until a reconciliation fails weeks later.</p>

    <p>The second is building one universal parser. Issuers format statements differently, so a small set of issuer templates with a generic fallback tends to work better than a single parser that tries to cover everything.</p>

    <p>The third is treating merchant names as plain text. Matching on raw strings makes spend reports wrong in ways that are hard to spot.</p>

    <h2>What should you build or buy?</h2>

    <p>Match the approach to your volume and to what a wrong number costs you.</p>

    <p>For a few hundred statements a month, a script around free Tesseract plus the totals check above can be enough, if the statements are mostly digital PDFs. When photos, scans or many issuers are involved, a managed service saves the tuning time.</p>

    <p>For lending, where the numbers drive a credit decision, the reconciliation check and a review queue matter more than the engine. See <a href="/resources/blogs/ocr-for-lending-and-underwriting">OCR for lending and underwriting</a>.</p>

    <p>DocsAPI, built by HyperVerge, starts at $0.02 per page with classification and tables included, and volume discounts above 100K pages a month. At that starting rate a 6-page statement costs about $0.12 to read. Qualified lenders can book a demo and then get a free 30-day trial.</p>
  `,
  image: "/highlighted-bank-statement.png",
  featuredImage: "/highlighted-bank-statement.png",
  category: "Industry Trends",
  date: "June 18, 2026",
  datePublished: "2026-06-18T00:00:00.000Z",
  dateModified: "2026-12-21T00:00:00.000Z",
  last_updated: "December 21, 2026",
  readTime: "8 min read",
  author: nupuraUghade,
  primary_keyword: "credit card statement ocr",
  secondary_keywords: [
    "credit card ocr",
    "credit card extraction",
    "card statement extraction",
    "expense reconciliation ocr",
    "credit card statement parser",
    "what does cr mean on a credit card statement",
    "cr and dr in credit card statement",
  ],
  tags: ["credit card", "OCR", "expense management", "reconciliation"],
  cluster: "industry-trends",
  faq: [
    {
      question: "What is credit card statement OCR?",
      answer:
        "Software that reads a credit card statement, as a PDF or photo, and returns structured data: statement period, transactions, totals, fees, interest and due date, ready for accounting, expense or lending systems.",
    },
    {
      question: "How do you check credit card statement OCR is correct?",
      answer:
        "Use the totals the statement prints. Previous balance plus purchases, fees and interest, minus payments and credits, must equal the new balance, and extracted purchase rows must sum to the printed purchases total. A mismatch means a row was dropped or a number misread.",
    },
    {
      question: "What does CR mean on a credit card statement?",
      answer:
        "CR means credit: a payment, refund or other amount that lowers what you owe. CR next to the balance means the account is in credit and the issuer owes you money. Under Regulation Z, the issuer must refund a credit balance over $1 within seven business days of a written request.",
    },
    {
      question: "Can OCR categorize credit card transactions?",
      answer:
        "Categorization is a separate step after extraction. Normalize each raw merchant descriptor to one merchant entity using a master list, then attach a category to the entity.",
    },
    {
      question: "How is it different from bank statement OCR?",
      answer:
        "The table extraction is the same job. Card statements add interest charged, fees and a due date, so confirm your tool returns those blocks and does not read only the transaction table.",
    },
    {
      question: "What does it cost?",
      answer:
        "DocsAPI starts at $0.02 per page with classification and tables included, and volume discounts above 100K pages a month. Other vendors price differently, so compare at your own volume.",
    },
  ],
}

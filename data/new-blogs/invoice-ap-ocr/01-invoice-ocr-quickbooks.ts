import type { BlogPost } from "@/types/resources"
import { nupuraUghade } from "../../authors"

export const blogAp01: BlogPost = {
  id: "ap-01",
  title: "Invoice OCR to QuickBooks: Field Map and Checks",
  slug: "invoice-ocr-quickbooks-integration",
  excerpt:
    "Turn each extracted invoice into a Bill with a vendor ID, an expense account on every line and amounts that match the printed total. Here is the field map and the checks to run before posting.",
  description:
    "Map invoice OCR fields to the QuickBooks Online Bill object: VendorRef, lines, DocNumber limits, rate limits and the arithmetic checks to run before posting.",
  metaTag: "Invoice OCR to QuickBooks Online: Field Map and Checks",
  content: `
    <p>To get OCR output into QuickBooks Online, turn each extracted invoice into a Bill with a vendor ID, at least one expense line tied to an account, and amounts that add up to the printed total. The scanner is rarely the weak point. The mapping and the checks around it are, because the vendor ID and the expense account cannot come from OCR alone.</p>

    <p>This post maps extracted fields to the Bill object, shows one hypothetical invoice end to end, and lists the checks to run before anything is posted. It covers <a href="/solutions/finance-automation">invoice automation</a> for QuickBooks Online only. QuickBooks Desktop is handled at the end.</p>

    <h2>What does a Bill need before QuickBooks Online accepts it?</h2>

    <p>Intuit's <a href="https://developer.intuit.com/app/developer/qbo/docs/api/accounting/all-entities/bill" target="_blank" rel="nofollow noopener">Bill reference</a> shows a minimal create request with two parts: a VendorRef holding a vendor ID, and a Line array. Each line carries an Amount, a DetailType and a detail object. For an expense booked to an account, that is AccountBasedExpenseLineDetail with an AccountRef inside. Lines for stocked products use ItemBasedExpenseLineDetail with an ItemRef instead.</p>

    <p>Here is how extracted fields land on those and the optional fields most AP teams also send.</p>

    <table>
      <thead>
        <tr><th>OCR field</th><th>Bill field</th><th>Where it goes wrong</th></tr>
      </thead>
      <tbody>
        <tr><td>Vendor name</td><td>VendorRef (an ID, not a name)</td><td>The text on the invoice has to be matched to an existing vendor record first. "Acme Supply Co" and "Acme Supply Co." are different strings.</td></tr>
        <tr><td>Invoice date</td><td>TxnDate</td><td>This sets the accounting period. A day-month swap on a scanned date posts to the wrong month.</td></tr>
        <tr><td>Due date</td><td>DueDate</td><td>Extract it when printed. Otherwise your payment terms rule has to supply it.</td></tr>
        <tr><td>Invoice number</td><td>DocNumber</td><td>Intuit's SDK reference gives a maximum of 21 characters for QuickBooks Online. Longer numbers need trimming or a rule.</td></tr>
        <tr><td>Line description and amount</td><td>Line[].Description, Line[].Amount</td><td>Wrapped rows on multi-page invoices can split one line into two or merge two into one.</td></tr>
        <tr><td>Expense category</td><td>AccountRef in the line detail</td><td>Not printed on the invoice, so OCR cannot read it. It comes from a rule or from past coding for that vendor.</td></tr>
      </tbody>
    </table>

    <p>The DocNumber limit comes from the <a href="https://static.developer.intuit.com/sdkdocs/qbv3doc/ippdotnetdevkitv3/html/742f6ef7-c205-6638-b4ee-44c169d17d32.htm" target="_blank" rel="nofollow noopener">DocNumber property page</a> in Intuit's .NET SDK documentation, which gives a QuickBooks Online range of 21 characters and a lower limit for QuickBooks Desktop.</p>

    <h2>What does one invoice look like end to end?</h2>

    <p>Take a hypothetical invoice from "Acme Supply Co." with three lines. Paper is 3 at 18.40, toner is 2 at 84.95, and a desk lamp is 1 at 41.10. The printed subtotal is 266.20, tax is 21.30 and the total is 287.50. The invoice number is INV-2026-0412.</p>

    <p>A short Python script built the Bill payload from that data and ran the checks. It makes no QuickBooks calls, so it proves the arithmetic and the payload shape, not that QuickBooks accepts the request. The line amounts come to 55.20, 169.90 and 41.10, which sum to 266.20. Subtotal plus tax is 287.50, so the invoice is internally consistent. The invoice number is 13 characters, under the 21 limit.</p>

    <p>The script also tried an exact string match against a vendor list holding "acme supply co". It failed on "Acme Supply Co." and passed after lowercasing and stripping punctuation. That is the whole vendor problem in miniature, and real vendor names vary far more than a trailing period.</p>

    <p>Now suppose OCR reads the lamp price as 4.10 instead of 41.10. The lines sum to 229.20 against a printed subtotal of 266.20, so the check fails and the invoice goes to a person. Without that comparison, a misread price becomes a bill with a plausible-looking total.</p>

    <h2>Which checks should run before you post?</h2>

    <p>Run these in order, and send anything that fails to a review queue with the suspect field marked.</p>

    <ol>
      <li>Sum the line amounts using decimal arithmetic, not floating point, and compare them with the printed subtotal.</li>
      <li>Check that subtotal plus tax equals the printed total.</li>
      <li>Match the vendor to an existing vendor ID after normalising the name. If there is no match, stop and ask rather than create a new vendor automatically.</li>
      <li>Look for an earlier bill with the same vendor and invoice number. Do this yourself instead of relying on QuickBooks to reject duplicates, because Intuit's current documentation could not be loaded to confirm how duplicate numbers are handled.</li>
      <li>Confirm every line has an account. If none can be derived, route it.</li>
      <li>After a successful create, read the bill back and compare its stored total with the printed one.</li>
    </ol>

    <p>Step 6 is there because Intuit's Bill page could not be loaded to confirm whether the total you send is kept or recalculated from the lines. Reading it back answers that for your own company file at the cost of one request.</p>

    <h2>What fails that OCR accuracy does not explain?</h2>

    <p>A bill can be rejected even when every character was read correctly. A missing VendorRef, an invalid account ID or an empty Line array each stop the create call, and none of them is a recognition error.</p>

    <p>Closed periods are one case to plan around. Intuit's <a href="https://developer.intuit.com/app/developer/qbo/docs/develop/troubleshooting/handling-common-errors" target="_blank" rel="nofollow noopener">common errors guide</a> says the books closing date cannot be read through the Accounting API, so you cannot pre-check it. Handle the rejection when it comes back and send that invoice to a person with the error text attached.</p>

    <p>Volume is the other case. Intuit's <a href="https://developer.intuit.com/app/developer/qbo/docs/learn/limits-and-throttles" target="_blank" rel="nofollow noopener">limits and throttles page</a> lists 500 requests per minute per company for the REST API, and throttled calls return HTTP 429. A Monday batch of a few hundred invoices fits inside that if you pace it, but a loop with no backoff will hit the limit. Queue failed posts and retry them, and check for an existing bill before each retry so a timeout does not create a second one.</p>

    <h2>How does QuickBooks Desktop differ?</h2>

    <p>The Bill REST API above belongs to QuickBooks Online. QuickBooks Desktop has no REST API; integrations run through the Desktop SDK or the Web Connector using qbXML, and Desktop limits some fields to shorter lengths. A mapping built for Online does not carry over, so ask any tool you evaluate which product and which path it supports.</p>

    <h2>Where does extraction accuracy fit in?</h2>

    <p>Reading quality still decides how many invoices land in the review queue. In HyperVerge's 2026 benchmark on 1,700 real documents, invoice line items read at 93%, and the <a href="/resources/blogs/ocr-accuracy-benchmark-2026">full benchmark</a> breaks down other document types. At that rate roughly 7 in 100 line items need a second look, so the arithmetic checks above are not optional. HyperVerge built <a href="/products">DocsAPI</a> for the extraction step. It returns the fields, and the QuickBooks mapping and posting described here stay in your own code or tooling. The <a href="/use-cases/invoice-processing">invoice processing use case</a> describes that extraction step from the product side.</p>

    <p>Before cutting over, run 20 invoices from your messiest repeat vendors through the whole path and compare each field to the source, not only the total. For the wider evaluation, see the <a href="/resources/blogs/accounts-payable-ocr">accounts payable OCR guide</a>, <a href="/resources/blogs/ocr-integration-with-accounting-crm-erp">OCR integration with accounting systems</a>, <a href="/resources/blogs/extract-invoice-data-to-excel">extracting invoice data to Excel</a> and <a href="/resources/blogs/ocr-accounting">which documents to automate first in accounting</a>.</p>
    <p>Sources: Intuit's <a href="https://developer.intuit.com/app/developer/qbo/docs/api/accounting/all-entities/bill" target="_blank" rel="nofollow noopener">Bill reference</a>, <a href="https://developer.intuit.com/app/developer/qbo/docs/learn/limits-and-throttles" target="_blank" rel="nofollow noopener">limits and throttles</a> and <a href="https://static.developer.intuit.com/sdkdocs/qbv3doc/ippdotnetdevkitv3/html/742f6ef7-c205-6638-b4ee-44c169d17d32.htm" target="_blank" rel="nofollow noopener">SDK DocNumber reference</a>. Written by <a href="/author/nupura-ughade">Nupura Ughade</a>.</p>
  `,
  image: "/images/invoice-processing.png",
  featuredImage: "/images/invoice-processing.png",
  category: "Accounts Payable",
  date: "August 9, 2026",
  datePublished: "2026-08-09T00:00:00.000Z",
  dateModified: "2026-11-30T00:00:00.000Z",
  last_updated: "November 30, 2026",
  readTime: "6 min read",
  author: nupuraUghade,
  primary_keyword: "invoice ocr quickbooks integration",
  secondary_keywords: [
    "quickbooks bill api",
    "invoice ocr quickbooks online",
    "quickbooks invoice scanning",
    "quickbooks bill object fields",
    "quickbooks desktop invoice ocr",
    "ocr to quickbooks sync",
  ],
  tags: ["QuickBooks", "invoice OCR", "accounts payable", "API integration", "AP automation"],
  cluster: "industry-trends",
  faq: [
    {
      question: "What does QuickBooks Online need to create a Bill from invoice OCR data?",
      answer:
        "A VendorRef holding an existing vendor ID and a Line array. Each line needs an Amount, a DetailType and a detail object, such as AccountBasedExpenseLineDetail with an AccountRef. Invoice date, due date and invoice number map to TxnDate, DueDate and DocNumber.",
    },
    {
      question: "Can OCR fill in the expense account on each line?",
      answer:
        "No. The account is not printed on the invoice, so it has to come from a rule or from past coding for that vendor. Lines with no derivable account should go to a person.",
    },
    {
      question: "How long can a DocNumber be in QuickBooks Online?",
      answer:
        "Intuit's SDK documentation gives a maximum of 21 characters for QuickBooks Online. QuickBooks Desktop has a shorter limit, so a mapping built for one does not carry over to the other.",
    },
    {
      question: "How many API requests can I send to QuickBooks Online?",
      answer:
        "Intuit's limits page lists 500 requests per minute per company for the REST API, and throttled requests return HTTP 429. Pace batches, back off on 429 and check for an existing bill before retrying a failed post.",
    },
    {
      question: "Does the QuickBooks Online Bill API work for QuickBooks Desktop?",
      answer:
        "No. The REST Bill API is for QuickBooks Online. Desktop integrations go through the Desktop SDK or the Web Connector with qbXML.",
    },
  ],
}

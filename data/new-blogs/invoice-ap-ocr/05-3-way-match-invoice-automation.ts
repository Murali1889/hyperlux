import type { BlogPost } from "@/types/resources"
import { nupuraUghade } from "../../authors"

export const blogAp05: BlogPost = {
  id: "ap-05",
  title: "3-Way Invoice Match Automation: Where It Breaks Down",
  slug: "3-way-match-invoice-automation",
  excerpt:
    "Before chasing a 3-way match exception, check that quantity times price equals the line total on the invoice itself. If it does not, the number was misread, not mismatched.",
  description:
    "Many 3-way match exceptions are OCR misreads. How the match works, how tolerances hide errors, and the one arithmetic check that separates the two.",
  metaTag: "3-Way Match Invoice Automation: Why It Breaks (2026)",
  content: `
    <p>Before you chase a 3-way match exception, check whether the invoice was read correctly. If quantity times unit price does not equal the line total on the invoice itself, the fault is in the reading, and no vendor call will fix it. Only exceptions that pass that check are worth sending to receiving or procurement.</p>

    <p>You can test this on your own queue. Take 30 invoices flagged as quantity or price mismatches and compare each one with the original PDF. Count how many were read wrongly and how many are real differences. The split in your queue is the number that tells you whether to spend on extraction or on vendor and PO cleanup.</p>

    <h2>What a 3-way match compares</h2>

    <p>A 3-way match compares the supplier invoice with the purchase order and with the goods receipt. Microsoft's Dynamics 365 documentation describes it this way: the invoice price is matched to the <a href="/documents/financial-docs/purchase-orders">purchase order</a> price, and the invoice quantity is matched to the quantity on the product receipt. <a href="https://learn.microsoft.com/en-us/dynamics365/finance/accounts-payable/accounts-payable-invoice-matching" target="_blank" rel="nofollow noopener">Microsoft Learn: invoice matching overview</a></p>

    <p>Oracle's Payables documentation sets out the same ladder. A 2-way match checks that quantity billed is not above quantity ordered and invoice price is not above PO price. A 3-way match adds that quantity billed is not above quantity received. A 4-way match adds quantity accepted after inspection. <a href="https://docs.oracle.com/cd/A60725_05/html/comnls/us/ap/point04.htm" target="_blank" rel="nofollow noopener">Oracle Payables: 2-, 3- and 4-way matching</a></p>

    <p>Note what is not compared. Quantity comes from the receipt, and price comes from the PO. A common description says all three documents must agree on quantity, price and total, but the systems above split the work this way. The invoice is the only document that has to be read from a scan or a PDF of unknown quality, so it is where reading errors enter. When one PO ships in several lots, each invoice has to be checked against what has already been billed, which <a href="/resources/blogs/partial-shipment-invoice-matching">partial shipment invoice matching</a> works through with an example.</p>

    <h2>How tolerances decide what becomes an exception</h2>

    <p>A tolerance is the variance you accept before the system places a hold. Oracle says tolerances can be based on quantity or amount, each as a percentage or an amount, and a hold stops payment until it is released. A percentage of zero allows no variance. <a href="https://docs.oracle.com/en/cloud/saas/financials/25d/faipp/invoice-tolerances.html" target="_blank" rel="nofollow noopener">Oracle: invoice tolerances</a></p>

    <p>Microsoft's example shows the arithmetic. A purchase order for 1,000 batteries at 1.00 each, a 5 percent unit price tolerance, and an invoice at 1.10. A price of 1.05 would pass and 1.10 fails. Microsoft also lets you match line totals by a percentage, an amount, or both, and a line fails if either limit is exceeded.</p>

    <p>Tolerances cut both ways for OCR errors. A wide tolerance lets a small misread pass without anyone seeing it. A tight tolerance turns every misread into a hold. Either way the matcher is comparing a number it was handed, and it has no way to know the number is wrong.</p>

    <h2>One invoice, three kinds of failure</h2>

    <p>Here is a made-up example, not data from a client. The PO is for 500 units at 42.50, so 21,250.00. Receiving logged 500 units. The invoice prints 500 units, 42.50 each and a line total of 21,250.00. This invoice should pass. Three misreads show what happens when it does not.</p>

    <table>
      <thead>
        <tr><th>What OCR returned</th><th>What the matcher sees</th><th>Does the invoice agree with itself?</th></tr>
      </thead>
      <tbody>
        <tr><td>Quantity 900 instead of 500 (a 5 read as a different digit)</td><td>Quantity above the receipt of 500, hold</td><td>No. 900 x 42.50 is 38,250.00, not 21,250.00</td></tr>
        <tr><td>Price "42,50" parsed as 4,250 (decimal point read as a comma)</td><td>Price far above the PO price, hold</td><td>No. 500 x 4,250 is 2,125,000.00</td></tr>
        <tr><td>Price 42.60 instead of 42.50</td><td>Within a 2 percent tolerance (0.85), no hold</td><td>No. 500 x 42.60 is 21,300.00, not 21,250.00</td></tr>
      </tbody>
    </table>

    <p>The first two create false exceptions. The third is worse: it passes the match with a wrong price, and if the wrong number flows to the ledger the payment is off by 50.00. All three are caught by the same test, which needs no PO and no receipt. Multiply quantity by unit price and compare with the line total, then add the lines and tax and compare with the invoice total.</p>

    <p>That check has support in our own tests. On 600 generated invoices read with Tesseract 5.5.2, checks of this kind (subtotal plus tax equals total, dates against payment terms, invoice number sanity) flagged 53 of the 63 wrong invoices with no false alarm on the 537 right ones. The 10 it missed were all misread invoice numbers, which have nothing to add up. Details are in <a href="/resources/blogs/extract-invoice-data-to-excel">our invoice to Excel test</a>. These are our results on generated invoices, not DocsAPI results.</p>

    <h2>Which exceptions are likely misreads</h2>

    <p>Digits and punctuation are what OCR gets wrong on poor scans. In our test of 3,000 synthetic fields, digits inside mixed codes were misread 28.4 percent of the time against 3.1 percent for letters. A 5 became an S 5.4 percent of the time. See <a href="/resources/blogs/how-to-fix-ocr-errors">how to fix OCR errors in numbers and IDs</a>. In a separate test of 400 generated bank statements, the most common swap was a decimal point read as a comma, 22 times, then a 3 read as a 9, 17 times. See <a href="/resources/blogs/bank-statement-ocr-errors-balance-check">the balance check test</a>. These are our Tesseract results on generated documents, so rates on your files will differ.</p>

    <table>
      <thead>
        <tr><th>Exception</th><th>Real cause to rule out</th><th>Misread cause to rule out</th><th>First check</th></tr>
      </thead>
      <tbody>
        <tr><td>Quantity above the receipt</td><td>Vendor shipped more, or receiving has not posted the receipt</td><td>A digit misread on the invoice</td><td>Quantity times price against the line total</td></tr>
        <tr><td>Price above the PO</td><td>Price change since the PO, or a discount tier moved</td><td>Decimal point or comma misread</td><td>Does the price times quantity reproduce the line total?</td></tr>
        <tr><td>Missing or extra line</td><td>Partial shipment, backorder, split invoice</td><td>A row split at a page break, or a wrapped description read as two rows</td><td>Open the PDF at the page break</td></tr>
        <tr><td>Line matched to the wrong PO line</td><td>PO lists the same item twice</td><td>Matching by line number when the invoice reordered lines</td><td>Match on item code, unit of measure and price, not position</td></tr>
        <tr><td>Unit of measure differs</td><td>PO in cases, invoice in each, no conversion set</td><td>Rare, both numbers are usually read correctly</td><td>Check the conversion table for that vendor</td></tr>
        <tr><td>Vendor not found</td><td>Subsidiary, trading name, or new legal name</td><td>Possible on poor scans, so look at the image</td><td>Add the alias to the vendor master</td></tr>
      </tbody>
    </table>

    <p>The line matching row deserves a note, because it is a matching error, not an OCR error, and it looks the same in the queue. On our purchase order test of 100 generated PO and invoice pairs, matching invoice lines to PO lines by line number was wrong on 71 percent of lines on clean images, because invoices reorder and drop lines. A key of item code plus unit of measure, with unit price as a tie-break and review when no single line fits, was wrong on none. Our test invoices were built to reorder lines, so treat 71 percent as what happens when yours do. The method and numbers are on the <a href="/documents/financial-docs/purchase-orders">purchase order OCR page</a>.</p>

    <h2>Where multi-page invoices go wrong</h2>

    <p>Orders with many lines run onto a second page. An engine that reads each page alone can restart the table, or treat a wrapped description as a new row. Every phantom row has no PO line to match, so it becomes an exception, and a dropped row leaves the receipt unmatched.</p>

    <p>In our 2026 benchmark of 1,700 real documents, DocsAPI scored 93 percent on invoice line items and 91 percent on multi-page bank statement tables. Read that the other way: some lines on a long invoice will still be wrong with any engine. That is why the arithmetic check matters more than the engine score. See the <a href="/resources/blogs/ocr-accuracy-benchmark-2026">benchmark</a> for methods and the categories where we lose.</p>

    <h2>What to build</h2>

    <ol>
      <li>Run the invoice's own arithmetic before any PO comparison: quantity times price per line, lines plus tax against the total.</li>
      <li>Send arithmetic failures to a re-read or a quick look at the image, not to the vendor.</li>
      <li>Keep two queues, "unverified, possible misread" and "verified, real variance". They go to different people.</li>
      <li>Match lines on item code, unit of measure and price, and send ambiguous lines to review.</li>
      <li>Set tolerances knowing that a small misread can pass under them. The arithmetic check is what covers that gap.</li>
      <li>Track the share of exceptions that turn out to be misreads, separately from the touchless rate. Our <a href="/resources/blogs/accounts-payable-ocr">accounts payable OCR guide</a> covers the other checks before payment.</li>
    </ol>

    <p>If you run the 30-invoice exercise and most flagged invoices were real, spend your time on unit of measure conversions and the vendor master. If many were misreads, fix extraction and add the checks above. To see how <a href="/solutions/finance-automation">invoice extraction</a> performs on your own files, DocsAPI, built by HyperVerge, reads a page in about 1.1 seconds and starts at $0.02 per page. There is a demo, then a free 30 day trial for qualified lenders.</p>
  `,
  image: "/images/invoice-processing.png",
  featuredImage: "/images/invoice-processing.png",
  category: "Accounts Payable",
  date: "August 10, 2026",
  datePublished: "2026-08-10T00:00:00.000Z",
  dateModified: "2026-11-29T00:00:00.000Z",
  last_updated: "November 29, 2026",
  readTime: "8 min read",
  author: nupuraUghade,
  primary_keyword: "3-way match invoice automation",
  secondary_keywords: [
    "3 way matching accounts payable",
    "purchase order invoice matching",
    "invoice matching exceptions",
    "3 way match vs 2 way match",
    "po receipt invoice match",
    "invoice matching automation software",
    "false positive invoice matching",
  ],
  tags: ["accounts payable", "invoice OCR", "3-way match", "AP automation", "fraud prevention"],
  cluster: "industry-trends",
  faq: [
    {
      question: "What does a 3-way match compare?",
      answer:
        "It compares the supplier invoice with the purchase order and the goods receipt. In Microsoft Dynamics 365 and Oracle Payables, invoice price is checked against the PO price and invoice quantity against the received quantity, each within a tolerance.",
    },
    {
      question: "What is the difference between 2-way, 3-way and 4-way matching?",
      answer:
        "2-way compares invoice with PO, 3-way adds the receipt, and 4-way adds the quantity accepted after inspection. Oracle documents all three levels, with each step adding one more quantity check.",
    },
    {
      question: "How do I tell an OCR misread from a real mismatch?",
      answer:
        "Check the invoice against itself first. Multiply quantity by unit price for each line and compare with the line total, then add lines and tax and compare with the invoice total. If those fail, the number was probably misread. If they pass, the exception is likely real.",
    },
    {
      question: "Can a tolerance hide an OCR error?",
      answer:
        "Yes. A misread inside the tolerance passes without a hold. In a made-up example with a 2 percent tolerance, a price of 42.60 read for 42.50 passes the match, while the line total no longer adds up. The arithmetic check catches it.",
    },
    {
      question: "Why does matching by line number create false exceptions?",
      answer:
        "Invoices reorder and drop lines. In our test of 100 generated PO and invoice pairs, line number matching was wrong on 71 percent of lines, while item code plus unit of measure with a price tie-break was wrong on none. Our test invoices were built to reorder lines.",
    },
  ],
}

import type { Metadata } from "next"
import Link from "next/link"
import BankStatementConverter from "@/components/tools/bank-statement-converter"
import { buildPageMetadata } from "@/lib/page-metadata"
import { PageJsonLd } from "@/components/json-ld/PageJsonLd"
import { JsonLd } from "@/components/json-ld/JsonLd"
import { SITE_URL, SITE_OG_IMAGE } from "@/lib/seo"
import { BSC_TEST } from "@/lib/bank-statement/test-results"

const PATH = "/tools/bank-statement-converter"
const TITLE = "Bank Statement Converter: PDF to Excel and CSV, Free"
const DESCRIPTION =
  "Convert bank statement PDFs to Excel or CSV for free in your browser. Nothing is uploaded, password PDFs work, and every row is checked against the balance."

export const metadata: Metadata = buildPageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH })

function pct(n: number) {
  return `${n.toFixed(1)}%`
}

const T = BSC_TEST

const FAQS = [
  {
    question: "Is this bank statement converter free?",
    answer:
      "Yes. There is no account, no page limit per day and no watermark, because the conversion runs on your own device. The practical limits are files up to 50 MB and 300 pages.",
  },
  {
    question: "Is my bank statement uploaded?",
    answer:
      "No. The PDF is read inside your browser with Mozilla's PDF.js, and the transactions are found by code that also runs in your browser. Neither the file nor its password is sent to DocsAPI or anyone else. Only the PDF reader itself is downloaded from a public CDN.",
  },
  {
    question: "Can it open a password-protected bank statement?",
    answer:
      "Yes. Many banks send statements as password-protected PDFs. When the converter finds one it asks for the password, and uses it only in your browser to open the file.",
  },
  {
    question: "Does it work with scanned bank statements?",
    answer:
      "No. It needs the text inside a digital PDF, the kind you download from online banking. A scan or a phone photo saved as a PDF has no text layer, so the converter tells you that instead of guessing. For scans, run OCR first or use a document API that reads scanned statements.",
  },
  {
    question: "Which banks does it support?",
    answer:
      "It does not use bank templates. It looks for the column headers (such as Date, Description, Debit, Credit, Amount and Balance) and reads the rows under them, so it works on most digital statements with a transaction table. Unusual layouts can still trip it up, which is what the balance check is for.",
  },
  {
    question: "Can I import the result into QuickBooks, Xero or Tally?",
    answer:
      "Most accounting tools import a CSV and let you match its columns to theirs. The CSV has Date, Description, Money out, Money in, a signed Amount and Balance, so you can map either the separate in and out columns or the single amount column. Check your tool's import guide for the exact format it expects.",
  },
]

export default function BankStatementConverterPage() {
  const layoutsOk = T.layouts.filter((l) => l.fullyRight >= 99.95).length
  return (
    <main className="flex min-h-screen flex-col">
      <PageJsonLd path={PATH} title={TITLE} description={DESCRIPTION} datePublished="2026-12-17" dateModified="2026-12-17" />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          "@id": `${SITE_URL}${PATH}#app`,
          name: "Bank Statement Converter",
          url: `${SITE_URL}${PATH}`,
          applicationCategory: "FinanceApplication",
          operatingSystem: "Web",
          description: DESCRIPTION,
          image: SITE_OG_IMAGE,
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          provider: { "@id": `${SITE_URL}/#organization` },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }}
      />

      <section className="bg-white pb-4 pt-14">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl">
            <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-indigo-700">Free tool</p>
            <h1 className="mb-5 text-3xl font-bold text-slate-900 md:text-4xl">Free Bank Statement Converter: PDF to Excel or CSV</h1>
            <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-5">
              <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-indigo-700">In short</div>
              <p className="text-lg font-medium leading-snug text-slate-900">
                Drop a bank statement PDF below and download its transactions as Excel or CSV, with date, description,
                money out, money in and balance in separate columns. It runs in your browser, so the statement is never
                uploaded. Each row is checked against the running balance, so you can see straight away if anything was
                missed. It reads digital PDFs, not scans.
              </p>
            </div>
          </div>
        </div>
      </section>

      <BankStatementConverter />

      <section className="bg-white py-12">
        <div className="container mx-auto px-4">
          <article className="prose prose-slate mx-auto max-w-3xl">
            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">How do I convert a bank statement PDF to Excel?</h2>
            <ol>
              <li>Download the statement from your online banking as a PDF. Do not print it to paper and scan it back.</li>
              <li>Drop the PDF on the box above and press Convert to Excel. If the bank protected it with a password, enter it when asked.</li>
              <li>Look at the balance check. If every row matches the running balance, the table is complete.</li>
              <li>Press Download Excel (.xlsx) or Download CSV, or copy the table straight into Google Sheets.</li>
            </ol>
            <p>
              No statement to hand? Download one of the made-up sample statements from the table in the accuracy section
              below and drop it on the box.
            </p>
            <p>
              Dates come out as real dates and amounts as numbers, so you can sort, filter and total them without cleaning
              text first. Money out and money in are separate columns, and there is also one signed Amount column (money in
              positive, money out negative) for tools that want a single figure.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">Is it safe to convert a bank statement online?</h2>
            <p>
              It depends on where the file goes. Most online converters upload your statement to their server, convert it
              there and send the spreadsheet back, so a copy of your account number, balances and every payment sits on
              someone else&apos;s computer for a while. This one does not upload anything. The PDF is opened by Mozilla&apos;s
              PDF.js inside your browser tab, and the code that finds the transactions runs there too.
            </p>
            <p>
              You can check this yourself. Open your browser&apos;s developer tools, go to the Network tab and convert a
              statement. You will see the PDF reader script load from a public CDN, and no request that carries your file
              or your password.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">How accurate is the converter?</h2>
            <p>
              We tested it on {T.statements} generated statements in {T.layouts.length} common layouts, {T.pages} pages and{" "}
              {T.rows.toLocaleString("en-US")} transactions in all, on {T.dateText}. It found{" "}
              {pct(T.overall.foundPct)} of the transactions and got {pct(T.overall.fullyRight)} of rows fully right: date,
              description, money out, money in and balance all correct. {layoutsOk === T.layouts.length
                ? "Every layout came out fully right."
                : `${layoutsOk} of the ${T.layouts.length} layouts came out fully right.`}
            </p>
            <table>
              <thead>
                <tr>
                  <th>Layout</th>
                  <th>Transactions</th>
                  <th>Found</th>
                  <th>Rows fully right</th>
                  <th>Balance check passed</th>
                  <th>Sample</th>
                </tr>
              </thead>
              <tbody>
                {T.layouts.map((l) => (
                  <tr key={l.id}>
                    <td>{l.name}</td>
                    <td>{l.rows}</td>
                    <td>{l.found}</td>
                    <td>{pct(l.fullyRight)}</td>
                    <td>{l.balanceChecked ? `${l.balancePassed} of ${l.balanceChecked}` : "No balance column"}</td>
                    <td>
                      <a href={l.sample} download>
                        PDF
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {T.notes.map((n, i) => (
              <p key={i}>{n}</p>
            ))}
            <p>
              The statements are made up. They follow the column patterns banks use but copy no bank&apos;s template, and
              the bank, account holder and account numbers are invented. The sample PDFs in the table are the first
              statement of each layout.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">What does the balance check do?</h2>
            <p>
              Every statement row carries its own proof: the previous balance plus money in, minus money out, should equal
              the balance printed on that row. The converter does that sum for every row it can. If a transaction was
              skipped, two rows were merged, or an amount landed in the wrong column, the sum stops matching at that row and
              it is highlighted. If every row matches, you know the table is complete and the amounts are in the right
              columns.
            </p>
            <p>
              The check needs a balance column. Credit card statements usually do not have one, so for those the converter
              compares the previous and new balance from the statement summary with the transactions in between, when the
              statement prints both. We wrote about the same check for scanned statements in{" "}
              <Link href="/resources/blogs/bank-statement-ocr-errors-balance-check">how to find and fix bank statement OCR errors</Link>,
              where it caught misread digits row by row.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">Which statement layouts does it handle?</h2>
            <ul>
              <li>Separate money out and money in columns, whatever they are called: Debit and Credit, Withdrawals and Deposits, Paid out and Paid in.</li>
              <li>One Amount column with negative numbers for money out, or with Cr and Dr after each figure.</li>
              <li>Balances marked Cr or Dr, including overdrawn accounts.</li>
              <li>Dates in day-month or month-day order, with or without the year; the year is taken from the statement period.</li>
              <li>Statements listed newest first.</li>
              <li>European number format, such as 1.234,56.</li>
              <li>Descriptions that wrap onto two or three lines, and dates printed only on the first transaction of each day.</li>
              <li>Statements with a transaction date and a value date, and reference or cheque number columns.</li>
              <li>Opening and closing balance lines, page headers and footers, and totals rows, which are left out of the table.</li>
              <li>Password-protected PDFs.</li>
            </ul>

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">What it does not do</h2>
            <ul>
              <li>
                <strong>Scanned statements.</strong> A scan has no text to read. Run it through our{" "}
                <Link href="/tools/free-ocr">free OCR tool</Link> to get the text, or see below.
              </li>
              <li>
                <strong>Categories.</strong> It does not label transactions as groceries or rent. Sort and filter the
                spreadsheet, or use your accounting tool&apos;s rules.
              </li>
              <li>
                <strong>Several accounts in one PDF.</strong> Statements that combine accounts come out as one table. Our post on{" "}
                <Link href="/resources/blogs/multi-account-bank-statement-ocr">multi-account bank statements</Link> covers why
                that is hard.
              </li>
              <li>
                <strong>Fraud checks.</strong> A converted table says nothing about whether the PDF was edited. Our guide to{" "}
                <Link href="/resources/blogs/detect-edited-bank-statement-pdf">detecting an edited bank statement PDF</Link>{" "}
                covers that.
              </li>
            </ul>

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">Can I convert a scanned bank statement?</h2>
            <p>
              Not with this tool. For a single scanned page, our <Link href="/tools/free-ocr">free OCR tool</Link> will give
              you the text, and you can paste it into a spreadsheet and tidy it. For scanned statements at volume, for example
              in lending, where every application comes with months of statements in different formats, that manual tidying
              is the expensive part. That is what DocsAPI, our product, is for: it reads scanned and digital{" "}
              <Link href="/documents/financial-docs/bank-statements">bank statements</Link> into structured transactions,
              joined across pages. Access starts with <Link href="/book-demo">a demo</Link>.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">Excel or CSV?</h2>
            <p>
              Choose Excel if you will work in Excel, Numbers or Google Sheets: dates and amounts arrive formatted, and the
              header row is frozen. Choose CSV if you are importing into accounting software, a database or a script. The CSV
              uses plain numbers with a dot for decimals and ISO dates (2026-01-31), which every tool reads the same way, and
              it opens in Excel too.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">Frequently asked questions</h2>
            {FAQS.map((f) => (
              <div key={f.question}>
                <h3 className="text-lg font-semibold text-slate-900">{f.question}</h3>
                <p>{f.answer}</p>
              </div>
            ))}

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">How we tested</h2>
            <p>
              We generated {T.statements} text-based statements in {T.layouts.length} layouts with a fixed random seed, each
              with an opening balance and transactions that reconcile, and printed them to PDF in headless Chromium. We
              extracted the text with PDF.js {T.pdfjs}, the same version this page loads, ran the converter&apos;s parser on
              it, and compared every row with the known answer after lining the rows up, so that one missed row does not
              count every later row as wrong. The scores for each statement are in{" "}
              <a href="/downloads/bank-statement-converter-test/results.csv">results.csv</a>, and{" "}
              <a href="/downloads/bank-statement-converter-test/README.txt">README.txt</a> describes the layouts, the
              scoring, the stress checks and the earlier run.
            </p>
            <p>
              Text extraction uses <a href="https://mozilla.github.io/pdf.js/" target="_blank" rel="noopener">PDF.js</a> and
              Excel files are built with <a href="https://stuk.github.io/jszip/" target="_blank" rel="noopener">JSZip</a>,
              both loaded from public CDNs. DocsAPI publishes this page and sells a document API; the converter is free and
              needs no account.
            </p>
          </article>
        </div>
      </section>
    </main>
  )
}

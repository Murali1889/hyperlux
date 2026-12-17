"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { parseStatement, type ParseResult, type StatementItem } from "@/lib/bank-statement/parse"
import { toCsv, toTsv, toXlsxParts } from "@/lib/bank-statement/export"

const PDFJS_SRC = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"
const PDFJS_WORKER = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"
const PDFJS_ASSETS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/"
const JSZIP_SRC = "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"

const MAX_BYTES = 50 * 1024 * 1024
const MAX_PAGES = 300
const PREVIEW_ROWS = 300

const scriptCache: Record<string, Promise<void>> = {}
function loadScript(src: string): Promise<void> {
  if (!scriptCache[src]) {
    scriptCache[src] = new Promise((resolve, reject) => {
      const s = document.createElement("script")
      s.src = src
      s.async = true
      s.onload = () => resolve()
      s.onerror = () => {
        delete scriptCache[src]
        reject(new Error("Could not load " + src))
      }
      document.head.appendChild(s)
    })
  }
  return scriptCache[src]
}

function money(n: number | null) {
  if (n === null) return ""
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function baseName(f: File | null) {
  return (f?.name.replace(/\.[^.]+$/, "") || "bank-statement") + "-transactions"
}

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

export default function BankStatementConverter() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [password, setPassword] = useState("")
  const [needPassword, setNeedPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")
  const [result, setResult] = useState<ParseResult | null>(null)
  const [pages, setPages] = useState(0)
  const [copied, setCopied] = useState(false)
  const [dragging, setDragging] = useState(false)

  function pick(f: File | null | undefined) {
    setError("")
    setResult(null)
    setStatus("")
    setNeedPassword(false)
    setPassword("")
    if (!f) return
    if (!(f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"))) {
      setError("Please choose a PDF bank statement. For a photo or scan, see the note below the tool.")
      return
    }
    if (f.size > MAX_BYTES) {
      setError("That file is larger than 50 MB. Split it into smaller statements and convert each one.")
      return
    }
    setFile(f)
  }

  async function run() {
    if (!file || busy) return
    setBusy(true)
    setError("")
    setResult(null)
    try {
      setStatus("Loading the PDF reader")
      await loadScript(PDFJS_SRC)
      const pdfjs = (window as any).pdfjsLib
      pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_WORKER
      const data = new Uint8Array(await file.arrayBuffer())
      let pdf: any
      try {
        pdf = await pdfjs.getDocument({
          data,
          password: password || undefined,
          standardFontDataUrl: PDFJS_ASSETS + "standard_fonts/",
          cMapUrl: PDFJS_ASSETS + "cmaps/",
          cMapPacked: true,
        }).promise
      } catch (e: any) {
        if (e?.name === "PasswordException") {
          setNeedPassword(true)
          setError(
            e.code === 2
              ? "That password did not open the PDF. Check it and try again."
              : "This statement is password protected. Enter the password your bank gave you. It is used only in your browser to open the file.",
          )
          setStatus("")
          return
        }
        throw e
      }
      const total = Math.min(pdf.numPages, MAX_PAGES)
      const items: StatementItem[] = []
      for (let p = 1; p <= total; p++) {
        setStatus(`Reading page ${p} of ${total}`)
        const page = await pdf.getPage(p)
        const viewport = page.getViewport({ scale: 1 })
        const content = await page.getTextContent()
        for (const it of content.items as any[]) {
          if (!it.str || !it.str.trim()) continue
          items.push({
            str: it.str,
            x: it.transform[4],
            y: viewport.height - it.transform[5],
            w: it.width,
            h: it.height || Math.abs(it.transform[3]),
            page: p,
          })
        }
      }
      setPages(total)
      setStatus("Finding transactions")
      const res = parseStatement(items)
      setResult(res)
      setNeedPassword(false)
      if (res.warnings.includes("no-text")) {
        setError(
          "This PDF has no text layer, so it is a scan or a photo saved as PDF. This free converter reads digital statements (the kind you download from online banking). See below for scanned statements.",
        )
      } else if (res.warnings.includes("no-transactions")) {
        setError(
          "We read the text but could not find a transaction table in it. The layout may be one this converter does not handle yet. Try copying the table from the PDF into a spreadsheet instead.",
        )
      }
      if (pdf.numPages > MAX_PAGES) setError(`Only the first ${MAX_PAGES} pages were read. Split longer files.`)
      setStatus("Done")
    } catch (e: any) {
      setError("Something went wrong while reading this PDF. " + (e?.message || "") + " Check your connection (the PDF reader loads from a CDN) and try again.")
      setStatus("")
    } finally {
      setBusy(false)
    }
  }

  async function downloadXlsx() {
    if (!result) return
    try {
      await loadScript(JSZIP_SRC)
      const JSZip = (window as any).JSZip
      const zip = new JSZip()
      for (const [name, body] of Object.entries(toXlsxParts(result.transactions))) zip.file(name, body)
      const blob = await zip.generateAsync({
        type: "blob",
        mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      })
      save(blob, baseName(file) + ".xlsx")
    } catch (e) {
      setError("The Excel file could not be created. Download the CSV instead; Excel opens it too.")
    }
  }

  function downloadCsv() {
    if (!result) return
    save(new Blob(["﻿" + toCsv(result.transactions)], { type: "text/csv;charset=utf-8" }), baseName(file) + ".csv")
  }

  async function copyTable() {
    if (!result) return
    try {
      await navigator.clipboard.writeText(toTsv(result.transactions))
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch (e) {
      setError("Copy failed. Download the CSV instead.")
    }
  }

  const txs = result?.transactions || []
  const out = txs.reduce((s, t) => s + (t.debit ?? 0), 0)
  const inn = txs.reduce((s, t) => s + (t.credit ?? 0), 0)
  const bc = result?.balanceCheck
  const failing = txs.map((t, i) => ({ t, i })).filter((x) => x.t.balanceOk === false)

  return (
    <section className="bg-slate-50 py-10" id="tool">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragging(false)
              pick(e.dataTransfer.files?.[0])
            }}
            className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
              dragging ? "border-indigo-500 bg-indigo-50" : "border-slate-300 bg-slate-50"
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={(e) => pick(e.target.files?.[0])}
              aria-label="Choose a bank statement PDF"
            />
            <p className="text-lg font-semibold text-slate-900">{file ? file.name : "Drop a bank statement PDF here"}</p>
            <p className="mt-1 text-sm text-slate-600">Digital PDF statements from online banking. Up to 50 MB and {MAX_PAGES} pages.</p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100"
            >
              {file ? "Choose a different file" : "Choose a PDF"}
            </button>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
            {needPassword && (
              <label className="flex-1 text-sm font-medium text-slate-800">
                PDF password
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="off"
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                />
              </label>
            )}
            <button
              type="button"
              onClick={run}
              disabled={!file || busy}
              className="rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? "Converting..." : "Convert to Excel"}
            </button>
          </div>

          <p className="mt-3 text-xs text-slate-600">
            Your statement stays in your browser. It is not uploaded to DocsAPI or any server, and neither is the password.
            The PDF reader loads from a public CDN.
          </p>

          <div aria-live="polite" className="mt-4">
            {busy && <p className="text-sm text-slate-700">{status}</p>}
            {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
          </div>

          {result && txs.length > 0 && (
            <div className="mt-6">
              <div className="grid gap-3 sm:grid-cols-4">
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-xs text-slate-600">Transactions</div>
                  <div className="text-xl font-semibold text-slate-900">{txs.length}</div>
                  <div className="text-xs text-slate-600">from {pages} page{pages === 1 ? "" : "s"}</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-xs text-slate-600">Money out</div>
                  <div className="text-xl font-semibold text-slate-900">{money(out)}</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-xs text-slate-600">Money in</div>
                  <div className="text-xl font-semibold text-slate-900">{money(inn)}</div>
                </div>
                <div className={`rounded-lg p-3 ${(bc && bc.checked && bc.passed === bc.checked) || (bc && !bc.checked && bc.closingMatches === true) ? "bg-emerald-50" : (bc && bc.checked) || bc?.closingMatches === false ? "bg-amber-50" : "bg-slate-50"}`}>
                  <div className="text-xs text-slate-600">Balance check</div>
                  <div className="text-xl font-semibold text-slate-900">
                    {bc && bc.checked ? `${bc.passed} of ${bc.checked}` : bc?.closingMatches === true ? "Totals match" : bc?.closingMatches === false ? "Totals differ" : "Not possible"}
                  </div>
                  <div className="text-xs text-slate-600">
                    {bc && bc.checked ? "rows match the running balance" : bc?.closingMatches !== null && bc?.closingMatches !== undefined ? "against the statement summary" : "no balance column"}
                  </div>
                </div>
              </div>

              {bc && bc.checked > 0 && bc.passed === bc.checked && (
                <p className="mt-3 text-sm text-emerald-800">
                  Every checked row adds up: previous balance plus money in minus money out equals the balance printed on the
                  statement.{result.balanceCheck.closingMatches === true && " The closing balance matches too."}
                </p>
              )}
              {failing.length > 0 && (
                <p className="mt-3 text-sm text-amber-800">
                  {failing.length} row{failing.length === 1 ? "" : "s"} do not add up to the printed balance (highlighted below
                  {failing.length > 3 ? "" : `: row ${failing.map((f) => f.i + 1).join(", ")}`}). Check them against the PDF
                  before you rely on the totals. A missed or merged row usually shows up here.
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" onClick={downloadXlsx} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">
                  Download Excel (.xlsx)
                </button>
                <button type="button" onClick={downloadCsv} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100">
                  Download CSV
                </button>
                <button type="button" onClick={copyTable} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100">
                  {copied ? "Copied" : "Copy for Google Sheets"}
                </button>
              </div>

              <div className="mt-4 max-h-[28rem] overflow-auto rounded-lg border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="sticky top-0 bg-slate-100 text-xs uppercase text-slate-600">
                    <tr>
                      <th className="px-3 py-2">Date</th>
                      <th className="px-3 py-2">Description</th>
                      <th className="px-3 py-2 text-right">Money out</th>
                      <th className="px-3 py-2 text-right">Money in</th>
                      <th className="px-3 py-2 text-right">Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {txs.slice(0, PREVIEW_ROWS).map((t, i) => (
                      <tr key={i} className={t.balanceOk === false ? "bg-amber-50" : i % 2 ? "bg-slate-50/50" : ""}>
                        <td className="whitespace-nowrap px-3 py-1.5 text-slate-800">{t.date}</td>
                        <td className="px-3 py-1.5 text-slate-800">{t.description}</td>
                        <td className="whitespace-nowrap px-3 py-1.5 text-right text-slate-800">{money(t.debit)}</td>
                        <td className="whitespace-nowrap px-3 py-1.5 text-right text-slate-800">{money(t.credit)}</td>
                        <td className="whitespace-nowrap px-3 py-1.5 text-right text-slate-800">{money(t.balance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {txs.length > PREVIEW_ROWS && (
                <p className="mt-2 text-xs text-slate-600">
                  Showing the first {PREVIEW_ROWS} of {txs.length} rows. The downloads include all of them.
                </p>
              )}
            </div>
          )}

          <p className="mt-6 text-xs text-slate-600">
            Scanned or photographed statement? This tool needs the text inside a digital PDF. Our{" "}
            <Link href="/tools/free-ocr" className="underline">
              free OCR tool
            </Link>{" "}
            can pull the text out of a scan, and DocsAPI&apos;s{" "}
            <Link href="/documents/financial-docs/bank-statements" className="underline">
              bank statement API
            </Link>{" "}
            reads scanned statements into structured rows.
          </p>
        </div>
      </div>
    </section>
  )
}

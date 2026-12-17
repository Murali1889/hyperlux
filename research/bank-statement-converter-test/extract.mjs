// Step 2: pull positioned text out of every statement PDF the way the browser
// tool does: pdf.js 3.11.174 from cdnjs, running in a Chromium page, one
// getTextContent() call per page.
//
// Each item with a non-empty str becomes { str, x, y, w, h, page }:
//   x = transform[4]
//   y = viewport.height - transform[5]   (viewport at scale 1; distance from the top of the page to the baseline)
//   w = item.width
//   h = item.height, or |transform[3]| when height is 0
//   page = page number starting at 1
// Items are written in pdf.js order to items/<statement-id>.json.
//
// The page is served from a local http origin so that, like docsapi.co, the
// pdf.js worker on cdnjs is cross-origin and pdf.js loads it through its own
// blob wrapper rather than a fake (main thread) worker.
//
// Usage: node research/bank-statement-converter-test/extract.mjs

import fs from "node:fs"
import path from "node:path"
import http from "node:http"
import crypto from "node:crypto"
import { fileURLToPath } from "node:url"
import { chromium } from "playwright"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const STATEMENTS = path.join(HERE, "statements")
const ITEMS = path.join(HERE, "items")
export const PDFJS_VERSION = "3.11.174"
const PDFJS_URL = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.min.js`
const WORKER_URL = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.worker.min.js`

const index = JSON.parse(fs.readFileSync(path.join(STATEMENTS, "index.json"), "utf8"))

const server = http.createServer((req, res) => {
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" })
  res.end("<!doctype html><html><head><meta charset=\"utf-8\"><title>extract</title></head><body></body></html>")
})
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
const origin = `http://127.0.0.1:${server.address().port}/`

const browser = await chromium.launch()
const page = await browser.newPage()
const consoleLines = []
page.on("console", (m) => consoleLines.push(`${m.type()}: ${m.text()}`))
const requests = {}
page.on("requestfinished", async (r) => {
  if (r.url().includes("cdnjs")) {
    const resp = await r.response()
    const key = `${r.url()} ${resp ? resp.status() : "no response"}`
    requests[key] = (requests[key] || 0) + 1
  }
})
await page.goto(origin)
await page.addScriptTag({ url: PDFJS_URL })
const lib = await page.evaluate((workerUrl) => {
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl
  return { version: window.pdfjsLib.version, build: window.pdfjsLib.build }
}, WORKER_URL)
if (lib.version !== PDFJS_VERSION) throw new Error(`pdf.js reported version ${lib.version}`)

fs.mkdirSync(ITEMS, { recursive: true })
for (const f of fs.readdirSync(ITEMS)) if (f.endsWith(".json")) fs.unlinkSync(path.join(ITEMS, f))

// Sanity check on the test set itself: every true amount should be readable as
// text. Digits only, so "1,234.56", "1.234,56", "-1,234.56" and "1,234.56 Dr"
// all count as 123456.
const digitsOf = (s) => s.replace(/\D/g, "").replace(/^0+(?=\d)/, "")
const amountDigits = (n) => String(Math.round(Math.abs(n) * 100))

const log = []
for (const st of index.statements) {
  const pdf = fs.readFileSync(path.join(STATEMENTS, `${st.id}.pdf`))
  const t0 = Date.now()
  const out = await page.evaluate(async (b64) => {
    const bin = atob(b64)
    const data = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) data[i] = bin.charCodeAt(i)
    const doc = await window.pdfjsLib.getDocument({ data }).promise
    const numPages = doc.numPages
    const items = []
    for (let p = 1; p <= numPages; p++) {
      const pg = await doc.getPage(p)
      const viewport = pg.getViewport({ scale: 1 })
      const tc = await pg.getTextContent()
      for (const it of tc.items) {
        if (!it.str) continue
        const t = it.transform
        items.push({ str: it.str, x: t[4], y: viewport.height - t[5], w: it.width, h: it.height || Math.abs(t[3]), page: p })
      }
    }
    await doc.destroy()
    return { numPages, items }
  }, pdf.toString("base64"))
  const ms = Date.now() - t0
  fs.writeFileSync(path.join(ITEMS, `${st.id}.json`), JSON.stringify(out.items) + "\n")

  const truth = JSON.parse(fs.readFileSync(path.join(STATEMENTS, `${st.id}.json`), "utf8"))
  const itemDigits = new Set(out.items.map((i) => digitsOf(i.str)).filter(Boolean))
  let amounts = 0, found = 0
  const notFound = []
  for (const tx of truth.transactions) {
    for (const v of [tx.debit, tx.credit, tx.balance]) {
      if (v == null) continue
      amounts++
      if (itemDigits.has(amountDigits(v))) found++
      else if (notFound.length < 5) notFound.push(v)
    }
  }
  if (out.numPages !== truth.pages) throw new Error(`${st.id}: pdf.js sees ${out.numPages} pages, generator counted ${truth.pages}`)
  log.push({
    id: st.id, pages: out.numPages, items: out.items.length, ms,
    pdfSha256: crypto.createHash("sha256").update(pdf).digest("hex"),
    amountsInTruth: amounts, amountsFoundAsOneTextItem: found, examplesNotFound: notFound,
  })
  console.log(`${st.id.padEnd(34)} ${out.numPages} pages  ${String(out.items.length).padStart(5)} items  amounts readable ${found}/${amounts}  ${ms} ms`)
}

const fakeWorker = consoleLines.some((l) => /fake worker/i.test(l))
fs.writeFileSync(path.join(HERE, "extract-log.json"), JSON.stringify({
  runAt: new Date().toISOString(),
  pdfjs: { ...lib, script: PDFJS_URL, worker: WORKER_URL, fakeWorkerUsed: fakeWorker },
  playwright: JSON.parse(fs.readFileSync(path.join(HERE, "../../node_modules/playwright/package.json"), "utf8")).version,
  chromium: browser.version(),
  node: process.version,
  cdnRequests: requests,
  console: consoleLines,
  statements: log,
}, null, 2) + "\n")
console.log(`pdf.js ${lib.version} (build ${lib.build}), fake worker used: ${fakeWorker}`)

await browser.close()
server.close()

// Step 3: run tesseract.js in headless Chromium on every rendered image, the
// same way components/tools/free-ocr.tsx does: load tesseract.js@5 from the
// jsDelivr URL, Tesseract.createWorker(lang, 1, { logger }), worker.recognize(file),
// worker.terminate(). A fresh worker is created for every recognition, as in the
// live tool. Every image is read twice (two full passes) to check repeatability.
//
// Usage: node research/lang-ocr-test/ocr.mjs
// Optional for a quick check: ONLY=tel PASSES=1 OUT=outputs/probe.json node research/lang-ocr-test/ocr.mjs

import fs from "node:fs"
import path from "node:path"
import http from "node:http"
import os from "node:os"
import { execSync } from "node:child_process"
import { chromium } from "playwright"
import { LANGUAGES, CONDITION_ORDER, IMG_DIR, OUT_DIR, ROOT, TESSERACT_SRC, imageFile } from "./config.mjs"

const ONLY = process.env.ONLY ? process.env.ONLY.split(",") : null
const PASSES = Number(process.env.PASSES || 2)
const OUT = path.resolve(ROOT, process.env.OUT || "outputs/ocr-runs.json")

// Tiny static server so the page has a normal http origin (tesseract.js makes a blob worker)
const html = `<!doctype html><html><head><meta charset="utf-8"><title>ocr harness</title>
<script src="${TESSERACT_SRC}"></script></head><body>ocr harness</body></html>`
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0])
  if (url === "/" || url === "/ocr.html") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" })
    return res.end(html)
  }
  if (url.startsWith("/images/")) {
    const file = path.join(IMG_DIR, url.slice("/images/".length))
    if (file.startsWith(IMG_DIR) && fs.existsSync(file)) {
      res.writeHead(200, { "content-type": "image/png" })
      return res.end(fs.readFileSync(file))
    }
  }
  res.writeHead(404)
  res.end()
})
await new Promise((r) => server.listen(0, "127.0.0.1", r))
const base = `http://127.0.0.1:${server.address().port}`

const browser = await chromium.launch()
const context = await browser.newContext()
const network = []
context.on("response", async (resp) => {
  const url = resp.url()
  if (url.startsWith(base) || url.startsWith("data:")) return
  const h = resp.headers()
  network.push({
    url,
    status: resp.status(),
    fromServiceWorker: resp.fromServiceWorker(),
    jsdVersion: h["x-jsd-version"] || null,
    contentLength: h["content-length"] || null,
  })
})
context.on("requestfailed", (req) => {
  if (!req.url().startsWith(base)) network.push({ url: req.url(), failed: req.failure()?.errorText || "failed" })
})

const page = await context.newPage()
await page.goto(`${base}/ocr.html`, { waitUntil: "load" })
await page.waitForFunction(() => typeof window.Tesseract?.createWorker === "function")

async function recognize(tessLang, imgPath) {
  const rel = path.relative(IMG_DIR, imgPath).split(path.sep).join("/")
  return page.evaluate(
    async ({ tessLang, url, name }) => {
      const blob = await (await fetch(url)).blob()
      const file = new File([blob], name, { type: "image/png" })
      const t0 = performance.now()
      const worker = await window.Tesseract.createWorker(tessLang, 1, { logger: () => {} })
      const t1 = performance.now()
      const res = await worker.recognize(file)
      const t2 = performance.now()
      await worker.terminate()
      return {
        text: res.data.text,
        confidence: res.data.confidence,
        initMs: t1 - t0,
        recognizeMs: t2 - t1,
        engineVersion: res.data.version ?? null,
        psm: res.data.psm ?? null,
        oem: res.data.oem ?? null,
      }
    },
    { tessLang, url: `${base}/images/${rel}`, name: path.basename(imgPath) },
  )
}

const jobs = []
for (const lang of LANGUAGES) {
  if (ONLY && !ONLY.includes(lang.key)) continue
  for (const font of lang.fonts)
    for (const cond of CONDITION_ORDER) jobs.push({ lang: lang.key, tess: lang.tess, font, condition: cond, wrongLanguage: false })
  jobs.push({ lang: lang.key, tess: "eng", font: lang.fonts[0], condition: "clean", wrongLanguage: true })
}

const runs = []
let failures = 0
const started = Date.now()
for (let pass = 1; pass <= PASSES; pass++) {
  for (const j of jobs) {
    const lang = LANGUAGES.find((l) => l.key === j.lang)
    const img = imageFile(lang, j.font, j.condition)
    const rec = { pass, ...j, image: path.relative(ROOT, img) }
    try {
      Object.assign(rec, await recognize(j.tess, img))
    } catch (e) {
      rec.error = String(e?.message || e)
      failures++
    }
    runs.push(rec)
    console.log(
      `pass ${pass}`, j.lang.padEnd(4), j.tess.padEnd(4), j.font.padEnd(22), j.condition.padEnd(6),
      rec.error ? `ERROR ${rec.error}` : `conf ${rec.confidence} rec ${(rec.recognizeMs / 1000).toFixed(2)}s init ${(rec.initMs / 1000).toFixed(2)}s`,
    )
  }
}

const tessScript = network.find((n) => n.url === TESSERACT_SRC)
const meta = {
  date: new Date().toISOString(),
  totalSeconds: (Date.now() - started) / 1000,
  passes: PASSES,
  failures,
  tesseractScriptUrl: TESSERACT_SRC,
  tesseractScriptResolvedVersion: tessScript?.jsdVersion || null,
  tesseractEngineVersion: [...new Set(runs.map((r) => r.engineVersion).filter(Boolean))],
  psm: [...new Set(runs.map((r) => r.psm).filter((v) => v !== null && v !== undefined))],
  oem: [...new Set(runs.map((r) => r.oem).filter((v) => v !== null && v !== undefined))],
  chromium: browser.version(),
  playwright: JSON.parse(fs.readFileSync(path.join(ROOT, "..", "..", "node_modules", "playwright", "package.json"), "utf8")).version,
  node: process.version,
  os: `macOS ${execSync("sw_vers -productVersion").toString().trim()} (build ${execSync("sw_vers -buildVersion").toString().trim()})`,
  cpu: execSync("sysctl -n machdep.cpu.brand_string").toString().trim(),
  cpuCount: os.cpus().length,
  memoryGB: Math.round(os.totalmem() / 2 ** 30),
}

await browser.close()
server.close()

// One line per distinct external URL, with how often it was requested
const byUrl = new Map()
for (const n of network) {
  const key = n.url.startsWith("blob:") ? "blob: (worker bootstrap)" : n.url
  const e = byUrl.get(key) || { url: key, count: 0, statuses: [], jsdVersion: n.jsdVersion ?? null, contentLength: n.contentLength ?? null, failed: [] }
  e.count++
  if (n.status !== undefined && !e.statuses.includes(n.status)) e.statuses.push(n.status)
  if (n.failed) e.failed.push(n.failed)
  byUrl.set(key, e)
}
const networkSummary = [...byUrl.values()]

// Keep raw OCR text exactly, but write any en or em dash as a JSON \u escape
const json = JSON.stringify({ meta, network: networkSummary, runs }, null, 2).replace(/[\u2013\u2014]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"))
fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, json + "\n")
console.log(`wrote ${OUT}; ${runs.length} runs, ${failures} failures, ${meta.totalSeconds.toFixed(0)}s`)

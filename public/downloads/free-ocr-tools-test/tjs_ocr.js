// tjs_ocr.js: read images with tesseract.js v5 in Node, the same library our
// browser tool at docsapi.co/tools/free-ocr loads from a CDN.
//
// Part of the docsapi.co free OCR test (free_ocr_test.py calls this).
// Install once, anywhere:  npm install tesseract.js@5
// Usage: node tjs_ocr.js MODULE_DIR LIST.txt OUT.jsonl [psm] [cacheDir]
//   MODULE_DIR is the node_modules folder that holds tesseract.js.
//   psm: leave out (or "default") to keep tesseract.js's own default, which is
//   what the browser tool does; pass "3" to match the Tesseract CLI default.
//   The worker is created as createWorker("eng", 1), like the browser tool, so the
//   English model is fetched from the tesseract.js default CDN path on first run.

const path = require("path")
const fs = require("fs")
const [moduleDir, listFile, outFile, psmArg, cacheDirArg] = process.argv.slice(2)
if (!moduleDir || !listFile || !outFile) {
  console.error("usage: node tjs_ocr.js MODULE_DIR LIST.txt OUT.jsonl [psm] [cacheDir]")
  process.exit(2)
}
const Tesseract = require(path.join(path.resolve(moduleDir), "tesseract.js"))
const files = fs.readFileSync(listFile, "utf8").split("\n").filter(Boolean)
const cacheDir = cacheDirArg || path.dirname(path.resolve(outFile))

;(async () => {
  const t0 = process.hrtime.bigint()
  const worker = await Tesseract.createWorker("eng", 1, { cachePath: cacheDir })
  if (psmArg && psmArg !== "default") {
    await worker.setParameters({ tessedit_pageseg_mode: String(psmArg) })
  }
  const loadSeconds = Number(process.hrtime.bigint() - t0) / 1e9
  const pkg = require(path.join(path.resolve(moduleDir), "tesseract.js", "package.json"))
  console.error(JSON.stringify({ tesseract_js: pkg.version, load_seconds: loadSeconds, psm: psmArg || "default" }))
  const out = fs.openSync(outFile, "w")
  for (const f of files) {
    const s = process.hrtime.bigint()
    const res = await worker.recognize(f)
    const secs = Number(process.hrtime.bigint() - s) / 1e9
    fs.writeSync(out, JSON.stringify({ file: f, seconds: secs, text: res.data.text, confidence: res.data.confidence }) + "\n")
  }
  fs.closeSync(out)
  await worker.terminate()
})()

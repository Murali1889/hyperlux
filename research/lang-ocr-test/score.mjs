// Step 4: score the OCR output against the ground truth and write
// results.json, public/downloads/lang-ocr-test/results.csv and README.txt.
//
// Scoring: NFC normalize both texts, collapse all whitespace to one space, trim.
// CER = Levenshtein distance over Unicode code points / ground-truth length.
// Word accuracy = max(0, 1 - WER), WER = word-level Levenshtein / ground-truth word count.
//
// Supplementary "lenient" score (extra columns, not the headline method): before the
// steps above, both texts also get (1) zero-width characters removed (U+200B to U+200D,
// U+FEFF) and (2) atomic Malayalam chillus (U+0D7A to U+0D7F) and Bengali khanda ta
// (U+09CE) rewritten as consonant + virama. These pairs look the same on screen but are
// different code points, and the source files and tesseract pick different ones.
//
// Usage: node research/lang-ocr-test/score.mjs

import fs from "node:fs"
import path from "node:path"
import {
  ROOT, GT_DIR, OUT_DIR, PUBLIC_DL_DIR, LANGUAGES, CONDITION_ORDER, CONDITIONS, TESSERACT_SRC,
  BLOCK_WIDTH_CSS_PX, LINE_HEIGHT, MIN_WORDS,
} from "./config.mjs"

const norm = (s) => s.normalize("NFC").replace(/\s+/g, " ").trim()

const ATOMIC_TO_SEQUENCE = {
  "\u0D7A": "\u0D23\u0D4D", "\u0D7B": "\u0D28\u0D4D", "\u0D7C": "\u0D30\u0D4D",
  "\u0D7D": "\u0D32\u0D4D", "\u0D7E": "\u0D33\u0D4D", "\u0D7F": "\u0D15\u0D4D",
  "\u09CE": "\u09A4\u09CD",
}
const lenientNorm = (s) =>
  norm(
    s
      .normalize("NFC")
      .replace(/[\u0D7A-\u0D7F\u09CE]/g, (c) => ATOMIC_TO_SEQUENCE[c])
      .replace(/[\u200B-\u200D\uFEFF]/g, ""),
  )

function levenshtein(a, b) {
  if (a.length === 0) return b.length
  if (b.length === 0) return a.length
  let prev = new Array(b.length + 1)
  let cur = new Array(b.length + 1)
  for (let j = 0; j <= b.length; j++) prev[j] = j
  for (let i = 1; i <= a.length; i++) {
    cur[0] = i
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost)
    }
    ;[prev, cur] = [cur, prev]
  }
  return prev[b.length]
}

export function score(groundTruth, ocrText, normalize = norm) {
  const gt = normalize(groundTruth)
  const out = normalize(ocrText)
  const gtChars = [...gt]
  const outChars = [...out]
  const gtWords = gt.split(" ")
  const outWords = out === "" ? [] : out.split(" ")
  const charDist = levenshtein(gtChars, outChars)
  const wordDist = levenshtein(gtWords, outWords)
  return {
    cer: charDist / gtChars.length,
    wordAccuracy: Math.max(0, 1 - wordDist / gtWords.length),
    charEdits: charDist,
    wordEdits: wordDist,
    groundTruthChars: gtChars.length,
    groundTruthWords: gtWords.length,
    ocrChars: outChars.length,
    ocrWords: outWords.length,
  }
}

const pct = (x) => Math.round(x * 1000) / 10
const round2 = (x) => Math.round(x * 100) / 100

const ocr = JSON.parse(fs.readFileSync(path.join(OUT_DIR, "ocr-runs.json"), "utf8"))
const render = JSON.parse(fs.readFileSync(path.join(OUT_DIR, "render-log.json"), "utf8"))
const passages = JSON.parse(fs.readFileSync(path.join(GT_DIR, "passages.json"), "utf8"))

const runKey = (r) => `${r.lang}|${r.tess}|${r.font}|${r.condition}`
const byKey = new Map()
for (const r of ocr.runs) {
  if (!byKey.has(runKey(r))) byKey.set(runKey(r), [])
  byKey.get(runKey(r)).push(r)
}

const mismatches = []
const failures = []
let compared = 0

function summarize(lang, tess, font, condition, gtText) {
  const runs = (byKey.get(`${lang.key}|${tess}|${font}|${condition}`) || []).sort((a, b) => a.pass - b.pass)
  const img = render.languages[lang.key][font].conditions[condition]
  const base = { image: `images/${lang.key}/${path.basename(runs[0]?.image || "")}`, imageWidthPx: img.width, imageHeightPx: img.height, imageSha256: img.sha256 }
  const failed = runs.filter((r) => r.error)
  if (runs.length === 0 || failed.length) {
    const f = { lang: lang.key, tess, font, condition, errors: failed.map((r) => r.error), missing: runs.length === 0 }
    failures.push(f)
    return { ...base, status: "failed", errors: f.errors }
  }
  const first = runs[0]
  const s = score(gtText, first.text)
  const lenient = score(gtText, first.text, lenientNorm)
  let repeatIdentical = null
  if (runs.length > 1) {
    compared++
    repeatIdentical = runs.every((r) => r.text === first.text && r.confidence === first.confidence)
    if (!repeatIdentical) {
      mismatches.push({
        lang: lang.key, tess, font, condition,
        passes: runs.map((r) => ({ pass: r.pass, confidence: r.confidence, ...(({ cer, wordAccuracy }) => ({ cerPercent: pct(cer), wordAccuracyPercent: pct(wordAccuracy) }))(score(gtText, r.text)) })),
      })
    }
  }
  const secs = runs.map((r) => r.recognizeMs / 1000)
  return {
    ...base,
    status: "ok",
    cerPercent: pct(s.cer),
    wordAccuracyPercent: pct(s.wordAccuracy),
    cerPercentLenient: pct(lenient.cer),
    wordAccuracyPercentLenient: pct(lenient.wordAccuracy),
    meanConfidence: first.confidence,
    recognizeSeconds: round2(secs.reduce((a, b) => a + b, 0) / secs.length),
    recognizeSecondsPerRun: secs.map(round2),
    groundTruthChars: s.groundTruthChars,
    groundTruthWords: s.groundTruthWords,
    ocrChars: s.ocrChars,
    ocrWords: s.ocrWords,
    charEdits: s.charEdits,
    wordEdits: s.wordEdits,
    runs: runs.length,
    repeatIdentical,
  }
}

const languages = []
const csvRows = []
const csvHeader = [
  "row_type", "language", "language_code", "ocr_language_selected", "script", "font", "condition",
  "image_width_px", "image_height_px", "ground_truth_chars", "ground_truth_words", "ocr_chars",
  "cer_percent", "word_accuracy_percent", "mean_confidence", "recognize_seconds", "repeat_identical", "status",
  "cer_percent_lenient", "word_accuracy_percent_lenient",
]

function csvRow(rowType, lang, tess, font, condition, r) {
  return [
    rowType, lang.name, lang.key, tess, lang.script, font, condition,
    r.imageWidthPx, r.imageHeightPx, r.groundTruthChars ?? "", r.groundTruthWords ?? "", r.ocrChars ?? "",
    r.cerPercent?.toFixed(1) ?? "", r.wordAccuracyPercent?.toFixed(1) ?? "", r.meanConfidence ?? "",
    r.recognizeSeconds?.toFixed(2) ?? "", r.repeatIdentical === null || r.repeatIdentical === undefined ? "" : r.repeatIdentical ? "yes" : "no", r.status,
    r.cerPercentLenient?.toFixed(1) ?? "", r.wordAccuracyPercentLenient?.toFixed(1) ?? "",
  ]
}

for (const lang of LANGUAGES) {
  const gtText = fs.readFileSync(path.join(GT_DIR, `${lang.key}.txt`), "utf8")
  const p = passages.find((x) => x.key === lang.key)
  const fonts = []
  for (const font of lang.fonts) {
    const rl = render.languages[lang.key][font]
    const conditions = {}
    for (const cond of CONDITION_ORDER) {
      conditions[cond] = summarize(lang, lang.tess, font, cond, gtText)
      csvRows.push(csvRow("correct_language", lang, lang.tess, font, cond, conditions[cond]))
    }
    fonts.push({
      font,
      fontVerified: rl.requestedFontGlyphShare > 0.99,
      requestedFontGlyphShare: round2(rl.requestedFontGlyphShare),
      fallbackFontsUsed: rl.otherFonts,
      conditions,
    })
  }
  const wrong = summarize(lang, "eng", lang.fonts[0], "clean", gtText)
  csvRows.push(csvRow("wrong_language_eng", lang, "eng", lang.fonts[0], "clean", wrong))
  languages.push({
    key: lang.key,
    name: lang.name,
    script: lang.script,
    tesseractLanguage: lang.tess,
    direction: lang.dir,
    udhrFile: p.udhrFile,
    udhrOriginalUrl: p.originalUrl,
    udhrFetchedFrom: p.fetchedFrom,
    articles: p.articles,
    groundTruthFile: `ground-truth/${lang.key}.txt`,
    groundTruthChars: wrong.groundTruthChars ?? fonts[0].conditions.clean.groundTruthChars,
    groundTruthWords: wrong.groundTruthWords ?? fonts[0].conditions.clean.groundTruthWords,
    dashesReplacedWithHyphen: p.dashesReplacedWithHyphen,
    fonts,
    wrongLanguage: { ocrLanguageSelected: "eng", font: lang.fonts[0], condition: "clean", ...wrong },
  })
}

const coreUrl = ocr.network.find((n) => n.url.includes("tesseract.js-core"))?.url || null
const workerUrl = ocr.network.find((n) => n.url.includes("/dist/worker.min.js"))?.url || null
const dataUrls = ocr.network.filter((n) => n.url.includes("@tesseract.js-data")).map((n) => ({ url: n.url, statuses: n.statuses, packageVersion: n.jsdVersion, bytes: n.contentLength ? Number(n.contentLength) : null }))

const results = {
  title: "tesseract.js 5 accuracy on printed text in 12 languages (docsapi.co free OCR tool)",
  testDate: "2026-12-17",
  ocrRunStartedAt: ocr.meta.date,
  tool: {
    tesseractScriptUrl: TESSERACT_SRC,
    tesseractJsVersionLoaded: ocr.meta.tesseractScriptResolvedVersion,
    workerUrl,
    coreUrl,
    tesseractEngineVersion: ocr.meta.tesseractEngineVersion,
    createWorker: "Tesseract.createWorker(lang, 1) (OEM 1, LSTM only), default langPath, a fresh worker per recognition",
    pageSegmentationMode: ocr.meta.psm,
    languageData: dataUrls,
  },
  machine: {
    os: ocr.meta.os,
    cpu: ocr.meta.cpu,
    cpuCount: ocr.meta.cpuCount,
    memoryGB: ocr.meta.memoryGB,
    chromium: ocr.meta.chromium,
    chromiumBuild: "Playwright chromium-headless-shell",
    playwright: ocr.meta.playwright,
    node: ocr.meta.node,
  },
  method: {
    source: "Universal Declaration of Human Rights, UDHR in Unicode plain text files (unicode.org/udhr/d/), fetched from Internet Archive copies because unicode.org no longer hosts the project",
    passage: `Articles 1 to 3 with their headings; Article 4 added when Articles 1 to 3 had fewer than ${MIN_WORDS} words`,
    rendering: `Headless Chromium, black text on white, block ${BLOCK_WIDTH_CSS_PX} CSS px wide, line-height ${LINE_HEIGHT}, dir=rtl for Urdu and Arabic`,
    conditions: {
      clean: `${CONDITIONS.clean.fontSizePx}px text, deviceScaleFactor ${CONDITIONS.clean.deviceScaleFactor}`,
      small: `${CONDITIONS.small.fontSizePx}px text, deviceScaleFactor ${CONDITIONS.small.deviceScaleFactor}`,
      photo: `clean image rotated ${CONDITIONS.photo.rotateDeg} degrees, Gaussian blur ${CONDITIONS.photo.blurPx}px (canvas filter), monochrome Gaussian grain sigma ${CONDITIONS.photo.noiseSigma} on 0 to 255, seed ${CONDITIONS.photo.seed}`,
    },
    scoring: "NFC normalize, collapse whitespace to single spaces, trim. CER = code point Levenshtein distance / ground-truth code points. Word accuracy = max(0, 1 - word Levenshtein distance / ground-truth words).",
    lenientScoring: "Supplementary only. Same as scoring, after removing zero-width characters (U+200B to U+200D, U+FEFF) and rewriting Malayalam atomic chillus (U+0D7A to U+0D7F) and Bengali khanda ta (U+09CE) as consonant + virama, on both texts. These look identical on screen but are different code points.",
    seconds: "wall-clock time of worker.recognize() only (not worker start-up), mean of the two passes",
    repeatability: "every image recognized twice in two separate passes, each with a fresh worker; outputs compared for exact text and confidence equality",
  },
  repeatability: { imagesCompared: compared, identical: compared - mismatches.length, mismatches },
  failures,
  languages,
}

const escDash = (s) => s.replace(/[\u2013\u2014]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"))
fs.writeFileSync(path.join(ROOT, "results.json"), escDash(JSON.stringify(results, null, 2)) + "\n")

const csvCell = (v) => {
  const s = String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
fs.mkdirSync(PUBLIC_DL_DIR, { recursive: true })
fs.writeFileSync(path.join(PUBLIC_DL_DIR, "results.csv"), [csvHeader, ...csvRows].map((r) => r.map(csvCell).join(",")).join("\n") + "\n")

const langList = LANGUAGES.map((l) => `${l.name} (${l.tess})`).join(", ")
const extended = languages.filter((l) => l.articles !== "1-3").map((l) => `${l.name} also includes Article ${l.articles.split("-")[1]}`)
const gtLens = languages.map((l) => l.groundTruthChars)
const readme = `Free OCR language accuracy test, docsapi.co
Run on ${results.testDate}

What was tested
The free OCR tool on docsapi.co runs tesseract.js in your browser. This test used the same
script URL as the tool (${TESSERACT_SRC},
which resolved to tesseract.js ${results.tool.tesseractJsVersionLoaded}) and the same call,
Tesseract.createWorker(lang, 1), with the default language data from jsDelivr.

Languages: ${langList}.

Text
Articles 1 to 3 of the Universal Declaration of Human Rights in each language, with the
article headings, taken from the UDHR in Unicode plain text files.${extended.length ? ` ${extended.join("; ")},\nbecause Articles 1 to 3 came to fewer than ${MIN_WORDS} words.` : ""}

Images
Each passage was rendered by headless Chromium as black text on white, 900 CSS px wide,
line height 1.6, right to left for Urdu and Arabic, in two macOS system fonts per script.
Three versions of every image:
  clean: 22 px text at 2x scale, close to a good 300 DPI scan
  small: 13 px text at 1x scale, like a low resolution screenshot
  photo: the clean image rotated 1.5 degrees, blurred by 1 px and covered in grain noise
         (fixed random seed, so the image is the same on every run)
The clean image in the first font of each language was also read with English selected,
to show what happens when the language menu is left on English.

Scoring
Both texts are NFC normalized and all whitespace is collapsed to single spaces.
CER (character error rate) is the edit distance in Unicode code points divided by the length
of the correct text. Lower is better. It can go above 100% when the output is much longer
than the correct text.
Word accuracy is 1 minus the word error rate (word level edit distance divided by the number
of correct words), floored at 0. Higher is better.
Mean confidence is the number tesseract.js reports for the page.
Seconds is the time for worker.recognize() only, on ${results.machine.cpu}, ${results.machine.os},
Chromium ${results.machine.chromium}. Your device will differ.
Every image was read twice with a fresh worker. ${results.repeatability.identical} of ${results.repeatability.imagesCompared} images gave identical output both times.

Columns in results.csv
row_type: correct_language, or wrong_language_eng for the English menu runs
cer_percent, word_accuracy_percent: as above, one decimal place
recognize_seconds: mean of the two runs
cer_percent_lenient, word_accuracy_percent_lenient: a second, looser score. Before comparing,
  zero width characters are removed and a few letters that have two Unicode spellings
  (Malayalam chillu letters, Bengali khanda ta) are written one way. These differences are
  invisible on screen. The Tamil model, for example, puts an invisible zero width non-joiner
  after every word that ends in a pulli, and each of those counts as a wrong word in the
  main score.

Limits
This is rendered digital text, not real paper. Real scans and phone photos vary more.
One passage per language, ${Math.min(...gtLens)} to ${Math.max(...gtLens)} characters each.
`
fs.writeFileSync(path.join(PUBLIC_DL_DIR, "README.txt"), readme)

console.log(`results.json written; ${failures.length} failures; repeat identical ${results.repeatability.identical}/${compared}`)
for (const l of languages) {
  for (const f of l.fonts)
    for (const c of CONDITION_ORDER) {
      const r = f.conditions[c]
      console.log([l.name, f.font, c, r.cerPercent, r.wordAccuracyPercent, r.meanConfidence, r.recognizeSeconds, "lenient", r.cerPercentLenient, r.wordAccuracyPercentLenient].join(" | "))
    }
  const w = l.wrongLanguage
  console.log([l.name, w.font, "clean (eng selected)", w.cerPercent, w.wordAccuracyPercent, w.meanConfidence, w.recognizeSeconds].join(" | "))
}

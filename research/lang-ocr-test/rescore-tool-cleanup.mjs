import fs from "node:fs"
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

function score(groundTruth, ocrText, normalize = norm) {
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

function cleanOutput(text, lang) {
  let t = text
  if (lang === "tam") t = t.replace(/்‌/g, "்")
  if (lang === "kan") t = t.replace(/([ಀ-೥])೦/g, "$1ಂ")
  return t
}
const root = process.argv[2]
const runs = JSON.parse(fs.readFileSync(root + "/outputs/ocr-runs.json", "utf8")).runs
const out = {}
for (const lang of ["tam", "kan"]) {
  const gt = fs.readFileSync(`${root}/ground-truth/${lang}.txt`, "utf8")
  for (const r of runs.filter((r) => r.lang === lang && String(r.pass) === "1" && !r.wrongLanguage)) {
    const before = score(gt, r.text)
    const after = score(gt, cleanOutput(r.text, lang))
    const key = `${lang}|${r.font}|${r.condition}`
    out[key] = { cerBefore: +(before.cer * 100).toFixed(1), cerAfter: +(after.cer * 100).toFixed(1), wordAccBefore: +(before.wordAccuracy * 100).toFixed(1), wordAccAfter: +(after.wordAccuracy * 100).toFixed(1) }
    console.log(key.padEnd(40), JSON.stringify(out[key]))
  }
}
fs.writeFileSync(root + "/outputs/tool-cleanup-rescore.json", JSON.stringify({ note: "Same pass-1 OCR text as results.json, after the free OCR tool's cleanOutput() fixes (Tamil: drop U+200C after U+0BCD; Kannada: U+0CE6 after a Kannada letter or sign becomes U+0C82). Scored with the headline method in score.mjs.", results: out }, null, 2))

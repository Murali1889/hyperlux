// Step 1: cut the test passage (Articles 1 to 3, more if under MIN_WORDS words)
// out of each UDHR plain text file and save it as NFC ground truth.
//
// Usage: node research/lang-ocr-test/extract.mjs

import fs from "node:fs"
import path from "node:path"
import { LANGUAGES, SOURCE_DIR, GT_DIR, FIRST_ARTICLE, BASE_LAST_ARTICLE, MIN_WORDS, waybackUrl, UDHR_ORIGINAL_BASE } from "./config.mjs"

// Code point of the digit zero for each decimal digit set that appears in these files
const DIGIT_ZEROS = [0x30, 0x660, 0x6f0, 0x966, 0x9e6, 0xa66, 0xae6, 0xb66, 0xbe6, 0xc66, 0xce6, 0xd66]

function numberValue(token) {
  let out = ""
  for (const ch of token) {
    const cp = ch.codePointAt(0)
    const zero = DIGIT_ZEROS.find((z) => cp >= z && cp <= z + 9)
    if (zero !== undefined) out += String(cp - zero)
  }
  return out === "" ? null : Number(out)
}

function isHeadingFor(line, n) {
  const tokens = line.split(/\s+/).filter(Boolean)
  if (tokens.length > 3) return false
  const nums = (line.match(/\p{Nd}+/gu) || []).map(numberValue)
  return nums.length === 1 && nums[0] === n
}

function findHeading(lines, n, from) {
  for (let i = from; i < lines.length; i++) if (isHeadingFor(lines[i], n)) return i
  return -1
}

const countWords = (s) => s.split(/\s+/).filter(Boolean).length

fs.mkdirSync(GT_DIR, { recursive: true })
const summary = []

for (const lang of LANGUAGES) {
  const file = path.join(SOURCE_DIR, `udhr_${lang.udhr}.txt`)
  const raw = fs.readFileSync(file, "utf8")
  const sep = raw.indexOf("\n---\n")
  if (sep < 0) throw new Error(`${file}: header separator not found`)
  const lines = raw
    .slice(sep + 5)
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)

  const start = findHeading(lines, FIRST_ARTICLE, 0)
  if (start < 0) throw new Error(`${lang.key}: Article ${FIRST_ARTICLE} heading not found`)

  let last = BASE_LAST_ARTICLE
  let passageLines
  for (;;) {
    let end = findHeading(lines, last + 1, start + 1)
    if (end < 0) throw new Error(`${lang.key}: Article ${last + 1} heading not found`)
    // sanity: every article heading between must exist in order
    let pos = start
    for (let n = FIRST_ARTICLE + 1; n <= last; n++) {
      const h = findHeading(lines, n, pos + 1)
      if (h < 0 || h > end) throw new Error(`${lang.key}: Article ${n} heading missing or out of order`)
      pos = h
    }
    passageLines = lines.slice(start, end).map((l) => l.normalize("NFC"))
    if (countWords(passageLines.join(" ")) >= MIN_WORDS) break
    last++
  }

  // House rule: no en or em dashes in files we write. The Tamil text has two em
  // dashes in Article 2; they become ASCII hyphen-minus in both the rendered
  // image and the ground truth, so the test stays consistent.
  const dashes = [...passageLines.join(" ")].filter((c) => c === "\u2013" || c === "\u2014").length
  passageLines = passageLines.map((l) => l.replace(/[\u2013\u2014]/g, "-"))

  const text = passageLines.join("\n") + "\n"
  fs.writeFileSync(path.join(GT_DIR, `${lang.key}.txt`), text, "utf8")
  const flat = passageLines.join(" ").replace(/\s+/g, " ").trim()
  summary.push({
    key: lang.key,
    udhrFile: `udhr_${lang.udhr}.txt`,
    originalUrl: `${UDHR_ORIGINAL_BASE}udhr_${lang.udhr}.txt`,
    fetchedFrom: waybackUrl(lang.udhr),
    articles: `${FIRST_ARTICLE}-${last}`,
    lines: passageLines.length,
    words: countWords(flat),
    codePoints: [...flat].length,
    dashesReplacedWithHyphen: dashes,
  })
}

fs.writeFileSync(path.join(GT_DIR, "passages.json"), JSON.stringify(summary, null, 2) + "\n")
console.table(summary.map(({ key, articles, lines, words, codePoints, dashesReplacedWithHyphen }) => ({ key, articles, lines, words, codePoints, dashesReplacedWithHyphen })))

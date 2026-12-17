// Shared settings for the language OCR accuracy test.
// Every script in this folder imports from here, so a rerun uses the same inputs.

import path from "node:path"
import { fileURLToPath } from "node:url"

export const ROOT = path.dirname(fileURLToPath(import.meta.url))
export const REPO = path.resolve(ROOT, "..", "..")

export const SOURCE_DIR = path.join(ROOT, "udhr-source")
export const GT_DIR = path.join(ROOT, "ground-truth")
export const IMG_DIR = path.join(ROOT, "images")
export const OUT_DIR = path.join(ROOT, "outputs")

export const PUBLIC_IMG_DIR = path.join(REPO, "public", "images", "lang-ocr-test")
export const PUBLIC_DL_DIR = path.join(REPO, "public", "downloads", "lang-ocr-test")

// Same URL as components/tools/free-ocr.tsx
export const TESSERACT_SRC = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"

// unicode.org stopped hosting the UDHR in Unicode project in January 2024.
// The plain text files were fetched from the Internet Archive copies of the
// original unicode.org/udhr/d/ URLs (raw bytes, "id_" mode).
export const UDHR_ORIGINAL_BASE = "https://unicode.org/udhr/d/"
export const WAYBACK_TIMESTAMPS = {
  hin: "20230803212057",
  tel: "20230803212125",
  tam: "20230803212058",
  ben: "20230803212020",
  mar: "20230803212012",
  kan: "20230803212244",
  mal: "20230803212116",
  guj: "20230803212043",
  pan: "20230803212221",
  urd: "20230803212102",
  arb: "20230803212133",
  san: "20230803212023",
}
export function waybackUrl(udhrCode) {
  return `https://web.archive.org/web/${WAYBACK_TIMESTAMPS[udhrCode]}id_/http://unicode.org/udhr/d/udhr_${udhrCode}.txt`
}

const DEVANAGARI = ["Kohinoor Devanagari", "Devanagari Sangam MN"]

// key: our id; tess: Tesseract language code; udhr: UDHR in Unicode file code
export const LANGUAGES = [
  { key: "hin", tess: "hin", udhr: "hin", name: "Hindi", slug: "hindi", script: "Devanagari", dir: "ltr", htmlLang: "hi", fonts: DEVANAGARI },
  { key: "tel", tess: "tel", udhr: "tel", name: "Telugu", slug: "telugu", script: "Telugu", dir: "ltr", htmlLang: "te", fonts: ["Kohinoor Telugu", "Telugu Sangam MN"] },
  { key: "tam", tess: "tam", udhr: "tam", name: "Tamil", slug: "tamil", script: "Tamil", dir: "ltr", htmlLang: "ta", fonts: ["Tamil Sangam MN", "Tamil MN"] },
  { key: "ben", tess: "ben", udhr: "ben", name: "Bengali", slug: "bengali", script: "Bengali", dir: "ltr", htmlLang: "bn", fonts: ["Kohinoor Bangla", "Bangla Sangam MN"] },
  { key: "mar", tess: "mar", udhr: "mar", name: "Marathi", slug: "marathi", script: "Devanagari", dir: "ltr", htmlLang: "mr", fonts: DEVANAGARI },
  { key: "kan", tess: "kan", udhr: "kan", name: "Kannada", slug: "kannada", script: "Kannada", dir: "ltr", htmlLang: "kn", fonts: ["Kannada Sangam MN", "Kannada MN"] },
  { key: "mal", tess: "mal", udhr: "mal", name: "Malayalam", slug: "malayalam", script: "Malayalam", dir: "ltr", htmlLang: "ml", fonts: ["Malayalam Sangam MN", "Malayalam MN"] },
  { key: "guj", tess: "guj", udhr: "guj", name: "Gujarati", slug: "gujarati", script: "Gujarati", dir: "ltr", htmlLang: "gu", fonts: ["Kohinoor Gujarati", "Gujarati Sangam MN"] },
  { key: "pan", tess: "pan", udhr: "pan", name: "Punjabi (Gurmukhi)", slug: "punjabi", script: "Gurmukhi", dir: "ltr", htmlLang: "pa", fonts: ["Gurmukhi Sangam MN", "Gurmukhi MN"] },
  { key: "urd", tess: "urd", udhr: "urd", name: "Urdu", slug: "urdu", script: "Arabic (Urdu)", dir: "rtl", htmlLang: "ur", fonts: ["Noto Nastaliq Urdu", "Geeza Pro"] },
  { key: "ara", tess: "ara", udhr: "arb", name: "Arabic", slug: "arabic", script: "Arabic", dir: "rtl", htmlLang: "ar", fonts: ["Geeza Pro", "Baghdad"] },
  { key: "san", tess: "san", udhr: "san", name: "Sanskrit", slug: "sanskrit", script: "Devanagari", dir: "ltr", htmlLang: "sa", fonts: DEVANAGARI },
]

// Rendering conditions. "photo" is derived from the "clean" image.
export const BLOCK_WIDTH_CSS_PX = 900
export const BLOCK_PADDING_CSS_PX = 40
export const LINE_HEIGHT = 1.6
export const CONDITIONS = {
  clean: { fontSizePx: 22, deviceScaleFactor: 2 },
  small: { fontSizePx: 13, deviceScaleFactor: 1 },
  photo: { from: "clean", blurPx: 1, rotateDeg: 1.5, noiseSigma: 16, seed: 20261217 },
}
export const CONDITION_ORDER = ["clean", "small", "photo"]

// Passage: Articles 1 to 3; if under MIN_WORDS, keep adding articles.
export const FIRST_ARTICLE = 1
export const BASE_LAST_ARTICLE = 3
export const MIN_WORDS = 60

export function fontSlug(font) {
  return font.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
}
export function imageFile(lang, font, condition) {
  return path.join(IMG_DIR, lang.key, `${fontSlug(font)}__${condition}.png`)
}

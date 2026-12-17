// Step 2: render each ground-truth passage with headless Chromium (Playwright),
// once per font and condition, and check which platform font Chromium really used.
//
// Usage: node research/lang-ocr-test/render.mjs

import fs from "node:fs"
import path from "node:path"
import crypto from "node:crypto"
import { chromium } from "playwright"
import {
  LANGUAGES, GT_DIR, OUT_DIR, CONDITIONS, BLOCK_WIDTH_CSS_PX, BLOCK_PADDING_CSS_PX, LINE_HEIGHT, imageFile,
} from "./config.mjs"

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

function pageHtml(lang, font, fontSizePx, lines) {
  const paras = lines.map((l) => `<p>${esc(l)}</p>`).join("\n")
  return `<!doctype html>
<html><head><meta charset="utf-8">
<style>
  html, body { margin: 0; padding: 0; background: #ffffff; }
  #block {
    width: ${BLOCK_WIDTH_CSS_PX}px;
    padding: ${BLOCK_PADDING_CSS_PX}px;
    background: #ffffff;
    color: #000000;
    font-family: "${font}";
    font-size: ${fontSizePx}px;
    line-height: ${LINE_HEIGHT};
  }
  #block p { margin: 0 0 0.5em 0; }
</style></head>
<body><div id="block" dir="${lang.dir}" lang="${lang.htmlLang}">
${paras}
</div></body></html>`
}

// Ask Chromium (DevTools protocol) which platform fonts drew the text, with glyph counts
async function platformFonts(page) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send("DOM.enable")
  await cdp.send("CSS.enable")
  const { root } = await cdp.send("DOM.getDocument", { depth: -1 })
  const { nodeIds } = await cdp.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: "#block p" })
  const totals = {}
  for (const nodeId of nodeIds) {
    const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId })
    for (const f of fonts) {
      const k = `${f.familyName}|${f.postScriptName || ""}`
      totals[k] = (totals[k] || 0) + f.glyphCount
    }
  }
  await cdp.detach()
  return Object.entries(totals)
    .map(([k, glyphs]) => {
      const [familyName, postScriptName] = k.split("|")
      return { familyName, postScriptName, glyphs }
    })
    .sort((a, b) => b.glyphs - a.glyphs)
}

function pngSize(buf) {
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
}
const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex")

// Blur, grain and rotation done in a canvas. Noise uses a seeded PRNG
// (mulberry32 + Box-Muller), reset to the same seed for every image.
async function makePhoto(page, cleanPng, cfg) {
  const dataUrl = "data:image/png;base64," + cleanPng.toString("base64")
  const out = await page.evaluate(
    async ({ dataUrl, cfg }) => {
      const img = new Image()
      img.src = dataUrl
      await img.decode()
      const W = img.naturalWidth
      const H = img.naturalHeight
      const a = (cfg.rotateDeg * Math.PI) / 180
      const RW = Math.ceil(W * Math.cos(a) + H * Math.sin(a))
      const RH = Math.ceil(W * Math.sin(a) + H * Math.cos(a))

      const rot = document.createElement("canvas")
      rot.width = RW
      rot.height = RH
      const rc = rot.getContext("2d")
      rc.fillStyle = "#ffffff"
      rc.fillRect(0, 0, RW, RH)
      rc.imageSmoothingEnabled = true
      rc.imageSmoothingQuality = "high"
      rc.translate(RW / 2, RH / 2)
      rc.rotate(a)
      rc.drawImage(img, -W / 2, -H / 2)

      const out = document.createElement("canvas")
      out.width = RW
      out.height = RH
      const oc = out.getContext("2d", { willReadFrequently: true })
      oc.fillStyle = "#ffffff"
      oc.fillRect(0, 0, RW, RH)
      oc.filter = `blur(${cfg.blurPx}px)`
      oc.drawImage(rot, 0, 0)
      oc.filter = "none"

      let s = cfg.seed >>> 0
      const rand = () => {
        s = (s + 0x6d2b79f5) >>> 0
        let t = s
        t = Math.imul(t ^ (t >>> 15), t | 1)
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
      }
      const gauss = () => {
        let u = 0
        while (u === 0) u = rand()
        const v = rand()
        return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
      }
      const id = oc.getImageData(0, 0, RW, RH)
      const d = id.data
      for (let i = 0; i < d.length; i += 4) {
        const n = gauss() * cfg.noiseSigma
        d[i] = Math.max(0, Math.min(255, Math.round(d[i] + n)))
        d[i + 1] = Math.max(0, Math.min(255, Math.round(d[i + 1] + n)))
        d[i + 2] = Math.max(0, Math.min(255, Math.round(d[i + 2] + n)))
        d[i + 3] = 255
      }
      oc.putImageData(id, 0, 0)
      return out.toDataURL("image/png")
    },
    { dataUrl, cfg },
  )
  return Buffer.from(out.split(",")[1], "base64")
}

const browser = await chromium.launch()
const browserVersion = browser.version()
const log = { browserVersion, renderedAt: new Date().toISOString(), languages: {} }

const ctxs = {
  2: await browser.newContext({ viewport: { width: 1000, height: 800 }, deviceScaleFactor: 2 }),
  1: await browser.newContext({ viewport: { width: 1000, height: 800 }, deviceScaleFactor: 1 }),
}
const pages = { 2: await ctxs[2].newPage(), 1: await ctxs[1].newPage() }

for (const lang of LANGUAGES) {
  const lines = fs.readFileSync(path.join(GT_DIR, `${lang.key}.txt`), "utf8").split("\n").filter(Boolean)
  fs.mkdirSync(path.dirname(imageFile(lang, lang.fonts[0], "clean")), { recursive: true })
  log.languages[lang.key] = {}
  for (const font of lang.fonts) {
    const entry = { requestedFont: font, conditions: {} }
    for (const cond of ["clean", "small"]) {
      const c = CONDITIONS[cond]
      const page = pages[c.deviceScaleFactor]
      await page.setContent(pageHtml(lang, font, c.fontSizePx, lines), { waitUntil: "load" })
      await page.evaluate(() => document.fonts.ready)
      const fonts = await platformFonts(page)
      const buf = await page.locator("#block").screenshot({ animations: "disabled" })
      fs.writeFileSync(imageFile(lang, font, cond), buf)
      entry.conditions[cond] = { ...pngSize(buf), sha256: sha256(buf), platformFonts: fonts }
    }
    const clean = fs.readFileSync(imageFile(lang, font, "clean"))
    const photo = await makePhoto(pages[1], clean, CONDITIONS.photo)
    fs.writeFileSync(imageFile(lang, font, "photo"), photo)
    entry.conditions.photo = { ...pngSize(photo), sha256: sha256(photo), derivedFrom: "clean", ...CONDITIONS.photo }

    const all = entry.conditions.clean.platformFonts
    const total = all.reduce((a, f) => a + f.glyphs, 0)
    const own = all.filter((f) => f.familyName === font).reduce((a, f) => a + f.glyphs, 0)
    entry.requestedFontGlyphShare = total ? own / total : 0
    entry.otherFonts = all.filter((f) => f.familyName !== font)
    log.languages[lang.key][font] = entry
    console.log(
      lang.key.padEnd(4), font.padEnd(22),
      `own glyphs ${own}/${total}`,
      entry.otherFonts.map((f) => `${f.familyName}:${f.glyphs}`).join(", ") || "-",
      `clean ${entry.conditions.clean.width}x${entry.conditions.clean.height}`,
    )
  }
}

await browser.close()
fs.mkdirSync(OUT_DIR, { recursive: true })
fs.writeFileSync(path.join(OUT_DIR, "render-log.json"), JSON.stringify(log, null, 2) + "\n")
console.log("Chromium", browserVersion)

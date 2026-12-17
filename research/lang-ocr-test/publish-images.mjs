// Step 5: export small display copies of the clean and photo images (first font
// of each language) to public/images/lang-ocr-test/<language>-clean.png and
// <language>-photo.png. Downscaled in Chromium to at most 900 px wide, then
// compressed with pngquant, no dithering (Homebrew: brew install pngquant).
// The largest width and colour count that stays under ~120 KB is kept: grain
// noise compresses badly, so photo copies end up narrower than 900 px.
// These copies are for display only; OCR always ran on the full-size images.
//
// Usage: node research/lang-ocr-test/publish-images.mjs

import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { execFileSync } from "node:child_process"
import { chromium } from "playwright"
import { LANGUAGES, PUBLIC_IMG_DIR, imageFile } from "./config.mjs"

const WIDTH_STEPS = [900, 860, 820, 780, 740, 700, 660, 620]
const MAX_BYTES = 120 * 1024
const COLOR_STEPS = [64, 32, 16]

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lang-ocr-publish-"))
fs.mkdirSync(PUBLIC_IMG_DIR, { recursive: true })

const browser = await chromium.launch()
const page = await browser.newPage()

async function downscale(png, maxW) {
  const out = await page.evaluate(
    async ({ dataUrl, maxW }) => {
      const img = new Image()
      img.src = dataUrl
      await img.decode()
      const scale = Math.min(1, maxW / img.naturalWidth)
      const w = Math.round(img.naturalWidth * scale)
      const h = Math.round(img.naturalHeight * scale)
      const c = document.createElement("canvas")
      c.width = w
      c.height = h
      const ctx = c.getContext("2d")
      ctx.fillStyle = "#ffffff"
      ctx.fillRect(0, 0, w, h)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = "high"
      ctx.drawImage(img, 0, 0, w, h)
      return c.toDataURL("image/png")
    },
    { dataUrl: "data:image/png;base64," + png.toString("base64"), maxW },
  )
  return Buffer.from(out.split(",")[1], "base64")
}

const report = []
for (const lang of LANGUAGES) {
  const font = lang.fonts[0]
  for (const cond of ["clean", "photo"]) {
    const full = fs.readFileSync(imageFile(lang, font, cond))
    const src = path.join(tmp, `${lang.slug}-${cond}.png`)
    const dest = path.join(PUBLIC_IMG_DIR, `${lang.slug}-${cond}.png`)
    let used = null
    search: for (const w of WIDTH_STEPS) {
      fs.writeFileSync(src, await downscale(full, w))
      for (const colors of COLOR_STEPS) {
        execFileSync("pngquant", ["--force", "--strip", "--nofs", "--speed", "1", "--output", dest, String(colors), src])
        used = colors
        if (fs.statSync(dest).size <= MAX_BYTES) break search
      }
    }
    if (fs.statSync(dest).size > MAX_BYTES) console.warn(`${dest} is still over the size target`)
    const buf = fs.readFileSync(dest)
    report.push({ file: path.basename(dest), font, width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), kb: Math.round(buf.length / 102.4) / 10, colors: used })
  }
}
await browser.close()
fs.rmSync(tmp, { recursive: true, force: true })
console.table(report)

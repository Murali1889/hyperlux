# Free OCR tool: printed text accuracy in 12 languages

This folder measures how well the free browser OCR tool on docsapi.co
(`components/tools/free-ocr.tsx`) reads printed text in Hindi, Telugu, Tamil,
Bengali, Marathi, Kannada, Malayalam, Gujarati, Punjabi (Gurmukhi), Urdu, Arabic
and Sanskrit. Every number in `results.json` comes from the run described here.

- Run date: December 17, 2026
- Machine: macOS 27.2.1 (build 26B131), Apple M5, 10 cores, 16 GB RAM
- Browser: Playwright 1.63.0 with Chromium 153.0.8010.12 (Playwright chromium-headless-shell, build 1243), headless
- Node: v20.20.2

## What the OCR engine was

The tool loads `https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js`
and calls `Tesseract.createWorker(lang, 1, { logger })`. The harness does the same
thing in a Chromium page. Network requests captured during the run
(`outputs/ocr-runs.json`, `network`) show what was actually fetched:

| What | URL | Version |
| --- | --- | --- |
| tesseract.js script | `https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js` | jsDelivr resolved `@5` to **5.1.1** (`x-jsd-version` header) |
| worker | `https://cdn.jsdelivr.net/npm/tesseract.js@v5.1.1/dist/worker.min.js` | 5.1.1 |
| core (WebAssembly) | `https://cdn.jsdelivr.net/npm/tesseract.js-core@v5.1.1/tesseract-core-simd-lstm.wasm.js` | 5.1.1 |
| language data | `https://cdn.jsdelivr.net/npm/@tesseract.js-data/<lang>/4.0.0_best_int/<lang>.traineddata.gz` | package 1.0.0, `4.0.0_best_int` models |

The Tesseract engine version reported in the result (`data.version`) was
`5.1.0-280-ge20b`. Page segmentation mode was `SINGLE_BLOCK`, engine mode
`LSTM_ONLY` (the `1` in `createWorker`). Language data is the default; no custom
`langPath` was set.

## Source text

The Universal Declaration of Human Rights from the UDHR in Unicode project.
unicode.org stopped hosting that project in January 2024 (https://unicode.org/udhr/
now says so), and `https://unicode.org/udhr/d/udhr_tel.txt` returns 404. The plain
text files were therefore fetched from the Internet Archive copies of the exact
original URLs, captured on August 3, 2023, in raw mode (`id_`). File names come from
the project index (`data/udhr/index.xml` in https://github.com/eric-muller/udhr).

| Language | File | Original URL | Fetched from |
| --- | --- | --- | --- |
| Hindi | udhr_hin.txt | https://unicode.org/udhr/d/udhr_hin.txt | https://web.archive.org/web/20230803212057id_/http://unicode.org/udhr/d/udhr_hin.txt |
| Telugu | udhr_tel.txt | https://unicode.org/udhr/d/udhr_tel.txt | https://web.archive.org/web/20230803212125id_/http://unicode.org/udhr/d/udhr_tel.txt |
| Tamil | udhr_tam.txt | https://unicode.org/udhr/d/udhr_tam.txt | https://web.archive.org/web/20230803212058id_/http://unicode.org/udhr/d/udhr_tam.txt |
| Bengali | udhr_ben.txt | https://unicode.org/udhr/d/udhr_ben.txt | https://web.archive.org/web/20230803212020id_/http://unicode.org/udhr/d/udhr_ben.txt |
| Marathi | udhr_mar.txt | https://unicode.org/udhr/d/udhr_mar.txt | https://web.archive.org/web/20230803212012id_/http://unicode.org/udhr/d/udhr_mar.txt |
| Kannada | udhr_kan.txt | https://unicode.org/udhr/d/udhr_kan.txt | https://web.archive.org/web/20230803212244id_/http://unicode.org/udhr/d/udhr_kan.txt |
| Malayalam | udhr_mal.txt | https://unicode.org/udhr/d/udhr_mal.txt | https://web.archive.org/web/20230803212116id_/http://unicode.org/udhr/d/udhr_mal.txt |
| Gujarati | udhr_guj.txt | https://unicode.org/udhr/d/udhr_guj.txt | https://web.archive.org/web/20230803212043id_/http://unicode.org/udhr/d/udhr_guj.txt |
| Punjabi (Gurmukhi) | udhr_pan.txt | https://unicode.org/udhr/d/udhr_pan.txt | https://web.archive.org/web/20230803212221id_/http://unicode.org/udhr/d/udhr_pan.txt |
| Urdu | udhr_urd.txt | https://unicode.org/udhr/d/udhr_urd.txt | https://web.archive.org/web/20230803212102id_/http://unicode.org/udhr/d/udhr_urd.txt |
| Arabic | udhr_arb.txt (Standard Arabic) | https://unicode.org/udhr/d/udhr_arb.txt | https://web.archive.org/web/20230803212133id_/http://unicode.org/udhr/d/udhr_arb.txt |
| Sanskrit | udhr_san.txt | https://unicode.org/udhr/d/udhr_san.txt | https://web.archive.org/web/20230803212023id_/http://unicode.org/udhr/d/udhr_san.txt |

A Sanskrit file exists and was used, so no Nepali substitution was needed.

The passage is Articles 1 to 3 with their headings, one paragraph per source line.
Malayalam Articles 1 to 3 came to 59 words, so Article 4 was added (70 words).
The other passages run from 70 to 195 words; none were trimmed. The two em dashes
in Tamil Article 2 were replaced with ASCII hyphen-minus in both the rendered image
and the ground truth, because this repo does not use en or em dashes in files we
write. Ground truth is NFC normalized and saved in `ground-truth/<code>.txt`;
`ground-truth/passages.json` lists articles, word and character counts per language.

## Images

`render.mjs` renders each passage in headless Chromium: black on white, a 900 CSS px
wide block with 40 px padding, line-height 1.6, `dir="rtl"` for Urdu and Arabic,
`lang` set per language. Two macOS system fonts per script:

| Script | Fonts |
| --- | --- |
| Devanagari (Hindi, Marathi, Sanskrit) | Kohinoor Devanagari, Devanagari Sangam MN |
| Telugu | Kohinoor Telugu, Telugu Sangam MN |
| Tamil | Tamil Sangam MN, Tamil MN |
| Bengali | Kohinoor Bangla, Bangla Sangam MN |
| Kannada | Kannada Sangam MN, Kannada MN |
| Malayalam | Malayalam Sangam MN, Malayalam MN |
| Gujarati | Kohinoor Gujarati, Gujarati Sangam MN |
| Gurmukhi | Gurmukhi Sangam MN, Gurmukhi MN |
| Urdu | Noto Nastaliq Urdu, Geeza Pro (Naskh) |
| Arabic | Geeza Pro, Baghdad |

Font check: `document.fonts.check()` cannot tell whether a local font exists (it
returns true when no web font matches), so the harness asks Chromium directly through
the DevTools protocol (`CSS.getPlatformFontsForNode`) which platform font drew each
paragraph and how many glyphs. All 24 fonts were present and drew every glyph,
except that Geeza Pro and Baghdad have no ASCII digits: the three article numbers
("1", "2", "3") in the Arabic passage were drawn by Times. Details are in
`outputs/render-log.json`.

Conditions:

- `clean`: 22 px text, deviceScaleFactor 2 (about a good 300 DPI scan)
- `small`: 13 px text, deviceScaleFactor 1 (low resolution screenshot or poor scan)
- `photo`: the clean image rotated 1.5 degrees (white fill), Gaussian blur 1 px
  (canvas `filter: blur(1px)`), then monochrome Gaussian grain, sigma 16 on a 0 to 255
  scale, from a mulberry32 generator seeded with 20261217 for every image

Rendering is deterministic on this setup: two full renders gave byte-identical PNGs
for all 72 images. The SHA-256 of every image is in `outputs/render-log.json` and
`results.json`. The full-size images (about 83 MB, mostly the noisy photo PNGs) are
not tracked (`.gitignore`); `render.mjs` recreates them.

## OCR runs

`ocr.mjs` serves the images from a local HTTP server, opens a Chromium page that
loads tesseract.js from the same jsDelivr URL as the tool, and for each image:
fetches it as a `File`, calls `Tesseract.createWorker(lang, 1, { logger })`,
`worker.recognize(file)`, then `worker.terminate()`. A new worker is created for
every image, like the live tool does for every click. It records the text, the
`data.confidence` value (the mean confidence the tool shows), and the wall-clock
time of `worker.recognize()` alone (worker start-up excluded).

Each language also runs once with `eng` selected on the clean image of its first
font, to show what a user gets if they leave the menu on English.

Every image went through two full passes. All 84 image and language combinations
(72 correct language, 12 English) gave identical text and confidence in both passes.
`seconds` in the results is the mean of the two passes. Timings are for this machine
only.

## Scoring

`score.mjs`: both texts are NFC normalized, all whitespace is collapsed to single
spaces and trimmed. CER is the Levenshtein distance over Unicode code points divided
by the ground-truth code point count. Word accuracy is 1 minus the word error rate
(word-level Levenshtein distance divided by ground-truth word count), floored at 0.
Both are reported as percentages with one decimal place.

Supplementary score (`cerPercentLenient`, `wordAccuracyPercentLenient`, and the
`_lenient` CSV columns): the same calculation after removing zero-width characters
(U+200B to U+200D, U+FEFF) and writing Malayalam atomic chillus (U+0D7A to U+0D7F)
and Bengali khanda ta (U+09CE) as consonant + virama, on both sides. It exists
because these differences are invisible on screen and dominate some scores:

- Tamil: the `tam` model puts U+200C (zero width non-joiner) after every word that
  ends in a pulli. That is 48 of the 94 words in the passage, in every run, so the
  main word accuracy is under 50% while the visible text is nearly perfect.
- Malayalam: `udhr_mal.txt` spells chillu letters as consonant + virama + ZWJ, while
  tesseract outputs the atomic chillu code points.
- Bengali: the source spells khanda ta as ta + virama + ZWJ; tesseract outputs U+09CE.

The main score follows the method as specified. Use the lenient score only with
that explanation next to it.

## Rerun

Needs macOS with the fonts above (they ship with macOS), Node 20, the Playwright in
this repo's `node_modules`, and `pngquant` for the display images
(`brew install pngquant`). From the repo root:

```sh
npx playwright install chromium            # once; Playwright 1.63 needs chromium build 1243
node research/lang-ocr-test/extract.mjs    # udhr-source/*.txt -> ground-truth/
node research/lang-ocr-test/render.mjs     # ground truth -> images/ (+ outputs/render-log.json)
node research/lang-ocr-test/ocr.mjs        # images -> outputs/ocr-runs.json (about 4 minutes, needs internet)
node research/lang-ocr-test/score.mjs      # -> results.json, public/downloads/lang-ocr-test/results.csv and README.txt
node research/lang-ocr-test/publish-images.mjs  # -> public/images/lang-ocr-test/*.png
```

To fetch the source files again, download each "Fetched from" URL in the table above
into `udhr-source/`.

Note that `tesseract.js@5` is a floating version. If jsDelivr later resolves it to a
newer 5.x release, a rerun tests that release; `outputs/ocr-runs.json` records which
version was loaded.

## Files

- `config.mjs`: languages, fonts, conditions, paths
- `extract.mjs`, `render.mjs`, `ocr.mjs`, `score.mjs`, `publish-images.mjs`: the steps above
- `udhr-source/`: downloaded UDHR plain text files, unchanged
- `ground-truth/`: the NFC passages and `passages.json`
- `outputs/render-log.json`: fonts Chromium used, image sizes and hashes
- `outputs/ocr-runs.json`: every OCR run (raw text, confidence, timings) and the network log. Any en or em dash in OCR output is stored as a JSON `\u2013` or `\u2014` escape.
- `results.json`: scored results per language, font and condition, plus the English runs
- `../../public/downloads/lang-ocr-test/results.csv` and `README.txt`: public copy
- `../../public/images/lang-ocr-test/<language>-clean.png` and `-photo.png`: display copies of the first font's images. They are downscaled (clean to 900 px wide; photo to 620 to 700 px wide so they stay under 120 KB) and quantized with pngquant. OCR ran on the full-size images, not on these.

## Tool output fixes (added after the run)

The run showed two systematic quirks in Tesseract's output. The Tamil model appends U+200C (zero width
non-joiner) after every word that ends in a pulli (U+0BCD), and the Kannada model reads the anusvara
(U+0C82) as the Kannada digit zero (U+0CE6). The free OCR tool now removes U+200C after a pulli in Tamil
output and turns U+0CE6 that follows a Kannada letter or sign into U+0C82 (`cleanOutput()` in
`components/tools/free-ocr.tsx`).

`node rescore-tool-cleanup.mjs .` applies the same two fixes to the pass 1 OCR text in
`outputs/ocr-runs.json`, scores it with the headline method, and writes
`outputs/tool-cleanup-rescore.json`. The Tamil and Kannada figures on the per-language pages are these
post-fix scores; `results.json` and `results.csv` keep the raw scores.

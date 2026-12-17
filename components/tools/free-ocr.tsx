"use client"

import { useEffect, useRef, useState } from "react"

const TESSERACT_SRC = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"
const PDFJS_SRC = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"
const PDFJS_WORKER = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"
const PDFJS_ASSETS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/"
const JSZIP_SRC = "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"

const MAX_BYTES = 25 * 1024 * 1024
const MAX_PDF_PAGES = 20

const LANGUAGES = [
  { code: "eng", label: "English" },
  { code: "spa", label: "Spanish" },
  { code: "fra", label: "French" },
  { code: "deu", label: "German" },
  { code: "ita", label: "Italian" },
  { code: "por", label: "Portuguese" },
  { code: "nld", label: "Dutch" },
  { code: "tur", label: "Turkish" },
  { code: "rus", label: "Russian" },
  { code: "ara", label: "Arabic" },
  { code: "urd", label: "Urdu" },
  { code: "hin", label: "Hindi" },
  { code: "mar", label: "Marathi" },
  { code: "san", label: "Sanskrit" },
  { code: "ben", label: "Bengali" },
  { code: "tel", label: "Telugu" },
  { code: "tam", label: "Tamil" },
  { code: "kan", label: "Kannada" },
  { code: "mal", label: "Malayalam" },
  { code: "guj", label: "Gujarati" },
  { code: "pan", label: "Punjabi (Gurmukhi)" },
  { code: "chi_sim", label: "Chinese (Simplified)" },
  { code: "chi_tra", label: "Chinese (Traditional)" },
  { code: "jpn", label: "Japanese" },
  { code: "kor", label: "Korean" },
  { code: "vie", label: "Vietnamese" },
  { code: "ind", label: "Indonesian" },
]

// Text in these languages often sits next to English on the same page, so each also gets a "+ English" option
const WITH_ENGLISH = ["ara", "urd", "hin", "mar", "san", "ben", "tel", "tam", "kan", "mal", "guj", "pan"]
const LANGUAGE_OPTIONS = [
  ...LANGUAGES,
  ...WITH_ENGLISH.map((c) => ({ code: `${c}+eng`, label: `${LANGUAGES.find((l) => l.code === c)!.label} + English` })),
]
const RTL = ["ara", "urd"]

const scriptCache: Record<string, Promise<void>> = {}
function loadScript(src: string): Promise<void> {
  if (!scriptCache[src]) {
    scriptCache[src] = new Promise((resolve, reject) => {
      const s = document.createElement("script")
      s.src = src
      s.async = true
      s.onload = () => resolve()
      s.onerror = () => {
        delete scriptCache[src]
        reject(new Error("Could not load " + src))
      }
      document.head.appendChild(s)
    })
  }
  return scriptCache[src]
}

function xmlEscape(t: string) {
  return t
    .replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}

// A minimal Word document: one paragraph per line, right-to-left paragraphs for Arabic and Urdu
function docxParts(text: string, rtl: boolean) {
  const paras = text
    .split(/\r?\n/)
    .map((line) =>
      rtl
        ? `<w:p><w:pPr><w:bidi/></w:pPr><w:r><w:rPr><w:rtl/></w:rPr><w:t xml:space="preserve">${xmlEscape(line)}</w:t></w:r></w:p>`
        : `<w:p><w:r><w:t xml:space="preserve">${xmlEscape(line)}</w:t></w:r></w:p>`,
    )
    .join("")
  return {
    "[Content_Types].xml":
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
    "_rels/.rels":
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
    "word/document.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${paras}<w:sectPr/></w:body></w:document>`,
  }
}

// Fixes for two systematic quirks we measured in Tesseract's output (see research/lang-ocr-test):
// the Tamil model appends an invisible zero width non-joiner after every final pulli, and the Kannada
// model reads the anusvara sign as the look-alike Kannada digit zero when it follows a letter.
function cleanOutput(text: string, lang: string) {
  let t = text
  if (lang.split("+").includes("tam")) t = t.replace(/\u0BCD\u200C/g, "\u0BCD")
  if (lang.split("+").includes("kan")) t = t.replace(/([\u0C80-\u0CE5])\u0CE6/g, "$1\u0C82")
  return t
}

export default function FreeOcr({ defaultLang = "eng" }: { defaultLang?: string }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [lang, setLang] = useState(defaultLang)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState("")
  const [progress, setProgress] = useState(0)
  const [text, setText] = useState("")
  const [confidence, setConfidence] = useState<number | null>(null)
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  function pick(f: File | null | undefined) {
    setError("")
    setText("")
    setConfidence(null)
    setProgress(0)
    setStatus("")
    if (!f) return
    const isPdf = f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")
    const isImage = f.type.startsWith("image/")
    if (!isPdf && !isImage) {
      setError("Please choose an image (PNG, JPG, WebP, BMP, GIF) or a PDF file.")
      return
    }
    if (f.size > MAX_BYTES) {
      setError("That file is larger than 25 MB. Try a smaller file or fewer pages.")
      return
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(isImage ? URL.createObjectURL(f) : null)
    setFile(f)
  }

  async function run() {
    if (!file || busy) return
    setBusy(true)
    setError("")
    setText("")
    setConfidence(null)
    setProgress(0)
    let worker: any = null
    try {
      setStatus("Loading the OCR engine. The first run downloads about 10 MB of language data, then it is cached.")
      await loadScript(TESSERACT_SRC)
      const T = (window as any).Tesseract
      let pageIndex = 0
      let pageTotal = 1
      worker = await T.createWorker(lang, 1, {
        logger: (m: any) => {
          if (m.status === "recognizing text") {
            setProgress(Math.min(0.99, (pageIndex + m.progress) / pageTotal))
          }
        },
      })

      const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
      const confidences: number[] = []
      if (isPdf) {
        setStatus("Reading the PDF pages in your browser")
        await loadScript(PDFJS_SRC)
        const pdfjs = (window as any).pdfjsLib
        pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_WORKER
        const data = new Uint8Array(await file.arrayBuffer())
        const pdf = await pdfjs.getDocument({
          data,
          standardFontDataUrl: PDFJS_ASSETS + "standard_fonts/",
          cMapUrl: PDFJS_ASSETS + "cmaps/",
          cMapPacked: true,
        }).promise
        pageTotal = Math.min(pdf.numPages, MAX_PDF_PAGES)
        const parts: string[] = []
        for (let i = 1; i <= pageTotal; i++) {
          pageIndex = i - 1
          setStatus(`Reading page ${i} of ${pageTotal}`)
          const page = await pdf.getPage(i)
          const viewport = page.getViewport({ scale: 2 })
          const canvas = document.createElement("canvas")
          canvas.width = viewport.width
          canvas.height = viewport.height
          // "print" intent avoids requestAnimationFrame, so it keeps working if the user switches tabs
          await page.render({ canvasContext: canvas.getContext("2d"), viewport, intent: "print" }).promise
          const res = await worker.recognize(canvas)
          const pageText = cleanOutput(res.data.text.trim(), lang)
          parts.push(pageTotal > 1 ? `Page ${i}\n\n${pageText}` : pageText)
          confidences.push(res.data.confidence)
        }
        setText(parts.join("\n\n\n"))
        if (pdf.numPages > MAX_PDF_PAGES) {
          setError(`Only the first ${MAX_PDF_PAGES} pages were read. Split larger PDFs or use an API for bulk work.`)
        }
      } else {
        setStatus("Reading the image")
        const res = await worker.recognize(file)
        setText(cleanOutput(res.data.text.trim(), lang))
        confidences.push(res.data.confidence)
      }
      setConfidence(Math.round(confidences.reduce((a, b) => a + b, 0) / confidences.length))
      setProgress(1)
      setStatus("Done")
    } catch (e: any) {
      setError("Something went wrong while reading this file. " + (e?.message || "") + " Check your connection (the engine loads from a CDN) and try again.")
      setStatus("")
    } finally {
      if (worker) {
        try {
          await worker.terminate()
        } catch (e) {}
      }
      setBusy(false)
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch (e) {
      setError("Copy failed. Select the text and copy it manually.")
    }
  }

  function download() {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = (file?.name.replace(/\.[^.]+$/, "") || "ocr-text") + ".txt"
    a.click()
    URL.revokeObjectURL(url)
  }

  async function downloadDocx() {
    try {
      await loadScript(JSZIP_SRC)
      const JSZip = (window as any).JSZip
      const zip = new JSZip()
      const parts = docxParts(text, RTL.includes(lang.split("+")[0]))
      for (const [name, body] of Object.entries(parts)) zip.file(name, body)
      const blob = await zip.generateAsync({
        type: "blob",
        mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = (file?.name.replace(/\.[^.]+$/, "") || "ocr-text") + ".docx"
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      setError("The Word file could not be created. Copy the text or download it as .txt instead.")
    }
  }

  const words = text.trim() ? text.trim().split(/\s+/).length : 0

  return (
    <section className="bg-slate-50 py-10" id="tool">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragging(false)
              pick(e.dataTransfer.files?.[0])
            }}
            className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
              dragging ? "border-indigo-500 bg-indigo-50" : "border-slate-300 bg-slate-50"
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/*,application/pdf,.pdf"
              className="hidden"
              onChange={(e) => pick(e.target.files?.[0])}
              aria-label="Choose an image or PDF to extract text from"
            />
            {previewUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrl} alt="Preview of the selected file" className="mx-auto mb-4 max-h-48 rounded-lg border border-slate-200" />
            )}
            <p className="text-lg font-semibold text-slate-900">
              {file ? file.name : "Drop an image or PDF here"}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              PNG, JPG, WebP, BMP, GIF or PDF. Up to 25 MB, PDFs up to {MAX_PDF_PAGES} pages.
            </p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100"
            >
              {file ? "Choose a different file" : "Choose a file"}
            </button>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="flex-1 text-sm font-medium text-slate-800">
              Language of the text
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                disabled={busy}
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
              >
                {LANGUAGE_OPTIONS.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={run}
              disabled={!file || busy}
              className="rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? "Reading..." : "Extract text"}
            </button>
          </div>

          <p className="mt-3 text-xs text-slate-600">
            Your file stays in your browser. It is not uploaded to DocsAPI or any server. The engine and language data
            download from a public CDN.
          </p>

          <div aria-live="polite" className="mt-4">
            {busy && (
              <div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full bg-indigo-600 transition-all" style={{ width: `${Math.round(progress * 100)}%` }} />
                </div>
                <p className="mt-2 text-sm text-slate-700">{status}</p>
              </div>
            )}
            {!busy && status === "Done" && (
              <p className="text-sm text-emerald-700">
                Done. {words} words read
                {confidence !== null ? `, average engine confidence ${confidence}%` : ""}. Confidence is the engine&apos;s
                own estimate, not a measured accuracy, so check anything important.
              </p>
            )}
            {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
          </div>

          {(text || status === "Done") && (
            <div className="mt-5">
              <label htmlFor="ocr-output" className="text-sm font-medium text-slate-800">
                Extracted text (you can edit it)
              </label>
              <textarea
                id="ocr-output"
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={12}
                dir={RTL.includes(lang.split("+")[0]) ? "rtl" : "ltr"}
                className="mt-1 w-full rounded-lg border border-slate-300 p-3 font-mono text-sm text-slate-900"
              />
              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={copy}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
                >
                  {copied ? "Copied" : "Copy text"}
                </button>
                <button
                  type="button"
                  onClick={download}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100"
                >
                  Download as .txt
                </button>
                <button
                  type="button"
                  onClick={downloadDocx}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100"
                >
                  Download as Word (.docx)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

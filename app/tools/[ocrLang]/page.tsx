import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import FreeOcr from "@/components/tools/free-ocr"
import { buildPageMetadata } from "@/lib/page-metadata"
import { PageJsonLd } from "@/components/json-ld/PageJsonLd"
import { JsonLd } from "@/components/json-ld/JsonLd"
import { SITE_URL, SITE_OG_IMAGE } from "@/lib/seo"
import { OCR_LANGUAGE_PAGES, getOcrLanguagePage } from "@/lib/ocr-language-pages"
import { LANG_OCR_TEST, getLangResult, accuracy, type LangCondition } from "@/lib/ocr-language-results"

export const dynamicParams = false

const PUBLISHED = "2026-12-17"
const MODIFIED = "2026-12-17"

interface PageProps {
  params: Promise<{ ocrLang: string }>
}

export async function generateStaticParams() {
  return OCR_LANGUAGE_PAGES.map((p) => ({ ocrLang: p.slug }))
}

function copy(slug: string) {
  const page = getOcrLanguagePage(slug)
  if (!page) return null
  const n = page.name
  return {
    page,
    path: `/tools/${page.slug}`,
    title: `${n} OCR Online Free: Image and PDF to ${n} Text`,
    h1: `${n} OCR: Image and PDF to ${n} Text, Free`,
    description: `Free ${n} OCR that turns images and scanned PDFs into editable ${n} text in your browser, with Word download. No upload, no signup.`,
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { ocrLang } = await params
  const c = copy(ocrLang)
  if (!c) return {}
  return buildPageMetadata({ title: c.title, description: c.description, path: c.path })
}

const CONDITION_LABEL: Record<LangCondition, string> = {
  clean: "Clean, sharp image (like a good 300 DPI scan)",
  small: "Small text at low resolution (like a screenshot of small print)",
  photo: "Phone-style photo (slight blur, grain, tilted 1.5 degrees)",
}

function pct(n: number) {
  return `${n.toFixed(1)}%`
}


export default async function OcrLanguagePage({ params }: PageProps) {
  const { ocrLang } = await params
  const c = copy(ocrLang)
  if (!c) notFound()
  const { page, path, title, h1, description } = c
  const r = getLangResult(page.code)
  if (!r) notFound()
  const n = page.name

  const drops = r.fonts.map((f) => ({
    font: f.font,
    clean: accuracy(f.conditions.clean),
    small: accuracy(f.conditions.small),
    drop: Math.round((accuracy(f.conditions.clean) - accuracy(f.conditions.small)) * 10) / 10,
  }))
  const worst = drops.reduce((a, b) => (b.drop > a.drop ? b : a))
  const fontList = r.fonts.map((f) => f.font).join(" and ")
  const related = page.related.map((s) => getOcrLanguagePage(s)).filter(Boolean) as typeof OCR_LANGUAGE_PAGES

  const faqs = [
    {
      question: `Can it read ${n} and English on the same page?`,
      answer: `Yes. Choose "${n} + English" in the language menu and it reads both scripts. The first run is slower because it loads two language models, so use plain ${n} when the page has no English.`,
    },
    {
      question: `Can it read handwritten ${n}?`,
      answer: `Not reliably. The engine is trained on printed text and we only tested printed ${n}, so expect to check and retype much of a handwritten page.`,
    },
  ]

  return (
    <main className="flex min-h-screen flex-col">
      <PageJsonLd path={path} title={title} description={description} datePublished={PUBLISHED} dateModified={MODIFIED} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          "@id": `${SITE_URL}${path}#app`,
          name: `${n} OCR`,
          url: `${SITE_URL}${path}`,
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "Web",
          inLanguage: "en",
          description,
          image: SITE_OG_IMAGE,
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          provider: { "@id": `${SITE_URL}/#organization` },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }}
      />

      <section className="bg-white pb-4 pt-14">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl">
            <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-indigo-700">Free tool</p>
            <h1 className="mb-5 text-3xl font-bold text-slate-900 md:text-4xl">{h1}</h1>
            <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-5">
              <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-indigo-700">In short</div>
              <p className="text-lg font-medium leading-snug text-slate-900">
                Drop an image or scanned PDF with {n} ({page.nativeName}) text below. {n} is already selected. Press
                Extract text, then copy the result or download it as a Word file. Everything runs in your browser, so
                nothing is uploaded. In our test it got{" "}
                {r.fonts.map((f) => `${pct(accuracy(f.conditions.clean))} (${f.font})`).join(" and ")} of characters
                right on clean printed {n}.
              </p>
            </div>
          </div>
        </div>
      </section>

      <FreeOcr defaultLang={page.code} />

      <section className="bg-white py-12">
        <div className="container mx-auto px-4">
          <article className="prose prose-slate mx-auto max-w-3xl">
            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">How accurate is {n} OCR here?</h2>
            <p>
              We tested it on December 17, 2026: {r.chars.toLocaleString("en-US")} characters of printed {n} in{" "}
              {fontList}, each as a clean image, as small low-resolution type and as a phone-style photo, read by the
              same engine this page runs.
            </p>
            {r.findings.map((t, i) => (
              <p key={i}>{t}</p>
            ))}
            <table>
              <thead>
                <tr>
                  <th>Font</th>
                  <th>Image</th>
                  <th>Characters right</th>
                  <th>Words right</th>
                  <th>Engine confidence</th>
                </tr>
              </thead>
              <tbody>
                {r.fonts.flatMap((f) =>
                  (["clean", "small", "photo"] as LangCondition[]).map((k) => (
                    <tr key={`${f.font}-${k}`}>
                      <td>{f.font}</td>
                      <td>{CONDITION_LABEL[k]}</td>
                      <td>{pct(accuracy(f.conditions[k]))}</td>
                      <td>{pct(f.conditions[k].wordAccuracy)}</td>
                      <td>{Math.round(f.conditions[k].confidence)}%</td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
            <p>
              Characters right is 100 minus the character error rate. A word counts only if every character in it is
              right, so word scores run lower in {page.script} text, where one word holds many characters.
              {r.cleanedByTool &&
                ` The ${n} figures are after this tool's fix described above; raw Tesseract scores are in the CSV linked below.`}{" "}
              Engine confidence is Tesseract&apos;s own estimate, not a measured accuracy.
            </p>
            {r.images && (
              <figure>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={r.images.photo}
                  alt={`Phone-style test image of printed ${n} text used in our OCR accuracy test`}
                  loading="lazy"
                  className="rounded-lg border border-slate-200"
                />
                <figcaption>
                  The phone-style test image. The{" "}
                  <a href={r.images.clean}>clean version</a> is the same text without blur, grain or tilt.
                </figcaption>
              </figure>
            )}

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">What makes {n} text tricky for OCR?</h2>
            {page.scriptNotes.map((t, i) => (
              <p key={i}>{t}</p>
            ))}

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">What happens if the language is left on English?</h2>
            <p>
              You get mostly nonsense. With English selected, the clean {n} test image came back with only{" "}
              {pct(Math.max(0, 100 - r.wrongLanguage.cer))} of characters right, because the English model can only
              output Latin letters. If the result looks like random Latin letters, check the language menu first.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">Can I convert a {n} PDF to Word?</h2>
            <p>
              Yes. Drop the PDF, run it and press Download as Word (.docx). It reads up to 20 pages per file and keeps
              the text only, one paragraph per line, without fonts, columns or tables.
            </p>
            <p>{page.legacyNote}</p>
            <p>
              If the PDF already has selectable {n} text that copies correctly, skip OCR and copy the text out. Our{" "}
              <Link href="/resources/blogs/readable-pdf-vs-image-pdf">two-second PDF test</Link> tells you which kind
              you have.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">How do I get better {n} OCR results?</h2>
            <ol>
              <li>
                {worst.drop >= 1.5
                  ? `Use the sharpest image you can. Small type cost up to ${worst.drop.toFixed(1)} points in our test (${worst.font}: ${pct(worst.clean)} on clean print, ${pct(worst.small)} small). For scans, aim for 300 DPI or more, and zoom in before you take a screenshot.`
                  : `Use a sharp image. Small type held up well in our ${n} test, but our text was perfectly typeset, and real low-resolution scans add blur and noise as well. For scans, aim for 300 DPI.`}
              </li>
              <li>Photograph pages flat, straight on and in even light, then crop to the text. Shadows, glare and page edges add stray characters.</li>
              <li>Proofread names, numbers and small marks first. They are what OCR gets wrong most often.</li>
            </ol>

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">Frequently asked questions</h2>
            {faqs.map((f) => (
              <div key={f.question}>
                <h3 className="text-lg font-semibold text-slate-900">{f.question}</h3>
                <p>{f.answer}</p>
              </div>
            ))}

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">Free OCR for other languages</h2>
            <p>
              The same tool has pages for{" "}
              {related.map((p, i) => (
                <span key={p.slug}>
                  <Link href={`/tools/${p.slug}`}>{p.name} OCR</Link>
                  {i < related.length - 2 ? ", " : i === related.length - 2 ? " and " : ""}
                </span>
              ))}
              , each tested the same way. For English, European and East Asian languages, use the main{" "}
              <Link href="/tools/free-ocr">free OCR tool</Link>.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">How we tested</h2>
            <p>
              The text is Articles {r.articles.replace("-", " to ")} of the Universal Declaration of Human Rights in {n},
              from the{" "}
              <a href={r.udhrArchiveUrl} target="_blank" rel="noopener">
                Internet Archive copy of the Unicode UDHR {n} file
              </a>
              , rendered in {fontList} and read by {LANG_OCR_TEST.engine}. The full method, the image settings and the
              results for all twelve languages are in <a href="/downloads/lang-ocr-test/README.txt">README.txt</a> and{" "}
              <a href="/downloads/lang-ocr-test/results.csv">results.csv</a>.
            </p>
            <p>
              Text recognition uses{" "}
              <a href="https://github.com/tesseract-ocr/tesseract" target="_blank" rel="noopener">
                Tesseract
              </a>{" "}
              through{" "}
              <a href="https://github.com/naptha/tesseract.js" target="_blank" rel="noopener">
                tesseract.js
              </a>
              , and PDF pages are drawn with Mozilla&apos;s PDF.js. DocsAPI, which publishes this page, sells a document
              API for business documents; this tool is free and needs no account.
            </p>
          </article>
        </div>
      </section>
    </main>
  )
}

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

  const best = r.fonts[0]
  const clean = accuracy(best.conditions.clean)
  const small = accuracy(best.conditions.small)
  const photo = accuracy(best.conditions.photo)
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
      question: `Is this ${n} OCR free, and is there a limit?`,
      answer: `Yes, it is free with no account, no watermark and no daily limit, because the reading happens in your own browser. The practical limits are one file at a time, files up to 25 MB and PDFs up to 20 pages.`,
    },
    {
      question: `Is my ${n} document uploaded anywhere?`,
      answer: `No. The image or PDF is read inside your browser. Only the open source OCR engine and the ${n} language data are downloaded from a public CDN the first time, then cached.`,
    },
    {
      question: `Can it read ${n} and English on the same page?`,
      answer: `Yes. Choose "${n} + English" in the language menu. The engine then loads both language models, which makes the first run slower, and it reads both scripts on the page. Use plain ${n} when the page has no English, since it loads less data.`,
    },
    {
      question: `Can it read handwritten ${n}?`,
      answer: `Not reliably. The engine is trained on printed text, and we only tested printed ${n}. On handwritten English forms, Tesseract scored 61% in our 1,700-document benchmark. We have not measured handwritten ${n}, so expect to check and retype much of it.`,
    },
    {
      question: `How accurate is ${n} OCR?`,
      answer: `In our test on printed ${n} in ${best.font}, it got ${pct(clean)} of characters right on a clean image, ${pct(small)} on small low-resolution type and ${pct(photo)} on a phone-style photo. Results change with the typeface and the image, so proofread anything important.`,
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
            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">How do I convert a {n} image to text?</h2>
            <ol>
              <li>Drop the image or PDF on the box above, or press Choose a file. Photos, screenshots and scans all work.</li>
              <li>
                Leave the language on {n}. If the page mixes {n} with English, for example a form with English field
                names, choose {n} + English instead.
              </li>
              <li>
                Press Extract text. The first run downloads the engine and the {n} language data, so it takes longer;
                later runs use the cached copy.
              </li>
              <li>Correct anything that looks wrong in the text box, then copy it, save it as .txt or download it as Word (.docx).</li>
            </ol>

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">How accurate is {n} OCR here?</h2>
            <p>
              We measured this ourselves on December 17, 2026. We ran the same engine this page uses on{" "}
              {r.chars.toLocaleString("en-US")} characters of printed {n} in {fontList}, each as a clean image, as
              small low-resolution type and as a phone-style photo.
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
              &quot;Characters right&quot; is 100 minus the character error rate: the number of characters the engine
              inserted, dropped or got wrong, divided by the length of the correct text. A word counts as right only if
              every character in it is right, which is why the word figures are lower, and lower still in{" "}
              {page.script} text, where one word holds many characters. The two fonts show how much the typeface alone
              moves the result, with everything else the same.
              {r.cleanedByTool &&
                ` The ${n} figures are after this tool's fix described above; raw Tesseract scores are in the CSV linked below.`}{" "}
              Engine confidence is Tesseract&apos;s own estimate. It is not a measured accuracy, so a high number does
              not prove the text is right.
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

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">What happens if the language is left on English?</h2>
            <p>
              You get mostly nonsense. With English selected, the clean {n} test image came back with only{" "}
              {pct(Math.max(0, 100 - r.wrongLanguage.cer))} of characters right, because the English model can only
              output Latin letters and guesses the nearest shapes. If your output looks like random Latin letters and
              symbols, check the language menu first.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">What makes {n} text tricky for OCR?</h2>
            {page.scriptNotes.map((t, i) => (
              <p key={i}>{t}</p>
            ))}

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">Can I convert a {n} PDF to Word?</h2>
            <p>
              Yes. Drop the PDF on the tool, run it, and press Download as Word (.docx). Each page of the PDF is drawn as
              an image and read, up to 20 pages per file, and the Word file has one paragraph per line of text. Fonts,
              columns, tables and images are not kept, so expect to reformat.
            </p>
            <p>{page.legacyNote}</p>
            <p>
              If your PDF already has selectable {n} text that copies correctly, you do not need OCR at all: copy the
              text straight out. Our <Link href="/resources/blogs/readable-pdf-vs-image-pdf">two-second PDF test</Link>{" "}
              tells you which kind you have.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">How do I get better {n} OCR results?</h2>
            <ol>
              <li>
                {worst.drop >= 1.5
                  ? `Use the sharpest image you can. Small type cost up to ${worst.drop.toFixed(1)} points in our test (${worst.font}: ${pct(worst.clean)} on clean print, ${pct(worst.small)} small). For scans, aim for 300 DPI or more, and zoom in before you take a screenshot.`
                  : `Use a sharp image. Small type held up well in our ${n} test, but our text was perfectly typeset, and real low-resolution scans add blur and noise as well. For scans, aim for 300 DPI.`}
              </li>
              <li>
                Lay pages flat in even light and photograph them straight on. Our phone-style test image had only slight
                blur and a 1.5 degree tilt, so it scored close to the clean one. Real photos with shadows, glare or curled
                pages do worse: in our{" "}
                <Link href="/resources/blogs/ocr-accuracy-benchmark-2026">1,700-document benchmark</Link>, Tesseract
                read low-quality phone photos of receipts at 58%.
              </li>
              <li>Crop to the text. Page edges, stamps and shadows produce stray characters.</li>
              <li>Pick {n} + English only when the page really mixes both scripts.</li>
              <li>Proofread names, numbers and small marks, which are the first things OCR gets wrong.</li>
            </ol>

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
              <Link href="/tools/free-ocr">free OCR tool</Link>. If you are choosing OCR software for regular work rather
              than a one-off page, our <Link href="/resources/blogs/free-online-ocr-tools">test of free OCR tools</Link>{" "}
              and the <Link href="/tools/which-ocr">Which OCR should I use selector</Link> are good next steps.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">Frequently asked questions</h2>
            {faqs.map((f) => (
              <div key={f.question}>
                <h3 className="text-lg font-semibold text-slate-900">{f.question}</h3>
                <p>{f.answer}</p>
              </div>
            ))}

            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">How we tested</h2>
            <p>
              The text is Articles {r.articles.replace("-", " to ")} of the Universal Declaration of Human Rights in {n},
              from the Unicode UDHR project&apos;s plain-text files. unicode.org no longer hosts them, so we used the{" "}
              <a href={r.udhrArchiveUrl} target="_blank" rel="noopener">
                Internet Archive copy of the {n} file
              </a>
              . We rendered it as black text on white in {fontList} in headless Chromium, and made three images of each:
              clean (22 px text at double pixel density), small (13 px at single density) and phone-style (the clean
              image with a 1 px blur, grain and a 1.5 degree tilt). We ran every image through {LANG_OCR_TEST.engine},
              the same engine and {n} language data this page loads, and scored the output against the source text after
              Unicode normalization.
              {LANG_OCR_TEST.repeatable && " Each image was run twice, and the output was identical both times."} The
              test uses typeset text in two fonts, so treat the numbers as a guide to how type size, typeface and image
              quality change the result, not a promise for your documents.
            </p>
            <p>
              The full results for all twelve languages are in{" "}
              <a href="/downloads/lang-ocr-test/results.csv">results.csv</a>, with the method in{" "}
              <a href="/downloads/lang-ocr-test/README.txt">README.txt</a>. Text recognition uses{" "}
              <a href="https://github.com/tesseract-ocr/tesseract" target="_blank" rel="noopener">
                Tesseract
              </a>{" "}
              through{" "}
              <a href="https://github.com/naptha/tesseract.js" target="_blank" rel="noopener">
                tesseract.js
              </a>
              , and PDF pages are drawn with Mozilla&apos;s PDF.js. DocsAPI, which publishes this page, sells a document
              API for business documents; this tool is free and does not need an account.
            </p>
          </article>
        </div>
      </section>
    </main>
  )
}

import type { BlogPost } from "@/types/resources"
import { nupuraUghade } from "../authors"

export const blog03: BlogPost = {
  id: "new-03",
  title: "Why OCR on a PDF Fails and How to Tell Which Cause",
  slug: "ocr-pdf-honest-guide",
  excerpt:
    "When OCR on a PDF fails, the output shows which problem you have: gibberish means rotation, low confidence means small text, zero words means faint speckled pages, and jumbled rows mean layout.",
  description:
    "Gibberish, empty pages or jumbled rows? Tests on generated pages show how to tell rotation, small text, faded scans and layout failures apart.",
  metaTag: "Why OCR on a PDF Fails: How to Tell the Cause (2026)",
  content: `
<p>When OCR on a PDF goes wrong, the output usually tells you which problem you have. Gibberish on a few pages points to rotation. Low confidence everywhere points to small text. Zero words from a page that looks fine points to faded text with speckle. All the right words in the wrong order points to layout. This post shows how to read those signs, with tests on generated pages.</p>

<p>It is a diagnosis guide. For the fixes, see <a href="/resources/blogs/make-pdf-searchable">how to make a PDF searchable</a>, the <a href="/resources/blogs/scanned-pdf-searchable">Mac, Windows and Linux steps</a>, and <a href="/resources/blogs/ocr-upside-down-sideways-pages">OCR on sideways pages</a>.</p>

<h2>How do you tell which failure you have?</h2>

<p>Look at three things for each bad page: whether text came out at all, the engine's confidence in each word, and whether Tesseract's orientation check finds a rotation. This table maps the signs to the likely cause. Every row except the last comes from the tests below.</p>

<table>
  <thead><tr><th>What you see</th><th>Likely cause</th><th>Quick check</th></tr></thead>
  <tbody>
    <tr><td>Gibberish, confidence around 23</td><td>Page is rotated</td><td>Orientation check says 90 or 180</td></tr>
    <tr><td>Confidence around 45 to 50, orientation check returns nothing</td><td>Text too small for the scan resolution</td><td>Letters under about 8 pixels tall</td></tr>
    <tr><td>Zero words, no error</td><td>Faint text plus speckle noise</td><td>Orientation check works, confidence score low</td></tr>
    <tr><td>All words found, rows or columns jumbled</td><td>Layout and reading order</td><td>Paste a table row somewhere and look</td></tr>
    <tr><td>Search finds junk on a file nobody OCRed</td><td>Bad text layer already in the file</td><td>Compare it with a fresh OCR run</td></tr>
  </tbody>
</table>

<p>For how far a word level score can be trusted once the page is readable, see <a href="/resources/blogs/ocr-confidence-score-accuracy">OCR confidence scores: how reliable are they</a>. To organize PDFs once they are searchable, see <a href="/resources/blogs/revolutionizing-document-management-with-ocr-technology">OCR document management</a>.</p>

<p>The script below prints all three signals for one page image. It uses only the Tesseract command line.</p>

<pre><code>import re, subprocess, sys

def triage(png):
    osd = subprocess.run(["tesseract", png, "-", "--psm", "0"],
                         capture_output=True, text=True)
    rot = re.search(r"Rotate: (\d+)", osd.stdout)
    tsv = subprocess.run(["tesseract", png, "-", "tsv"],
                         capture_output=True, text=True).stdout
    confs = []
    for row in tsv.splitlines()[1:]:
        c = row.split("\t")
        if len(c) >= 12 and c[11].strip() and float(c[10]) >= 0:
            confs.append(float(c[10]))
    mean = sum(confs) / len(confs) if confs else 0
    print(f"rotate={rot.group(1) if rot else 'none'} "
          f"words={len(confs)} mean_conf={mean:.1f}")

triage(sys.argv[1])</code></pre>

<p>On my test pages it printed <code>rotate=0 words=270 mean_conf=96.6</code> for a clean page and <code>rotate=90 words=270 mean_conf=23.4</code> for the same page turned sideways. The Tesseract docs describe <code>--psm 0</code> as orientation and script detection only, and <code>--psm 1</code> as automatic segmentation with orientation detection.</p>

<h2>How were these failures tested?</h2>

<p>I generated pages of 30 lines of common business words and amounts in Times New Roman, 11 point, and read them with Tesseract 5.5.2 on an Apple M5 Mac. Each failure was applied one at a time. "Recall" is the share of the true words that appeared anywhere in the output, so it is a loose measure. Confidence is the mean of Tesseract's per-word score from its tsv output. Real scans are messier than these pages, so treat the numbers as signatures, not as expected accuracy.</p>

<h2>What does a sideways page look like in the output?</h2>

<p>It looks like noise with a low score. A page turned 90 degrees, and the same page upside down, both gave 0% of the words and a mean confidence of 23.4, against 96.6 for the upright page. The orientation check reported a rotation of 90 and 180 on them. In an earlier run, <code>--psm 1</code> brought both back to 100% of the words, while the default mode gave 0%.</p>

<p>So a rotated page is the easiest failure to confirm, because the orientation check names it. Our <a href="/resources/blogs/ocr-upside-down-sideways-pages">test of rotation detectors</a> covers how reliable that check is on harder pages.</p>

<h2>How small is too small?</h2>

<p>Smaller than most people expect, but there is a cliff. Tesseract's own <a href="https://github.com/tesseract-ocr/tessdoc/blob/main/ImproveQuality.md" rel="nofollow noopener" target="_blank">quality guide</a> says it works best at 300 dpi or more. I rendered the same 11 point text at five resolutions.</p>

<table>
  <thead><tr><th>Resolution</th><th>Words found</th><th>Mean confidence</th><th>Orientation check</th></tr></thead>
  <tbody>
    <tr><td>200 dpi</td><td>100%</td><td>96.6</td><td>0</td></tr>
    <tr><td>150 dpi</td><td>100%</td><td>96.2</td><td>0</td></tr>
    <tr><td>100 dpi</td><td>100%</td><td>94.5</td><td>0</td></tr>
    <tr><td>70 dpi</td><td>98.1%</td><td>44.9</td><td>no answer</td></tr>
    <tr><td>50 dpi</td><td>0%</td><td>no words</td><td>no answer</td></tr>
  </tbody>
</table>

<p>Clean text read fine down to 100 dpi, in line with our <a href="/resources/blogs/ocr-image-preprocessing-what-helps-what-hurts">preprocessing tests</a>. At 70 dpi the word-found figure barely moved, yet confidence halved and the orientation check gave up. That gap is the warning sign. At 50 dpi nothing came out. The difference from the rotated page is the orientation check: a rotated page gets an answer, a too-small one does not.</p>

<p>The resolution that matters is letters per pixel, not the number in the file header. Fine print on a receipt is smaller than 11 point and hits the cliff at a higher dpi.</p>

<h2>Why does a faded page sometimes return nothing?</h2>

<p>Because faint text alone is not the problem. On a clean white background, I lightened the ink to gray 225 and 240 out of 255 and Tesseract still read 100% of the words. Adding speckle noise with a standard deviation of 4 changed nothing. At 8 it returned zero words at gray 225, with no error message. The same noise on dark ink was fine.</p>

<table>
  <thead><tr><th>Ink gray level</th><th>Noise</th><th>Words found</th></tr></thead>
  <tbody>
    <tr><td>225 (faint)</td><td>none</td><td>100%</td></tr>
    <tr><td>225 (faint)</td><td>4</td><td>100%</td></tr>
    <tr><td>225 (faint)</td><td>8</td><td>0%</td></tr>
    <tr><td>225 (faint)</td><td>12</td><td>0%</td></tr>
    <tr><td>150 (dark)</td><td>12</td><td>100%</td></tr>
  </tbody>
</table>

<p>This is the quiet failure. The page looks scanned, the job finishes, and the page has an empty text layer. Count words per page after every run and flag any page with zero. The orientation check still answered on these pages, with its own confidence figure falling from 45 to 8 and then 4, which also hints that the page is hard. The fix is cleaning the image before OCR, which our <a href="/resources/blogs/ocr-image-preprocessing-what-helps-what-hurts">preprocessing test</a> covers. Thermal receipts and old faxes are the usual sources.</p>

<h2>When are the words right but the order wrong?</h2>

<p>When the layout mode does not match the page. This one never shows up in a word count. On a generated two-column page with a clear gap, the default mode read each column as its own block. All 60 lines stayed intact and none were read straight across. Forcing mode 4 (one column) or 6 (one block) read straight across the gutter on all 30 rows, joining the left and right lines.</p>

<p>Tables behave the opposite way. On a four-column statement layout of date, description, debit and balance, the default mode found 100% of the words but put none of the 30 rows on a single line, because it read column by column. Modes 4 and 6 put all 30 rows on one line. With the columns packed closer together, mode 6 managed 28 of 30.</p>

<p>That is how a balance ends up next to the wrong row. Every word is present, so the page passes a word check. Test with a row: copy one line of a table out of your output and see whether the date, amount and balance travel together. For scanned tables we tested several methods in <a href="/resources/blogs/extract-tables-from-scanned-pdf">how to extract tables from a scanned PDF</a>. The Tesseract guide itself says it has a known problem with tables without custom layout analysis.</p>

<h2>What if the PDF already had a text layer?</h2>

<p>Then OCR may not have run at all, and the old layer is wrong. Search returns matches, but they are junk. Our <a href="/resources/blogs/readable-pdf-vs-image-pdf">readable versus image PDF test</a> compared the existing layer with a fresh OCR run on 390 PDFs, and the comparison flagged 20 of 22 bad layers and none of 178 good ones. The OCRmyPDF cookbook describes <code>--redo-ocr</code> and <code>--force-ocr</code> for replacing a layer.</p>

<h2>What does this test not show?</h2>

<p>The pages are generated, in one font, with no stamps, no photos and no handwriting. Real failures stack: a skewed, faded, small-print scan fails several ways at once. The thresholds above came from these pages and will move on yours. Run the triage script on ten of your own bad pages and see which signal each one shows.</p>

<p>DocsAPI was built by HyperVerge as a document intelligence API for SMB lending and fintech, and processes about 4 million pages a month. In our 2026 benchmark on 1,700 real documents, clean typed English read at 97 to 99%, multi-page bank statement tables at 91% and phone-photographed receipts at 76%, at about 1.1 seconds a page. It starts from $0.02 per page, and access begins with a demo, then a free 30-day trial for qualified lenders. To score your own output, see <a href="/resources/blogs/how-to-measure-ocr-accuracy">how to measure OCR accuracy</a>.</p>
  `,
  image: "/images/ocr-api.png",
  featuredImage: "/images/ocr-api.png",
  category: "OCR How-To",
  date: "June 17, 2026",
  datePublished: "2026-06-17T00:00:00.000Z",
  dateModified: "2026-11-30T00:00:00.000Z",
  last_updated: "November 30, 2026",
  readTime: "7 min read",
  author: nupuraUghade,
  primary_keyword: "ocr pdf",
  secondary_keywords: [
    "ocr a pdf",
    "pdf to ocr",
    "pdf ocr online",
    "ocr pdf to text",
    "best ocr for pdf",
    "ocr pdf api",
    "production ocr",
  ],
  tags: ["OCR", "PDF", "production", "engineering"],
  cluster: "ocr",
  faq: [
    {
      question: "How do I tell why OCR failed on my PDF?",
      answer:
        "Check three signals per page: whether any words came out, the mean word confidence, and whether Tesseract's orientation check (psm 0) finds a rotation. In our tests a rotated page scored a mean confidence of 23.4 against 96.6 upright, and the orientation check named the rotation.",
    },
    {
      question: "What resolution does OCR need?",
      answer:
        "Tesseract's quality guide says it works best at 300 dpi or more. On generated 11 point text, our test read 100% of words down to 100 dpi, 98.1% at 70 dpi with confidence halved, and nothing at 50 dpi.",
    },
    {
      question: "Why does OCR return no text for a page that looks fine?",
      answer:
        "In our test, faint gray text with speckle noise returned zero words with no error, while the same noise on dark ink read fine. Count words per page after each run and flag any page with none.",
    },
    {
      question: "Why are the words right but the table rows scrambled?",
      answer:
        "Tesseract's default mode read a four-column table column by column, so all words were found but 0 of 30 rows stayed on one line. Modes 4 and 6 kept all 30 rows together on that generated page.",
    },
  ],
}

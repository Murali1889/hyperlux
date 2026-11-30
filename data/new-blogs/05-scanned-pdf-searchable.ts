import type { BlogPost } from "@/types/resources"
import { nupuraUghade } from "../authors"

export const blog05: BlogPost = {
  id: "new-05",
  title: "How to Make a Scanned PDF Searchable on Mac, Windows, Linux",
  slug: "scanned-pdf-searchable",
  excerpt:
    "Run OCR with OCRmyPDF to add a hidden text layer. The install differs on Mac, Linux and Windows, and a loop handles a whole folder of scans.",
  description:
    "Make a scanned PDF searchable on Mac, Windows or Linux with OCRmyPDF, with install steps per system and a loop for folders, with measured timings.",
  metaTag: "Make Scanned PDF Searchable: Mac, Windows, Linux Guide",
  content: `
<p>To make a scanned PDF searchable, run OCR on it so a hidden text layer is added behind each page image. The free tool that does this on all three systems is OCRmyPDF, which wraps Tesseract. Only the install differs: Homebrew on a Mac, apt or dnf on Linux, and a multi-step install on Windows. For a whole folder of scans, the same one-line command goes inside a loop.</p>

<p>This post covers install steps per system and batch folders. For Google Drive and the general method, see <a href="/resources/blogs/make-pdf-searchable">how to make a PDF searchable without Acrobat</a>.</p>

<h2>How do you install OCRmyPDF on a Mac?</h2>

<p>The <a href="https://ocrmypdf.readthedocs.io/en/latest/installation.html" rel="nofollow noopener" target="_blank">OCRmyPDF installation page</a> gives one command, and says Homebrew brings Tesseract, Ghostscript and the other recommended dependencies with it.</p>

<pre><code>brew install ocrmypdf
ocrmypdf scanned.pdf searchable.pdf</code></pre>

<p>For languages other than English, the same page says to add <code>brew install tesseract-lang</code>. I could not confirm from Apple's documentation that Preview can save a searchable PDF, so this post does not rely on it.</p>

<h2>How do you install it on Linux?</h2>

<p>On Ubuntu or Debian the documented command is <code>apt install ocrmypdf</code>. The docs warn that packaged versions can lag behind, and give a route through uv for the latest release. On Fedora the command is a little longer:</p>

<pre><code>sudo dnf install ocrmypdf tesseract-osd</code></pre>

<p>The docs say <code>tesseract-osd</code> is not installed automatically, yet OCRmyPDF needs it for <code>--rotate-pages</code>. Arch is the exception. OCRmyPDF is in the AUR, not the official repositories, so <code>pacman -S ocrmypdf</code> does not work. You build the AUR package with <code>makepkg -sri</code> as a normal user.</p>

<h2>How do you install it on Windows?</h2>

<p>This is the longest install. The same page says there is no single command on Windows that installs OCRmyPDF and everything it needs. Chocolatey has no <code>ocrmypdf</code> package in those instructions either. You install the parts separately.</p>

<ol>
  <li>Install Tesseract: <code>winget install -e --id tesseract-ocr.tesseract</code>, or <code>choco install tesseract</code>.</li>
  <li>Install Ghostscript. It is not on winget, so download it from the Ghostscript site. Chocolatey has <code>choco install ghostscript</code>.</li>
  <li>Install uv: <code>winget install -e --id astral-sh.uv</code>.</li>
  <li>Open a new window and run <code>uv tool install ocrmypdf</code>, then <code>ocrmypdf --version</code> to check.</li>
</ol>

<p>If that sounds like a lot, the docs also describe WSL. Install Ubuntu 24.04 or 26.04 LTS for WSL and follow the Ubuntu steps. A symlink in <code>/usr/local/bin</code> lets you call it from Windows as <code>wsl ocrmypdf</code>.</p>

<p>Windows has one built-in OCR route, and it does not make PDFs. <a href="https://learn.microsoft.com/en-us/windows/powertoys/text-extractor" rel="nofollow noopener" target="_blank">PowerToys Text Extractor</a> copies text from any region of the screen to the clipboard, with Win+Shift+T as the default shortcut. Microsoft's own page says the result may not be perfect and needs a proofread. It suits a paragraph, not a document.</p>

<h2>How do you OCR a whole folder of scans?</h2>

<p>Put the scans in one folder, write results to another, and loop. Do not write results over the originals until you have checked a sample. On macOS, Linux or WSL:</p>

<pre><code>mkdir -p out
for f in in/*.pdf; do
  ocrmypdf --skip-text "$f" "out/$(basename "$f")"
done</code></pre>

<p>The <code>--skip-text</code> flag matters in a mixed folder. The cookbook says that, without it, OCRmyPDF normally exits with an error when asked to OCR a file that already has text. With it, pages that already have text are left alone and the loop keeps going.</p>

<p>On Windows PowerShell the same loop reads as follows. It is standard PowerShell and I did not run it on Windows.</p>

<pre><code>New-Item -ItemType Directory -Force out
Get-ChildItem in\*.pdf | ForEach-Object {
  ocrmypdf --skip-text $_.FullName "out\$($_.Name)"
}</code></pre>

<h2>How much faster is running files in parallel?</h2>

<p>The OCRmyPDF <a href="https://ocrmypdf.readthedocs.io/en/latest/batch.html" rel="nofollow noopener" target="_blank">batch page</a> recommends GNU Parallel and notes that both tools try to use all processors. To cap it, it shows <code>parallel --tag -j 2 ocrmypdf '{}' 'output/{}' ::: *.pdf</code>.</p>

<p>I measured the effect with plain Tesseract 5.5.2, because OCRmyPDF was not installed on my test machine. I generated 12 image-only PDFs of 5 dense typed pages each, 60 pages at 200 dpi, plus one already-typed PDF to skip. The machine was an Apple M5 Mac with 10 cores. I limited each Tesseract process to one thread so the comparison was fair.</p>

<table>
  <thead>
    <tr><th>Files run at once</th><th>Time for 60 pages</th><th>Per page</th><th>Compared with one at a time</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td>131.1 s</td><td>2.2 s</td><td>baseline</td></tr>
    <tr><td>4</td><td>34.4 s</td><td>0.57 s</td><td>3.8 times faster</td></tr>
    <tr><td>10</td><td>24.5 s</td><td>0.41 s</td><td>5.4 times faster</td></tr>
  </tbody>
</table>

<p>All 12 outputs had a text layer in every run, and the typed file was skipped. Going from 4 to 10 at once gained much less than going from 1 to 4. These timings include rendering each page to an image first, which OCRmyPDF does itself. The pages are cleaner than real scans, so real folders will be slower. Time a dozen of your own files before you plan an overnight run.</p>

<h2>How do you run it unattended on a watch folder?</h2>

<p>The batch page describes a <code>watcher.py</code> script that ships in the OCRmyPDF Docker image. You point it at an input folder with environment variables such as <code>OCR_INPUT_DIRECTORY</code> and <code>OCR_OUTPUT_DIRECTORY</code>, and it processes new files as they arrive. Options such as <code>OCR_ON_SUCCESS_ARCHIVE</code> move the original away after success.</p>

<p>The page notes the image runs as user 1000 by default, so you may need to set <code>--user</code>. If file notifications are unreliable on a network drive, it offers <code>OCR_USE_POLLING=1</code>. Run the loop above by hand first, so you know what a good result looks like before anything runs unattended.</p>

<h2>What goes wrong in a batch?</h2>

<p>The common failures are sideways pages, wrong language and old text layers. Add <code>--deskew</code> for tilted scans and <code>--rotate-pages</code> for sideways ones, and <code>-l</code> for the document language. The cookbook says OCR quality may be poor if the wrong language is used, and each language needs its Tesseract pack installed.</p>

<p>Rotation was the worst case in my earlier test. A generated page turned 90 degrees read at 0% with Tesseract's default mode and 100% with orientation detection on. See <a href="/resources/blogs/ocr-upside-down-sideways-pages">OCR on upside-down and sideways pages</a> for detail. If a scanner already embedded bad text, <code>--redo-ocr</code> replaces it without rasterizing, and <code>--force-ocr</code> is the fallback that can reduce quality.</p>

<p>After a batch, spot-check three files. Search for a number you can see on the page, and copy one paragraph to confirm the reading order. For layout problems, read <a href="/resources/blogs/pdf-text-recognition">when Tesseract fails</a> and the <a href="/resources/blogs/paddleocr-vs-tesseract-vs-docsapi">PaddleOCR, Tesseract and DocsAPI comparison</a>.</p>

<h2>When is a local folder script not enough?</h2>

<p>When scans carry tables or fields you need as data, a text layer alone does not give you that. DocsAPI was built by HyperVerge as a document intelligence API for SMB lending and fintech, and processes about 4 million pages a month. In our 2026 benchmark on 1,700 real documents it read clean typed English at 97 to 99% and 91% on multi-page bank statement tables, at about 1.1 seconds a page. It starts from $0.02 per page, with volume discounts above 100K pages a month, and access begins with a demo.</p>
  `,
  image: "/images/ocr-process.png",
  featuredImage: "/images/ocr-process.png",
  category: "OCR How-To",
  date: "June 17, 2026",
  datePublished: "2026-06-17T00:00:00.000Z",
  dateModified: "2026-11-30T00:00:00.000Z",
  last_updated: "November 30, 2026",
  readTime: "6 min read",
  author: nupuraUghade,
  primary_keyword: "how do i make a searchable pdf document",
  secondary_keywords: [
    "make scanned pdf searchable",
    "ocr scanned pdf",
    "searchable pdf mac",
    "searchable pdf windows",
    "searchable pdf linux",
    "ocrmypdf",
    "pdf ocr command line",
  ],
  tags: ["scanned PDF", "OCR", "Mac", "Windows", "Linux"],
  cluster: "ocr",
  faq: [
    {
      question: "Can I make a scanned PDF searchable for free on any OS?",
      answer:
        "Yes. OCRmyPDF with Tesseract is free on Mac (Homebrew), Linux (apt, dnf or the AUR on Arch) and Windows (Tesseract, Ghostscript and uv, or WSL). It runs offline and keeps the original pages.",
    },
    {
      question: "Does Windows have a built-in way to make a PDF searchable?",
      answer:
        "Not one I could confirm. PowerToys Text Extractor does OCR on a selected screen region and copies it to the clipboard, but it does not write a searchable PDF.",
    },
    {
      question: "How do I OCR a whole folder of PDFs?",
      answer:
        "Loop over the folder and run ocrmypdf --skip-text on each file, writing to a separate output folder. The skip flag leaves pages that already have text alone instead of stopping with an error.",
    },
    {
      question: "Does running files in parallel help?",
      answer:
        "On one 10-core Apple M5 Mac, 60 generated pages took 131.1 s one file at a time, 34.4 s with 4 at once and 24.5 s with 10, using plain Tesseract 5.5.2. Real scans will be slower.",
    },
    {
      question: "Why does OCRmyPDF fail on a file that already has text?",
      answer:
        "By default it exits with an error when asked to OCR a file that already has text. Use --skip-text to skip those pages, --redo-ocr to replace old OCR, or --force-ocr as a last resort.",
    },
  ],
}

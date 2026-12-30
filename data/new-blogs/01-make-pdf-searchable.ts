import type { BlogPost } from "@/types/resources"
import { nupuraUghade } from "../authors"

export const blog01: BlogPost = {
  id: "new-01",
  title: "How to Make a PDF Searchable: Free on Mac, Windows and Linux",
  slug: "make-pdf-searchable",
  excerpt:
    "If Ctrl+F finds nothing, your PDF is made of page images and needs OCR. Google Drive handles short files, and OCRmyPDF does private or long ones on Mac, Windows or Linux.",
  description:
    "Make a PDF searchable without Acrobat: Google Drive for short files, OCRmyPDF on Mac, Windows or Linux, a folder loop, and timings we measured.",
  metaTag: "Make a PDF Searchable for Free on Mac, Windows, Linux",
  content: `
    <p>If Ctrl+F finds nothing in your PDF, the pages are probably pictures of text, and you need to run OCR on them. OCR reads the pictures and adds a hidden text layer behind each page, so the file looks the same but search, copy and paste work. The free options are Google Drive, which suits a short file, and OCRmyPDF with Tesseract on your own Mac, Windows or Linux computer, which suits anything private or long. For a whole folder of scans, the same one-line command goes inside a loop.</p>

    <h2>How do you know if a PDF is already searchable?</h2>

    <p>Open the file, press Ctrl+F (Cmd+F on a Mac) and type a word you can see on the page. If it highlights, the file has real text and you are done. If you get no match, try dragging across one word. If the whole page highlights as one block, it is an image.</p>

    <p>Scanners, phone cameras and fax tools produce image pages. Word, Google Docs and most "save as PDF" buttons produce real text. A file can also mix both, with some pages typed and some scanned. Our guide to <a href="/resources/blogs/readable-pdf-vs-image-pdf">readable PDFs versus image PDFs</a> covers how to tell page by page.</p>

    <h2>What does making a PDF searchable do?</h2>

    <p>OCR, short for optical character recognition, looks at each page image, works out which shapes are letters and writes those letters into an invisible layer positioned over the original pixels. The scan itself is untouched. That is why a searchable PDF looks identical to the original and why search results land on the right spot on the page.</p>

    <p>It also means the text is only as good as the reading. If OCR reads "1,860.00" as "1,360.00", search will find the wrong number and the page will still look fine. Check the numbers that matter.</p>

    <h2>Method 1: Google Drive, free, for short files</h2>

    <p>Google documents the steps on its <a href="https://support.google.com/drive/answer/176692" rel="nofollow noopener" target="_blank">convert PDFs and images to text help page</a>. If you would rather try other free tools first, we <a href="/resources/blogs/free-online-ocr-tools">tested four free OCR programs on 54 pages</a> and listed what eight free OCR sites say about file size, sign-in and uploads.</p>

    <ol>
      <li>Upload the PDF to Google Drive.</li>
      <li>Right-click the file and choose Open with, then Google Docs.</li>
      <li>Google converts the file and opens it as an editable document.</li>
      <li>Choose File, Download, PDF document to get a PDF with real text.</li>
    </ol>

    <p>Know the limits before you start. Google says the file must be 2 MB or smaller, and that sideways or upside-down images should be rotated first. It also says lists, tables, columns and footnotes are not likely to be detected. The result is a rebuilt document, not your original scan with a text layer, so the layout will differ from the source.</p>

    <p>That makes Drive a fit for a one-page letter or a short typed handout. A 2 MB cap rules out most multi-page scans. For anything where the original look matters, use Method 2.</p>

    <h2>Method 2: OCRmyPDF and Tesseract on your own computer</h2>

    <p>Tesseract is a free, open source OCR engine. OCRmyPDF wraps it and returns the original PDF with a text layer added, so your scan stays as it was. Nothing leaves your machine, which matters for medical, legal or client files.</p>

    <p>Only the install differs between systems. Once it is installed, the command is the same everywhere:</p>

    <pre><code>ocrmypdf scanned.pdf searchable.pdf</code></pre>

    <h3>Installing on a Mac</h3>

    <p>The <a href="https://ocrmypdf.readthedocs.io/en/latest/installation.html" rel="nofollow noopener" target="_blank">OCRmyPDF installation page</a> gives one command, and says Homebrew brings Tesseract, Ghostscript and the other recommended dependencies with it.</p>

<pre><code>brew install ocrmypdf</code></pre>

<p>For languages other than English, the same page says to add <code>brew install tesseract-lang</code>. We could not confirm from Apple's documentation that Preview can save a searchable PDF, so this guide does not rely on it.</p>

    <h3>Installing on Linux</h3>

    <p>On Ubuntu or Debian the documented command is <code>apt install ocrmypdf</code>. The docs warn that packaged versions can lag behind, and give a route through uv for the latest release. On Fedora the command is a little longer:</p>

<pre><code>sudo dnf install ocrmypdf tesseract-osd</code></pre>

<p>The docs say <code>tesseract-osd</code> is not installed automatically, yet OCRmyPDF needs it for <code>--rotate-pages</code>. Arch is the exception. OCRmyPDF is in the AUR, not the official repositories, so <code>pacman -S ocrmypdf</code> does not work. You build the AUR package with <code>makepkg -sri</code> as a normal user.</p>

    <h3>Installing on Windows</h3>

    <p>This is the longest install. The same page says there is no single command on Windows that installs OCRmyPDF and everything it needs. Chocolatey has no <code>ocrmypdf</code> package in those instructions either. You install the parts separately.</p>

<ol>
  <li>Install Tesseract: <code>winget install -e --id tesseract-ocr.tesseract</code>, or <code>choco install tesseract</code>.</li>
  <li>Install Ghostscript. It is not on winget, so download it from the Ghostscript site. Chocolatey has <code>choco install ghostscript</code>.</li>
  <li>Install uv: <code>winget install -e --id astral-sh.uv</code>.</li>
  <li>Open a new window and run <code>uv tool install ocrmypdf</code>, then <code>ocrmypdf --version</code> to check.</li>
</ol>

<p>If that sounds like a lot, the docs also describe WSL. Install Ubuntu 24.04 or 26.04 LTS for WSL and follow the Ubuntu steps. A symlink in <code>/usr/local/bin</code> lets you call it from Windows as <code>wsl ocrmypdf</code>.</p>

<p>Windows has one built-in OCR route, and it does not make PDFs. <a href="https://learn.microsoft.com/en-us/windows/powertoys/text-extractor" rel="nofollow noopener" target="_blank">PowerToys Text Extractor</a> copies text from any region of the screen to the clipboard, with Win+Shift+T as the default shortcut. Microsoft's own page says the result may not be perfect and needs a proofread. It suits a paragraph, not a document.</p>

    <p>English works by default. Other languages need their Tesseract language data installed. Add <code>--deskew</code> to straighten tilted scans and <code>--rotate-pages</code> to fix pages that are sideways or upside down, both described in the <a href="https://ocrmypdf.readthedocs.io/en/latest/cookbook.html" rel="nofollow noopener" target="_blank">OCRmyPDF cookbook</a>.</p>

    <h3>How long does it take?</h3>

    <p>Here is a measurement, not a promise. We generated 10 and 50 pages of dense typed text at 200 dpi, turned them into image-only PDFs, and ran Tesseract 5.5.2 on an Apple M5 MacBook with macOS 27.2.1. We used the plain tesseract command line with PDF output rather than OCRmyPDF, which was not installed.</p>

    <table>
      <thead>
        <tr><th>Pages</th><th>Text before OCR</th><th>Time</th><th>Per page</th><th>Words found afterwards</th></tr>
      </thead>
      <tbody>
        <tr><td>10</td><td>0 characters</td><td>19.4 s</td><td>1.9 s</td><td>100%</td></tr>
        <tr><td>50</td><td>0 characters</td><td>98.9 s</td><td>2.0 s</td><td>100%</td></tr>
      </tbody>
    </table>

    <p>The pages were generated from a list of common business words and numbers in Times New Roman, so they are cleaner than most real scans. Real files with photos, stamps and noise will read worse and may take longer. At about 2 seconds a page, a 600-page file would take roughly 20 minutes on this machine. Time scales with pages, so run long files overnight or in batches.</p>

    <p>"Words found" means every word from the generated text was found when we ran pdftotext on the output. Treat the timings as one machine on one kind of page. Yours will differ, so time a small sample of your own files first.</p>

    <h2>How do you OCR a whole folder of scans?</h2>

    <p>Put the scans in one folder, write results to another, and loop. Do not write results over the originals until you have checked a sample. On macOS, Linux or WSL:</p>

<pre><code>mkdir -p out
for f in in/*.pdf; do
  ocrmypdf --skip-text "$f" "out/$(basename "$f")"
done</code></pre>

<p>The <code>--skip-text</code> flag matters in a mixed folder. The cookbook says that, without it, OCRmyPDF normally exits with an error when asked to OCR a file that already has text. With it, pages that already have text are left alone and the loop keeps going.</p>

<p>On Windows PowerShell the same loop reads as follows. It is standard PowerShell and we did not run it on Windows.</p>

<pre><code>New-Item -ItemType Directory -Force out
Get-ChildItem in\\*.pdf | ForEach-Object {
  ocrmypdf --skip-text $_.FullName "out\\$($_.Name)"
}</code></pre>

    <h3>How much faster is running files in parallel?</h3>

    <p>The OCRmyPDF <a href="https://ocrmypdf.readthedocs.io/en/latest/batch.html" rel="nofollow noopener" target="_blank">batch page</a> recommends GNU Parallel and notes that both tools try to use all processors. To cap it, it shows <code>parallel --tag -j 2 ocrmypdf '{}' 'output/{}' ::: *.pdf</code>.</p>

<p>We measured the effect with plain Tesseract 5.5.2, because OCRmyPDF was not installed on our test machine. We generated 12 image-only PDFs of 5 dense typed pages each, 60 pages at 200 dpi, plus one already-typed PDF to skip. The machine was an Apple M5 Mac with 10 cores. We limited each Tesseract process to one thread so the comparison was fair.</p>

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

    <h3>Running it unattended on a watch folder</h3>

    <p>The batch page describes a <code>watcher.py</code> script that ships in the OCRmyPDF Docker image. You point it at an input folder with environment variables such as <code>OCR_INPUT_DIRECTORY</code> and <code>OCR_OUTPUT_DIRECTORY</code>, and it processes new files as they arrive. Options such as <code>OCR_ON_SUCCESS_ARCHIVE</code> move the original away after success.</p>

<p>The page notes the image runs as user 1000 by default, so you may need to set <code>--user</code>. If file notifications are unreliable on a network drive, it offers <code>OCR_USE_POLLING=1</code>. Run the loop above by hand first, so you know what a good result looks like before anything runs unattended.</p>

    <h2>What breaks a searchable PDF?</h2>

    <h3>Sideways or upside-down pages</h3>

    <p>This was the biggest failure in our test. We rotated one generated page by 90 degrees and by 180 degrees. With Tesseract's default page mode, 0% of the words were found. With page segmentation mode 1, which detects orientation first, 100% were found. OCRmyPDF's <code>--rotate-pages</code> does this correction for you. For more, see <a href="/resources/blogs/ocr-upside-down-sideways-pages">OCR on upside-down and sideways pages</a>.</p>

    <h3>Tilted scans</h3>

    <p>A clean page tilted by 3 degrees still read at 98.2% of words, and at 6 degrees it read at 96.3%. On clean typed text the damage is small. On a bank statement, a few lost percent can mean wrong figures in a table, so deskew anyway and check numbers.</p>

    <h3>The wrong language</h3>

    <p>Pass the document language with <code>-l</code>. The OCRmyPDF cookbook says OCR quality may be poor if the wrong language is used, and each language needs its Tesseract language pack installed.</p>

    <h3>Columns and tables</h3>

    <p>We did not test layouts, so we will not give a number. Google says its conversion is not likely to detect columns or tables. For any OCR tool, copy a paragraph from a two-column page and paste it somewhere. If the lines from the two columns are interleaved, the reading order is wrong. Our post on <a href="/resources/blogs/pdf-text-recognition">when Tesseract fails</a> covers layout cases.</p>

    <h3>A bad text layer already in the file</h3>

    <p>Some scanners embed a cheap, wrong text layer. Search then returns matches, but they are garbage. The OCRmyPDF cookbook says <code>--force-ocr</code> rasterizes every page, which discards the old text, and <code>--redo-ocr</code> replaces existing OCR without rasterizing. The cost of force mode is that it can reduce quality or drop vector content. You can spot the problem by copying a line and reading what pastes.</p>

    <p>After any batch, spot-check three files. Search for a number you can see on the page, and copy one paragraph to confirm the reading order.</p>

    <h2>Which method fits your situation?</h2>

    <table>
      <thead>
        <tr><th>Your situation</th><th>Use</th></tr>
      </thead>
      <tbody>
        <tr><td>One short file under 2 MB, layout does not matter</td><td>Google Drive</td></tr>
        <tr><td>A private or long file, original look must stay</td><td>OCRmyPDF on your computer</td></tr>
        <tr><td>Just the text from an image or PDF</td><td>The <a href="/tools/free-ocr">free OCR tool</a>, which runs open source Tesseract in your browser</td></tr>
        <tr><td>Thousands of pages, tables, or fields as data</td><td>A document AI API</td></tr>
      </tbody>
    </table>

    <p>To work out why OCR on a particular PDF went wrong, see <a href="/resources/blogs/ocr-pdf-honest-guide">why OCR on a PDF fails and how to tell the cause</a>. For how Tesseract compares with other engines, see the <a href="/resources/blogs/paddleocr-vs-tesseract-vs-docsapi">PaddleOCR, Tesseract and DocsAPI comparison</a>.</p>

    <h2>When is a text layer not enough?</h2>

    <p>When scans carry tables or fields you need as data, a text layer alone does not give you that. DocsAPI was built by HyperVerge as a document intelligence API for SMB lending and fintech, and processes about 4 million pages a month. In our 2026 benchmark on 1,700 real documents it read clean typed English at 97 to 99% and multi-page bank statement tables at 91%, at about 1.1 seconds a page. It starts from $0.02 per page, with volume discounts above 100K pages a month. Access begins with a demo, then a free 30-day trial for qualified lenders.</p>
  `,
  image: "/images/ocr-process.png",
  featuredImage: "/images/ocr-process.png",
  category: "OCR How-To",
  date: "June 17, 2026",
  datePublished: "2026-06-17T00:00:00.000Z",
  dateModified: "2026-12-30T00:00:00.000Z",
  last_updated: "December 30, 2026",
  readTime: "10 min read",
  author: nupuraUghade,
  primary_keyword: "make pdf searchable",
  secondary_keywords: [
    "how to make a pdf searchable",
    "searchable pdf",
    "make scanned pdf searchable",
    "how do i make a searchable pdf document",
    "ocr scanned pdf",
    "searchable pdf mac",
    "searchable pdf windows",
    "searchable pdf linux",
    "ocrmypdf",
    "pdf ocr command line",
    "convert pdf to searchable",
    "pdf ocr",
    "google drive ocr",
    "tesseract pdf",
  ],
  tags: ["PDF", "OCR", "how-to", "Tesseract", "OCRmyPDF", "Mac", "Windows", "Linux"],
  cluster: "ocr",
  faq: [
    {
      question: "Can I make a PDF searchable without Adobe Acrobat?",
      answer:
        "Yes. Google Drive can convert a short PDF of 2 MB or less, and OCRmyPDF with Tesseract runs free on your own computer and keeps the original pages. Both are covered above.",
    },
    {
      question: "Can I make a scanned PDF searchable for free on Mac, Windows and Linux?",
      answer:
        "Yes. OCRmyPDF with Tesseract is free on Mac (Homebrew), Linux (apt, dnf or the AUR on Arch) and Windows (Tesseract, Ghostscript and uv, or WSL). It runs offline and keeps the original pages.",
    },
    {
      question: "Does Windows have a built-in way to make a PDF searchable?",
      answer:
        "Not one we could confirm. PowerToys Text Extractor does OCR on a selected screen region and copies it to the clipboard, but it does not write a searchable PDF.",
    },
    {
      question: "How do I OCR a whole folder of PDFs?",
      answer:
        "Loop over the folder and run ocrmypdf --skip-text on each file, writing to a separate output folder. The skip flag leaves pages that already have text alone instead of stopping with an error.",
    },
    {
      question: "How long does OCR take on a long PDF?",
      answer:
        "On one Apple M5 Mac, Tesseract 5.5.2 took 19.4 seconds for 10 generated pages and 98.9 seconds for 50, about 2 seconds a page. Real scans and other machines will differ.",
    },
    {
      question: "Does running files in parallel help?",
      answer:
        "On one 10-core Apple M5 Mac, 60 generated pages took 131.1 s one file at a time, 34.4 s with 4 at once and 24.5 s with 10, using plain Tesseract 5.5.2. Real scans will be slower.",
    },
    {
      question: "Why is my PDF still not searchable after OCR?",
      answer:
        "The page may be rotated, or the file may carry a bad text layer from the scanner. OCRmyPDF has --rotate-pages for orientation and --force-ocr to discard old text and read the pages again.",
    },
    {
      question: "Does OCR change how the PDF looks?",
      answer:
        "Not with a tool that adds a text layer, such as OCRmyPDF or Tesseract PDF output. Google Drive rebuilds the file as a document, so the layout can change and tables are not likely to survive.",
    },
    {
      question: "Can OCR read handwriting in a PDF?",
      answer:
        "Poorly. In the DocsAPI 2026 benchmark on 1,700 real documents, handwritten pages read at 78% against 97 to 99% for clean typed English, so plan a human review for handwriting.",
    },
  ],
}

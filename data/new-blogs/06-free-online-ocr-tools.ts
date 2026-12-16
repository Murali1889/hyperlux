import type { BlogPost } from "@/types/resources"
import { nupuraUghade } from "../authors"

export const blog06: BlogPost = {
  id: "new-06",
  title: "Free OCR Tools Tested on 54 Pages: Which One to Use",
  slug: "free-online-ocr-tools",
  excerpt:
    "We read 54 generated pages with four free OCR programs and uploaded nothing. Clean typed pages read at 99.9% or better in all of them. Two-column pages, invoice tables, receipts, screenshots and Spanish accents split them, and the default setup of our own browser tool scrambled two columns. Results, script and data, plus what eight free OCR sites say about limits and uploads.",
  description:
    "Four free OCR tools on 54 test pages: all read clean text at 99.9% or better, then split on columns, tables, receipts and screenshots. Data and script inside.",
  metaTag: "Free OCR Online: Which Tool Reads Best? 54 Pages Tested",
  summary:
    "On December 16, 2026 we generated 54 pages with exact ground truth (screenshots, typed letters at 300 and 150 DPI, two-column pages, invoice tables, thermal receipts, 8 point fine print, Spanish letters and mild scans) and read them with the Tesseract 5.5.2 command line, tesseract.js 5.1.1 (the library in our browser tool), Apple's Vision framework and OCRmyPDF 17.15.1. Every engine read every clean typed page type at 99.9% character accuracy or better. tesseract.js with its default settings read across both columns of a two-column page (0 of 6 pages in order, 27.7% character accuracy) where the command line kept 6 of 6. Vision read 99.3% of words right overall and 94.1% of Spanish accented words, against 19.7% for Tesseract's English model, but returned table cells as separate lines. We also list what eight free OCR websites state about limits, file size, sign-in and uploads. Our own baseline on generated pages, not the DocsAPI benchmark.",
  content: `
<p>For a clean typed page, any free OCR engine will do. Tesseract, OCRmyPDF, Apple's Vision framework and tesseract.js (the library inside our <a href="/tools/free-ocr">free OCR tool</a>) all read our typed letters, 8 point fine print and mildly skewed scans at 99.9% character accuracy or better. They split on everything else. On a two-column page, tesseract.js with its default settings read straight across both columns and kept the reading order on 0 of 6 pages, while the Tesseract command line kept it on 6 of 6. Vision read 99.3% of all words right and 94.1% of Spanish accented words, against 19.7% for Tesseract's English model, but the order it returned lines in broke every invoice row apart.</p>

<p>Those numbers come from a test we ran on December 16, 2026: 54 generated pages of nine kinds, each with exact ground truth, read by four free programs on one laptop. Nothing was uploaded anywhere. If you only want the text out of a file right now, use the <a href="/tools/free-ocr">browser OCR tool on this site</a>. It runs tesseract.js v5 on your own device, needs no account, uploads nothing, and takes images and PDFs up to 20 pages and 25 MB. Then check the table below to see whether your kind of page is one it reads well.</p>

<p>DocsAPI is our product. It is a paid document API, not a free online tool, and it was not part of this test.</p>

<h2>Which free OCR works best for your kind of file?</h2>

<p>Each row is six pages. Character accuracy counts reading order, so a page whose text comes out in the wrong order scores low even when every word is there. Two rows use a different measure, noted in the first column.</p>

<table>
  <thead><tr><th>Your file</th><th>Tesseract CLI</th><th>tesseract.js (our tool)</th><th>Apple Vision</th><th>What we would use</th></tr></thead>
  <tbody>
    <tr><td>Typed letter, 300 DPI</td><td>99.96%</td><td>99.95%</td><td>99.91%</td><td>Any of them</td></tr>
    <tr><td>Typed letter, 150 DPI</td><td>100.00%</td><td>99.98%</td><td>99.97%</td><td>Any of them</td></tr>
    <tr><td>8 point fine print</td><td>100.00%</td><td>100.00%</td><td>99.98%</td><td>Any of them</td></tr>
    <tr><td>Mild scan: skew, noise, JPEG</td><td>99.98%</td><td>99.92%</td><td>100.00%</td><td>Any of them</td></tr>
    <tr><td>Two-column page</td><td>99.99%</td><td>27.66%</td><td>94.70%</td><td>Tesseract CLI or OCRmyPDF, or crop each column</td></tr>
    <tr><td>Invoice table: rows kept on one line</td><td>100%</td><td>100%</td><td>0% as returned, 86.7% grouped</td><td>Tesseract, CLI or our tool</td></tr>
    <tr><td>Thermal receipt</td><td>92.76%</td><td>97.39%</td><td>55.67% as returned, 99.58% grouped</td><td>Vision with lines grouped, or our tool</td></tr>
    <tr><td>App screenshot at 1x</td><td>59.81%</td><td>88.46%</td><td>73.49% as returned, 99.94% grouped</td><td>Vision, then our tool</td></tr>
    <tr><td>Spanish letter: accented words right</td><td>19.7%</td><td>19.7%</td><td>94.1%</td><td>Vision, or a Spanish language pack</td></tr>
  </tbody>
</table>

<p>"Grouped" means we joined Vision's lines that sit on the same baseline into one row, which takes about 15 lines of code. OCRmyPDF, which runs Tesseract inside, matched the command line closely on every page it accepted and refused all six screenshots. The sections below explain the rows that are not "any of them".</p>

<h2>How did we test the free OCR engines?</h2>

<p>A Python script drew every page, so we know every character on it. There are nine kinds, six of each:</p>

<ul>
  <li>A settings screen at 1x, 1280 by 800 pixels, with type from 12 to 22 pixels in size, a dark navigation bar, gray labels and a blue button.</li>
  <li>A typed business letter in Arial, Times New Roman, Georgia, Verdana or Trebuchet at 11 or 12 points, drawn at 300 DPI. The 150 DPI version is the same kind of letter shrunk to half size.</li>
  <li>A two-column newsletter page and an invoice with a 10-row, five-column line-item table, both at 300 DPI.</li>
  <li>A thermal-style receipt, 576 dots wide at 203 DPI, in narrowed monospaced type with every dot either black or white.</li>
  <li>A terms page set in 8 point type, a Spanish letter full of accents, and a 300 DPI letter given a skew of 0.5 to 1.5 degrees, a slight blur, noise and JPEG compression.</li>
</ul>

<p>We did not repeat tests already on this site. Phone photos, faded photocopies, colored backgrounds and fax files each have their own post, linked where they matter below.</p>

<p>Character accuracy is 1 minus the character error rate: the edit distance between the output and the true text, divided by the length of the true text, with spaces and line breaks collapsed and capitals and punctuation kept. Word accuracy is the share of true words found exactly somewhere in the output, in any order. On two-column pages we checked whether every column A line came out before every column B line, and on invoices whether each row's five cells came out on one line, left to right.</p>

<h2>Which free OCR engines did we run?</h2>

<p>Four programs, all free, all on one Apple M5 laptop, all with default settings:</p>

<ol>
  <li>Tesseract 5.5.2 from Homebrew, called as <code>tesseract page.png stdout</code>. Its English model is byte for byte the <a href="https://github.com/tesseract-ocr/tessdata_fast">tessdata_fast</a> model from the Tesseract project.</li>
  <li>tesseract.js 5.1.1 in Node, created exactly as our browser tool creates it: <code>createWorker("eng", 1)</code> and nothing else. That loads a different English model (the 4.0.0_best_int file from the tesseract.js CDN, a 2.95 MB download) and reads the page as one block of text, page mode 6, where the command line defaults to automatic layout, mode 3.</li>
  <li>Apple's Vision framework, built into macOS, through <code>VNRecognizeTextRequest</code> at the accurate level, with language correction on, which is its default. Apple describes it as a request "that finds and recognizes text in an image" (<a href="https://developer.apple.com/documentation/vision/vnrecognizetextrequest">Apple's documentation</a>). We did not test Live Text in Photos or Preview and cannot say whether it gives the same output.</li>
  <li>OCRmyPDF 17.15.1, which "uses Tesseract, a widely available open source OCR engine, to perform OCR" (<a href="https://ocrmypdf.readthedocs.io/en/latest/introduction.html">OCRmyPDF documentation</a>). It installed cleanly with no Ghostscript and ran with <code>--output-type pdf</code> and a sidecar text file.</li>
</ol>



<h2>Why did one free OCR tool scramble two-column pages?</h2>

<figure>
  <img src="/images/free-ocr-two-column-sample.png" alt="Free OCR test page: the top of a generated two-column newsletter page with a bold title and two columns of body text" width="1200" height="446" loading="lazy" />
  <figcaption>The top of one of the six two-column pages. tesseract.js, set up as our browser tool sets it up, returned the first body line as "Please call Samuel Sorensen at (656) 263-4323 if $4,085.72 on account 3869-524668. Shipping", joining line one of each column.</figcaption>
</figure>

<p>Because of one setting, the page mode. Tesseract's command line, left on automatic layout, found the two columns and read them in order on all six pages, at 99.99% character accuracy. OCRmyPDF did the same. tesseract.js reads the page as a single block by default, so it went straight across the gutter on all six. Every line was still in its output: matched line by line, ignoring order, 99.65% of characters were right. In reading order the score was 27.66%, and a pasted page reads as nonsense.</p>

<p>We checked that the setting was the cause, not the model. The command line with <code>--psm 6</code> scrambled the same six pages (27.65%), and tesseract.js switched to mode 3 kept all six (99.97%).</p>

<p>So why not switch our tool to mode 3? Because the single-block mode won elsewhere. It read our screenshots at 88.46% against 59.81% for the command line's default, and receipts at 97.39% against 92.76%. tesseract.js in mode 3 fell to 69.77% on screenshots and 89.17% on receipts. No page mode won on every kind of page.</p>

<p>Apple Vision returned lines in column order on 5 of the 6 pages (94.70%). One caution about the command line's 6 of 6: in our <a href="/resources/blogs/optical-character-reader-2026">Tesseract page mode test</a>, shorter two-column blocks of about 60 words per column were interleaved even in mode 3. These pages have full-length columns and a wide gutter, and we did not test what makes the difference. If you use our tool on a newsletter, a journal page or a two-column contract, crop each column and read it on its own.</p>

<h2>Do invoice tables and receipts stay in rows?</h2>

<p>With Tesseract, mostly yes. Our invoice table has 10 line items with an item code, a description, a quantity, a unit price and an amount, and no vertical rules. The command line and tesseract.js kept all 60 rows on one line each, in order. OCRmyPDF kept 59 of 60.</p>

<p>Vision read the table text well, 98.2% of words, but it returns each block of text it finds as its own line, and in this table that meant each cell. Joined in the order it returned them, 0 of 60 rows were intact. Grouping lines that share a baseline into rows brought that to 86.7%. The same grouping wrecked the two-column pages (0 of 6 in order), for the same reason page mode 6 does: it joins text across a gap that should separate it.</p>

<p>Receipts were harder on Tesseract's digits. Of the words containing a digit, the command line read 76.9% exactly, tesseract.js 79.1% and Vision 97.3%. The receipt font has a slashed zero, and Tesseract kept reading it as something else: on our first receipt, "REG 10" came out as "REG 1@", the authorization code "035778" as "@35778", "12OZ" as "1202" and "OLIVE OIL 500ML" as "QLIVE OIL 50QML". If you OCR receipts for totals, check every amount. A faded or crumpled receipt is a separate problem: our <a href="/resources/blogs/photocopy-of-a-photocopy-ocr-accuracy">copy-of-a-copy test</a> found commas and decimal points are the first marks to disappear.</p>

<h2>Can free OCR read a screenshot?</h2>

<p>Vision can. It found 99.82% of the words on our settings screens, and with lines grouped into rows its character accuracy was 99.94%. Tesseract had real trouble at 1x. The command line scored 59.81%: it dropped the dark navigation bar on all six screenshots, the light gray footer on all six and the white text of the "Save changes" button on five, and on our first screenshot it read the labels as one block and the values as another. tesseract.js did better at 88.46%, with the navigation bar kept on all six, but it also lost the footer and the button text.</p>

<p>OCRmyPDF refused all six screenshots with "DpiError: Input file is an image, but the resolution (DPI) is not credible." Screenshots carry a 72 DPI tag, and the message asks you to pass <code>--image-dpi</code> yourself.</p>

<p>Two of our earlier tests point the same way. In the <a href="/resources/blogs/phone-photo-vs-scan-ocr-accuracy">phone photo, scan and screenshot test</a>, desktop screenshots of pay stubs taken at about 141 DPI read 99.9% right, so size is a large part of the problem here. And the <a href="/resources/blogs/ocr-low-contrast-reversed-text-test">low contrast and reversed text test</a> found that a reversed band on an otherwise normal page went unread, which is what happened to the navigation bar. Taking the screenshot at a larger zoom may help for the same reason, though we did not test that here.</p>

<h2>Does free OCR keep Spanish accents?</h2>

<p>Only English is installed on our machine for Tesseract, so we read the Spanish letters with the English model. Character accuracy looked fine at 96.9%, but only 19.7% of accented words came out exactly right. "año" became "aho", "facturación" became "facturaci6n", and the opening "¿" became a semicolon. The text is readable to a person and wrong to a search box.</p>

<p>Vision reported its default language as US English and still read 94.1% of accented words right, missing 13 of 221. Every miss was a dropped accent, not a wrong letter: 7 were place names ("Málaga" came out as "Malaga", "Bogotá" as "Bogota"), 3 were accented capitals ("Óptica" as "Optica", "Álvaro" as "Alvaro") and 3 were ordinary words such as "crédito". Setting Spanish as its first language produced identical text on all six pages, so the setting did not help with these. Our browser tool has Spanish in its language list, which we did not test here. Our <a href="/resources/blogs/multilingual-ocr-guide">16-language OCR test</a> measured what loading the right language pack does for Tesseract.</p>

<h2>Does our browser tool give the same text as Tesseract?</h2>

<p>Not exactly. tesseract.js and the command line produced identical text on 21 of 54 pages. There are two differences between them, the page mode and the model file, and the page mode explains most of the gap: with the command line also set to mode 6, the two differed by 0.6% of characters on average. Where they differ most is the two-column page, covered above.</p>

<p>Speed, per page, on this laptop:</p>

<table>
  <thead><tr><th>Engine</th><th>300 DPI letter</th><th>Dense 8 point page</th><th>How we timed it</th></tr></thead>
  <tbody>
    <tr><td>Tesseract CLI</td><td>0.92 s</td><td>3.29 s</td><td>One process per page</td></tr>
    <tr><td>tesseract.js in Node</td><td>1.80 s</td><td>9.20 s</td><td>Engine already loaded</td></tr>
    <tr><td>Apple Vision</td><td>0.19 s</td><td>0.35 s</td><td>After the first call</td></tr>
    <tr><td>OCRmyPDF</td><td>1.92 s</td><td>4.68 s</td><td>One process per page, PDF written too</td></tr>
  </tbody>
</table>

<p>The very first Vision call of our session took 49.2 seconds, and no later page took more than 0.4 seconds. When we reran the whole test, the first call took 0.56 seconds, so that wait looks like a one-time load on this machine, not a cost you pay on every run. tesseract.js in a browser will run at its own speed on your device, which we did not measure. One more detail from our tool's code: for PDFs it draws each page at twice its PDF size, about 144 pixels per inch for a letter page. Our 150 DPI letters read 99.98% right in tesseract.js, but we did not test fine print at that size.</p>

<h2>What do the free OCR websites let you do?</h2>

<p>We did not upload anything to these sites, so there are no accuracy scores for them. What follows is what each site's own pages said when we checked them on December 16, 2026. "Not stated" means we looked and the page did not say.</p>

<table>
  <thead><tr><th>Tool</th><th>Free limit the page states</th><th>File size</th><th>Sign-in to get the result</th><th>Where your file goes</th></tr></thead>
  <tbody>
    <tr><td><a href="https://www.adobe.com/acrobat/online/ocr-pdf.html">Adobe Acrobat online OCR</a></td><td>Not stated; PDFs only</td><td>Not stated</td><td>Yes: "Sign in to download your newly searchable PDF"</td><td>Adobe's servers, "deleted unless you sign in to save it"</td></tr>
    <tr><td><a href="https://ocr.space/">OCR.space</a></td><td>Not stated for the web tool</td><td>5 MB</td><td>No: "no registration required"</td><td>Servers in the EU; files "automatically deleted immediately after OCR processing"</td></tr>
    <tr><td><a href="https://support.google.com/drive/answer/176692">Google Drive, Open with Google Docs</a></td><td>Not stated</td><td>2 MB</td><td>Not stated; the steps start from a file in your Drive</td><td>Your Drive; retention not stated</td></tr>
    <tr><td><a href="https://smallpdf.com/pdf-ocr">Smallpdf</a></td><td>"some limits apply", no numbers</td><td>Not stated</td><td>"No downloads, no signups"</td><td>Deleted "after one hour unless you save them to your Smallpdf account"</td></tr>
    <tr><td><a href="https://www.ilovepdf.com/ocr-pdf">iLovePDF</a></td><td>1 file per task free; Advanced OCR is Premium (<a href="https://www.ilovepdf.com/pricing">pricing</a>)</td><td>15 MB per task</td><td>Not stated</td><td>Their servers, "in the European Economic Area by default", deleted "within 2 hours" (<a href="https://www.ilovepdf.com/help/security">security page</a>)</td></tr>
    <tr><td><a href="https://www.onlineocr.net/">onlineocr.net</a></td><td>5 files per hour as a guest; 50 free pages after sign-up</td><td>15 MB guest, 200 MB registered</td><td>No, for guests</td><td>Guest files "deleted automatically after conversion"; registered users' output kept one month</td></tr>
    <tr><td><a href="https://www.newocr.com/">newocr.com</a></td><td>"no limits on the number of files"</td><td>Not stated</td><td>No registration</td><td>"removed from the server after use"</td></tr>
    <tr><td><a href="https://freeocr.ai/">FreeOCR.AI</a></td><td>10 free images a day without signing in, one at a time</td><td>Not stated</td><td>Not for the first 10; sign in for credits after that</td><td>"AI service providers may be involved"; images only, no PDF listed</td></tr>
  </tbody>
</table>

<h2>Is Google's OCR free, and which free tier is best for testing?</h2>

<p>There are two Google options, and they answer differently. Google Drive converts a PDF or image to text when you right-click it and choose Open with, then Google Docs. Its help page gives no price, asks for files of 2 MB or smaller and text "at least 10 pixels high", and warns: "Lists, tables, columns, footnotes, and endnotes are not likely to be detected." That matches what our test found for layout: columns and tables are where free OCR goes wrong.</p>

<p>Google Cloud Vision, the developer API, is free for "the first 1000 units used each month", then $1.50 per 1,000 units at list price, and each page of a PDF counts as one image (<a href="https://cloud.google.com/vision/pricing">Cloud Vision pricing</a>). We did not test either one.</p>

<p>For testing an API, <a href="https://ocr.space/ocrapi">OCR.space's free API plan</a> lists 25,000 requests a month, a 1 MB file limit, 3 PDF pages per request and 500 requests a day per IP address, with a free API key.</p>

<p>For testing on your own pages with no quota, software you run yourself is the simplest route. Tesseract, OCRmyPDF and tesseract.js have no request limit, and the script at the end of this page shows how to call each of the four engines in this test from Python.</p>

<h2>How do you OCR a scanned PDF without uploading it?</h2>

<p>Run it on your own computer or server. Every site in the table has you send the file to it, and that is a problem for a pay stub, a passport or a medical form. OCRmyPDF adds a hidden text layer to a scanned PDF so you can search and copy it, and in this test it read the 48 pages it accepted at 98.7% character accuracy on average, in a median 1.93 seconds per page including writing the PDF, on a laptop CPU, with no cloud API and nothing uploaded. Our guide to making a <a href="/resources/blogs/scanned-pdf-searchable">scanned PDF searchable on Mac, Windows and Linux</a> has the install steps and a folder loop, and <a href="/resources/blogs/make-pdf-searchable">making a PDF searchable without Acrobat</a> compares it with the Google Drive route.</p>

<p>For plain text rather than a PDF, the Tesseract command line is enough. For faxes, TIFFs and images with a wrong DPI tag, read <a href="/resources/blogs/convert-fax-tiff-jpg-png-to-text">converting fax, TIFF, JPG and PNG to text</a> first: a wrong DPI tag did more damage there than any file format.</p>

<p>If you do use a site, read its retention terms rather than its home page. One example from the table: onlineocr.net's home page says "No data is transmitted or stored", while the same site says registered users' output files are stored for a month and guest files are deleted after conversion.</p>

<h2>When is a free OCR tool not enough?</h2>

<p>Free OCR gives you characters, and it does not mark the wrong ones. On our receipts the best free result still left 2.7% of numeric words wrong (Vision), and the Tesseract command line left 23.1% wrong, with nothing in the plain text output to say which ones. It also does not tell you which number is the invoice total, check that line items add up, or keep a table's columns once the layout gets harder than ours. When those are the job, you are choosing a document API, and our <a href="/resources/blogs/aws-textract-vs-docsapi">AWS Textract and DocsAPI comparison</a> and <a href="/resources/blogs/paddleocr-vs-tesseract-vs-docsapi">PaddleOCR, Tesseract and DocsAPI test</a> are better starting points than this page.</p>

<p>DocsAPI, built by HyperVerge, processes about 4 million pages a month. Its accuracy figures come from our own 2026 benchmark on 1,700 real documents, not from this test. Pricing starts from $0.02 a page, access starts with a demo and then a free 30-day trial for qualified lenders. Its compliance list is SOC 2 Type II, ISO 27001 and HIPAA eligibility with a BAA.</p>

<h2>What doesn't this test show, and can you rerun it?</h2>

<p>These are generated pages with clean fonts and one layout per kind, not real scans, photos or handwriting. Six pages per kind is enough to show the big splits above and not enough to rank engines that are a tenth of a point apart. Every engine ran with default settings on one Mac, and only the English Tesseract model was installed. We did not test any website in the table, Live Text, ChatGPT or any paid service, and we did not run DocsAPI on these pages. On ChatGPT, OpenAI's <a href="https://help.openai.com/en/articles/8400551-chatgpt-image-inputs-faq">image inputs FAQ</a> says the model "may misinterpret rotated / upside-down text" and "does not perform as well handling images with text of non-Latin alphabets", and gives no transcription accuracy.</p>

<p>To rerun it, you need macOS (for Vision and the fonts), Python 3.9 or later with numpy, opencv-python, pillow and rapidfuzz, Tesseract 5, Node with <code>npm install tesseract.js@5</code> in any folder, and Swift. OCRmyPDF is optional. The whole run took about 10 minutes on our laptop.</p>

<pre><code>python3 free_ocr_test.py all out --seed 2026 --per-type 6 \\
  --tjs-modules /path/to/node_modules --ocrmypdf /path/to/ocrmypdf
python3 free_ocr_test.py score out   # rewrites per_page.csv, summary.csv, engine_agreement.csv</code></pre>

<ul>
  <li><a href="/downloads/free-ocr-tools-test/free_ocr_test.py">free_ocr_test.py</a>, the page generator, the engine runner, the scorer and the two structure checks</li>
  <li><a href="/downloads/free-ocr-tools-test/tjs_ocr.js">tjs_ocr.js</a> and <a href="/downloads/free-ocr-tools-test/vision_ocr.swift">vision_ocr.swift</a>, the tesseract.js and Vision readers the script calls</li>
  <li><a href="/downloads/free-ocr-tools-test/per_page.csv">per_page.csv</a>, one row per page and engine</li>
  <li><a href="/downloads/free-ocr-tools-test/per_page_rerun.csv">per_page_rerun.csv</a>, the same test rerun from scratch: every accuracy figure matched, only the timings moved</li>
  <li><a href="/downloads/free-ocr-tools-test/summary.csv">summary.csv</a>, every average in this post</li>
  <li><a href="/downloads/free-ocr-tools-test/engine_agreement.csv">engine_agreement.csv</a>, how often two engines gave identical text</li>
  <li><a href="/downloads/free-ocr-tools-test/run_info.json">run_info.json</a>, versions, machine and Vision's default settings</li>
</ul>

<p>The page images are not included, since the seed rebuilds them exactly. Timings will differ on your machine. Accuracy should not.</p>
`,
  image: "/images/intelligent-document-processing.png",
  featuredImage: "/images/intelligent-document-processing.png",
  category: "OCR How-To",
  date: "June 17, 2026",
  datePublished: "2026-06-17T00:00:00.000Z",
  dateModified: "2026-12-16T00:00:00.000Z",
  last_updated: "December 16, 2026",
  readTime: "18 min read",
  author: nupuraUghade,
  primary_keyword: "free ocr online",
  secondary_keywords: [
    "free ocr",
    "ocr free",
    "free ocr pdf",
    "ocr pdf free",
    "online ocr free",
    "best free ocr",
    "free ocr software",
    "ocr tool",
    "tesseract.js vs tesseract",
    "apple vision ocr",
  ],
  tags: ["OCR", "free tools", "Tesseract", "tesseract.js", "Apple Vision", "OCR accuracy"],
  cluster: "ocr",
  faq: [
    {
      question: "What is the best free OCR tool?",
      answer:
        "It depends on the page. In our December 2026 test of 54 generated pages, the Tesseract command line, tesseract.js, OCRmyPDF and Apple's Vision framework all read clean typed letters, 8 point text and mild scans at 99.9% character accuracy or better. Vision was best on screenshots, receipts and Spanish accents (94.1% of accented words right against 19.7% for Tesseract's English model). Tesseract kept every invoice row intact, and kept two-column order when left on its automatic page layout.",
    },
    {
      question: "Is there any free OCR software?",
      answer:
        "Yes. Tesseract and OCRmyPDF are free open source programs you install, tesseract.js runs the same engine in a browser (our tool at docsapi.co/tools/free-ocr uses it and uploads nothing), and macOS includes Apple's Vision framework, which a short Swift script can call. In our test all four read clean typed pages at 99.9% or better. None needed an account.",
    },
    {
      question: "Is Google OCR free?",
      answer:
        "Google Drive converts a PDF or image to text when you open it with Google Docs. Its help page lists no price, asks for files of 2 MB or smaller and text at least 10 pixels high, and says tables and columns are not likely to be detected. The Google Cloud Vision API is free for the first 1,000 units each month, then $1.50 per 1,000 units at list price, with each PDF page counted as one image. We checked both pages on December 16, 2026 and did not test either service.",
    },
    {
      question: "Can ChatGPT run OCR?",
      answer:
        "OpenAI's help page on image inputs says images can be uploaded on Free and paid ChatGPT plans, subject to usage limits, and warns that the model may misinterpret rotated or upside-down text and does not do as well on non-Latin alphabets such as Japanese or Korean. It does not give a text transcription accuracy, and we did not test ChatGPT in this comparison.",
    },
    {
      question: "What is the best free tool to OCR a PDF?",
      answer:
        "If you want text and do not want to upload the file, our browser tool reads PDFs of up to 20 pages and 25 MB on your own device. If you want a searchable PDF back, OCRmyPDF on your own computer read our accepted pages at 98.7% character accuracy in a median 1.93 seconds per page. Adobe's free online OCR also makes a searchable PDF, but its page says you must sign in to download it.",
    },
    {
      question: "Which OCR tools offer the best free tier for testing?",
      answer:
        "For an API, OCR.space's free plan lists 25,000 requests a month, a 1 MB file limit and 3 PDF pages per request with a free key, and Google Cloud Vision gives the first 1,000 units each month free. For unlimited local testing, Tesseract, OCRmyPDF and tesseract.js have no quota at all. We took these limits from the providers' pages on December 16, 2026.",
    },
    {
      question: "Why does free OCR mix up two columns or tables?",
      answer:
        "Usually because of the page layout setting. In our test, tesseract.js with its default single-block mode read straight across two columns on 6 of 6 pages, while the Tesseract command line on automatic layout kept them in order on all six. Apple Vision returned each table cell as its own line, so no invoice row stayed intact until we grouped lines by baseline. Cropping each column before OCR avoids the problem.",
    },
    {
      question: "Do free online OCR sites keep my file?",
      answer:
        "Most say they delete it. On December 16, 2026, Smallpdf said files are deleted after one hour unless saved to an account, iLovePDF within 2 hours, OCR.space immediately after processing, and Adobe unless you sign in to save it. Every one of those sites receives your file first. Tools that run on your own device, like our browser tool, Tesseract or OCRmyPDF, never send it anywhere.",
    },
  ],
}

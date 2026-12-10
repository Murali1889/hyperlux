import type { BlogPost } from "@/types/resources"
import { nupuraUghade } from "../authors"

export const blog60: BlogPost = {
  id: "new-60",
  title: "Photocopy of a Photocopy: OCR Accuracy by Copy Generation",
  slug: "photocopy-of-a-photocopy-ocr-accuracy",
  excerpt:
    "We copied 60 generated pages again and again in software, three copier settings, and read every generation with Tesseract 5.5.2. Body text held through the third copy. The commas and decimal points in amounts were gone by the second, and a dark copier started inventing wrong amounts. Method, data and script.",
  description:
    "60 generated pages copied up to 10 times at three copier settings and read with Tesseract 5.5.2: what dies first, and how amounts get misread on copies.",
  metaTag: "OCR on a Photocopy of a Photocopy: Tested Copy by Copy",
  summary:
    "A Python script generated 60 one-page documents (body text, 7 point fine print and a table of 32 dollar amounts) and put each through up to 10 simulated photocopy generations at three copier settings (light, normal, dark), then read nine of those generations with Tesseract 5.5.2. On the normal setting, body words read 99.8% right after one copy and 98.0% after two, but 7 point fine print fell from 98.0% to 39.5% to 0.4%, and amounts that read exactly right fell from 99.9% to 86.4% to 0.2% because commas and decimal points disappeared (the digits themselves survived in 98.4% of amounts after two copies). A dark copier kept amounts readable longer, then produced 127 wrong but well-formed amounts across 1,920 by the fourth copy. A light copier lost body text by the fourth copy. The copier is our own software model, not a real machine, and the absolute numbers depend on its settings. Not a vendor benchmark and not a DocsAPI result.",
  content: `
<p>The second photocopy is where the numbers go wrong, long before the text does. In our test, a page copied twice on a normal copier setting still read 98.0% of its body words correctly with Tesseract 5.5.2. The same page read only 3 of 1,920 dollar amounts exactly right, because the commas and decimal points had disappeared. "6,575.35" came back as "6.575 35".</p>

<p>The digits mostly survived (98.4% of amounts had every digit present after two copies), which is the worrying part. A person sees a copy that looks fine, the OCR text reads fine, and an amount that has lost its decimal point is one parsing rule away from being a different number. We wanted to know how far down the copy chain a lender or a back office can go before the reading breaks, and which parts break first.</p>

<p>One thing before the numbers. Nobody here ran a real photocopier. We wrote a software model of one, and everything below is generated text on generated pages. The model is described near the end so you can judge it, and the script is published so you can change it.</p>

<h2>The page we copied</h2>

<p>Each test page is one US letter sheet at 200 DPI with three kinds of content, chosen because they fail in different ways:</p>

<ul>
  <li>A body paragraph of nine lines in 10 point Arial, drawn from a list of everyday words.</li>
  <li>A table of 16 rows with a date, a two word description, an amount and a running balance, so 32 dollar amounts a page, all in 10 point Arial with thousands commas and two decimals.</li>
  <li>Five lines of 7 point Times New Roman fine print, from a different word list so a fine print word can never be credited as a body word.</li>
</ul>

<p>That is 5,679 body words, 4,049 fine print words and 1,920 amounts for each copier setting and copy number (60 pages: two seeds of 30). Every page was copied up to 10 times in a row, each copy made from the previous copy, and we read generations 0 (the original), 1, 2, 3, 4, 5, 6, 8 and 10 with Tesseract 5.5.2 in single block mode. Words are counted as right only on an exact match, and amounts as right only if the token matches character for character, comma and decimal point included.</p>

<figure>
  <img src="/images/photocopy-generations-sample.jpg" alt="Three rows of a generated transaction table shown at six stages: the original, a normal copier after one, two and six copies, and a dark copier after three and five copies, with commas and decimal points vanishing and then the digits fattening into blobs" width="1200" height="810" loading="lazy" />
  <figcaption>The same three table rows at six stages. Normal copier: original, copies 1, 2 and 6. Dark copier: copies 3 and 5.</figcaption>
</figure>

<h2>What goes first: the small things</h2>

<p>This is the normal copier setting, which is the middle of the three. Each row is 60 pages.</p>

<table>
  <thead><tr><th>Copy</th><th>Body words right</th><th>7 pt fine print right</th><th>Amounts exactly right</th><th>Amounts with digits intact</th><th>Wrong amounts invented</th></tr></thead>
  <tbody>
    <tr><td>Original</td><td>100.0%</td><td>98.0%</td><td>99.9%</td><td>99.9%</td><td>1</td></tr>
    <tr><td>1</td><td>99.8%</td><td>39.5%</td><td>86.4%</td><td>99.4%</td><td>11</td></tr>
    <tr><td>2</td><td>98.0%</td><td>0.4%</td><td>0.2%</td><td>98.4%</td><td>1</td></tr>
    <tr><td>3</td><td>92.4%</td><td>0.0%</td><td>0.1%</td><td>95.3%</td><td>7</td></tr>
    <tr><td>4</td><td>82.0%</td><td>0.0%</td><td>0.1%</td><td>87.8%</td><td>10</td></tr>
    <tr><td>5</td><td>70.2%</td><td>0.0%</td><td>0.1%</td><td>69.8%</td><td>7</td></tr>
    <tr><td>6</td><td>55.2%</td><td>0.0%</td><td>0.1%</td><td>50.5%</td><td>6</td></tr>
    <tr><td>8</td><td>24.0%</td><td>0.0%</td><td>0.0%</td><td>17.3%</td><td>8</td></tr>
    <tr><td>10</td><td>6.1%</td><td>0.0%</td><td>0.1%</td><td>3.7%</td><td>6</td></tr>
  </tbody>
</table>

<p>"Amounts with digits intact" means the digits of the true amount appear, in order, in one line of the OCR text, whatever sits between them. "Wrong amounts invented" counts well-formed amounts in the OCR text that are not in the page, with a three digit or longer whole part or a comma, so that a date such as 06/28 read as 06.28 is not counted. Both are described in the script.</p>

<p>Three things stand out:</p>

<p><strong>Fine print was the first casualty.</strong> The 7 point text was readable on the original (98.0%, so even the original lost some). One normal copy took it to 39.5% and two took it to 0.4%. If a document's important terms are in small print, a copy of a copy has probably already lost them, and the page still looks mostly fine.</p>

<p><strong>Amounts lost their punctuation before anything else about them.</strong> After one copy 86.4% of amounts were exact. After two, almost none were, even though the digit strings were there in 98.4% of cases. The commas and decimal points are a few pixels each, and a copier that decides black or white pixel by pixel throws them away. We looked at what Tesseract returned on one page after two copies. "6,575.35" became "6.575 35", "8,594.70" became "8.594 70" and "37,586.49" became "37.586 49": the comma turned into a period and the period into a space. A parser that reads the period as a decimal mark could take 6.575 as a number a little over six.</p>

<p><strong>Body text had a long, slow decline.</strong> Body word accuracy was still 82.0% at copy 4 and 55.2% at copy 6. A half-readable page is easy to spot in a pipeline because the words stop making sense. The amount problem at copy 2 is quieter, because nothing else on the page warns you.</p>

<h2>Light and dark copiers fail differently</h2>

<p>The three settings differ in the copier's cutoff for deciding a pixel is black, and in how many toner pixels drop out. A light copy fades, a dark copy thickens. Selected copies from the other two settings, 60 pages each:</p>

<table>
  <thead><tr><th>Setting and copy</th><th>Body words right</th><th>7 pt fine print right</th><th>Amounts exactly right</th><th>Amounts with digits intact</th><th>Wrong amounts invented</th></tr></thead>
  <tbody>
    <tr><td>Light, copy 1</td><td>99.6%</td><td>2.8%</td><td>25.1%</td><td>96.4%</td><td>28</td></tr>
    <tr><td>Light, copy 2</td><td>90.6%</td><td>0.0%</td><td>0.2%</td><td>77.4%</td><td>24</td></tr>
    <tr><td>Light, copy 3</td><td>32.3%</td><td>0.0%</td><td>0.0%</td><td>4.5%</td><td>6</td></tr>
    <tr><td>Light, copy 4</td><td>3.7%</td><td>0.0%</td><td>0.0%</td><td>0.0%</td><td>0</td></tr>
    <tr><td>Dark, copy 1</td><td>100.0%</td><td>77.0%</td><td>98.9%</td><td>99.5%</td><td>7</td></tr>
    <tr><td>Dark, copy 2</td><td>95.6%</td><td>19.0%</td><td>83.9%</td><td>98.5%</td><td>4</td></tr>
    <tr><td>Dark, copy 3</td><td>83.4%</td><td>0.5%</td><td>38.0%</td><td>90.0%</td><td>59</td></tr>
    <tr><td>Dark, copy 4</td><td>69.0%</td><td>0.0%</td><td>12.5%</td><td>59.2%</td><td>127</td></tr>
    <tr><td>Dark, copy 5</td><td>40.1%</td><td>0.0%</td><td>1.9%</td><td>22.6%</td><td>130</td></tr>
  </tbody>
</table>

<p>The light copier is the simple case. It fades everything and the page is unreadable by copy 4, with most amount punctuation and nearly all the fine print gone at the first copy. The failure is loud: by the time amounts are wrong, so is almost everything else.</p>

<p>The dark copier is the more dangerous of the two. It held up better at first: after one dark copy, 98.9% of amounts were exact and 77.0% of the fine print survived. But thick strokes fill the loops of the digits (see the figure) and the toner specks on the paper add marks. By copy 4 the reader produced 127 wrong amounts across 1,920, about 6.6 for every 100 true amounts, all of them well-formed. On one generated page after four dark copies, "88,559.01" came back as "68,559.01" and "57,458.52" as "$7,458.52". The first is a well-formed amount that is simply wrong, and the second has a dollar sign where a digit was. A page that is half right, with a few quietly wrong numbers, is the pattern that gets through a quick look.</p>

<p>We did not check whether a running-balance check would catch those 127, because these pages have no real arithmetic between the rows. That question is covered for bank statements in our <a href="/resources/blogs/bank-statement-ocr-errors-balance-check">balance check</a> post and for invoices in <a href="/resources/blogs/ocr-validation-rules-invoice-math-checks">validation rules and math checks</a>, on scans that were not copies of copies.</p>

<h2>What to do when someone sends a copy of a copy</h2>

<p>These are conclusions from our numbers, not rules we have verified in production.</p>

<ul>
  <li>Ask for the original or the best copy. The cost of one extra copy was small on text and large on amounts. A fresh scan of the original paper or the file itself is worth more than any cleanup we know of.</li>
  <li>Do not parse amounts from a copy without checking the punctuation. If the OCR text has an amount with a period where the thousands comma should be and spaces where the decimal point should be, treat the field as unread and not as a number.</li>
  <li>Be suspicious of a page where the body reads well and the fine print is empty. In our test that was the signature of the second copy.</li>
  <li>If the amounts must be right, run arithmetic checks, and send a failed page back. Reading the same image again cannot bring back punctuation the copy has already removed.</li>
  <li>For dark, heavy copies, expect plausible wrong digits. We did not test a confidence cutoff on these pages. How far a confidence score can be trusted is a separate question, measured in our <a href="/resources/blogs/ocr-confidence-score-accuracy">confidence score test</a>.</li>
</ul>

<p>A copy also cannot be checked the way a file can. There is no text layer or edit history to inspect, so everything rests on the pixels. That is a separate reason to ask for the original: see <a href="/resources/blogs/detect-edited-bank-statement-pdf">detecting edited bank statement PDFs</a> for what a file can show that a copy cannot.</p>

<h2>How the copier model works</h2>

<p>Each copy takes the previous output and does four things, in this order:</p>

<ol>
  <li>A small random tilt (up to 0.12 degrees) and shift (up to 2 pixels). Because each copy starts from the last, they add up.</li>
  <li>A Gaussian blur of 0.9 pixels, then a black or white decision: any pixel darker than the cutoff becomes ink. The cutoff is 120 on a 0 to 255 scale for light, 140 for normal and 165 for dark.</li>
  <li>Toner dropout: each ink pixel is removed with a probability of 2.0% (light), 0.8% (normal) or 0.4% (dark), and a small number of random specks are added to the paper.</li>
  <li>A rescan: a 0.6 pixel blur, a little Gaussian noise and a slightly gray paper tone.</li>
</ol>

<p>Those numbers are ours. They are not measurements of a machine, and a real copier uses halftones, scanner lamps and drums we did not model. We chose the three settings to cover a range, so read the table as a pattern: small marks go first, thin copies fade, thick copies fuse, and the cumulative effect is faster than people expect. Do not read it as a prediction that a particular office copier will fail at copy 3. Also, our first light setting was harsher (cutoff 105, 4.0% dropout) and destroyed the body text by the second copy, which taught us nothing, so we eased it to the values above. Our first look at the wrong amounts also counted dates misread as amounts, so we tightened that count.</p>

<p>The 7 point fine print was at 98.0% on the original, so it was already the weakest content at 200 DPI before any copying. We did not test a higher scan resolution. For what resolution and cleanup change on single scans, see our <a href="/resources/blogs/ocr-image-preprocessing-what-helps-what-hurts">image preprocessing test</a>, and for photos <a href="/resources/blogs/phone-photo-vs-scan-ocr-accuracy">phone photo versus scan</a>. For older fax paths, <a href="/resources/blogs/convert-fax-tiff-jpg-png-to-text">fax and TIFF conversion</a>.</p>

<p>For colored and reversed text on a clean page, see <a href="/resources/blogs/ocr-low-contrast-reversed-text-test">low contrast and reversed text</a>.</p>

<h2>What this does not tell you</h2>

<p>The pages are generated and use one body font, one fine print font and a limited vocabulary, with no stamps, signatures, logos or tables with ruled lines. The engine is Tesseract 5.5.2 with its default English model, and a different engine, or one that does its own cleanup, will do better or worse. We did not test a cleanup step before reading, such as upscaling or adaptive thresholding, which might recover some of the digits. Each copy is perfectly aligned to the page and there are no folds, staple holes or edge shadows. The generation counts are not comparable across settings, since light, normal and dark differ in how destructive one copy is. And the numbers mean nothing about whether a document is genuine.</p>

<p>We also did not run DocsAPI on these pages. If you want to see how DocsAPI handles your own hard-to-read documents, <a href="/book-demo">book a demo</a> and bring a sample. Access starts with a demo and then a free 30 day trial for qualified lenders, and pricing starts from $0.02 per page, with classification and tables included. See <a href="/pricing">pricing</a>.</p>

<h2>Run it yourself</h2>

<p>It needs Python 3.9 or later, numpy, pillow, opencv-python and Tesseract 5, and it looks for Arial and Times New Roman at the macOS paths at the top of the script. The full run, two seeds of 30 pages at three settings, took us a little over ten minutes on a 10-core laptop.</p>

<pre><code>python3 copy_generations_test.py run out --seed 2026 --n 30
python3 copy_generations_test.py run out --seed 2027 --n 30
python3 copy_generations_test.py score out      # prints the tables, writes summary.json and per_page.csv
python3 copy_generations_test.py sample samples # writes the example pages at each generation</code></pre>

<ul>
  <li><a href="/downloads/photocopy-generations-test/copy_generations_test.py">copy_generations_test.py</a>, the page generator, the copier model, the reader and the scorer</li>
  <li><a href="/downloads/photocopy-generations-test/per_page.csv">per_page.csv</a>, one row per page, setting and generation with the word and amount counts</li>
  <li><a href="/downloads/photocopy-generations-test/summary.json">summary.json</a>, every aggregate in this post</li>
  <li><a href="/downloads/photocopy-generations-test/results_seed2026.json">results_seed2026.json</a> and <a href="/downloads/photocopy-generations-test/results_seed2027.json">results_seed2027.json</a>, the raw counts for each seed</li>
</ul>

<p>The generated pages are not included, since the script rebuilds them from the seed. For general fixes after a poor read, see <a href="/resources/blogs/how-to-fix-ocr-errors">how to fix OCR errors</a>.</p>
`,
  image: "/images/intelligent-document-processing.png",
  featuredImage: "/images/intelligent-document-processing.png",
  category: "OCR How-To",
  date: "December 10, 2026",
  datePublished: "2026-12-10T00:00:00.000Z",
  dateModified: "2026-12-10T00:00:00.000Z",
  last_updated: "December 10, 2026",
  readTime: "12 min read",
  author: nupuraUghade,
  primary_keyword: "ocr photocopy of a photocopy",
  secondary_keywords: [
    "ocr accuracy photocopy",
    "ocr faded copy",
    "ocr copy of a copy",
    "does ocr work on photocopies",
    "ocr decimal point lost",
    "ocr degraded scan accuracy",
  ],
  tags: ["OCR accuracy", "photocopies", "degraded scans", "Tesseract"],
  cluster: "ai-doc",
  faq: [
    {
      question: "Can OCR read a photocopy of a photocopy?",
      answer:
        "Body text, mostly, for a copy or two. In our software model of a copier, Tesseract 5.5.2 read 99.8% of body words right after one normal copy and 98.0% after two, falling to 55.2% by the sixth copy. Small marks went first: 7 point fine print dropped from 98.0% to 0.4% after two copies, and amounts lost their commas and decimal points.",
    },
    {
      question: "Why do OCR amounts go wrong on photocopies?",
      answer:
        "The commas and decimal points are only a few pixels, and a copier decides black or white for each pixel. On a normal setting, after two copies only 3 of 1,920 amounts read exactly right even though 98.4% still had all their digits. Tesseract returned 6,575.35 as 6.575 35, which a parser could turn into a different number.",
    },
    {
      question: "Is a dark photocopy safer for OCR than a light one?",
      answer:
        "Not after the first copy or two. A dark copier kept amounts readable longer, with 98.9% exact after one copy, but by the fourth copy it had produced 127 well-formed wrong amounts across 1,920, for example 88,559.01 read as 68,559.01. A light copier lost the body text by the fourth copy, which is easier to notice.",
    },
    {
      question: "How many photocopy generations can OCR handle?",
      answer:
        "It depends on the copier, so we cannot give a rule. In our model, the normal setting kept body text above 80% through the fourth copy but lost amount punctuation by the second, and the light setting failed by the fourth. A real copier will differ, and we did not test one.",
    },
    {
      question: "What should I do when a borrower sends a copy of a copy?",
      answer:
        "Ask for the original or a fresh scan of it. Our numbers suggest treating amounts without their commas and decimal points as unread, being wary of a page whose body reads well while its fine print is empty, and using arithmetic checks on amounts. A copy also has no file to inspect for edits.",
    },
    {
      question: "Did you test a real photocopier?",
      answer:
        "No. We wrote a software model of a copier: blur, a black or white threshold, toner dropout, specks and a rescan, repeated up to 10 times at three settings. The pages are generated and the script is published, so the absolute numbers depend on our choices and should be read as a pattern.",
    },
  ],
}

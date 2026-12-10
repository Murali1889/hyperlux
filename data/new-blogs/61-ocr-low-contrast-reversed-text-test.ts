import type { BlogPost } from "@/types/resources"
import { nupuraUghade } from "../authors"

export const blog61: BlogPost = {
  id: "new-61",
  title: "Low Contrast and Reversed Text: What OCR Can Still Read",
  slug: "ocr-low-contrast-reversed-text-test",
  excerpt:
    "50 generated form panels at 41 color and polarity settings, read with Tesseract 5.5.2. Contrast ratio was not the cliff: clean colored text read about 100% down to 1.5. Light noise on a mid-tone background cost up to 25 points of amounts, a reversed header band on a normal page went unread, and the usual adaptive threshold fix wrecked light-on-dark. Method, data and script.",
  description:
    "Gray, colored and white-on-dark form panels at set contrast ratios, read with Tesseract 5.5.2: what breaks, what inverting fixes and what it ruins.",
  metaTag: "White Text on a Dark Background: OCR Tested by Contrast",
  summary:
    "A Python script rendered 50 generated form panels (header row, six label and amount rows) at 41 settings: gray text on white, white text on gray, darker and lighter colored text at WCAG contrast ratios from 1.5 to 12, and a normal page with a reversed header band. Tesseract 5.5.2 read each as it was, after a polarity fix, and after adaptive thresholding. With no noise, colored text read about 100% right down to a ratio of 1.5 in both polarities. With light noise and JPEG compression added, amounts on colored backgrounds read 74.7% to 88.3% right as is, against 94.5% to 99.3% on white or gray, and adaptive thresholding lifted dark-on-color to 99% to 100% while taking light-on-dark to near zero. A reversed header band on a normal page was read 0% to 2% of the time as is and after a whole-page invert, and 0% to 88% after inverting only the band, depending on its contrast. Our own baseline on generated panels, not a vendor benchmark and not a DocsAPI result.",
  content: `
<p>Contrast ratio is not what stopped Tesseract in our test. Colored text on a colored background read about 100% right down to a WCAG contrast ratio of 1.5, in both directions, as long as the image was clean. What broke it was a smaller list: a little noise on a mid-tone background, a reversed header band on an otherwise normal page, and a popular fix that helps one of those and ruins the other.</p>

<p>We went looking for this because our <a href="/resources/blogs/ocr-stamps-watermarks-highlighter">stamps, watermarks and highlighter test</a> found that dark text on gray or colored backgrounds was not the problem, and said in its limits that we had not tested gray text, colored text on colored backgrounds or reversed text. Those are the cases where people expect trouble, and the cases that show up on real forms: shaded header rows, white-on-blue titles, gray fine print, a colored box around a balance. This is that test, on generated panels with Tesseract 5.5.2.</p>

<h2>What we rendered</h2>

<p>Each panel is 1400 by 560 pixels: a header row of three uppercase words, then six rows with a two word label on the left and a dollar amount with a thousands comma and two decimals on the right. All text is random and drawn in 30 point Arial. Fifty panels per setting came from two seeds of 25, so each setting has 150 header words, 600 label words and 300 amounts. A word counts only on an exact match, and an amount only if comma and decimal point are right too.</p>

<p>The settings, 41 in all:</p>

<ul>
  <li>Gray text on white, from black to gray 200 (contrast ratio 21 down to 1.7), and white text on a gray or black background, from background 0 to 160 (ratio 21 down to 2.6).</li>
  <li>Colored text on a colored background at target WCAG contrast ratios of 1.5, 2, 3, 4.5, 7 and 12, once with the text darker than the background and once lighter. The hues are random. A search adjusts the text color until the ratio is within 4% of the target.</li>
  <li>The same colored panels with no noise and no JPEG, as a control.</li>
  <li>A normal page, black text on white, whose header row is a reversed band at ratios of 2, 3, 4.5, 7 and 12.</li>
</ul>

<p>Except for the control, every image got light Gaussian noise (a standard deviation of 2 gray levels) and JPEG compression at quality 92, which is gentle. Each was read in single block mode as it was, and again after a fix. The fixes are described where they matter.</p>

<figure>
  <img src="/images/contrast-polarity-sample.jpg" alt="Four generated form panels: white text on mid gray, dark text on green, light magenta text on a very dark blue, and a normal white page with a reversed dark header band" width="1100" height="1256" loading="lazy" />
  <figcaption>Four of the 41 settings, cropped to the top of each panel. The last one is a normal page with a reversed header band.</figcaption>
</figure>

<h2>Contrast ratio was almost irrelevant on clean images</h2>

<p>Start with the control, because it surprised us. No noise, no JPEG, text and background at a contrast ratio between 1.5 and 12:</p>

<table>
  <thead><tr><th>Contrast ratio</th><th>Darker text, amounts right</th><th>Lighter text, amounts right</th></tr></thead>
  <tbody>
    <tr><td>1.5</td><td>100.0%</td><td>100.0%</td></tr>
    <tr><td>2</td><td>99.7%</td><td>100.0%</td></tr>
    <tr><td>3</td><td>99.7%</td><td>99.7%</td></tr>
    <tr><td>4.5</td><td>100.0%</td><td>100.0%</td></tr>
    <tr><td>7</td><td>100.0%</td><td>100.0%</td></tr>
    <tr><td>12</td><td>100.0%</td><td>100.0%</td></tr>
  </tbody>
</table>

<p>Ratio 1.5 is far below the 4.5 that accessibility guidelines ask for in body text, and Tesseract read it like black on white. Light text on a dark colored background was no worse than dark text on a light one. Label words read 100% and header words 99.3% to 100% in every clean row. On clean generated panels, in this font at this size, we could not find a contrast ratio that mattered.</p>

<p>That is the opposite of what the usual advice implies, and we would not read it as "low contrast is fine". The panels are clean, the text is large and plain, and nothing sits behind it. The next table says what happens when we add the smallest amount of real-world mess.</p>

<h2>Add light noise and colored backgrounds start to cost you</h2>

<p>The same colored panels again, this time with the noise and JPEG step that every other setting had. Amounts right, as read, no fix:</p>

<table>
  <thead><tr><th>Contrast ratio</th><th>Darker text, clean</th><th>Darker text, noisy</th><th>Lighter text, clean</th><th>Lighter text, noisy</th></tr></thead>
  <tbody>
    <tr><td>1.5</td><td>100.0%</td><td>78.7%</td><td>100.0%</td><td>74.7%</td></tr>
    <tr><td>2</td><td>99.7%</td><td>83.3%</td><td>100.0%</td><td>81.3%</td></tr>
    <tr><td>3</td><td>99.7%</td><td>85.3%</td><td>99.7%</td><td>84.3%</td></tr>
    <tr><td>4.5</td><td>100.0%</td><td>85.0%</td><td>100.0%</td><td>84.0%</td></tr>
    <tr><td>7</td><td>100.0%</td><td>85.7%</td><td>100.0%</td><td>83.7%</td></tr>
    <tr><td>12</td><td>100.0%</td><td>88.3%</td><td>100.0%</td><td>87.7%</td></tr>
  </tbody>
</table>

<p>With the noise on, amounts fell by 12 to 25 points, and they fell at every ratio, including 12. Raising the contrast ratio helped a little (74.7% to 87.7% for lighter text) but did not bring them back. A gray or white background took the same noise far better. Gray text on white read 95.0% to 99.3% of amounts right down to a ratio of 1.7, and white text on gray read 96.0% to 98.3% down to 2.6. Header words on the noisy colored panels read 70.7% to 89.3%, against 96.0% to 100% on white or gray.</p>

<p>We did not take the failures apart character by character. An amount counts only when the comma and decimal point are right, and those are the smallest marks on the panel, so we suspect they go first, as they did in our <a href="/resources/blogs/photocopy-of-a-photocopy-ocr-accuracy">photocopy test</a>, where we saw it happen. In this test we only know the amount count dropped, and that the same noise did much less damage on white. We also do not know whether a different noise level or compression setting would change the gap. A quick check on 40 panels at a ratio of 7 gave 100% amounts clean, 85.4% with noise alone and 84.2% with noise and JPEG, so the noise, not the compression, is where the loss came from.</p>

<h2>Reversed text: fine when the page is reversed, lost when only part of it is</h2>

<p>White text on a dark background is the case the forum threads we found argue about, with some users reporting that Tesseract 4 stopped reading white text on a colored background that an older version read. Our test is on 5.5.2 only, so it cannot say about any other version. On this one:</p>

<ul>
  <li>Light text on a dark background was read as well as dark text on a light one, with no fix at all. White on gray 130 (ratio 3.8) read 96.0% of header words and 96.7% of amounts. White on black read 100% of header words and 98.3% of amounts.</li>
  <li>A polarity fix, which finds the background from the image border and inverts if it is dark, changed those figures by a point or two either way. It did not matter when the whole page was reversed.</li>
</ul>

<p>The problem is a page with both. Our mixed panel is a normal black-on-white page whose header row is a reversed band. Header words read right: 0% at ratios of 2, 3, 4.5 and 7 and 2.0% at 12. The body underneath read 100% of its labels and 98.3% to 99.0% of its amounts. In other words, the page read perfectly except for the part that was reversed.</p>

<p>We tried the obvious fix, inverting the whole page so the band becomes dark on light. It did nothing for the header (0% at every ratio) and the body, now reversed, still read 100%. The engine seems to choose one polarity for the page and read it, and a region the other way round is dropped. One forum thread we found makes the same complaint, that no whole-image fix helped a page with mixed polarity, though we only know it for this engine and these panels.</p>

<p>Inverting only the band worked, up to a point. Our band fix finds runs of rows that are much darker than the page and inverts just those:</p>

<table>
  <thead><tr><th>Band contrast ratio</th><th>Header read as is</th><th>After whole-page invert</th><th>After inverting only the band</th></tr></thead>
  <tbody>
    <tr><td>2</td><td>0.0%</td><td>0.0%</td><td>0.0%</td></tr>
    <tr><td>3</td><td>0.0%</td><td>0.0%</td><td>17.3%</td></tr>
    <tr><td>4.5</td><td>0.0%</td><td>0.0%</td><td>64.0%</td></tr>
    <tr><td>7</td><td>0.0%</td><td>0.0%</td><td>83.3%</td></tr>
    <tr><td>12</td><td>2.0%</td><td>0.0%</td><td>88.0%</td></tr>
  </tbody>
</table>

<p>Header words are 150 per row. The band fix never reached 100%, and it did almost nothing below a ratio of 3 even though that same ratio read perfectly when the whole page was colored. We did not investigate why. One reason we can think of is that a band at low contrast is read relative to a white page, and the page, not the band, sets the threshold, but we did not test that. The practical point is that the header row, the one with the column names, is the part of a shaded or reversed table most likely to be lost, and the body gives no hint it happened.</p>

<h2>The standard fix helps one case and ruins the other</h2>

<p>Adaptive thresholding, which sets a local black or white cutoff for each patch of the image, is the first thing most guides recommend for hard backgrounds. It deserves its reputation in one place. On the noisy colored panels with darker text, it took amounts from 78.7% to 88.3% to 99.0% to 100% at every ratio. That is the biggest single improvement we saw in the test.</p>

<p>On lighter text it did the opposite. Amounts on white-on-gray panels went from about 96% to 5% or less (5.0% on black, 4.0%, 3.7%, 0.0%, 1.0% and 0.3% as the gray lightened), and amounts on lighter-text colored panels were at 0.0% to 2.0% at every ratio. We applied the same border rule afterward to flip the result, and it still read almost nothing. We did not dig into why. The only lesson we take is that one preprocessing step moved the two cases in opposite directions.</p>

<p>So the fix is not "threshold everything". It is a choice that depends on which side of the page is text, and the choice has to be made for each region. A pipeline that applies one preprocessing step to a whole form will help the panels like the first group and silently ruin the second.</p>

<h2>What we would do with a colored form</h2>

<p>These are our reading of the numbers, not rules we have tested on production forms:</p>

<ul>
  <li>Do not assume a low contrast ratio is the problem. On clean images it was not. Look for noise, compression and mid-tone backgrounds first.</li>
  <li>Do not invert the whole page when only a header is reversed. It cost nothing on the body in our test and gained nothing on the header.</li>
  <li>If a form has a shaded or reversed header, check that the header words were actually read, not only the body. In our mixed panel, the body gave no sign that the header was missing.</li>
  <li>Choose preprocessing per region type. An adaptive threshold for dark text on color, a polarity flip for light text on dark, and neither for plain black on white.</li>
  <li>Check amounts after any of this, since their commas and decimal points are the first casualties. See <a href="/resources/blogs/ocr-validation-rules-invoice-math-checks">validation rules and math checks</a> for ways to catch a bad amount.</li>
</ul>

<p>For the other preprocessing steps we measured on single scans, see <a href="/resources/blogs/ocr-image-preprocessing-what-helps-what-hurts">image preprocessing: what helps and what hurts</a>, and for fixing a bad read in general, <a href="/resources/blogs/how-to-fix-ocr-errors">how to fix OCR errors</a>.</p>

<p>For how a different kind of damage affects a form with amounts on it, see our <a href="/resources/blogs/pay-stub-ocr-accuracy-test">pay stub accuracy test</a>, and for how far to trust the engine's own confidence on a hard page, <a href="/resources/blogs/ocr-confidence-score-accuracy">OCR confidence scores</a>.</p>

<h2>What this does not show</h2>

<p>These are generated panels in one font, one size and clean layout, with no table lines, stamps or logos, and the noise is one level. A real colored form brings gradients, printed patterns, a scanner's color cast and smaller type, and our panels use flat fills. The color search is random, so a single ratio covers many hues and we have not split the results by hue. We tested one engine and one version, with its default English model, and did not test any cloud service or any model that reads the page as a whole. Our band fix and our polarity rule are simple on purpose, so a better region detector would do better than the numbers here.</p>

<p>We did not run DocsAPI on these panels. If you want to see how DocsAPI reads your own colored or hard-to-read forms, <a href="/book-demo">book a demo</a> and bring a sample. Access starts with a demo and then a free 30 day trial for qualified lenders, and pricing starts from $0.02 per page, with classification and tables included. See <a href="/pricing">pricing</a>.</p>

<h2>Run it yourself</h2>

<p>It needs Python 3.9 or later, numpy, pillow, opencv-python and Tesseract 5, and it looks for Arial at the macOS path at the top of the script. Two seeds of 25 panels with every setting and read took us a few minutes on a 10-core laptop.</p>

<pre><code>python3 contrast_test.py run out --seed 2026 --n 25
python3 contrast_test.py run out --seed 2027 --n 25
python3 contrast_test.py score out      # prints the table, writes summary.json and per_page.csv
python3 contrast_test.py sample samples # writes one example panel per family</code></pre>

<ul>
  <li><a href="/downloads/contrast-polarity-test/contrast_test.py">contrast_test.py</a>, the panel generator, the color search, the three reads, the band fix and the scorer</li>
  <li><a href="/downloads/contrast-polarity-test/per_page.csv">per_page.csv</a>, one row per page, setting and read</li>
  <li><a href="/downloads/contrast-polarity-test/summary.json">summary.json</a>, every aggregate in this post</li>
  <li><a href="/downloads/contrast-polarity-test/results_seed2026.json">results_seed2026.json</a> and <a href="/downloads/contrast-polarity-test/results_seed2027.json">results_seed2027.json</a>, the raw counts for each seed</li>
</ul>

<p>The generated images are not included, since the script rebuilds them from the seed. For the forum thread about white text on a blue background that prompted part of this, see the <a href="https://groups.google.com/g/tesseract-ocr/c/twfsSAg4Li8">Tesseract user group discussion</a>.</p>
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
  primary_keyword: "ocr white text on dark background",
  secondary_keywords: [
    "ocr low contrast text",
    "ocr colored background",
    "tesseract inverted text",
    "ocr contrast ratio accuracy",
    "ocr reversed header",
    "adaptive threshold ocr",
  ],
  tags: ["OCR accuracy", "contrast", "reversed text", "Tesseract", "preprocessing"],
  cluster: "ai-doc",
  faq: [
    {
      question: "Can OCR read white text on a dark background?",
      answer:
        "Tesseract 5.5.2 did, when the whole page was reversed. White on gray 130 (contrast ratio 3.8) read 96.0% of header words and 96.7% of amounts right with no fix, and white on black read 100% of header words and 98.3% of amounts. A page with only a reversed header band was a different story: the header was read 0% to 2% of the time as is.",
    },
    {
      question: "What contrast ratio does OCR need?",
      answer:
        "On clean generated images, we found no ratio that mattered between 1.5 and 12: colored text read about 100% right in both directions. With light noise added, amounts on colored backgrounds fell to 74.7% to 88.3% at every ratio, so noise on a mid-tone background cost more than a low ratio did.",
    },
    {
      question: "Should I invert the image before OCR?",
      answer:
        "Only the parts that are reversed. Inverting a whole page did not help a reversed header band (0% at every ratio) and changed nothing on a body that was already read well. Inverting only the band recovered 17.3% of header words at ratio 3, 64.0% at 4.5 and 88.0% at 12.",
    },
    {
      question: "Does adaptive thresholding improve OCR on colored backgrounds?",
      answer:
        "For darker text on a noisy colored background, yes: amounts went from 78.7% to 88.3% right to 99.0% to 100%. For lighter text it was close to ruinous, with amounts at 0% to 5%, because the step treats dark pixels as text. It has to be applied per region, after deciding which side is the text.",
    },
    {
      question: "Why does OCR miss the header row of a shaded table?",
      answer:
        "In our mixed panel, a reversed band at the top of a normal page was read 0% to 2% of the time while the body read 100% of its labels. Tesseract appears to choose one polarity for the page. We did not test why, or test any other engine.",
    },
    {
      question: "Is this test based on real forms?",
      answer:
        "No. The panels are generated, in one font and size, with flat color fills and one noise level. They show how one engine behaves under controlled changes. Real forms add gradients, patterns and scanner color casts, so treat the numbers as a pattern and rerun the script on your own samples.",
    },
  ],
}

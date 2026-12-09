import type { BlogPost } from "@/types/resources"
import { nupuraUghade } from "../authors"

export const blog58: BlogPost = {
  id: "new-58",
  title: "Phone Photo vs Scan vs Screenshot: OCR Accuracy Tested",
  slug: "phone-photo-vs-scan-ocr-accuracy",
  excerpt:
    "960 generated pay stubs, six ways to upload them, three ways to read each. Scans and desktop screenshots read 99.9% right untouched. A good phone photo went from 67.9% to 97.0% once the page was found and flattened. A rough photo stayed near 55%. Method, data and script.",
  description:
    "960 generated pay stubs uploaded as scans, screenshots and phone photos, read with Tesseract 5.5.2: what each upload costs in accuracy and what fixes it.",
  metaTag: "Phone Photo vs Scan vs Screenshot: What OCR Can Read",
  summary:
    "A Python harness turned 960 generated pay stubs (2 seeds of 480) into six upload types: flat scan, desktop screenshot, messaging-app screenshot, good phone photo, rough phone photo and a photo of a monitor. Each was read three ways with Tesseract 5.5.2: untouched, with a small deskew, and after finding the page outline and flattening it. Scans and desktop screenshots read 99.9% of fields right untouched. A good phone photo read 67.9% right untouched, 94.8% after deskew and 97.0% after flattening. A messaging-app screenshot went from 91.4% to 99.5% once enlarged. A rough photo reached only 55.5% and a photo of a monitor 76.8%. Format, arithmetic and confidence checks caught 492 of 496 wrong values on rough photos, but flagged 50.9% of the correct ones. Our own baseline on generated pages, not a vendor benchmark and not a DocsAPI result.",
  content: `
<p>A scan or a desktop screenshot of a pay stub is as readable as the original. A phone photo is readable only if the page is found and flattened first. In our test of 960 generated pay stubs, Tesseract 5.5.2 read 100.0% of the fields right on flat scans and 99.9% on desktop screenshots with no help. The same engine read only 67.9% of the fields right on a good phone photo, and after we found the page outline and corrected the perspective it read 97.0% right. A rough phone photo (strong angle, glare, a shadow band, blur) reached only 55.5% even after correction, and a photo of a monitor reached 76.8%.</p>

<p>The checks still work after correction. Format, arithmetic and confidence checks together flagged 492 of the 496 wrong values on flattened rough photos. They also flagged 50.9% of the correct ones, so at that point the page is better sent back than reviewed. This post gives the numbers for all six upload types, what fixed each one, where nothing did, and the script and data so you can rerun it. Everything here is our own baseline on generated pages. It is not a vendor benchmark and not a DocsAPI result.</p>

<h2>The short answer</h2>

<p>Share of fields read exactly right, 2,240 fields per cell (2 seeds, 80 stubs each, 14 fields per stub on average), by upload type and by how the image was read:</p>

<table>
  <thead><tr><th>Upload type</th><th>Untouched</th><th>Deskew only</th><th>Page found and flattened</th></tr></thead>
  <tbody>
    <tr><td>Flat scan (200 DPI)</td><td>100.0%</td><td>100.0%</td><td>99.9%</td></tr>
    <tr><td>Desktop screenshot</td><td>99.9%</td><td>99.9%</td><td>99.7%</td></tr>
    <tr><td>Messaging-app screenshot</td><td>91.4%</td><td>91.4%</td><td>99.5%</td></tr>
    <tr><td>Good phone photo</td><td>67.9%</td><td>94.8%</td><td>97.0%</td></tr>
    <tr><td>Rough phone photo</td><td>18.3%</td><td>37.7%</td><td>55.5%</td></tr>
    <tr><td>Photo of a monitor</td><td>22.0%</td><td>38.5%</td><td>76.8%</td></tr>
  </tbody>
</table>

<p>Three things stand out. First, flat inputs need nothing: the cleanup step is not free, and on the scans and desktop screenshots it made 2 and 4 more values wrong than reading them untouched. Second, the gap between a good photo and a scan is mostly geometry. Straightening the page recovered 29.1 points of the 32.1 points a good photo lost. Third, some photos are past saving. On the rough photos only 4 of 160 stubs came out with every field right, even after flattening.</p>

<p>The untouched column is not a verdict on Tesseract alone. It is Tesseract plus our simple field extractor, which groups words into rows by their vertical position. A tilted or foreshortened page breaks that grouping, and that explains much of the untouched photo result. A real extraction engine does its own layout analysis. Read the untouched numbers as what a pipeline with no page correction gets.</p>

<h2>What we tested</h2>

<p>We reused the pay stub harness from our <a href="/resources/blogs/pay-stub-ocr-accuracy-test">pay stub OCR accuracy test</a>: four layouts (a plain biweekly stub, a semi-monthly stub with parenthesized deductions, a weekly hourly stub with overtime lines, and a monthly stub with eight deductions), a generator that knows every value, Tesseract 5.5.2, a field extractor, ten checks and a scorer. Only the image step changed. Each stub was rendered at 200 DPI, 1,700 by 2,200 pixels, then turned into one of six uploads.</p>

<p>We generated 20 stubs per layout per upload type, which is 480 stubs per seed, and ran two seeds (2026 and 2027): 960 stubs in all, and each was read three ways, so 2,880 reads. The pages are generated, with made-up names and numbers. The six uploads are:</p>

<table>
  <thead><tr><th>Upload type</th><th>How we made it</th></tr></thead>
  <tbody>
    <tr><td>Flat scan</td><td>The 200 DPI render as is, PNG. Stands in for a flatbed scan or a PDF page rendered to an image.</td></tr>
    <tr><td>Desktop screenshot</td><td>The page at 1,200 pixels wide (about 141 DPI), cropped to the page, PNG.</td></tr>
    <tr><td>Messaging-app screenshot</td><td>The page shrunk to 800 pixels wide (about 94 DPI) and saved as JPEG quality 70, as a chat app often does to a forwarded image.</td></tr>
    <tr><td>Good phone photo</td><td>Page about 1,600 pixels wide (about 188 DPI) on a dark desk in a 2,000 by 2,600 frame. Top edge pulled in 15 to 30 pixels with the corners jittered up to 15 pixels, tilt up to 2 degrees, 12% shading across the frame, blur of 1.0 pixel, light noise, JPEG quality 88.</td></tr>
    <tr><td>Rough phone photo</td><td>Page about 1,280 pixels wide (about 151 DPI). Top edge pulled in 45 to 90 pixels with the corners jittered up to 45 pixels, tilt up to 6 degrees, a 5 to 9 pixel curl, 35% shading, a soft shadow band that darkens part of the page by up to 30%, one glare hot spot about 180 pixels across, blur of 1.4 pixels, noise, JPEG quality 68.</td></tr>
    <tr><td>Photo of a monitor</td><td>The 141 DPI page on a dark viewer background, with a pixel grid (two of every three columns darkened by 6% and 12%, every third row by 4%) and a bezel, photographed at about 82% of its on-screen size so that resampling produces moire, with a tilt up to 3 degrees, a wide glare patch, blur of 0.9 pixels, noise and JPEG quality 80.</td></tr>
  </tbody>
</table>

<figure>
  <img src="/images/capture-upload-types-sample.jpg" alt="Six generated pay stub uploads: a flat scan, a desktop screenshot, a messaging-app screenshot, a good phone photo on a desk, a rough phone photo with a glare spot and a shadow band, and a photo of a monitor with a bezel and glare" width="1500" height="774" loading="lazy" />
  <figcaption>One generated example of each upload type from seed 2026. The first three are cropped to the top of the page.</figcaption>
</figure>

<p>We did not test a native PDF. A PDF downloaded from a payroll portal has a text layer, so there is nothing to misread, and the OCR error rate is zero by construction. That is also its weakness for a lender: the same text layer can be edited, which our <a href="/resources/blogs/detect-edited-bank-statement-pdf">test of edited bank statement PDFs</a> looks at.</p>

<p>The three ways of reading each image were:</p>

<ul>
  <li><strong>Untouched:</strong> Tesseract on the image exactly as uploaded.</li>
  <li><strong>Deskew only:</strong> estimate a small tilt of up to 4 degrees and rotate the page. This is what our earlier tests did.</li>
  <li><strong>Found and flattened:</strong> find the page outline, correct the perspective to a flat 1,700 by 2,200 page, divide out the uneven lighting, then deskew. The outline comes from a brightness threshold (Otsu) and the largest bright region with four corners.</li>
</ul>

<p>Fields, status, checks and confidence are the same as before. A field is right when the extracted value equals the truth, wrong when a value was read and differs, and missing when the extractor found nothing. Confidence of a field is the lowest Tesseract word score among the words that make it up.</p>

<h2>Scans and desktop screenshots: nothing to fix</h2>

<p>On the flat scans no field was wrong or missing when read untouched or with deskew, and flattening produced 2 wrong values out of 2,240. On desktop screenshots, 2 values out of 2,240 were wrong untouched and with deskew, and 6 were wrong after flattening. In the stub counts, 158 of 160 desktop screenshots had every field right untouched, against 154 of 160 after flattening.</p>

<p>That is the first useful finding for a team building an intake step. Cleanup on a page that is already clean is a small net loss in our data. We saw the same thing in our <a href="/resources/blogs/ocr-image-preprocessing-what-helps-what-hurts">preprocessing test</a>, where steps that fixed one problem broke pages that needed nothing. We did not trace the 6 wrong values to one step. The lighting normalization and the cubic resampling are both candidates.</p>

<p>Both of these inputs also carry a baseline of false alarms from the checks, which is worth knowing before reading the later tables. On flat scans the checks and the confidence cutoff together flagged 5.6% of the correct values (125 of 2,240 untouched). That is the floor for these stubs: a few correct values get flagged even on a clean page.</p>

<h2>Messaging-app screenshots: the cost is size, and enlarging fixes it</h2>

<p>The forwarded screenshot, shrunk to about 94 DPI and re-saved as a JPEG, read 91.4% of fields right untouched (90.9% and 91.9% in the two seeds). Of 2,240 fields, 112 were wrong and 81 were missing. After the page was found and enlarged to the standard page size, 99.5% were right (99.1% and 99.8%), with 12 wrong and none missing.</p>

<p>Deskew did nothing here, because there was no tilt to correct. The step that helped was the one that took the 800 pixel image up to 1,700 pixels. Our guess is that the enlargement does the work: it matches the result in the preprocessing post, where a 2x enlargement took text with 6 pixel letters from 22.9% error to 0.4%. We did not run the enlargement alone on these images, so treat the cause as likely and not proven.</p>

<p>There is a second cost on the untouched read. The checks and the confidence cutoff of 90 together flagged 50.9% of the correct values (1,041 of 2,047) on these small JPEG pages, against 7.9% after enlargement, and the cutoff alone accounted for 1,001 of those flags. Low-resolution text seems to produce low Tesseract scores even when the reading is right. A review queue driven by confidence alone would fill with correct values from forwarded screenshots.</p>

<h2>Good phone photos: the page has to be found first</h2>

<p>The good phone photo is the case most intake teams care about, and it is where the three reads differ most. Untouched, 67.9% of the fields were right (65.5% and 70.3% in the two seeds). With a small deskew, 94.8% (94.9% and 94.7%). After finding the page outline and flattening it, 97.0% (97.3% and 96.7%).</p>

<table>
  <thead><tr><th>Good phone photo, 2,240 fields</th><th>Right</th><th>Wrong</th><th>Missing</th><th>Stubs with every field right (of 160)</th></tr></thead>
  <tbody>
    <tr><td>Untouched</td><td>67.9%</td><td>341</td><td>379</td><td>50</td></tr>
    <tr><td>Deskew only</td><td>94.8%</td><td>60</td><td>56</td><td>115</td></tr>
    <tr><td>Found and flattened</td><td>97.0%</td><td>39</td><td>28</td><td>125</td></tr>
  </tbody>
</table>

<p>A tilt of up to 2 degrees and a slight keystone were enough to turn 720 of the 2,240 fields into wrong or missing values when read untouched. A rotation alone, which changes neither sharpness nor lighting, recovered 604 of those 720, so most of the untouched loss looks like geometry in our row-based extractor and not characters the engine could not read. Once the page was flat, what was left was small. Of the 39 wrong values after flattening, 23 were not valid amounts or dates at all and 9 had the same digits with different punctuation.</p>

<p>The errors were not spread evenly across the stub. After flattening, the hourly stub's small fields failed most often:</p>

<table>
  <thead><tr><th>Field group (flattened good photo)</th><th>Fields</th><th>Wrong</th><th>Missing</th></tr></thead>
  <tbody>
    <tr><td>Dates (period start, end, pay date)</td><td>480</td><td>1.2%</td><td>0.0%</td></tr>
    <tr><td>Gross, net and line amounts</td><td>400</td><td>1.8%</td><td>0.0%</td></tr>
    <tr><td>Year to date gross</td><td>160</td><td>0.6%</td><td>0.0%</td></tr>
    <tr><td>Deductions</td><td>1,040</td><td>1.3%</td><td>1.2%</td></tr>
    <tr><td>Hours (regular and overtime)</td><td>80</td><td>8.8%</td><td>10.0%</td></tr>
    <tr><td>Hourly rates</td><td>80</td><td>5.0%</td><td>10.0%</td></tr>
  </tbody>
</table>

<p>Hours and rates are small numbers in a crowded line, and they sit on the hourly layout only, so 80 fields each is a small sample. We would not put a precise number on it. What we would say is the same as in the pay stub test: the small fields go first. The <a href="/resources/blogs/pay-stub-ocr-accuracy-test">pay stub test</a> found overtime hours wrong 13.0% and 13.9% of the time in its two runs.</p>

<h2>Rough phone photos: flattening helps, then runs out</h2>

<p>The rough photo is a bad but plausible shot: a steep angle, a curled page, an uneven shadow, a glare spot and some blur at about 151 DPI. Untouched, only 18.3% of the fields were right. Deskew raised that to 37.7%, and flattening to 55.5% (61.6% in seed 2026 and 49.5% in seed 2027). Of 2,240 fields after flattening, 496 were wrong and 500 were missing.</p>

<p>Page detection was not the problem. The outline was found in all 160 rough photos and the median corner error was 0.28% and 0.30% of the page width in the two seeds. A few outlines were off, though: the corners landed within 2% of the true ones in 93.8% of the rough photos in seed 2026 and 85.0% in seed 2027. Most of the remaining loss is probably in the pixels, since glare washes out the text under it, blur at 151 DPI softens strokes and the shadow band drops contrast. We did not test which of those costs the most.</p>

<p>Which fields failed tells the same story. After flattening, deductions were wrong 30.2% of the time and missing 21.2%, hours were wrong 36.2% and missing 50.0%, and even dates were wrong 17.1% and missing 14.8%. The wrong values were mostly garbage and not near-misses: of 496, 201 were not a valid amount or date, 146 changed only the punctuation, 109 had a digit substituted, 33 dropped or added a digit and 7 were the value of a neighbouring cell.</p>

<p>Only 4 of 160 rough photo stubs had every field right after flattening. This is the case where our test says to stop trying to read the image. Whether your own users' photos look like these depends on your users, so measure a sample of real uploads before you settle on a rule.</p>

<h2>Photos of a monitor: the page has to be found inside the screen</h2>

<p>A photo of a screen adds a pixel grid, moire and a bezel. Untouched, 22.0% of the fields were right. After deskew, 38.5%. After the page was found and flattened, 76.8% (79.1% and 74.6%). That leaves 279 wrong and 240 missing values in 2,240, and 38 of 160 stubs with every field right, against 125 for the good phone photo.</p>

<p>The first version of our page finder failed on these. A single brightness threshold picks out the whole screen, not the page inside it, and the page is a nested rectangle. On a 72 stub smoke run (seed 1), the finder found the right corners on none of the monitor photos. We then added a rule: if a second threshold inside the bright region gives a clean four-sided area of at least half the size that is clearly brighter, use it. With that rule the outline was found within 2% of the true corners on all 160 monitor photos in the full run. We added the rule after seeing those failures, so the monitor result tells you what a finder with that rule achieves, and it is the one result in this post where the method was adjusted to the data.</p>

<p>The remaining errors skew toward unreadable values: 180 of the 279 wrong values were not valid amounts or dates, 51 changed only punctuation, 19 substituted a digit, 19 dropped or added one and 10 were a neighbouring cell's value. By field group, hours and rates were missing 41.2% of the time and deductions were wrong 16.6% and missing 12.7%.</p>

<h2>Page detection by upload type</h2>

<table>
  <thead><tr><th>Upload type (80 stubs per seed)</th><th>Four-corner outline found</th><th>Corners within 2% of true</th><th>Median corner error</th></tr></thead>
  <tbody>
    <tr><td>Flat scan</td><td>100%</td><td>100%</td><td>0.05%</td></tr>
    <tr><td>Desktop screenshot</td><td>100%</td><td>100%</td><td>0.07%</td></tr>
    <tr><td>Messaging-app screenshot</td><td>100%</td><td>100%</td><td>0.11%</td></tr>
    <tr><td>Good phone photo</td><td>100%</td><td>100%</td><td>0.19%</td></tr>
    <tr><td>Rough phone photo</td><td>100%</td><td>93.8% and 85.0%</td><td>0.28% and 0.30%</td></tr>
    <tr><td>Photo of a monitor</td><td>100%</td><td>100%</td><td>0.18% and 0.20%</td></tr>
  </tbody>
</table>

<p>Corner error is the mean distance between the found and true corners as a share of the page width. These are generated photos with a clear contrast between page and background, a dark desk or a dark viewer. A page on a white table, a cluttered desk or a hand holding it makes outline finding harder, and we did not simulate any of that.</p>

<h2>Do the checks still work on photos?</h2>

<p>The checks are the same ten as in the pay stub test (format, date order, net below gross, gross minus deductions equals net, hours times rate, FICA percentages, year to date), plus the confidence cutoff of 90. Counts are pooled over both seeds.</p>

<table>
  <thead><tr><th>After flattening</th><th>Wrong values</th><th>Caught by the ten checks</th><th>Caught by confidence under 90</th><th>Caught by either</th><th>Missed by both</th><th>Correct values flagged by either</th></tr></thead>
  <tbody>
    <tr><td>Messaging-app screenshot</td><td>12</td><td>12</td><td>8</td><td>12</td><td>0</td><td>7.9%</td></tr>
    <tr><td>Good phone photo</td><td>39</td><td>37</td><td>35</td><td>38</td><td>1</td><td>7.8%</td></tr>
    <tr><td>Rough phone photo</td><td>496</td><td>420</td><td>461</td><td>492</td><td>4</td><td>50.9%</td></tr>
    <tr><td>Photo of a monitor</td><td>279</td><td>258</td><td>211</td><td>267</td><td>12</td><td>24.5%</td></tr>
  </tbody>
</table>

<p>Combined, the checks and the cutoff caught 97.4% of the wrong values on good photos (38 of 39, 95% interval 86.8% to 99.5%), 99.2% on rough photos (492 of 496, 97.9% to 99.7%) and 95.7% on monitor photos (267 of 279, 92.6% to 97.5%). The sample of 39 is small, so the good-photo interval is wide. On rough photos the checks alone caught 84.7% and the confidence cutoff alone 92.9%. On monitor photos it was the other way round, 92.5% and 75.6%. Neither signal is enough alone. Our <a href="/resources/blogs/ocr-confidence-score-accuracy">confidence score test</a> looks at how the cutoff trades catch rate against review cost.</p>

<p>The cost sits in the last column. On rough photos the checks and cutoff flagged 633 of 1,244 correct values, 50.9%. A reviewer would look at about every other correct value to find the wrong ones. With a 99.2% catch rate that is safe, but expensive, and it is the numeric reason to send those uploads back.</p>

<p>On untouched reads the picture is worse for a different reason. On the untouched good photos, 193 of 341 wrong values (56.6%, 95% interval 51.3% to 61.8%) were caught by neither the checks nor the cutoff. A likely reason is that a value read from the wrong place can still look like a valid amount, and we did not break the untouched errors down further. After flattening, the count dropped to 1 of 39. That is the practical case for page correction before extraction: checks are only as good as the extraction they are checking. Our <a href="/resources/blogs/ocr-validation-rules-invoice-math-checks">invoice checks test</a> compares the same kind of checks with a confidence cutoff on invoices.</p>

<h2>What this suggests for an upload policy</h2>

<p>This is our reading of the numbers, not a rule that fits every lender, and it rests on generated pages. With that said:</p>

<table>
  <thead><tr><th>Upload</th><th>Fields right</th><th>Stubs with every field right (of 160)</th><th>What the numbers support</th></tr></thead>
  <tbody>
    <tr><td>Flat scan</td><td>100.0%</td><td>160 untouched</td><td>Accept. Skip the cleanup</td></tr>
    <tr><td>Desktop screenshot</td><td>99.9%</td><td>158 untouched</td><td>Accept. Skip the cleanup</td></tr>
    <tr><td>Messaging-app screenshot</td><td>91.4% untouched, 99.5% enlarged</td><td>55 untouched, 153 enlarged</td><td>Accept and enlarge before reading. Do not drive review from confidence alone</td></tr>
    <tr><td>Good phone photo</td><td>97.0% flattened</td><td>125 flattened</td><td>Accept with page detection and the checks, and route flagged values to review</td></tr>
    <tr><td>Rough phone photo</td><td>55.5% flattened</td><td>4 flattened</td><td>Ask for a re-upload</td></tr>
    <tr><td>Photo of a monitor</td><td>76.8% flattened</td><td>38 flattened</td><td>Ask for a re-upload, or for the original file</td></tr>
  </tbody>
</table>

<p>A screenshot or a photo also has no PDF text layer or file history to inspect. If you rely on those signals to spot an edited document, a photo gives them up, and the <a href="/resources/blogs/document-fraud-detection-api">document fraud detection</a> signals that remain are mostly in the pixels. OCR accuracy is a separate question from whether a document is genuine, and nothing in this test addresses forgery.</p>

<p>To decide where your own cutoff sits, use the stub counts and the flagged-correct rate, not the percentage of fields alone. A 97% field rate sounds high until you see that 35 of 160 good-photo stubs still had at least one wrong or missing value. For income documents one wrong figure is usually one too many, which is why the review queue and the checks matter more than the headline rate. Our <a href="/resources/blogs/pay-stub-income-verification-ocr">pay stub income verification guide</a> and the <a href="/resources/blogs/bank-statement-ocr-errors-balance-check">bank statement balance check</a> cover the downstream check for those two documents.</p>

<h2>Limits of this test</h2>

<ul>
  <li><strong>Generated pages, simulated photos.</strong> The pay stubs are generated and the photos are image transforms of them, not shots taken with a phone. Real photos have effects we did not model: finger shadows, a page edge out of frame, a lens that bends straight lines, auto-exposure, focus hunting, paper that reflects unevenly, a folded or stapled page.</li>
  <li><strong>One engine, one extractor.</strong> We used Tesseract 5.5.2 with a simple row-based field extractor. A neural engine, or one that does its own layout analysis, will not lose rows on a tilted page the way ours did, so the untouched numbers should not be read as a ranking of engines.</li>
  <li><strong>The page finder is simple.</strong> It is a brightness threshold plus one nested-region rule, which we added after the monitor photos failed on a smoke run. It would struggle on a page on a white table. The settings were chosen on seed 1 and not retuned on seeds 2026 and 2027.</li>
  <li><strong>The parameters are ours.</strong> We picked the angle, blur, glare and compression of the six uploads, and we softened the rough photo's blur, glare and shading after a smoke run on seed 1 to keep it a plausible bad photo. A different definition of a rough photo gives a different number. The table of settings above is the full list, so you can change them.</li>
  <li><strong>The enlargement effect is untested alone.</strong> We read the messaging-app gain as an enlargement effect, but we did not run enlargement on its own.</li>
  <li><strong>No native PDFs, no handwriting, no fax.</strong> We did not test pages with a text layer, handwritten pay stubs or faxed copies, and the stubs are English with US-style layouts.</li>
  <li><strong>Two seeds.</strong> Two runs of 480 stubs each agree closely on the main results, but the hourly fields rest on 80 values each per cell, and the figures for them are rough.</li>
</ul>

<p>For a comparison on real documents, our own 2026 benchmark of 1,700 real documents scored phone-photographed receipts at 76% for DocsAPI, against 97 to 99% on clean typed English. That is a different test on different documents, and we did not run DocsAPI on the generated stubs here. It is the same direction as this test: the way a page reaches the engine can matter as much as the engine. If you want to see how DocsAPI handles your own uploads, <a href="/book-demo">book a demo</a> and bring a sample of real ones. Access starts with a demo and then a free 30 day trial for qualified lenders, and pricing starts from $0.02 per page, with classification and tables included. See <a href="/pricing">pricing</a>.</p>

<h2>Run it yourself</h2>

<p>The harness needs Python 3.9 or later, numpy, pillow, opencv-python and Tesseract 5. A 72 stub trial run (3 stubs per layout per upload type, all three reads) took 47 seconds on our 10-core laptop. The full run is 480 stubs per seed.</p>

<pre><code>python3 ocr_capture_test.py all out2026 --seed 2026 --per-cell 20
python3 ocr_capture_test.py all out2027 --seed 2027 --per-cell 20

# or step by step
python3 ocr_capture_test.py generate out --seed 2026 --per-cell 20
python3 ocr_capture_test.py ocr out --prep flatten      # none, deskew or flatten
python3 ocr_capture_test.py score out --prep flatten</code></pre>

<p>Files for download:</p>

<ul>
  <li><a href="/downloads/ocr-capture-test/ocr_capture_test.py">ocr_capture_test.py</a>, the generator, the six upload simulators, the page finder, the extractor, the checks and the scorer</li>
  <li><a href="/downloads/ocr-capture-test/fields_flatten_seed2026.csv">fields_flatten_seed2026.csv</a> and <a href="/downloads/ocr-capture-test/fields_flatten_seed2027.csv">fields_flatten_seed2027.csv</a>, one row per field with the truth, the OCR value, the confidence, the status and every check that fired (the untouched and deskew versions are <a href="/downloads/ocr-capture-test/fields_none_seed2026.csv">fields_none_seed2026.csv</a>, <a href="/downloads/ocr-capture-test/fields_none_seed2027.csv">fields_none_seed2027.csv</a>, <a href="/downloads/ocr-capture-test/fields_deskew_seed2026.csv">fields_deskew_seed2026.csv</a> and <a href="/downloads/ocr-capture-test/fields_deskew_seed2027.csv">fields_deskew_seed2027.csv</a>)</li>
  <li><a href="/downloads/ocr-capture-test/stubs_flatten_seed2026.csv">stubs_flatten_seed2026.csv</a> and <a href="/downloads/ocr-capture-test/stubs_flatten_seed2027.csv">stubs_flatten_seed2027.csv</a>, one row per stub (the other versions follow the same naming with none and deskew)</li>
  <li><a href="/downloads/ocr-capture-test/results_flatten_seed2026.json">results_flatten_seed2026.json</a> and <a href="/downloads/ocr-capture-test/results_flatten_seed2027.json">results_flatten_seed2027.json</a>, every aggregate figure including page detection (the other versions are results_none and results_deskew, with the same seed suffixes)</li>
</ul>

<p>The generated images are not included because the script rebuilds them from the seed. For the field-level story on one document type, read the <a href="/resources/blogs/pay-stub-ocr-accuracy-test">pay stub test</a>. For fixing a bad read, see <a href="/resources/blogs/how-to-fix-ocr-errors">how to fix OCR errors</a> and our test of <a href="/resources/blogs/convert-fax-tiff-jpg-png-to-text">fax and image file conversion</a>.</p>
`,
  image: "/images/intelligent-document-processing.png",
  featuredImage: "/images/intelligent-document-processing.png",
  category: "OCR How-To",
  date: "December 9, 2026",
  datePublished: "2026-12-09T00:00:00.000Z",
  dateModified: "2026-12-09T00:00:00.000Z",
  last_updated: "December 9, 2026",
  readTime: "17 min read",
  author: nupuraUghade,
  primary_keyword: "ocr phone photo vs scan accuracy",
  secondary_keywords: [
    "ocr accuracy phone photo",
    "screenshot ocr accuracy",
    "does ocr work on phone photos",
    "ocr photo of a document",
    "scan vs photo ocr",
    "photo of computer screen ocr",
  ],
  tags: ["OCR accuracy", "phone photo OCR", "document capture", "Tesseract"],
  cluster: "ai-doc",
  faq: [
    {
      question: "Is a phone photo accurate enough for OCR?",
      answer:
        "Only if the page is found and flattened first. In our test of 960 generated pay stubs, Tesseract read 67.9% of fields right on a good phone photo untouched, 94.8% after a small deskew and 97.0% after the page outline was found and the perspective corrected. A scan read 100.0% untouched. A rough photo with a steep angle, glare and a shadow band reached only 55.5% even after correction.",
    },
    {
      question: "Is a screenshot better than a photo for OCR?",
      answer:
        "Yes, in our test. A desktop screenshot read 99.9% of fields right with no cleanup, the same as a flat scan. A screenshot shrunk to about 94 DPI and saved as a JPEG, as a chat app does, read 91.4% right and 99.5% once it was enlarged to a standard page size. A phone photo needed page correction to reach 97.0%.",
    },
    {
      question: "Does OCR work on a photo of a computer screen?",
      answer:
        "Partly. With the pixel grid, moire, a bezel and glare simulated, Tesseract read 22.0% of fields right untouched and 76.8% after the page was found inside the screen and flattened. Only 38 of 160 stubs had every field right. We would ask for the original file or a screenshot instead.",
    },
    {
      question: "What does perspective correction do for OCR accuracy?",
      answer:
        "It restores the page geometry that field extraction depends on. On good phone photos it took fields read right from 67.9% untouched to 97.0%, and it cut the share of wrong values that no check caught from 193 of 341 to 1 of 39. It is not free: on already flat scans and desktop screenshots it made 2 and 4 more values wrong than leaving them alone.",
    },
    {
      question: "Should a lender accept phone photos of pay stubs?",
      answer:
        "Our numbers support accepting good photos if you detect the page, flatten it, run format and arithmetic checks and route flagged values to review. They support asking for a re-upload on rough photos and photos of a monitor: after correction only 4 of 160 rough photo stubs had every field right. A photo also has no PDF text layer or file history for fraud checks, and OCR accuracy says nothing about whether a document is genuine.",
    },
    {
      question: "Can validation checks replace a re-upload on a bad photo?",
      answer:
        "They find the errors but at a price. On flattened rough photos the ten checks and a confidence cutoff of 90 together flagged 492 of 496 wrong values (99.2%), and they also flagged 50.9% of the correct values. A reviewer would look at about every other correct value, so sending the upload back is usually cheaper than reviewing it.",
    },
  ],
}

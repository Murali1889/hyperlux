import type { BlogPost } from "@/types/resources"
import { nupuraUghade } from "../authors"

export const blog59: BlogPost = {
  id: "new-59",
  title: "MRZ OCR Accuracy Tested: Do Check Digits Catch Errors?",
  slug: "mrz-ocr-check-digit-accuracy-test",
  excerpt:
    "2,500 generated passport MRZ strips, five capture conditions, two Tesseract settings. Check digits and a length rule flagged 96.4% of wrong second lines, but 48 wrong ones passed every check, and nothing checks the name line. Repair raised correct reads and lowered trust in a pass. Method, data and script.",
  description:
    "2,500 generated passport MRZ strips read with Tesseract 5.5.2: how many wrong reads the check digits caught, what slipped through and what repair costs.",
  metaTag: "Passport MRZ OCR Test: Check Digit Catch Rate Measured",
  summary:
    "A Python harness generated 2,500 passport machine readable zones (2 seeds of 250 for each of five capture conditions) with valid ICAO 9303 check digits and read each with Tesseract 5.5.2 in two settings. Across the four conditions that produced readable lines, the check digits plus a 44 character length rule flagged 1,288 of 1,336 wrong second lines (96.4%). Forty eight wrong lines passed every check, and the name line has no check digit at all. Swapping lookalike characters until the digits pass raised exact second lines from 33.2% to 51.7% of strips, and cut the share of passing lines that were right from 93.3% to 87.3%. Default Tesseract read the filler character as E, C, S or K. Our own baseline on generated data with a stand-in font, not a vendor benchmark and not a DocsAPI result.",
  content: `
<p>The check digits on a passport machine readable zone (MRZ) are a good error detector for the second line and no help at all for the first. In our test of 2,500 generated MRZ strips, Tesseract 5.5.2 returned a wrong second line 1,336 times across the four conditions it could read at all. The check digits and a simple 44 character length rule flagged 1,288 of those (96.4%). The other 48 passed every check while being wrong, and 415 of the 1,183 second lines that passed after repair sat above a wrong name line that no check digit covers.</p>

<p>Two more things surprised us. Default Tesseract read the filler character <code>&lt;</code> as E, C, S or K, so almost no first line came back exact until we cut the filler run. And a repair step that swaps lookalike characters until the check digits pass raised the share of strips with a correct second line from 33.2% to 51.7%, while the share of passing lines that were actually right fell from 93.3% to 87.3%.</p>

<p>This is the measured companion to our explainer on the <a href="/resources/blogs/mrz-passport-verification">MRZ checksum math</a>, which says the check digits also catch OCR errors. We wanted to know how many, and what gets past them. Everything here uses generated passports. No real passport, name or number was used.</p>

<h2>The short answer</h2>

<p>Share of strips read exactly right, 500 strips per row (2 seeds of 250). Line 2 is the numbers line that the check digits cover. Line 1 is the document type, country and name line, which has no check digit.</p>

<table>
  <thead><tr><th>Capture condition</th><th>Line 2 right (default read)</th><th>Line 2 right (whitelist read)</th><th>Line 1 right as read</th><th>Line 1 right after filler cut</th><th>Both lines right after all fixes</th></tr></thead>
  <tbody>
    <tr><td>Clean image, 300 DPI</td><td>17.4%</td><td>17.8%</td><td>0.0%</td><td>55.8%</td><td>17.4%</td></tr>
    <tr><td>Clean image, 200 DPI</td><td>35.4%</td><td>35.4%</td><td>0.0%</td><td>66.0%</td><td>35.0%</td></tr>
    <tr><td>Flat scan, 200 DPI</td><td>45.8%</td><td>45.6%</td><td>17.8%</td><td>67.2%</td><td>45.6%</td></tr>
    <tr><td>Good phone photo</td><td>34.2%</td><td>36.0%</td><td>11.8%</td><td>66.4%</td><td>37.2%</td></tr>
    <tr><td>Rough phone photo</td><td>0.0%</td><td>0.0%</td><td>0.0%</td><td>16.0%</td><td>0.0%</td></tr>
  </tbody>
</table>

<p>Default Tesseract is a weak MRZ reader. Even on a clean 200 DPI strip it got the second line right about one time in three. The columns to the right matter more than the first two: the cleanup steps we added, and what the check digits do with the remaining errors, decide whether a pipeline is usable.</p>

<p>The "both lines right" column uses the full chain: positional character fix, filler cut on line 1 and the two swap repair on line 2. Those steps are explained below. The whitelist setting (letters, digits and the filler only, with the dictionaries off) changed line 2 by 1.8 points at most, so most of this post uses the default read.</p>

<h2>What we tested</h2>

<p>A Python script generated TD3 passport MRZs: two lines of 44 characters. Each had a random surname and given names built from syllables, one of 25 real three-letter country codes, a random alphanumeric passport number, birth and expiry dates, a sex marker, an optional personal number and all five ICAO 9303 check digits (passport number, birth date, expiry date, personal number and the composite). The script has a self test that checks its check digit function against the ICAO specimen passport number (L898902C3 gives 6), and it asserts that every generated line passes its own checks.</p>

<p>Each MRZ was rendered as a strip and put through five capture conditions:</p>

<ul>
  <li><strong>Clean image, 300 DPI:</strong> an exact render, 30 pixels per character.</li>
  <li><strong>Clean image, 200 DPI:</strong> the same render shrunk to two thirds.</li>
  <li><strong>Flat scan, 200 DPI:</strong> two thirds size, slight tilt of up to half a degree, blur, noise and JPEG quality 85.</li>
  <li><strong>Good phone photo:</strong> about 165 DPI, tilt up to 2 degrees, blur, a lighting gradient, noise and JPEG quality 80.</li>
  <li><strong>Rough phone photo:</strong> about 150 DPI, tilt up to 4 degrees, more blur and noise, a stronger gradient, a glare spot and JPEG quality 65.</li>
</ul>

<figure>
  <img src="/images/mrz-test-sample.jpg" alt="One generated passport MRZ shown five times, from a clean 300 DPI render down to a rough phone photo with blur and a glare spot" width="1400" height="1114" loading="lazy" />
  <figcaption>The same generated MRZ under each of the five conditions, labeled on the left.</figcaption>
</figure>

<p>Two seeds of 250 MRZs gave 500 strips per condition and 2,500 in total. Each strip was read twice with Tesseract 5.5.2 in single block mode: a default read, and a whitelist read limited to A to Z, 0 to 9 and the filler character with the dictionaries off. That is 5,000 reads. The strip is cropped to the MRZ before reading, so we did not test finding the MRZ on a full page.</p>

<p>Every read was then scored in stages:</p>

<ol>
  <li><strong>As read.</strong> The two longest text lines, spaces removed. A line is only parsed if it has exactly 44 characters. Anything else counts as a length failure, which we treat as a flag, because a reviewer or a rule would catch it.</li>
  <li><strong>Positional fix.</strong> Digits are forced where only digits are allowed (the check digits, the dates and the personal number check) and letters in the country code. The passport number and personal number are alphanumeric, so they are left alone.</li>
  <li><strong>Filler cut (line 1).</strong> Line 1 is cut at the first run of four or more filler-like characters (the filler, K, C, S, X, E, 5 or a cent sign) after position five, then padded with the filler to 44 characters.</li>
  <li><strong>Repair (line 2).</strong> For any check that fails, try swapping lookalike characters inside that field and accept the result only if exactly one candidate makes all five checks pass. We ran a version limited to one swap and one that allows two.</li>
</ol>

<p>A read counts as wrong when it differs from the generated truth in any character. It is flagged when it has the wrong length or any check digit fails. It is a silent wrong read when it is wrong, has 44 characters and passes all five check digits. A correct read always passes, so the check digits never raise a false alarm on a correct line 2.</p>

<h2>Line 2: how often plain Tesseract is right, and what it confuses</h2>

<p>Only part of the second line problem is the image. In the 44 character second lines read by the default setting across the four readable conditions, 1,634 of 68,596 characters were wrong (2.4%). The biggest single confusion is the one everyone expects:</p>

<table>
  <thead><tr><th>True character</th><th>Read as</th><th>Count</th></tr></thead>
  <tbody>
    <tr><td>0 (zero)</td><td>O (letter)</td><td>405</td></tr>
    <tr><td>O (letter)</td><td>0 (zero)</td><td>188</td></tr>
    <tr><td>&lt; (filler)</td><td>C</td><td>174</td></tr>
    <tr><td>5</td><td>S</td><td>159</td></tr>
    <tr><td>Q</td><td>O</td><td>115</td></tr>
    <tr><td>Q</td><td>0</td><td>110</td></tr>
    <tr><td>I</td><td>1</td><td>101</td></tr>
    <tr><td>1</td><td>I</td><td>45</td></tr>
    <tr><td>J</td><td>I</td><td>42</td></tr>
  </tbody>
</table>

<p>Zero and the letter O, in both directions, are 593 of the 1,634 character errors (36.3%). That is the reason alphanumeric fields are hard: in a numbers-only field you can force a digit, but a passport number can hold both. The positional fix helped where it could. Line 2 exact moved from 17.4% to 17.4% on the 300 DPI strips, 35.4% to 36.4% on the 200 DPI strips, 45.8% to 49.2% on scans and 34.2% to 38.0% on good photos.</p>

<p>The other pattern is the image size. Tesseract read the exact same render better at two thirds size than at full size: line 2 exact was 17.4% at 300 DPI and 35.4% at 200 DPI on the same clean strips. In a quick probe of 100 clean strips at other scales (whitelist read), the exact line 2 count peaked around 0.6 of full size, then fell again at smaller sizes. We did not chase that further, and it may be specific to this font. It does mean "higher resolution" is not automatically better for a default engine.</p>

<p>The second line also lost its 44 character length often. Line 2 came back at exactly 44 characters for 299 of 500 strips at 300 DPI (59.8%), 390 at 200 DPI (78.0%), 440 for scans (88.0%) and 430 for good photos (86.0%). None of the 500 rough photo strips returned a 44 character second line.</p>

<h2>Line 1: the filler character is the problem</h2>

<p>The first line is almost all filler. A typical one is a country code, a surname, two filler characters, a given name and then 20 or more filler characters. Tesseract read those runs as letters. Among the line 1 reads that came back at 44 characters, 5,668 of 22,755 filler characters were misread in the default setting (24.9%). The substitutes:</p>

<table>
  <thead><tr><th>Setting</th><th>Filler characters seen</th><th>Misread</th><th>Most common substitutes</th></tr></thead>
  <tbody>
    <tr><td>Default</td><td>22,755</td><td>5,668 (24.9%)</td><td>E 2,341, C 1,270, S 1,112, K 633</td></tr>
    <tr><td>Whitelist</td><td>12,821</td><td>2,296 (17.9%)</td><td>K 1,832, S 188, E 155</td></tr>
  </tbody>
</table>

<p>The two rows are not directly comparable, because each counts only the line 1 reads that had exactly 44 characters, and the two settings produced different numbers of those. The point is the pattern: the filler turns into letters. A <a href="https://groups.google.com/g/tesseract-ocr/c/GYCdyfakCys">Tesseract user group thread</a> describes the same K and C substitution on a passport MRZ image and suggests a model trained for the MRZ font. We did not test an MRZ-trained model, so we cannot say how much it would change these numbers.</p>

<p>As a result, line 1 was almost never exact as read: 0.0% on both clean conditions, 17.8% on scans and 11.8% on good photos in the default setting. Our filler cut brought that to 55.8% to 67.2%. That is a blunt fix and it has a cost we can count. Of the 723 non-rough strips where line 1 was still wrong after the cut (default setting, 2,000 strips), 519 were names cut short, where the read name is a prefix of the true name. A name that ends in K, C, S, X or E merges with the filler lookalikes and loses its last letter. Only 13 had extra characters kept. We have not split the remaining 191 any further.</p>

<p>Line 1 has no check digit, so none of this is visible to the arithmetic. A pipeline that passes line 2 and ignores line 1 has no idea whether the name is right.</p>

<h2>Do the check digits catch wrong reads?</h2>

<p>On line 2, yes, most of them. The table counts every wrong second line from the default read. "Caught by length" means the line did not have 44 characters. "Caught by check digit" means it had 44 characters and at least one of the five digits failed. "Passed every check" means it was wrong and nothing fired.</p>

<table>
  <thead><tr><th>Capture condition</th><th>Wrong line 2 reads</th><th>Caught by length</th><th>Caught by check digit</th><th>Passed every check</th><th>Flagged</th></tr></thead>
  <tbody>
    <tr><td>Clean image, 300 DPI</td><td>413</td><td>201</td><td>203</td><td>9</td><td>97.8%</td></tr>
    <tr><td>Clean image, 200 DPI</td><td>323</td><td>110</td><td>200</td><td>13</td><td>96.0%</td></tr>
    <tr><td>Flat scan, 200 DPI</td><td>271</td><td>60</td><td>196</td><td>15</td><td>94.5%</td></tr>
    <tr><td>Good phone photo</td><td>329</td><td>70</td><td>248</td><td>11</td><td>96.7%</td></tr>
    <tr><td>All four</td><td>1,336</td><td>441</td><td>847</td><td>48</td><td>96.4%</td></tr>
  </tbody>
</table>

<p>The 96.4% has a 95% confidence interval of 95.3% to 97.3%. The whitelist read was almost identical: 1,326 wrong second lines, 49 passed every check, 96.3% flagged. Across the same conditions, 664 of 2,000 second lines were right as read (33.2%), and of the 712 that passed every check, 93.3% were right.</p>

<p>The rough phone photo is left out of that row on purpose. All 500 strips came back flagged, but only because nothing readable came out: no second line had 44 characters, so the check digits never ran. That is not a point in the check digits' favor, and it is the reason we softened that condition once. Our first version of the rough photo was harsher, with a smaller scale and heavier blur and glare, and it also produced zero usable lines. We reduced it to what is described above, and it still produced none. We kept it in the table as a floor, and we say so rather than count it as a success.</p>

<h3>What the 48 silent errors were</h3>

<p>Of the 48 default-setting reads that were wrong and passed, 49 field hits were spread over three fields (one read had two): 20 in the passport number, 10 in the personal number and 19 in the nationality. The nationality code has no check digit, so any change to it passes. The passport number and personal number do have check digits, so those 30 were cases where the arithmetic happened to agree with the wrong value. A single digit check matches a random wrong value about one time in ten, which is the reason a check digit is a screen and not a proof.</p>

<h2>Repair: more correct reads, less trust in a pass</h2>

<p>Detection is half of it. The other half is whether you can fix a failing line without a re-upload. Because most errors are lookalike swaps, the repair step tries them: swap characters that look alike (0 and O, 1 and I, 5 and S, 8 and B, 2 and Z, 6 and G, the filler and K) inside a field whose check failed, and accept the result only if exactly one candidate makes all five checks pass.</p>

<table>
  <thead><tr><th>Approach (default read, 2,000 strips)</th><th>Line 2 exactly right</th><th>Lines passing all checks</th><th>Share of passing lines that are right</th></tr></thead>
  <tbody>
    <tr><td>No repair</td><td>664 (33.2%)</td><td>712</td><td>93.3%</td></tr>
    <tr><td>Repair, one swap</td><td>988 (49.4%)</td><td>1,101</td><td>89.7%</td></tr>
    <tr><td>Repair, up to two swaps</td><td>1,033 (51.7%)</td><td>1,183</td><td>87.3%</td></tr>
  </tbody>
</table>

<p>Repair recovered a lot: 324 more exactly right second lines with one swap and 369 more with two. It also made a pass mean less. The share of passing lines that were right fell from 93.3% to 89.7% and then 87.3% (95% interval 85.3% to 89.1% for two swaps). Silent wrong lines rose from 48 to 113 with one swap and 150 with two.</p>

<p>The repair outcomes, counting only lines whose check digits failed:</p>

<table>
  <thead><tr><th>Repair setting</th><th>Fixed and right</th><th>Passed but wrong</th><th>Several candidates, left alone</th><th>No candidate passed</th></tr></thead>
  <tbody>
    <tr><td>One swap</td><td>283</td><td>67</td><td>68</td><td>390</td></tr>
    <tr><td>Up to two swaps</td><td>328</td><td>104</td><td>117</td><td>259</td></tr>
  </tbody>
</table>

<p>The second swap fixed 45 more lines than the first (328 against 283) and produced 37 more wrong repairs (104 against 67). Each extra candidate is another chance for a wrong value to line up with a check digit. A "passed but wrong" repair happens when the real error is something a swap cannot fix, such as a J read as an I, and some other change happens to satisfy the checks. We made repair ignore any case with more than one passing candidate, which is why "left alone" is its own column.</p>

<p>So the choice is not between repair and no repair. It is a threshold: how many wrong lines you accept going through silently in exchange for fewer re-uploads. In this test the first swap bought most of the gain.</p>

<h2>What the checks cannot see</h2>

<p>The check digits protect the passport number, the dates, the personal number and the composite of those. They do not protect the document type, the issuing country, the name, the nationality or the sex marker. A misread name passes every check.</p>

<p>We could count it. After repair, 1,183 of the 2,000 strips had a second line that passed every check, and in 415 of them (35.1%) line 1 did not match the truth. Much of that comes from our blunt filler cut and the K substitution above, so do not read it as a rate for a good reader. The mechanism does not depend on our cut: a second line that passes says nothing about the first. In a lending or onboarding flow the name is the field people compare against an application, so it needs its own check, such as a comparison against what the applicant typed, and a person looking at the page when they differ.</p>

<p>Passing check digits also says only that the numbers agree with each other. They do not say a document is real. A forger can compute valid check digits, and an issuer can print a wrong one. Treat a failed check as a reason to look at the image, not as an automatic rejection. For tampering signals that come from the file and the page rather than the numbers, see our posts on <a href="/resources/blogs/document-fraud-detection-api">document fraud detection</a> and <a href="/resources/blogs/detect-edited-bank-statement-pdf">detecting edited statements</a>.</p>

<h2>What this suggests for an MRZ intake rule</h2>

<ul>
  <li><strong>Run the length rule and all five check digits on every read.</strong> They flagged 96.4% of wrong second lines here at no extra cost, and a correct line cannot be flagged.</li>
  <li><strong>Do not trust a pass for the name.</strong> Compare line 1 or the printed name against another source, and show the image when they differ.</li>
  <li><strong>If you repair, limit the swaps and drop ambiguous results.</strong> One swap recovered most of the gain with fewer wrong passes than two. Log every repaired field so a reviewer can see what changed.</li>
  <li><strong>Plan for the filler.</strong> If your engine reads the filler as letters, line 1 will look wrong even when the name is right. Cut or normalize the filler run before comparing, and check the last letter of the name, because that is where a cut can bite.</li>
  <li><strong>Send unreadable strips back.</strong> When no line had 44 characters, nothing useful came out. Ask for a better capture, and see the <a href="/resources/blogs/phone-photo-vs-scan-ocr-accuracy">phone photo versus scan</a> test for what a good capture is worth.</li>
</ul>

<p>The same idea runs through our other measured posts. Format and arithmetic checks on invoices and pay stubs are covered in <a href="/resources/blogs/ocr-validation-rules-invoice-math-checks">validation rules and invoice math checks</a>, and <a href="/resources/blogs/ocr-confidence-score-accuracy">confidence scores</a> are tested separately. The MRZ is the one place where the document ships its own check, which is why it is worth using. For the wider identity workflow, see <a href="/resources/blogs/kyc-document-verification">KYC document verification</a>, <a href="/resources/blogs/ocr-for-passports-id-cards-and-drivers-licenses">OCR for passports, ID cards and driver's licenses</a> and the <a href="/resources/blogs/know-your-customer-documents">KYC documents guide</a>.</p>

<h2>What others publish</h2>

<p>We read the three most visible pages before running this. Dynamsoft's <a href="https://dynamsoft.com/blog/insights/mrz-scanning-confusable-pairs-evaluation/">MRZ scanning accuracy post</a> reports exact-match results for its own SDK on a public passport set, 100% on 400 scans and 95.3% on a photo subset across four countries after an update, and counts confusable character pairs. It does not report a check digit catch rate or false alarms, and it publishes no code or data. Its <a href="https://www.dynamsoft.com/codepool/benchmark-mrz-recognition-midv500-dataset-python.html">MIDV-500 benchmark tutorial</a> compares its SDK with two Tesseract-based libraries on 3,315 video frames and publishes scripts, but scores raw text and notes the specimen check digits in that dataset do not follow ICAO rules, so check digits are not evaluated there either. A LlamaIndex essay on passport OCR explains the structure and reports no test.</p>

<p>Those are vendor pages on real or specimen images, ours is generated data, so the numbers are not comparable and we do not rank anyone against them. What we added is the measurement they leave out: the catch rate of the check digits, what passes anyway and what repair costs.</p>

<h2>Limits of this test</h2>

<ul>
  <li><strong>Generated data and a stand-in font.</strong> The MRZs are random, and the font is Courier New, not OCR-B, which is not installed on our machine. Character confusions on real passports will differ.</li>
  <li><strong>No real captures.</strong> Photo conditions are simulated with tilt, blur, shading, noise and JPEG compression. We did not simulate security patterns, holograms, laminate glare or a passport page curved at the spine. The rough condition produced no readable lines.</li>
  <li><strong>Cropped strips.</strong> We did not test finding the MRZ on a full passport page.</li>
  <li><strong>One engine, no MRZ model.</strong> Tesseract 5.5.2 with its default English model. An MRZ-trained model, or a commercial engine, would score very differently.</li>
  <li><strong>The cleanup was designed after the first look.</strong> We added the filler cut and the lowest-risk swaps after seeing the first reads, and we tested one-swap and two-swap repair side by side. The numbers show how those specific steps behave here, not a tuned best case.</li>
  <li><strong>A blunt filler cut.</strong> It cost real name letters, as counted above, and the name line is the field a person is most likely to compare.</li>
  <li><strong>TD3 only.</strong> Two lines of 44 characters. ID cards use three lines of 30 and were not tested.</li>
  <li><strong>The image-size effect is a probe.</strong> The finding that two thirds size beat full size came from a 100 strip probe plus the two clean conditions, and we did not test other fonts.</li>
</ul>

<p>We also did not run DocsAPI on these strips. The measurement is an engine-neutral baseline and a way to check any pipeline, including ours, against known data. If you want to see how DocsAPI handles your own identity documents, <a href="/book-demo">book a demo</a> and bring a sample. Access starts with a demo and then a free 30 day trial for qualified lenders, and pricing starts from $0.02 per page, with classification and tables included. See <a href="/pricing">pricing</a>.</p>

<h2>Run it yourself</h2>

<p>The harness needs Python 3.9 or later, numpy, pillow, opencv-python and Tesseract 5. It looks for the Courier New font at the macOS path shown at the top of the script, so change that line on another system. Our first full run, two seeds across four conditions, took 1 minute 17 seconds on a 10-core laptop.</p>

<pre><code>python3 mrz_test.py selftest                 # check digit function against the ICAO specimen
python3 mrz_test.py run out --seed 2026 --n 250
python3 mrz_test.py run out --seed 2027 --n 250
python3 mrz_test.py score out                # prints the tables, writes summary.json and per_strip.csv</code></pre>

<p>Files for download:</p>

<ul>
  <li><a href="/downloads/mrz-check-digit-test/mrz_test.py">mrz_test.py</a>, the generator, the five condition simulators, both read settings, the positional fix, the filler cut, the repair step and the scorer</li>
  <li><a href="/downloads/mrz-check-digit-test/per_strip.csv">per_strip.csv</a>, one row per strip and read setting with the truth, the read, the corrected lines and the repair outcome</li>
  <li><a href="/downloads/mrz-check-digit-test/summary.json">summary.json</a>, every aggregate figure in this post</li>
  <li><a href="/downloads/mrz-check-digit-test/results_seed2026.json">results_seed2026.json</a> and <a href="/downloads/mrz-check-digit-test/results_seed2027.json">results_seed2027.json</a>, the raw reads for each seed</li>
</ul>

<p>The generated strips are not included because the script rebuilds them from the seed. For the algorithm itself, read the <a href="/resources/blogs/mrz-passport-verification">MRZ checksum explainer</a>, and for fixing a bad read in general, see <a href="/resources/blogs/how-to-fix-ocr-errors">how to fix OCR errors</a>. The ICAO standard is Doc 9303, <a href="https://icao.int/publications/Documents/9303_p3_cons_en.pdf">Part 3</a>.</p>
`,
  image: "/images/intelligent-document-processing.png",
  featuredImage: "/images/intelligent-document-processing.png",
  category: "Compliance",
  date: "December 10, 2026",
  datePublished: "2026-12-10T00:00:00.000Z",
  dateModified: "2026-12-10T00:00:00.000Z",
  last_updated: "December 10, 2026",
  readTime: "15 min read",
  author: nupuraUghade,
  primary_keyword: "mrz ocr accuracy",
  secondary_keywords: [
    "passport mrz ocr tesseract",
    "mrz check digit validation",
    "mrz ocr errors",
    "passport mrz reader accuracy",
    "mrz check digit catch rate",
    "tesseract mrz filler character",
  ],
  tags: ["MRZ", "passport OCR", "check digits", "Tesseract", "KYC"],
  cluster: "compliance",
  faq: [
    {
      question: "How accurate is OCR on a passport MRZ?",
      answer:
        "With default Tesseract 5.5.2 on generated strips, the second MRZ line was exactly right 17.4% of the time on a clean 300 DPI image, 35.4% on a clean 200 DPI image, 45.8% on a flat scan and 34.2% on a good phone photo. A rough phone photo gave no usable second line. The first line was almost never exact as read, because the filler character was read as E, C, S or K.",
    },
    {
      question: "Do MRZ check digits catch OCR errors?",
      answer:
        "Most of them. Across the four readable conditions, a 44 character length rule plus the five check digits flagged 1,288 of 1,336 wrong second lines (96.4%, 95% interval 95.3% to 97.3%). A correct second line always passes, so there were no false alarms on it. The 48 that slipped through were changes the arithmetic happened to agree with, or changes to the nationality code, which has no check digit.",
    },
    {
      question: "Which MRZ fields have no check digit?",
      answer:
        "The document type, issuing country, name, nationality and sex marker. A misread name or nationality passes every check. In our test, 415 of 1,183 second lines that passed after repair were paired with a wrong first line, partly because of our own filler cut, so a name needs a separate check.",
    },
    {
      question: "Should I repair a failed MRZ read by swapping O and 0?",
      answer:
        "Repair recovers many reads, but it lowers trust in a pass. Swapping lookalike characters until the check digits pass raised exact second lines from 33.2% to 49.4% of strips with one swap and 51.7% with two. The share of passing lines that were right fell from 93.3% to 89.7% and 87.3%. Keep swaps to one, ignore results with several passing candidates and log what changed.",
    },
    {
      question: "Why does Tesseract read the MRZ filler as K or C?",
      answer:
        "In our test of the default English model on a stand-in monospace font, 24.9% of filler characters in 44 character first lines were read as other characters, mostly E, C, S and K. A whitelist read shifted most of the errors to K. A Tesseract user group thread describes the same K and C pattern on real passports and suggests an MRZ trained model, which we did not test.",
    },
    {
      question: "Does a passing MRZ check digit mean the passport is genuine?",
      answer:
        "No. It means the numbers agree with each other. A forger can calculate valid check digits, and issuers occasionally print a wrong one. Treat a failure as a reason to look at the image and a pass as one signal among several, alongside file and image checks and a comparison of the name against the application.",
    },
  ],
}

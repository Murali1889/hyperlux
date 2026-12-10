import type { BlogPost } from "@/types/resources"
import { nupuraUghade } from "../authors"

export const blog56: BlogPost = {
  id: "new-56",
  title: "Do Invoice Math Checks Catch OCR Errors? (2026)",
  slug: "ocr-validation-rules-invoice-math-checks",
  excerpt:
    "Nine format and arithmetic checks caught 97.4% and 98.6% of wrong invoice values in two seeds, and flagged 3.0% and 3.1% of right ones. A confidence cutoff of 90 caught 88.4% and 88.7% and flagged 13.8% and 14.1% of right values. Method, data and script.",
  description:
    "960 generated invoices read with Tesseract 5.5.2: nine format and math checks caught 97.4% and 98.6% of wrong values. Rules, false alarms and data.",
  metaTag: "Invoice OCR Validation Rules: Math and Format Checks Tested",
  summary:
    "A Python harness generated 480 invoices per seed (4 layouts, 4 quality tiers, 30 per cell, two seeds), read them with Tesseract 5.5.2, extracted about 32 fields per invoice with plain rules and ran nine format and arithmetic checks on the extracted values. The checks flagged 97.4% and 98.6% of wrong values and 3.0% and 3.1% of right values. A confidence cutoff under 90 caught 88.4% and 88.7% and flagged 13.8% and 14.1% of right values. Format checks alone caught 84.7% and 85.4%, arithmetic added about 13 points, and on fully correct invoices the checks fired 0 times in 180 and 0 times in 176 while a cutoff of 90 stopped 71.1% and 71.0%. Our own baseline on generated pages, not a vendor benchmark and not a DocsAPI result.",
  content: `
<p>Yes, most of them. We read 960 generated invoices with Tesseract 5.5.2 and ran nine format and arithmetic checks on what came out. The checks flagged 97.4% and 98.6% of the wrong values (two seeds of 480 invoices each), and they flagged only 3.0% and 3.1% of the values that were right. A confidence cutoff of 90 caught 88.4% and 88.7% of the same wrong values, and it flagged 13.8% and 14.1% of the right ones. Used together, the two left 3 wrong values in the first seed and none in the second.</p>
<p>The rules did not get there evenly. Format checks did most of the work. Arithmetic added about 13 points of catch on top of them, and it was much better at saying which invoice was wrong than which number. Every figure below comes from the script and CSVs linked at the end.</p>
<p>This is our own baseline on generated invoices read by one free engine. It is not a vendor benchmark and it is not a DocsAPI result. We did not run DocsAPI through this test. The confidence cutoff half of the comparison is the one measured in <a href="/resources/blogs/ocr-confidence-score-accuracy">our OCR confidence score test</a>, so we do not repeat its calibration tables here.</p>

<h2>What did we run?</h2>
<p>The generator draws invoices in four layouts: a sans serif invoice, a serif tax invoice, a narrow monospace one and a boxed form in Verdana. Each has an invoice number, an invoice date, a due date, a PO number, 6 to 10 line items with quantity, unit price and amount, then a subtotal, a printed tax rate with the tax amount, and a total. Two layouts compute tax per line and round each line, the other two round once on the subtotal. Every invoice is saved at four quality levels, 30 invoices per layout and level, so 480 per seed. We ran seeds 2026 and 2027.</p>
<table>
  <thead><tr><th>Quality tier</th><th>What we did to the clean 200 dpi page</th></tr></thead>
  <tbody>
    <tr><td>Clean</td><td>Nothing, saved as PNG</td></tr>
    <tr><td>Scan noise</td><td>Blur radius 0.6, Gaussian noise with a standard deviation of 12, about 0.2% black and 0.2% white specks</td></tr>
    <tr><td>Skew and blur</td><td>Rotated 1.5 to 3.5 degrees, blur radius 1.2, noise with a standard deviation of 12</td></tr>
    <tr><td>Low resolution</td><td>Shrunk to 100 dpi, noise with a standard deviation of 6, JPEG quality 60</td></tr>
  </tbody>
</table>
<p>The damage is milder than in the confidence test, on purpose. An invoice has about 32 fields. In a trial run with heavier damage, not one invoice in the noise or low resolution tiers came through whole, and that leaves nothing to measure false alarms on. We tuned the levels on a third seed (1). The absolute error rates belong to our recipe, so compare the shapes.</p>
<p>The extraction step is deliberately plain. We estimate the skew of each page with a projection profile and rotate it back, run Tesseract in page mode 6, group words into rows by vertical position, find each field by its label text, and take the numbers in each table row from the right. No templates, no learned model. A real pipeline would extract better than this, and there would be fewer errors to catch. More on that under the limits.</p>
<p>A value counts as wrong when it was read and differs from what we drew (a dropped dollar sign is ignored, everything else must match exactly). A value counts as missing when the extractor found nothing. Missing values are reported on their own and left out of the catch rates, because a presence check flags them trivially. That left 717 wrong values among 15,148 present ones in seed 2026 (4.7%), and 700 among 15,134 in seed 2027 (4.6%). Missing: 197 and 205.</p>
<p>The nine checks, all of which look only at the extracted values and never at the truth:</p>
<table>
  <thead><tr><th>Check</th><th>Fires when</th></tr></thead>
  <tbody>
    <tr><td>Amount format</td><td>An amount is not shaped like 1,234.56, with an optional dollar sign</td></tr>
    <tr><td>Quantity format</td><td>A quantity is not one or two digits</td></tr>
    <tr><td>ID format</td><td>An invoice or PO number does not match the layout's pattern, such as INV- and five digits</td></tr>
    <tr><td>Date format</td><td>A date does not parse in the layout's format, or the year is outside 2024 to 2027</td></tr>
    <tr><td>Due date window</td><td>The due date is not 0 to 90 days after the invoice date</td></tr>
    <tr><td>Line math</td><td>Quantity times unit price is not the line amount</td></tr>
    <tr><td>Line sum</td><td>The line amounts do not add up to the subtotal</td></tr>
    <tr><td>Total math</td><td>Subtotal plus tax is not the total</td></tr>
    <tr><td>Tax rate</td><td>Subtotal times the printed rate is more than 5 cents from the tax</td></tr>
  </tbody>
</table>
<p>A wrong value counts as caught if at least one firing check names it. The arithmetic checks name several fields at once, which matters later.</p>

<h2>How many wrong values did the checks catch?</h2>
<table>
  <thead><tr><th>Measure, over present values</th><th>Seed 2026</th><th>Seed 2027</th></tr></thead>
  <tbody>
    <tr><td>Wrong values</td><td>717</td><td>700</td></tr>
    <tr><td>Caught by the nine checks</td><td>97.4% (96.0 to 98.6)</td><td>98.6% (97.4 to 99.6)</td></tr>
    <tr><td>Caught by confidence under 90</td><td>88.4% (86.2 to 90.6)</td><td>88.7% (86.3 to 91.2)</td></tr>
    <tr><td>Caught by confidence under 95</td><td>95.1% (93.6 to 96.6)</td><td>96.1% (94.5 to 97.5)</td></tr>
    <tr><td>Caught by checks or under 90</td><td>99.6% (98.9 to 100.0)</td><td>100.0% (100.0 to 100.0)</td></tr>
    <tr><td>Right values flagged by the checks</td><td>3.0% (2.3 to 3.8)</td><td>3.1% (2.4 to 3.8)</td></tr>
    <tr><td>Right values flagged by under 90</td><td>13.8% (12.5 to 15.3)</td><td>14.1% (12.7 to 15.7)</td></tr>
    <tr><td>Right values flagged by checks or under 90</td><td>16.2% (14.7 to 17.9)</td><td>16.0% (14.5 to 17.8)</td></tr>
  </tbody>
</table>
<p>The intervals are 95% bootstrap intervals that resample whole invoices, because values on one page are not independent. The 100.0 to 100.0 in the last seed's combined row only means no wrong value escaped in that sample.</p>
<p>So the checks beat a cutoff of 90 on both measures. Part of the reason is the error mix, and it is worth looking at before you believe the 97%. Of the wrong values, 233 and 253 (32.5% and 36.1%) were insertions: a stray comma after an invoice number, a speck read as a letter, part of the label glued onto the value, a space inside a number. Those break a format almost every time. A further 8.5% and 8.4% were one digit swapped for another, which is the error people picture when they think of OCR, and those are the hard ones.</p>

<h2>Which check did the work?</h2>
<p>Format checks alone flagged 607 of 717 (84.7%) and 598 of 700 (85.4%) wrong values. The arithmetic checks alone flagged 147 (20.5%) and 142 (20.3%). The overlap is small. Arithmetic caught what no format check did for 91 values in seed 2026 (12.7%) and 92 in seed 2027 (13.1%).</p>
<table>
  <thead><tr><th>Check</th><th>Wrong values flagged, 2026 and 2027</th><th>Flagged by this check alone, 2026 and 2027</th><th>Right values flagged, 2026 and 2027</th></tr></thead>
  <tbody>
    <tr><td>Amount format</td><td>239 and 243</td><td>189 and 196</td><td>0 and 0</td></tr>
    <tr><td>Quantity format</td><td>104 and 100</td><td>98 and 97</td><td>0 and 0</td></tr>
    <tr><td>ID format</td><td>220 and 223</td><td>220 and 223</td><td>0 and 0</td></tr>
    <tr><td>Date format</td><td>44 and 32</td><td>44 and 32</td><td>0 and 0</td></tr>
    <tr><td>Due date window</td><td>0 and 0</td><td>0 and 0</td><td>0 and 0</td></tr>
    <tr><td>Line math</td><td>105 and 101</td><td>52 and 54</td><td>171 and 181</td></tr>
    <tr><td>Line sum</td><td>45 and 46</td><td>12 and 14</td><td>234 and 236</td></tr>
    <tr><td>Total math</td><td>17 and 17</td><td>4 and 4</td><td>34 and 34</td></tr>
    <tr><td>Tax rate</td><td>13 and 13</td><td>1 and 0</td><td>26 and 26</td></tr>
  </tbody>
</table>
<p>Read the last column. The format checks never pointed at a good value. The arithmetic checks pointed at plenty. When the line sum fails it cannot know which of up to eleven numbers is wrong, so it names all of them: 45 wrong values and 234 right ones in seed 2026, 46 and 236 in seed 2027. Total math names three fields, one of them wrong, hence 17 against 34 in both seeds. If your review screen highlights whatever a failed rule names, the line sum check sends the reviewer to about five right numbers for every wrong one. That is fine for deciding that an invoice needs a person. It does not tell the person where to look.</p>
<p>The due date window caught nothing. Date errors were almost all parse failures already (the date format check got 44 of 47 in seed 2026 and 32 of 34 in seed 2027, and the swapped digits that did parse still landed inside the window), so the plausibility check had no work left. It never fired on a good invoice either, so it costs nothing. We cannot say it earned its place here.</p>

<h2>Where a confidence cutoff still wins</h2>
<p>When the error is one digit swapped for another, the format of the value stays valid, and only arithmetic can notice. There were 61 and 59 of those. The checks caught 86.9% and 93.2% of them, most through line math (43 of the 53 caught in seed 2026, 45 of 55 in seed 2027) and the rest through the line sum or total math. A cutoff under 90 caught 93.4% and 96.6%. For this one kind of error the cutoff was a little better. Of the 42 and 37 swapped amounts, the checks caught 37 and 36, and the cutoff caught 38 and 36.</p>
<p>Digit swaps in an invoice number are the case no rule can ever see, since a different valid number is still a valid number. We found one in seed 2026 and none in seed 2027. Most wrong ids were a letter in place of a digit (PO read as P0, a 5 read as S) or a stray character, and Tesseract rarely turned one digit into another inside a long identifier. That is a fact about this engine on these fonts. Another engine, or a worse scan, could produce the swaps you cannot catch with format alone.</p>
<p>Ids are where the cutoff did worst. It caught 76.8% and 75.0% of the wrong invoice numbers, and the ID format check caught every one of them in both seeds.</p>

<h2>What did the checks cost in false alarms?</h2>
<p>This is the part where the two methods are furthest apart. Look at whole invoices, since that is what a person stops and reads. In seed 2026, 300 of 480 invoices had at least one wrong or missing value, and 180 were fully right. In seed 2027 it was 304 and 176. Treating a missing required field as a check of its own (it is, in any real pipeline), the rules flagged 299 of the 300 bad invoices and 303 of the 304. On the fully correct invoices they fired 0 times in 180 and 0 times in 176. The upper end of a 95% interval on that is about 2%.</p>
<p>A cutoff of 90 flagged 299 of the 300 and 299 of the 304 bad invoices, so recall was about the same. But it also flagged 128 of the 180 and 125 of the 176 good ones, which is 71.1% and 71.0%. A cutoff of 95 flagged every one of the good invoices, all 180 and all 176. That fits what we saw in the confidence test, where Tesseract never scored anything above 97 and nearly two thirds of items sat at 95 or 96. With about 32 values on a page, at least one falls under 95.</p>
<table>
  <thead><tr><th>Rule: checks, or a cutoff</th><th>Wrong values caught</th><th>Right values flagged</th><th>Bad invoices flagged</th><th>Good invoices flagged</th></tr></thead>
  <tbody>
    <tr><td>Checks only</td><td>97.4% and 98.6%</td><td>3.0% and 3.1%</td><td>99.7% and 99.7%</td><td>0.0% and 0.0%</td></tr>
    <tr><td>Checks or under 70</td><td>98.7% and 99.4%</td><td>6.1% and 6.2%</td><td>100.0% and 100.0%</td><td>27.8% and 29.0%</td></tr>
    <tr><td>Checks or under 80</td><td>99.0% and 99.6%</td><td>9.3% and 9.0%</td><td>100.0% and 100.0%</td><td>42.2% and 43.8%</td></tr>
    <tr><td>Checks or under 90</td><td>99.6% and 100.0%</td><td>16.2% and 16.0%</td><td>100.0% and 100.0%</td><td>71.1% and 71.0%</td></tr>
    <tr><td>Checks or under 95</td><td>99.7% and 100.0%</td><td>35.4% and 35.5%</td><td>100.0% and 100.0%</td><td>100.0% and 100.0%</td></tr>
  </tbody>
</table>
<p>Going from the checks alone to checks plus a cutoff of 90 bought 2.2 and 1.4 points of wrong values caught. It cost about 13 points more right values flagged in both seeds and moved the share of good invoices stopped from none to 71%. We would not stop an invoice on a cutoff of 90 in this setup. If you want the score in the loop, use it to highlight fields on an invoice the rules already stopped, or set it low enough that the stop rate stays tolerable.</p>

<h2>Does scan quality change this?</h2>
<table>
  <thead><tr><th>Tier</th><th>Wrong values, share of present</th><th>Caught by checks</th><th>Caught by under 90</th><th>Right values flagged, checks</th><th>Right values flagged, under 90</th></tr></thead>
  <tbody>
    <tr><td>Clean</td><td>0.7% and 0.9%</td><td>100.0% and 100.0%</td><td>92.9% and 88.2%</td><td>0.0% and 0.0%</td><td>3.0% and 3.0%</td></tr>
    <tr><td>Scan noise</td><td>11.2% and 10.8%</td><td>96.0% and 97.8%</td><td>87.0% and 87.5%</td><td>7.1% and 6.8%</td><td>14.8% and 14.3%</td></tr>
    <tr><td>Skew and blur</td><td>3.2% and 2.5%</td><td>100.0% and 100.0%</td><td>84.3% and 81.6%</td><td>3.7% and 2.5%</td><td>4.3% and 5.1%</td></tr>
    <tr><td>Low resolution</td><td>3.9% and 4.5%</td><td>98.6% and 99.4%</td><td>95.2% and 95.8%</td><td>1.9% and 3.6%</td><td>34.1% and 35.1%</td></tr>
  </tbody>
</table>
<p>The low resolution row stands out. Tesseract is unsure about nearly everything on a small page, so a cutoff of 90 flagged about a third of the right values there, while the checks flagged 1.9% and 3.6%. A cutoff tuned on clean scans would bury a reviewer on faxes. Scan noise is where the checks did worst, 96.0% and 97.8% of wrong values, though at invoice level they missed none of the 114 bad noise invoices in seed 2026 and one of 112 in seed 2027. Clean pages had 28 and 34 wrong values, and the checks caught all of them.</p>

<h2>What got through?</h2>
<p>Three wrong values in seed 2026 and none in seed 2027 passed every check and had a confidence of 90 or more. All three were in the noise tier, two in one invoice and one in another. In one invoice a row was dropped, in the other a row lost its quantity, and the parser shifted the neighbouring numbers one column over. A different number landed in the field and agreed with its own row. The checks flagged both invoices anyway, through other fields, and checks plus a cutoff of 90 flagged every bad invoice in both seeds.</p>
<p>Plenty is still invisible to these checks: a wrong vendor name, a wrong description, two errors that cancel. We left names out of this test because no rule here would reach them. The <a href="/resources/blogs/bank-statement-ocr-errors-balance-check">bank statement balance check</a> has the same blind spots and we wrote them down there.</p>

<h2>What would we build from this?</h2>
<ol>
  <li>Format checks per field first. They are the cheapest, they never fired on a right value in our data, and they caught 85% of the errors by themselves.</li>
  <li>Quantity times price, line sum and total math next, at invoice level. They catch the one digit swaps that formats cannot see, with the field attribution caveat above.</li>
  <li>A required field check, so a missing value stops the invoice instead of becoming a zero.</li>
  <li>Only then a confidence score, and with a cutoff you measured on your own page mix. Our pooled numbers for that are in the <a href="/resources/blogs/ocr-confidence-score-accuracy">confidence test</a>.</li>
  <li>The MRZ on a passport is a check that ships with the document. Our <a href="/resources/blogs/mrz-ocr-check-digit-accuracy-test">MRZ check digit test</a> measures how many wrong reads it flags.</li>
</ol>
<p>The same ideas on pay stubs, including a year to date check that backfired, are in <a href="/resources/blogs/pay-stub-ocr-accuracy-test">our pay stub OCR accuracy test</a>. Similar checks ran in <a href="/resources/blogs/extract-invoice-data-to-excel">our invoice to Excel test</a>, where they flagged 53 of 63 wrong invoices in a 600 invoice set. The 10 they missed were all misread invoice numbers, the one field where a wrong value can still look valid. If you need a test plan for the whole stack, <a href="/resources/blogs/invoice-ocr-test-accounts-payable">how to test invoice OCR for accounts payable</a> covers the metrics, and <a href="/resources/blogs/how-to-fix-ocr-errors">how to fix OCR errors</a> covers what to do after a check fails. If your amounts arrive in inconsistent shapes, run them through <a href="/resources/blogs/data-normalization-extracted-documents">normalization</a> before the format check, or you will flag harmless variants. Law firm e-billing files get the same arithmetic treatment, and the <a href="/resources/blogs/ledes-billing-format">LEDES billing format post</a> checks the math on one line.</p>

<h2>What this test cannot tell you</h2>
<ul>
  <li>The invoices are generated, in four layouts, in English, with US number formats. No handwriting, no stamps, no European decimal commas.</li>
  <li>One engine and one plain extractor. A better extractor would remove many of the stray character errors that the format checks caught so easily, so expect the catch rate to move toward the digit swap figures above.</li>
  <li>Rows are matched to the truth by position, so one dropped row makes every row after it look wrong. That inflates the wrong counts in the noise tier by some amount we did not measure.</li>
  <li>Many wrong ids and dates are label text or a speck stuck onto a correct value, such as a PO number with the word number in front of it. We count them as wrong because the extractor would pass them on, though the digits are right.</li>
  <li>The ID format check knows each layout's pattern in advance, like a per vendor pattern. Without a known pattern it would catch far fewer wrong numbers, as in <a href="/resources/blogs/extract-invoice-data-to-excel">the Excel test</a>, where 10 of 17 wrong invoice numbers got through.</li>
  <li>Both seeds come from the same generator, so two seeds agreeing shows stable sampling and nothing about your documents.</li>
  <li>Tax rounding differences were tolerated to 5 cents. We did not test a tighter limit, so we cannot say how many false alarms a stricter tax check would add on layouts that round per line.</li>
</ul>

<h2>How do you run it on your own invoices?</h2>
<p>You need Python 3.9 or newer, numpy, Pillow and Tesseract 5 on your path. These three steps generate invoices, read them and score them, or run <code>all</code> to do the three in a row:</p>
<pre><code>python3 ocr_validation_rules_test.py generate data --seed 2026 --per-cell 30
python3 ocr_validation_rules_test.py ocr data
python3 ocr_validation_rules_test.py score data</code></pre>
<p>The score step writes <code>fields.csv</code>, one row per field with the truth, the OCR value, the confidence, the status and every check that fired, plus <code>invoices.csv</code> and <code>results.json</code>. To use your own invoices, write a <code>truth.json</code> in the same shape the generator makes (each page has an id, a file, a layout name, a tier, a fields object and a list of rows with qty, unit and amount) and add a layout entry for your own labels and formats. We ran each seed twice, from generation through OCR. The truth files and OCR output were byte for byte identical, and so were the scored files.</p>
<p>If you would rather test a hosted API than build the extractor yourself, put it through the same fields and checks. DocsAPI is built by HyperVerge and starts from $0.02 per page, with a demo and then a free 30 day trial for qualified lenders. We have not measured it in this test, so none of the rule results above apply to it. See <a href="/pricing">pricing</a>, and the <a href="/use-cases/invoice-processing">invoice processing use case page</a> if invoices are what you need to read.</p>

<h2>The script and the results</h2>
<ul>
  <li><a href="/downloads/ocr-validation-rules-test/ocr_validation_rules_test.py">ocr_validation_rules_test.py</a></li>
  <li><a href="/downloads/ocr-validation-rules-test/fields_seed2026.csv">fields_seed2026.csv</a> and <a href="/downloads/ocr-validation-rules-test/fields_seed2027.csv">fields_seed2027.csv</a>, one row per field</li>
  <li><a href="/downloads/ocr-validation-rules-test/invoices_seed2026.csv">invoices_seed2026.csv</a> and <a href="/downloads/ocr-validation-rules-test/invoices_seed2027.csv">invoices_seed2027.csv</a>, one row per invoice</li>
  <li><a href="/downloads/ocr-validation-rules-test/results_seed2026.json">results_seed2026.json</a> and <a href="/downloads/ocr-validation-rules-test/results_seed2027.json">results_seed2027.json</a>, every figure used above</li>
</ul>

  `,
  image: "/images/intelligent-document-processing.png",
  featuredImage: "/images/intelligent-document-processing.png",
  category: "OCR How-To",
  date: "December 6, 2026",
  datePublished: "2026-12-06T00:00:00.000Z",
  dateModified: "2026-12-06T00:00:00.000Z",
  last_updated: "December 6, 2026",
  readTime: "16 min read",
  author: nupuraUghade,
  primary_keyword: "invoice ocr validation rules",
  secondary_keywords: [
    "ocr invoice validation",
    "invoice math checks ocr",
    "subtotal plus tax equals total check",
    "validate ocr extracted invoice data",
    "ocr errors invoice arithmetic",
    "invoice ocr error detection",
  ],
  tags: ["OCR validation", "invoice processing", "Tesseract", "accounts payable"],
  cluster: "ai-doc",
  faq: [
    {
      question: "Can arithmetic checks catch OCR errors on invoices?",
      answer:
        "Some of them. In our test of 960 generated invoices read by Tesseract 5.5.2, arithmetic checks alone flagged 20.5% and 20.3% of wrong values. They added about 13 points on top of format checks, mostly by catching a digit swapped for another digit, which still looks like a valid number. They are better at saying which invoice is wrong than which number.",
    },
    {
      question: "Which checks catch the most OCR errors on invoices?",
      answer:
        "Format checks on amounts, quantities, ids and dates. Together they flagged 84.7% and 85.4% of the wrong values in our two seeds and never flagged a right value. Adding line math, line sum, total math and a tax rate check brought the total to 97.4% and 98.6%.",
    },
    {
      question: "Is a confidence score or a rule check better at catching OCR errors?",
      answer:
        "In our data the rule checks caught more and raised fewer false alarms: 97.4% and 98.6% of wrong values against 88.4% and 88.7% for a cutoff under 90. Together they missed 3 values in one seed and none in the other. The cutoff was slightly better only on a digit swapped for another digit.",
    },
    {
      question: "How many correct invoices do validation rules stop by mistake?",
      answer:
        "None in our test. The checks fired on 0 of 180 and 0 of 176 invoices that were read fully right. A confidence cutoff under 90 stopped 71.1% and 71.0% of them, and a cutoff under 95 stopped all of them, because an invoice has about 32 values and Tesseract scores few of them above 95.",
    },
    {
      question: "What errors do invoice math checks miss?",
      answer:
        "A wrong value that stays valid and consistent: a different invoice number, a wrong vendor name, or two errors that cancel. In our test, 3 wrong values in seed 2026 passed every check and scored 90 or more, all after a row parsed one column over. Invoice number digit swaps cannot be seen by any rule, and we found one in two seeds.",
    },
    {
      question: "Should I stop an invoice when the OCR confidence is low?",
      answer:
        "We would not use a cutoff of 90 as the stop rule. In our test it stopped 71% of fully correct invoices. Stop on failed checks, and use the score to highlight fields on an invoice the checks already stopped, or set the cutoff low enough that the stop rate is tolerable. Measure it on your own page mix.",
    },
  ],
}

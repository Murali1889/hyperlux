import type { BlogPost } from "@/types/resources"
import { nupuraUghade } from "../authors"

export const blog57: BlogPost = {
  id: "new-57",
  title: "Pay Stub OCR Accuracy: 960 Stubs Tested (2026)",
  slug: "pay-stub-ocr-accuracy-test",
  excerpt:
    "Tesseract read every field on clean generated pay stubs and got 4.7% and 5.4% of the values it read wrong on scanned ones. Ten checks caught 93.4% and 93.8% of the wrong values. The year to date check flagged 95% of correct mid-year hires. Method, data and script.",
  description:
    "960 generated pay stubs read with Tesseract 5.5.2: which fields fail first, which checks catch the errors, and why the year to date check backfires.",
  metaTag: "Pay Stub OCR Accuracy: What Fails and Which Checks Work",
  summary:
    "A Python harness generated 480 pay stubs per seed (4 layouts, 4 quality tiers, two seeds), read them with Tesseract 5.5.2, extracted 12 to 18 fields per stub and ran ten checks on the extracted values. Clean pages read with no errors. On the damaged tiers 4.7% and 5.4% of the values read were wrong, and half of those were a misread decimal point. The checks flagged 93.4% and 93.8% of wrong values, and a confidence cutoff under 90 flagged 91.1% and 92.7%. The year to date check caught almost nothing and flagged 95% of correct stubs from mid-year hires.",
  content: `
<p>On clean pages, Tesseract read every pay stub field correctly. On scanned-looking pages it did not: 4.7% and 5.4% of the values it read were wrong in our two test runs of 480 generated pay stubs each. Ten format, arithmetic and ordering checks caught 93.4% and 93.8% of those wrong values, and a confidence cutoff of 90 caught 91.1% and 92.7%. Used together they missed 7 values in one run and 3 in the other.</p>
<p>The result most people will not expect is about one check. A check that compares year to date gross with current gross times the pay periods elapsed caught almost no OCR errors, and it flagged 95.7% and 95.2% of the fully correct stubs that came from mid-year hires. We show the numbers, and the tolerance sweep that explains why no setting fixes it.</p>
<p>This is our own baseline on generated pay stubs read by one free engine. It is not a vendor benchmark and it is not a DocsAPI result. We did not run DocsAPI through this test. Every figure comes from the script and CSVs linked at the end. For how the way a stub is uploaded (scan, screenshot or phone photo) changes these numbers, see <a href="/resources/blogs/phone-photo-vs-scan-ocr-accuracy">phone photo vs scan vs screenshot OCR accuracy</a>.</p>

<h2>What did we run?</h2>
<p>The generator draws pay stubs in four layouts. Each has an employer, an employee, a pay period start and end, a pay date, then a table with a current column and a year to date column. Gross pay, the deductions and net pay are rows in that table. The layouts differ in labels, fonts, date format, pay frequency and how deductions are printed.</p>
<table>
  <thead><tr><th>Layout</th><th>Pay frequency</th><th>Earnings</th><th>Deductions</th><th>How deductions print</th><th>Fields per stub</th></tr></thead>
  <tbody>
    <tr><td>Sans serif</td><td>Biweekly</td><td>Salaried, one gross line</td><td>6</td><td>Plain numbers</td><td>12</td></tr>
    <tr><td>Serif</td><td>Semi-monthly</td><td>Salaried, one gross line</td><td>6</td><td>In parentheses</td><td>12</td></tr>
    <tr><td>Monospace hourly</td><td>Weekly</td><td>Regular and overtime lines with hours and rate</td><td>6</td><td>Plain numbers</td><td>18</td></tr>
    <tr><td>Verdana, many deductions</td><td>Monthly</td><td>Salaried, one gross line</td><td>8</td><td>With a minus sign</td><td>14</td></tr>
  </tbody>
</table>
<p>The deductions are federal tax, state tax, social security, Medicare, a 401(k) contribution and health insurance. The monthly layout adds dental and union dues. Social security is 6.2% of gross and Medicare is 1.45% of gross. The other amounts are drawn at random, and net pay is gross minus the deductions to the cent. Salaried gross is a fixed annual salary divided by the number of pay periods, so year to date gross is gross times the periods elapsed. Hourly stubs have 40 regular hours at a rate from $14 to $45, overtime of 0 to 12 hours at time and a half (a quarter of stubs have none), and a year to date figure built from earlier weeks that vary by up to 15% either way. Pay dates fall in 2025 and 2026 on a real calendar for each frequency.</p>
<p>One more detail matters later. In 15% of stubs, the employee is a mid-year hire, so the year to date figure covers fewer pay periods than the calendar says. That is 68 and 71 of the 480 stubs in the two runs.</p>
<p>We made 30 stubs for every layout and quality tier, 480 per seed, and ran two seeds (2026 and 2027), so 960 stubs and 13,440 fields. The quality tiers are the same recipe as in <a href="/resources/blogs/ocr-validation-rules-invoice-math-checks">our invoice validation test</a>.</p>
<table>
  <thead><tr><th>Quality tier</th><th>What we did to the clean 200 dpi page</th></tr></thead>
  <tbody>
    <tr><td>Clean</td><td>Nothing, saved as PNG</td></tr>
    <tr><td>Scan noise</td><td>Blur radius 0.6, Gaussian noise with a standard deviation of 12, about 0.2% black and 0.2% white specks</td></tr>
    <tr><td>Skew and blur</td><td>Rotated 1.5 to 3.5 degrees, blur radius 1.2, noise with a standard deviation of 12</td></tr>
    <tr><td>Low resolution</td><td>Shrunk to 100 dpi, noise with a standard deviation of 6, JPEG quality 60</td></tr>
  </tbody>
</table>
<p>The extraction step is deliberately plain. We estimate the skew of each page with a projection profile and rotate it back, run Tesseract 5.5.2 in page mode 6, group the words into rows by vertical position, find each row by its label text (a fuzzy match, so one wrong letter in a label still works), and take the numbers from the right of the row. Because every row has a year to date column, the current value is the second number from the right, and the year to date value is the last. No templates and no learned model. A real pipeline would extract better than this, so treat the absolute error rates as ours and compare the shapes.</p>
<p>A value counts as wrong when it was read and differs from what we drew. A dollar sign, parentheses and a minus sign are ignored when comparing amounts, and dates must match exactly. A value counts as missing when the extractor found nothing. Missing values are reported on their own and left out of the catch rates, because a presence check flags them trivially. That left 316 wrong values among 6,670 present ones in seed 2026 (4.7%), and 357 among 6,672 in seed 2027 (5.4%). Another 50 and 48 values were missing.</p>
<p>The ten checks all look only at the extracted values and never at the truth:</p>
<table>
  <thead><tr><th>Check</th><th>Fires when</th></tr></thead>
  <tbody>
    <tr><td>Amount format</td><td>A money value is not shaped like 1,234.56, with optional dollar sign, parentheses or minus</td></tr>
    <tr><td>Date format</td><td>A date does not parse in the layout's format, or the year is outside 2024 to 2027</td></tr>
    <tr><td>Date order</td><td>Start is not before end, end is not before pay date, the period is not 5 to 31 days, or pay date is more than 10 days after the period end</td></tr>
    <tr><td>Net math</td><td>Gross minus all deductions is not net pay</td></tr>
    <tr><td>Hours times rate</td><td>Hours times rate is not the amount on the regular or overtime line</td></tr>
    <tr><td>Earnings add up</td><td>Regular plus overtime pay is not gross</td></tr>
    <tr><td>FICA rates</td><td>Social security is more than a cent from 6.2% of gross, or Medicare from 1.45%</td></tr>
    <tr><td>Net below gross</td><td>Net pay is not smaller than gross pay</td></tr>
    <tr><td>YTD at least current</td><td>Year to date gross is smaller than current gross</td></tr>
    <tr><td>YTD against periods</td><td>Year to date gross is more than 2% from gross times the pay periods elapsed (25% for the hourly layout)</td></tr>
  </tbody>
</table>
<p>A wrong value counts as caught if at least one firing check names it. The arithmetic checks name several fields at once, which matters later.</p>

<h2>How accurate was the read?</h2>
<p>Clean pages gave 0 wrong values out of 1,680 in each seed. Everything below comes from the three damaged tiers.</p>
<table>
  <thead><tr><th>Quality tier</th><th>Wrong values, seed 2026</th><th>Wrong values, seed 2027</th><th>Missing, both seeds</th></tr></thead>
  <tbody>
    <tr><td>Clean</td><td>0 (0.0%)</td><td>0 (0.0%)</td><td>0 and 0</td></tr>
    <tr><td>Scan noise</td><td>194 (11.9%)</td><td>221 (13.4%)</td><td>44 and 35</td></tr>
    <tr><td>Skew and blur</td><td>54 (3.2%)</td><td>61 (3.6%)</td><td>2 and 5</td></tr>
    <tr><td>Low resolution</td><td>68 (4.1%)</td><td>75 (4.5%)</td><td>4 and 8</td></tr>
  </tbody>
</table>
<p>Scan noise did the most damage by a wide margin. It produced 61% and 62% of all the wrong values, and the noise tier is where most of the punctuation errors described below come from. Rotating the page a few degrees and blurring it hurt less than specks and grain did. That fits specks landing next to small marks like decimal points, but we did not test that directly.</p>
<table>
  <thead><tr><th>Layout</th><th>Wrong values, seed 2026</th><th>Wrong values, seed 2027</th><th>Missing, both seeds</th></tr></thead>
  <tbody>
    <tr><td>Sans serif, biweekly</td><td>1.8%</td><td>1.7%</td><td>7 and 8</td></tr>
    <tr><td>Serif, semi-monthly</td><td>2.7%</td><td>3.8%</td><td>4 and 2</td></tr>
    <tr><td>Monospace hourly, weekly</td><td>6.8%</td><td>8.0%</td><td>35 and 35</td></tr>
    <tr><td>Verdana, monthly</td><td>6.3%</td><td>6.5%</td><td>4 and 3</td></tr>
  </tbody>
</table>
<p>The hourly layout produced most of the missing values, 35 in each seed, and 29 and 22 of them came from the noise tier. They were spread over many fields (the hours and rate cells, social security, the 401(k) line), so the layout's tight columns and small monospace type look like the cause, though we did not isolate it. The Verdana layout with eight deductions had the next highest wrong rate. It also has the most small amounts per page, such as dental and union dues, and small amounts were the weakest fields, as the next section shows.</p>

<h2>Which fields fail first?</h2>
<table>
  <thead><tr><th>Field group</th><th>Wrong, seed 2026</th><th>Wrong, seed 2027</th></tr></thead>
  <tbody>
    <tr><td>Gross YTD</td><td>1.9%</td><td>0.4%</td></tr>
    <tr><td>Gross, net, regular and overtime pay</td><td>2.9%</td><td>3.1%</td></tr>
    <tr><td>Dates</td><td>3.1%</td><td>4.6%</td></tr>
    <tr><td>Deductions</td><td>6.0%</td><td>6.6%</td></tr>
    <tr><td>Hourly rates</td><td>8.2%</td><td>11.2%</td></tr>
    <tr><td>Hours</td><td>10.4%</td><td>9.9%</td></tr>
  </tbody>
</table>
<p>The biggest numbers on a stub, gross, net and the year to date total, were the easiest. They are printed in bold in our layouts, and they are the numbers an income calculation leans on. The fields that failed first were the small ones: overtime hours (13.0% and 13.9% wrong), union dues (11.8% and 10.8%), dental (10.8% and 11.7%), then Medicare and social security at about 6.6% to 6.9%. Federal tax was better at 3.8% and 5.7%. We did not dig into why small amounts did worse. A stub with a clean total can still carry a wrong deduction, and a wrong deduction changes the income a lender would calculate.</p>

<h2>What do the wrong values look like?</h2>
<table>
  <thead><tr><th>Type of error</th><th>Seed 2026</th><th>Seed 2027</th><th>Example from the data</th></tr></thead>
  <tbody>
    <tr><td>Punctuation changed, digits right</td><td>159 (50.3%)</td><td>183 (51.3%)</td><td>62.90 read as 62:90, 121.13 as 121-13, 177.19 as 177.19.</td></tr>
    <tr><td>Unreadable as an amount</td><td>100 (31.6%)</td><td>102 (28.6%)</td><td>5,271.38 read as §,271.38, a date read as O1 Apr 2025</td></tr>
    <tr><td>One digit replaced</td><td>33 (10.4%)</td><td>50 (14.0%)</td><td>135.25 read as 435.25, 279.07 as 219.07</td></tr>
    <tr><td>Digit dropped or added</td><td>16 (5.1%)</td><td>18 (5.0%)</td><td>75.94 read as 715.94, 42,177.22 as 427,277.22</td></tr>
    <tr><td>A neighbouring cell's value</td><td>8 (2.5%)</td><td>4 (1.1%)</td><td>A rate of 21.29 read as 851.60, the pay column next to it</td></tr>
  </tbody>
</table>
<p>Half of the wrong values had the right digits and the wrong punctuation. A decimal point came back as a colon or a hyphen, or a trailing period stuck to the end. Our baseline has no repair step, so it counts them as errors. A small step that turns a colon or hyphen between digits into a decimal point in a money field, and strips a trailing period, would repair many of them. That is also why a plain format check catches nearly all of them: a value like 62:90 is not an amount.</p>
<p>The errors that matter more are the last three rows. Together they were 57 and 72 values, 18.0% and 20.2% of the wrong values, and many of them look like perfectly good amounts. A 435.25 is as plausible as a 135.25. These are the values that a format check cannot see.</p>

<h2>How many wrong values did the checks catch?</h2>
<table>
  <thead><tr><th>Measure, over present values</th><th>Seed 2026</th><th>Seed 2027</th></tr></thead>
  <tbody>
    <tr><td>Wrong values</td><td>316</td><td>357</td></tr>
    <tr><td>Caught by the ten checks</td><td>93.4% (90.7 to 96.1)</td><td>93.8% (91.5 to 96.3)</td></tr>
    <tr><td>Caught by confidence under 90</td><td>91.1% (88.1 to 94.1)</td><td>92.7% (89.8 to 95.4)</td></tr>
    <tr><td>Caught by checks or under 90</td><td>97.8% (95.7 to 99.7)</td><td>99.2% (98.1 to 100.0)</td></tr>
    <tr><td>Passed the checks and scored 90 or more</td><td>7</td><td>3</td></tr>
    <tr><td>Right values flagged by the checks</td><td>4.3% (3.4 to 5.4)</td><td>5.4% (4.3 to 6.8)</td></tr>
    <tr><td>Right values flagged by confidence under 90</td><td>19.3% (17.7 to 21.0)</td><td>19.1% (17.3 to 20.8)</td></tr>
    <tr><td>Right values flagged by either</td><td>22.7% (20.9 to 24.4)</td><td>23.1% (21.1 to 25.1)</td></tr>
  </tbody>
</table>
<p>The brackets are 95% intervals from resampling stubs. The rules and the confidence cutoff land close together on how many errors they catch, and the rules flag about a quarter as many right values. Both are worth reading in the light of the next two sections, because the 4.3% and 5.4% are not what they seem.</p>

<h2>Which check did the work?</h2>
<table>
  <thead><tr><th>Check</th><th>Wrong values flagged, 2026 and 2027</th><th>Flagged by this check alone</th><th>Right values flagged</th></tr></thead>
  <tbody>
    <tr><td>Amount format</td><td>222 (70.3%) and 227 (63.6%)</td><td>212 and 219</td><td>6 and 9</td></tr>
    <tr><td>Date format</td><td>42 (13.3%) and 66 (18.5%)</td><td>42 and 66</td><td>0 and 0</td></tr>
    <tr><td>Date order</td><td>0 and 0</td><td>0 and 0</td><td>0 and 0</td></tr>
    <tr><td>Net math</td><td>23 (7.3%) and 26 (7.3%)</td><td>10 and 11</td><td>121 and 166</td></tr>
    <tr><td>Hours times rate</td><td>11 (3.5%) and 16 (4.5%)</td><td>3 and 11</td><td>19 and 29</td></tr>
    <tr><td>Earnings add up</td><td>5 (1.6%) and 6 (1.7%)</td><td>1 and 3</td><td>10 and 12</td></tr>
    <tr><td>FICA rates</td><td>14 (4.4%) and 16 (4.5%)</td><td>2 and 3</td><td>17 and 19</td></tr>
    <tr><td>Net below gross</td><td>3 (0.9%) and 6 (1.7%)</td><td>0 and 0</td><td>3 and 4</td></tr>
    <tr><td>YTD at least current</td><td>0 and 0</td><td>0 and 0</td><td>0 and 0</td></tr>
    <tr><td>YTD against periods</td><td>3 (0.9%) and 4 (1.1%)</td><td>2 and 0</td><td>119 and 128</td></tr>
  </tbody>
</table>
<p>The format checks did most of the work again. The amount and date format checks, with the date order, net below gross and YTD at least current checks, flagged 84.5% and 83.8% of wrong values and only 0.14% and 0.21% of right ones. Arithmetic added the rest. With the year to date check switched off, all the other checks caught 92.7% and 93.8% of wrong values, so arithmetic added about 8 and 10 points on top of format. That is the same story as in the invoice test.</p>
<p>Two checks never fired at all in either run: date order and year to date at least current gross. They are cheap and they would catch an obviously broken stub, so we would keep them, but a misread date that still parses keeps its order, and a misread year to date figure is almost never smaller than current pay. They are not OCR error detectors.</p>
<p>The net math check names every field in the sum, gross, net and every deduction, because it cannot say which one is wrong. It flagged 121 and 166 right values for that reason. Every one of those sits on a stub where some other value was misread, because the net math always holds for the true values. The false alarm section shows the effect on whole stubs.</p>

<h2>Does the year to date check earn its place?</h2>
<p>No, not as an OCR check. It flagged 3 of 316 and 4 of 357 wrong values, and 119 and 128 right ones. The reason is the 15% of stubs from mid-year hires. A person who started in March has a year to date figure that is correct and a period count that the calendar cannot know, so the check sees a big gap and fires.</p>
<p>To separate the check from OCR, we ran it on the true values only, with no OCR involved, at several tolerances. The share of stubs flagged is the share of mid-year hires and of ordinary hourly variation.</p>
<table>
  <thead><tr><th>Tolerance</th><th>Salaried, not mid-year</th><th>Salaried mid-year hires</th><th>Hourly, not mid-year</th><th>Hourly mid-year hires</th></tr></thead>
  <tbody>
    <tr><td>0.5%</td><td>0.0% and 0.0%</td><td>100% and 100%</td><td>82% and 72%</td><td>100% and 100%</td></tr>
    <tr><td>2%</td><td>0.0% and 0.0%</td><td>100% and 100%</td><td>33% and 22%</td><td>100% and 100%</td></tr>
    <tr><td>5%</td><td>0.0% and 0.0%</td><td>100% and 98.0%</td><td>4% and 3%</td><td>100% and 95%</td></tr>
    <tr><td>10%</td><td>0.0% and 0.0%</td><td>97.9% and 92.2%</td><td>0% and 0%</td><td>90% and 85%</td></tr>
    <tr><td>25%</td><td>0.0% and 0.0%</td><td>81.3% and 74.5%</td><td>0% and 0%</td><td>80% and 65%</td></tr>
    <tr><td>40%</td><td>0.0% and 0.0%</td><td>64.6% and 58.8%</td><td>0% and 0%</td><td>45% and 55%</td></tr>
  </tbody>
</table>
<p>Each cell shows seed 2026, then seed 2027. For ordinary hourly pay, a tolerance of 10% or more stops the false alarms, because weekly pay varies. For mid-year hires, no tolerance fixes it. At 40% the check still flagged 59% and 65% of the salaried mid-year hires. The check does not know the hire date, and our generated stubs do not print one. If you have a hire date, a year to date check that uses it is a sensible consistency test, and it can help against a forged total. That is a different job from catching a misread digit.</p>
<p>The effect on whole stubs is large. Among the 304 and 285 stubs in which every value was read right, the full rule set flagged 15.1% (46) and 15.8% (45). Of the mid-year hires in that group, 44 of 46 and 40 of 42 were flagged. Of the rest, only 2 of 258 and 5 of 243 were. With the year to date check switched off, the same rule set flagged 1.0% (3) and 2.1% (6) of fully correct stubs and still flagged the same bad stubs.</p>

<h2>Where a confidence cutoff still wins</h2>
<p>The more interesting group is the wrong values that still look like valid amounts or dates, because no format check can flag them. There were 52 in seed 2026 and 64 in seed 2027, 16.5% and 17.9% of all wrong values.</p>
<table>
  <thead><tr><th>Wrong values that still look valid</th><th>Seed 2026</th><th>Seed 2027</th></tr></thead>
  <tbody>
    <tr><td>Count</td><td>52</td><td>64</td></tr>
    <tr><td>Caught by any check</td><td>31 (59.6%)</td><td>42 (65.6%)</td></tr>
    <tr><td>Caught by confidence under 90</td><td>44 (84.6%)</td><td>59 (92.2%)</td></tr>
    <tr><td>Caught by checks or under 90</td><td>45 (86.5%)</td><td>61 (95.3%)</td></tr>
    <tr><td>Passed both</td><td>7</td><td>3</td></tr>
  </tbody>
</table>
<p>On this group the cutoff beat the checks. Of 31 and 45 single digit replacements, the checks caught 22 and 31 while the cutoff caught 31 and 43. A digit swapped inside a dental premium or an overtime rate only shows up in the arithmetic when every other number on the stub was also read, and not every pay stub line is tied to a formula. The neighbouring cell's value errors were the hardest for both: the checks caught 0 of 8 and 1 of 4, and the cutoff caught 2 of 8 and 1 of 4.</p>
<p>So a rule set gets the bulk, and a confidence score is the cheapest way to look at the rest. In the invoice test, rules beat the cutoff on every error type but one. Pay stubs have fewer numbers tied to a formula, which is our guess for why the cutoff is worth more here.</p>
<table>
  <thead><tr><th>Confidence cutoff</th><th>Wrong values caught, 2026 and 2027</th><th>Right values flagged, 2026 and 2027</th></tr></thead>
  <tbody>
    <tr><td>Under 70</td><td>66.5% and 59.7%</td><td>4.3% and 4.1%</td></tr>
    <tr><td>Under 80</td><td>80.1% and 77.3%</td><td>7.7% and 7.5%</td></tr>
    <tr><td>Under 85</td><td>85.8% and 85.2%</td><td>11.2% and 11.2%</td></tr>
    <tr><td>Under 90</td><td>91.1% and 92.7%</td><td>19.3% and 19.1%</td></tr>
    <tr><td>Under 95</td><td>97.5% and 99.2%</td><td>45.3% and 44.3%</td></tr>
  </tbody>
</table>
<p>A cutoff of 80 on top of the checks caught 97.8% and 97.8% of wrong values and flagged 11.7% and 12.3% of right ones. A cutoff of 90 on top of the checks caught 97.8% and 99.2% at a price of 22.7% and 23.1% of right values. In both seeds, 28 and 26 wrong values scored 90 or higher, 8.9% and 7.3% of the wrong ones, so a high score is no guarantee. Our <a href="/resources/blogs/ocr-confidence-score-accuracy">confidence score test</a> has the full calibration curves.</p>

<h2>What did the checks cost in false alarms?</h2>
<table>
  <thead><tr><th>Stub level, seed 2026 and seed 2027</th><th>Seed 2026</th><th>Seed 2027</th></tr></thead>
  <tbody>
    <tr><td>Stubs with a wrong or missing value</td><td>176 (36.7%)</td><td>195 (40.6%)</td></tr>
    <tr><td>Flagged by the checks (a missing value counts as a failure)</td><td>97.7% (172)</td><td>100% (195)</td></tr>
    <tr><td>Flagged by confidence under 90</td><td>98.9% (174)</td><td>97.9% (191)</td></tr>
    <tr><td>Flagged by checks or under 90</td><td>100% (176)</td><td>100% (195)</td></tr>
    <tr><td>Stubs with every value right</td><td>304</td><td>285</td></tr>
    <tr><td>Flagged by the checks</td><td>15.1% (46)</td><td>15.8% (45)</td></tr>
    <tr><td>Flagged by the checks, YTD check off</td><td>1.0% (3)</td><td>2.1% (6)</td></tr>
    <tr><td>Flagged by confidence under 90</td><td>58.2% (177)</td><td>52.6% (150)</td></tr>
    <tr><td>Flagged by checks or under 90</td><td>64.8% (197)</td><td>59.6% (170)</td></tr>
  </tbody>
</table>
<p>This is where a stub level cutoff costs you. More than half of the correct stubs have at least one field scoring under 90, because a stub has 12 to 18 values and Tesseract scores some of them low even when it reads them right. The rules, without the year to date check, flagged about 1% and 2% of correct stubs. If you need one stop rule for a stub, the checks are the better choice, with the cutoff used to highlight fields on a stub the checks have already stopped.</p>

<h2>What got through?</h2>
<p>Seven wrong values in seed 2026 and three in seed 2027 passed every check and scored 90 or more. In seed 2026, six of the seven were in the hourly layout, in the noise and low resolution tiers, where the hours or the rate cell took the value of the cell beside it after a column shifted (a rate of 21.29 came back as 851.60, which is the regular pay column). The seventh was a dental premium of 19.37 read as 719.37. In seed 2027, one was a 401(k) of 125.21 read as 425.21, and two were regular hours read as 32.84 and 43.38 in the hourly layout. Every stub that held one of these was still flagged, by the checks or by a low score on another field, so no bad stub got through in either seed.</p>
<p>The test cannot see the following at all. A wrong employer or employee name, a wrong pay date that stays in order, and a stub whose numbers were edited so the arithmetic still works. Math checks are not forgery checks. A forger fixes the math. For that problem see <a href="/resources/blogs/detect-edited-bank-statement-pdf">how to detect an edited PDF</a>, which covers the file level signals, and <a href="/resources/blogs/document-fraud-detection-api">document fraud detection APIs</a>.</p>

<h2>What would we build from this?</h2>
<ol>
  <li>Format checks per field first. They flagged 84% of the wrong values and almost never fired on a right one.</li>
  <li>A small repair step for punctuation in money fields, so a colon, hyphen or trailing period does not become a false error or a manual review. We did not build it, so our numbers carry those errors.</li>
  <li>Net math, hours times rate and earnings add up, run at stub level. They catch digit swaps that formats cannot see, and they cannot say which cell is wrong.</li>
  <li>A required field check, so a missing gross or net stops the stub instead of becoming a zero.</li>
  <li>A confidence cutoff around 80 on top, to highlight fields on a stub that already failed. At 90 it flagged more than half of the correct stubs here.</li>
  <li>Year to date math only as a consistency check with a hire date in hand, and not as an OCR check.</li>
</ol>
<p>If you are building the income verification step around this extraction, <a href="/resources/blogs/pay-stub-income-verification-ocr">pay stub income verification with OCR</a> covers cross-checking a stub against bank deposits, which a misread digit cannot defeat. Similar row by row checks ran on <a href="/resources/blogs/bank-statement-ocr-errors-balance-check">bank statements</a>, and the invoice version of this test is <a href="/resources/blogs/ocr-validation-rules-invoice-math-checks">do invoice math checks catch OCR errors</a>. For a test plan around the whole stack, <a href="/resources/blogs/invoice-ocr-test-accounts-payable">how to test invoice OCR</a> applies to stubs as well, and <a href="/resources/blogs/how-to-fix-ocr-errors">how to fix OCR errors</a> covers the next step after a check fails. For other income documents, see <a href="/resources/blogs/w2-1099-tax-form-ocr-underwriting">W-2 and 1099 OCR for underwriting</a> and <a href="/resources/blogs/mortgage-ocr">mortgage OCR</a>.</p>

<h2>What this test cannot tell you</h2>
<ul>
  <li>The stubs are generated, in four layouts, in English, with US number formats. Real payroll providers have hundreds of layouts, with earning codes, bonus lines, retroactive pay and multi-page statements. No handwriting, no photos taken on a phone.</li>
  <li>One engine and one plain extractor. A better extractor would remove many of the stray character errors that the format checks caught so easily, so expect the catch rate to move toward the digit replacement figures above.</li>
  <li>Social security and Medicare are exact percentages of gross in our data. On many real stubs, pre-tax deductions lower the taxable base, so the FICA check is the least portable of the ten and would fire on correct stubs. We kept it because it caught values nothing else did, and we do not recommend it as written.</li>
  <li>The 15% share of mid-year hires is our assumption. The year to date result depends on it, though the direction does not.</li>
  <li>The year to date figures in our stubs follow a simple rule. Real ones carry bonuses, prior employer amounts, unpaid leave and corrections.</li>
  <li>The punctuation count depends on our decision to treat a trailing period or a colon as a wrong value. A repair step would turn many of those into right values.</li>
  <li>This measures misreads. It does not say whether a stub is genuine, or whether the income is real.</li>
  <li>Both seeds come from the same generator, so two seeds agreeing shows stable sampling and says nothing about your documents.</li>
</ul>

<h2>How do you run it on your own pay stubs?</h2>
<p>You need Python 3.9 or newer, numpy, Pillow and Tesseract 5 on your path. These three steps generate the stubs, read them and score them, or run <code>all</code> to do the three in a row:</p>
<pre><code>python3 ocr_paystub_test.py generate data --seed 2026 --per-cell 30
python3 ocr_paystub_test.py ocr data
python3 ocr_paystub_test.py score data</code></pre>
<p>The score step writes <code>fields.csv</code>, one row per field with the truth, the OCR value, the confidence, the status, the error type and every check that fired, plus <code>stubs.csv</code> and <code>results.json</code>. To use your own stubs, write a <code>truth.json</code> in the same shape the generator makes (each page has an id, a file, a layout name, a tier and a fields object) and add a layout entry for your own labels, columns and date format. We ran seed 2026 twice from generation through OCR to scoring. The truth file, the OCR output and every scored file were byte for byte identical.</p>
<p>If you would rather test a hosted API than build the extractor yourself, put it through the same fields and checks. DocsAPI is built by HyperVerge and starts from $0.02 per page, with a demo and then a free 30 day trial for qualified lenders. We have not measured it on pay stubs in this test, so none of the results above apply to it. See <a href="/pricing">pricing</a>, or <a href="/book-demo">book a demo</a> if you want to see it on your own documents.</p>

<h2>The script and the results</h2>
<ul>
  <li><a href="/downloads/ocr-paystub-test/ocr_paystub_test.py">ocr_paystub_test.py</a></li>
  <li><a href="/downloads/ocr-paystub-test/fields_seed2026.csv">fields_seed2026.csv</a> and <a href="/downloads/ocr-paystub-test/fields_seed2027.csv">fields_seed2027.csv</a>, one row per field</li>
  <li><a href="/downloads/ocr-paystub-test/stubs_seed2026.csv">stubs_seed2026.csv</a> and <a href="/downloads/ocr-paystub-test/stubs_seed2027.csv">stubs_seed2027.csv</a>, one row per stub</li>
  <li><a href="/downloads/ocr-paystub-test/results_seed2026.json">results_seed2026.json</a> and <a href="/downloads/ocr-paystub-test/results_seed2027.json">results_seed2027.json</a>, every figure used above</li>
</ul>

  `,
  image: "/images/intelligent-document-processing.png",
  featuredImage: "/images/intelligent-document-processing.png",
  category: "OCR How-To",
  date: "December 7, 2026",
  datePublished: "2026-12-07T00:00:00.000Z",
  dateModified: "2026-12-07T00:00:00.000Z",
  last_updated: "December 7, 2026",
  readTime: "17 min read",
  author: nupuraUghade,
  primary_keyword: "pay stub ocr",
  secondary_keywords: [
    "pay stub ocr accuracy",
    "extract data from pay stubs",
    "paystub ocr income verification",
    "validate ocr pay stub data",
    "payslip ocr",
    "pay stub data extraction errors",
  ],
  tags: ["pay stub OCR", "income verification", "Tesseract", "OCR validation"],
  cluster: "ai-doc",
  faq: [
    {
      question: "How accurate is OCR on pay stubs?",
      answer:
        "In our test of 960 generated pay stubs read by Tesseract 5.5.2, clean pages read with no errors. On pages with scan noise, skew or low resolution, 4.7% and 5.4% of the values it read were wrong in two seeds of 480 stubs. Gross, net and year to date pay were the most accurate fields. Small amounts such as overtime hours, dental and union dues failed most often.",
    },
    {
      question: "Which pay stub fields does OCR get wrong first?",
      answer:
        "The small ones. In our data overtime hours were wrong 13.0% and 13.9% of the time, union dues 11.8% and 10.8%, and dental 10.8% and 11.7%. Gross pay, net pay and year to date gross were wrong 0.4% to 3.1% of the time. Half of all wrong values had the right digits and a misread decimal point.",
    },
    {
      question: "How do you check that extracted pay stub data is right?",
      answer:
        "Use format checks per field first, then arithmetic: gross minus the deductions should equal net pay, hours times rate should equal the line amount, and regular plus overtime should equal gross. In our test ten checks caught 93.4% and 93.8% of wrong values. Add a confidence cutoff around 80 to find the rest. Together they missed 7 values in one run and 3 in the other.",
    },
    {
      question: "Does a year to date check catch pay stub OCR errors?",
      answer:
        "No, not in our test. Comparing year to date gross with current gross times the pay periods elapsed flagged only 3 of 316 and 4 of 357 wrong values, and it flagged 95.7% and 95.2% of the correct stubs from mid-year hires. No tolerance fixes that, because the check does not know the hire date. It works as a consistency check when you have one.",
    },
    {
      question: "Can I extract pay stub data for free with Tesseract?",
      answer:
        "Yes, for clean typed stubs. Tesseract read 1,680 of 1,680 fields correctly in each seed on clean generated pages. On noisy, skewed or low resolution pages you need checks and a review step, because 4.7% and 5.4% of the values read were wrong. The script that ran our test is free to download and adapt.",
    },
    {
      question: "Can OCR math checks tell me whether a pay stub is fake?",
      answer:
        "No. The checks in this test find misread digits. A forged stub with numbers edited so the arithmetic still works passes them. Fraud signals come from other places, such as file metadata, fonts and a cross-check against bank deposits.",
    },
  ],
}

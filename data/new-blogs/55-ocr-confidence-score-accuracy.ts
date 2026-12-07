import type { BlogPost } from "@/types/resources"
import { nupuraUghade } from "../authors"

export const blog55: BlogPost = {
  id: "new-55",
  title: "OCR Confidence Scores: How Reliable Are They? (2026)",
  slug: "ocr-confidence-score-accuracy",
  excerpt:
    "Tesseract's word confidence ranked wrong items well (AUC 0.921 and 0.921), but 12.8% and 14.1% of wrong items still scored 90 or more. A cutoff of 90 caught about 87.2% and reviewed 20.8%. Method, data and script.",
  description:
    "Does an OCR confidence score predict errors? 960 generated pages, Tesseract 5.5.2, two seeds: calibration, hidden errors and a review cost curve.",
  metaTag: "OCR Confidence Score Accuracy: Threshold Test and Data",
  summary:
    "A Python harness generated 480 pages per seed (4 layouts, 4 quality tiers, 30 pages per cell, two seeds), read them with Tesseract 5.5.2 and compared about 27,600 words and field values per seed with the text drawn on the page. The score ranked wrong items below right ones with an AUC of 0.921 and 0.921, but it was not a probability and 12.8% and 14.1% of wrong items scored 90 or more. Reviewing everything under 90 caught 87.2% and 85.9% of wrong items and sent 20.8% and 20.7% of items to review. Under 95 it caught 95.5% and 95.4% but reviewed 35.5%. Amounts were the hardest field to protect and ids the easiest, damaged scans were well flagged and clean ones were not, and 2.3% and 3.1% of items had no OCR result at all. Our own baseline on generated pages, not a vendor or DocsAPI result. Script, per item CSVs and results JSON are included.",
  content: `
<p>An OCR confidence score ranks risk well and states it badly. In our test a lower score reliably meant a wrong word was more likely, but a score of 90 did not mean 90 percent right, and a real share of errors came back with high scores anyway. We read 960 generated invoice, receipt and loan form pages (two seeds of 480 pages) with Tesseract 5.5.2 and scored roughly 27,600 words and field values per seed against the text we had drawn. The score ranked wrong items below right ones with an AUC of 0.921 and 0.921. Even so, 12.8% and 14.1% of all wrong items scored 90 or more, and 4.5% and 4.6% scored 95 or more.</p>
<p>The review cost is where the choice of cutoff shows. Sending every item under 90 to a person caught 87.2% and 85.9% of the wrong items and put 20.8% and 20.7% of all items in the queue. Moving the cutoff to 95 caught 95.5% and 95.4% but reviewed 35.5% and 35.5%. That last step cost about 26 and 22 extra reviews for each extra wrong item found. Every figure in this post comes from the script at the end, and the two numbers in each pair are the two seeds, 2026 first.</p>
<p>This is our own baseline on generated pages with one free engine. It is not a vendor benchmark and it is not a DocsAPI result. We did not run DocsAPI through this script. For the older pooled word table and how confidence fits in the OCR pipeline, read <a href="/resources/blogs/how-does-ocr-work">how OCR works</a>. To catch errors with rules before you rely on a score, see <a href="/resources/blogs/how-to-fix-ocr-errors">how to fix OCR errors</a>. For the signs a whole page is failing, see the <a href="/resources/blogs/ocr-pdf-honest-guide">OCR on PDFs guide</a>.</p>

<h2>What did we measure, and how?</h2>
<p>The generator draws four page layouts at four quality tiers, 30 pages per layout and tier, so 480 pages per seed. Everything on a page is a known string, which gives us ground truth for every item. Names, numbers and addresses are random, and nothing is real personal data.</p>
<table>
  <thead><tr><th>Layout</th><th>What the generator draws</th></tr></thead>
  <tbody>
    <tr><td>Invoice, sans serif</td><td>Company name, invoice number, two dates, PO number, bill to name, 6 to 10 line items with unit prices and amounts, subtotal, tax, total, account number</td></tr>
    <tr><td>Invoice, serif</td><td>Centered company name, reference, issue date, customer name and account, 6 to 10 lines with an item code, a service date, a description and a charge, amount payable</td></tr>
    <tr><td>Receipt, monospace</td><td>Narrow column in Courier: store name, date, receipt id, 6 to 11 grocery lines with prices, subtotal, tax, total, card ending digits, cashier name</td></tr>
    <tr><td>Loan form</td><td>Label and value rows in Verdana: applicant, co applicant, date of birth, application id, employer, income, loan amount, payment, account and routing numbers, two dates</td></tr>
  </tbody>
</table>
<table>
  <thead><tr><th>Quality tier</th><th>What we did to the clean 200 dpi page</th></tr></thead>
  <tbody>
    <tr><td>Clean</td><td>Nothing, saved as PNG</td></tr>
    <tr><td>Scan noise</td><td>Blur radius 0.8, Gaussian noise with a standard deviation of 20, about 0.4% black and 0.4% white specks</td></tr>
    <tr><td>Skew and blur</td><td>Rotated 1.5 to 3.5 degrees either way, blur radius 1.1, noise with a standard deviation of 14</td></tr>
    <tr><td>Low resolution</td><td>Shrunk to 85 dpi, noise with a standard deviation of 8, JPEG quality 50</td></tr>
  </tbody>
</table>
<p>An item is one plain word, or one field value of four kinds: an amount, a date, an id or a name. A name or a date written with a month word can span more than one OCR word. We match an item to the OCR words whose box centre falls inside the item's box, join them with a space, and take the lowest word confidence among them as the item's score. Tesseract reports confidence from 0 to 100, and we floor it to a whole number. The item is right only if the text equals the truth exactly. A trailing period, a changed letter case or a space inside a number all count as wrong, because a downstream system would receive a different string.</p>
<p>When no OCR word lands on an item, the item is missing. A missing item has no score, so no cutoff can send it to review. We report those separately and leave them out of the calibration and cutoff tables. Of 27,700 items in seed 2026, 646 (2.3%) were missing, and of 27,580 in seed 2027, 870 (3.1%). That left 27,054 and 26,710 scored items.</p>
<p>The environment was Tesseract 5.5.2 in its default page segmentation mode, Python 3.9.6, numpy 2.0.2 and Pillow. A third seed (1) was used only to debug the matching and to choose damage levels that produce errors in every tier. Because we picked those levels, the absolute error rates are a property of our recipe. Intervals for rates are Wilson intervals. Intervals for cutoff results come from a bootstrap that resamples whole pages, 1,000 times, so items from the same page stay together.</p>

<h2>Does a score of 90 mean 90 percent right?</h2>
<p>No, and the gap runs in a useful direction in this set. The score was monotonic: the lower the bucket, the higher the share of wrong items. But the buckets were wrong less often than their scores imply. Items scoring 90 to 94 had a mean score of 92.4 and were wrong 3.9% and 4.5% of the time, not 7.6%. Items at 80 to 89 were wrong 11.8% and 12.4%. At the bottom, items under 50 were wrong 61% and 65% of the time, against a mean score near 26.</p>
<table>
  <thead><tr><th>Reported score</th><th>Items, seed 2026</th><th>Wrong, seed 2026 (95% interval)</th><th>Items, seed 2027</th><th>Wrong, seed 2027 (95% interval)</th><th>Mean score in the bucket</th></tr></thead>
  <tbody>
    <tr><td>0 to 49</td><td>1009</td><td>61.0% (58.0 to 64.0)</td><td>999</td><td>64.9% (61.9 to 67.8)</td><td>26.4 and 25.7</td></tr>
    <tr><td>50 to 69</td><td>1077</td><td>36.7% (33.9 to 39.6)</td><td>999</td><td>37.0% (34.1 to 40.1)</td><td>61.1 and 60.9</td></tr>
    <tr><td>70 to 79</td><td>1174</td><td>27.5% (25.0 to 30.1)</td><td>1163</td><td>27.3% (24.9 to 30.0)</td><td>75.0 and 75.0</td></tr>
    <tr><td>80 to 89</td><td>2369</td><td>11.8% (10.6 to 13.2)</td><td>2373</td><td>12.4% (11.1 to 13.8)</td><td>85.3 and 85.3</td></tr>
    <tr><td>90 to 94</td><td>3969</td><td>3.9% (3.3 to 4.5)</td><td>3942</td><td>4.5% (3.9 to 5.2)</td><td>92.4 and 92.4</td></tr>
    <tr><td>95 to 96</td><td>17396</td><td>0.5% (0.4 to 0.6)</td><td>17177</td><td>0.5% (0.4 to 0.6)</td><td>95.8 and 95.8</td></tr>
    <tr><td>97 to 98</td><td>60</td><td>0.0% (-0.0 to 6.0)</td><td>57</td><td>0.0% (0.0 to 6.3)</td><td>97.0 and 97.0</td></tr>
  </tbody>
</table>
<p>The average gap between score and observed accuracy, weighted by bucket size, was 3.9 and 3.6 points. That figure hides the part that matters. Tesseract gave no item a score above 97, and 64.3% and 64.3% of scored items sat at 95 or 96. The top bucket was wrong 0.5% and 0.5% of the time, which sounds small until you remember it holds most of the items.</p>
<p>The same score also meant different things on different pages. Within single quality tiers, the 80 to 89 bucket was wrong between 7.5% to 19.1% depending on tier and seed, and the 90 to 94 bucket between 1.9% to 7.7%. Our older <a href="/resources/blogs/how-does-ocr-work">pooled table</a>, built from pages with much heavier damage, put the 80 to 89 band at about 30% wrong. Both are true. A score is calibrated to a page mix, not to the engine, so a table from someone else's documents tells you the shape and not the numbers.</p>
<p>Rank quality is a separate question from calibration. The AUC is the chance that a randomly chosen wrong item has a lower score than a randomly chosen right one, where 0.5 is a coin flip. Ours was 0.921 (95% interval 0.912 to 0.929) and 0.921 (0.913 to 0.929). That is a good ranking, and it is the reason a cutoff works at all.</p>

<h2>How many wrong values hide behind a high score?</h2>
<p>Between one in eight and one in seven. Of 1,851 wrong items in seed 2026, 12.8% (bootstrap interval 10.5 to 15.3) scored 90 or more. In seed 2027 it was 14.1% of 1,897 (11.9 to 16.4). At 95 or more the shares were 4.5% (3.1 to 6.2) and 4.6% (3.4 to 6.0). No cutoff on the score can find these, because they look like right answers to the engine.</p>
<p>The most confident wrong items were not exotic. Each of the following scored 96: the date 08/26/2025 read as 08/26/2025. with a trailing period, the amount 168.86 read as 68.86, the amount 4,121.28 read as 4, 21.28, the date 12/07/2026 read as 2/07/2026, the number 106 read as 406, and the amount 11,711.10 read as 41,711.10. A dropped leading digit or a swapped digit passes a confidence check and fails an audit.</p>
<table>
  <thead><tr><th>What the wrong value looks like</th><th>Score 90 or more, seed 2026</th><th>Score 90 or more, seed 2027</th><th>Score under 90, seed 2026</th><th>Score under 90, seed 2027</th></tr></thead>
  <tbody>
    <tr><td>value split by a space</td><td>60</td><td>94</td><td>49</td><td>51</td></tr>
    <tr><td>same length substitution</td><td>56</td><td>48</td><td>498</td><td>508</td></tr>
    <tr><td>extra punctuation after the value</td><td>41</td><td>44</td><td>232</td><td>266</td></tr>
    <tr><td>characters dropped at the start or end</td><td>33</td><td>20</td><td>144</td><td>165</td></tr>
    <tr><td>upper or lower case only</td><td>25</td><td>31</td><td>46</td><td>32</td></tr>
    <tr><td>extra text added around the value</td><td>16</td><td>21</td><td>241</td><td>240</td></tr>
    <tr><td>other</td><td>6</td><td>9</td><td>404</td><td>368</td></tr>
    <tr><td>All wrong values</td><td>237</td><td>267</td><td>1614</td><td>1630</td></tr>
  </tbody>
</table>
<p>Splits inside a value, such as a space after the decimal point, were the largest group among the confident errors, followed by a changed character and a stray period or colon from a speck. A format check catches the splits and the extra punctuation cheaply. It cannot catch the changed characters, which is where arithmetic does the work, for example line items that must add to the total. Our <a href="/resources/blogs/invoice-ocr-test-accounts-payable">invoice OCR test for accounts payable</a> measured that kind of check on invoices.</p>

<h2>What does each review threshold cost?</h2>
<p>A cutoff is a trade between two lists. Items under the cutoff go to a person. The curve below shows, for each cutoff, the share of all items reviewed, the share of wrong items caught, the share of right items sent for review for no reason, the number of reviews per wrong item caught, and the error rate left in what nobody looks at. Seed 2026 first.</p>
<table>
  <thead><tr><th>Send to review</th><th>Items reviewed</th><th>Wrong items caught</th><th>Right items sent to review</th><th>Reviews per wrong item caught</th><th>Still wrong among unreviewed</th></tr></thead>
  <tbody>
    <tr><td>under 50</td><td>3.7%</td><td>33.3%</td><td>1.6%</td><td>1.6</td><td>4.74%</td></tr>
    <tr><td>under 60</td><td>5.2%</td><td>42.4%</td><td>2.5%</td><td>1.8</td><td>4.16%</td></tr>
    <tr><td>under 70</td><td>7.7%</td><td>54.6%</td><td>4.3%</td><td>2.1</td><td>3.36%</td></tr>
    <tr><td>under 80</td><td>12.0%</td><td>72.1%</td><td>7.6%</td><td>2.4</td><td>2.17%</td></tr>
    <tr><td>under 85</td><td>15.5%</td><td>79.6%</td><td>10.7%</td><td>2.8</td><td>1.65%</td></tr>
    <tr><td>under 90</td><td>20.8%</td><td>87.2%</td><td>15.9%</td><td>3.5</td><td>1.11%</td></tr>
    <tr><td>under 93</td><td>28.2%</td><td>92.0%</td><td>23.5%</td><td>4.5</td><td>0.77%</td></tr>
    <tr><td>under 95</td><td>35.5%</td><td>95.5%</td><td>31.1%</td><td>5.4</td><td>0.48%</td></tr>
    <tr><td>under 97</td><td>99.8%</td><td>100.0%</td><td>99.8%</td><td>14.6</td><td>0.00%</td></tr>
  </tbody>
</table>
<p>Seed 2027.</p>
<table>
  <thead><tr><th>Send to review</th><th>Items reviewed</th><th>Wrong items caught</th><th>Right items sent to review</th><th>Reviews per wrong item caught</th><th>Still wrong among unreviewed</th></tr></thead>
  <tbody>
    <tr><td>under 50</td><td>3.7%</td><td>34.2%</td><td>1.4%</td><td>1.5</td><td>4.86%</td></tr>
    <tr><td>under 60</td><td>5.2%</td><td>42.9%</td><td>2.4%</td><td>1.7</td><td>4.28%</td></tr>
    <tr><td>under 70</td><td>7.5%</td><td>53.7%</td><td>3.9%</td><td>2.0</td><td>3.56%</td></tr>
    <tr><td>under 80</td><td>11.8%</td><td>70.4%</td><td>7.4%</td><td>2.4</td><td>2.38%</td></tr>
    <tr><td>under 85</td><td>15.3%</td><td>78.1%</td><td>10.5%</td><td>2.8</td><td>1.84%</td></tr>
    <tr><td>under 90</td><td>20.7%</td><td>85.9%</td><td>15.7%</td><td>3.4</td><td>1.26%</td></tr>
    <tr><td>under 93</td><td>28.1%</td><td>91.0%</td><td>23.3%</td><td>4.3</td><td>0.89%</td></tr>
    <tr><td>under 95</td><td>35.5%</td><td>95.4%</td><td>30.9%</td><td>5.2</td><td>0.51%</td></tr>
    <tr><td>under 97</td><td>99.8%</td><td>100.0%</td><td>99.8%</td><td>14.1</td><td>0.00%</td></tr>
  </tbody>
</table>
<p>The curve is steep at first. Under 70, a person sees about 7.7% and 7.5% of items and catches more than half of the wrong ones. Under 80 it is 12.0% and 11.8% of items for 72.1% and 70.4% of the wrong ones. Under 90 it is 20.8% and 20.7% for 87.2% and 85.9%, with 1.1% and 1.3% of the unreviewed items still wrong. Then it flattens. Going from 90 to 95 added about 26 and 22 reviews per extra wrong item found, against about 8.5 and 8.1 going from 80 to 90.</p>
<p>The last row needs a note. Since no item scored above 97, a cutoff of 97 or higher sends nearly everything to review (99.8% in seed 2026). A rule of the form "review anything under 98 or 99" is the same as reviewing the whole page. On this engine the useful cutoffs sit between about 80 and 95. The lowest cutoff that caught 90% of wrong items was 92 (25.3% reviewed) in seed 2026 and 93 (28.1% reviewed) in seed 2027. For 95% it was 95 (35.5% reviewed) and 95 (35.5% reviewed).</p>
<table>
  <thead><tr><th>Cutoff</th><th>Items reviewed (95% interval)</th><th>Wrong items caught</th><th>Right items sent to review</th></tr></thead>
  <tbody>
    <tr><td>seed 2026, under 80</td><td>12.0% (10.7 to 13.6)</td><td>72.1% (69.1 to 75.0)</td><td>7.6% (6.7 to 8.7)</td></tr>
    <tr><td>seed 2027, under 80</td><td>11.8% (10.6 to 13.2)</td><td>70.4% (67.9 to 72.8)</td><td>7.4% (6.5 to 8.3)</td></tr>
    <tr><td>seed 2026, under 90</td><td>20.8% (18.8 to 23.0)</td><td>87.2% (84.7 to 89.5)</td><td>15.9% (14.3 to 17.7)</td></tr>
    <tr><td>seed 2027, under 90</td><td>20.7% (18.8 to 22.8)</td><td>85.9% (83.6 to 88.1)</td><td>15.7% (14.1 to 17.5)</td></tr>
    <tr><td>seed 2026, under 95</td><td>35.5% (33.2 to 38.0)</td><td>95.5% (93.8 to 96.9)</td><td>31.1% (29.0 to 33.4)</td></tr>
    <tr><td>seed 2027, under 95</td><td>35.5% (33.2 to 38.0)</td><td>95.4% (94.0 to 96.6)</td><td>30.9% (28.9 to 33.2)</td></tr>
  </tbody>
</table>
<p>The intervals are tight because there are tens of thousands of items, but they treat our pages as a sample of our generator. They say nothing about your pages. To turn the curve into money, multiply the reviewed share by what one review costs you, and compare the extra reviews of a higher cutoff with what one uncaught error costs. We do not give a price here because it depends on your team and your documents. The rule is simple: raise the cutoff while the cost of the extra reviews per extra error found stays below the cost of that error.</p>

<h2>Does field type change how far you can trust the score?</h2>
<p>Yes, a lot. Amounts were the hardest to protect and ids the easiest in this set.</p>
<table>
  <thead><tr><th>Field type</th><th>Items read (2026 and 2027)</th><th>Wrong</th><th>Of the wrong, score 90 or more</th><th>Wrong caught at cutoff 90</th><th>Items reviewed at cutoff 90</th><th>Still wrong among unreviewed</th><th>Rank AUC</th></tr></thead>
  <tbody>
    <tr><td>Amounts</td><td>4,912 and 4,779</td><td>12.5% and 13.4%</td><td>15.8% and 20.1%</td><td>84.2% and 79.9%</td><td>35.4% and 35.2%</td><td>3.06% and 4.17%</td><td>0.859 and 0.844</td></tr>
    <tr><td>Dates</td><td>1,768 and 1,743</td><td>6.6% and 6.4%</td><td>17.9% and 8.1%</td><td>82.1% and 91.9%</td><td>23.9% and 24.7%</td><td>1.56% and 0.69%</td><td>0.878 and 0.941</td></tr>
    <tr><td>Ids</td><td>2,116 and 2,092</td><td>17.2% and 19.2%</td><td>1.9% and 2.0%</td><td>98.1% and 98.0%</td><td>45.8% and 46.5%</td><td>0.61% and 0.71%</td><td>0.946 and 0.955</td></tr>
    <tr><td>Names</td><td>1,174 and 1,171</td><td>7.0% and 7.0%</td><td>14.6% and 11.0%</td><td>85.4% and 89.0%</td><td>15.1% and 15.9%</td><td>1.20% and 0.91%</td><td>0.929 and 0.942</td></tr>
    <tr><td>Plain words</td><td>17,084 and 16,925</td><td>3.9% and 3.9%</td><td>14.8% and 16.9%</td><td>85.2% and 83.1%</td><td>13.6% and 13.4%</td><td>0.68% and 0.76%</td><td>0.934 and 0.926</td></tr>
  </tbody>
</table>
<p>At a cutoff of 90, 3.1% and 4.2% of the amounts nobody reviewed were still wrong, against 0.6% and 0.7% of the ids. The amount AUC was 0.859 and 0.844, the id AUC 0.946 and 0.955. Of the wrong amounts, 15.8% and 20.1% scored 90 or more. Of the wrong ids it was 1.9% and 2.0%. To catch 95% of wrong amounts took a cutoff that sent 54.6% and 54.4% of amounts to review, and it caught 94.0% and 92.2%. At 90 the amount queue was 35.4% and 35.2% of amounts and it caught 84.2% and 79.9%.</p>
<p>Ids were wrong often, but the score knew. At a cutoff of 90, 45.8% and 46.5% of ids went to review and 98.1% and 98.0% of the wrong ones were caught. Ids had the highest error rate partly because of one cell: ids on the low resolution tier were wrong 50.8% and 55.5% of the time, and the score fell with them.</p>
<p>Names and dates were in between, with wide intervals because each seed holds only about 1,200 names and 1,750 dates. The share of wrong dates scoring 90 or more was 17.9% (interval 8.4 to 28.8) and 8.1% (3.4 to 13.9), and for names 14.6% (7.7 to 21.7) and 11.0% (4.6 to 18.8). Do not rank dates against names from this. Field type is also tangled with layout and font here. Amounts include the monospace receipt, and ids include the serif invoice codes. Treat the table as a reason to measure by field type, not as a law of OCR.</p>

<h2>Does scan quality change it?</h2>
<p>It changes what the score is good for. On damaged scans the score warns you. On clean pages it mostly stays quiet about the errors that are left.</p>
<table>
  <thead><tr><th>Quality tier</th><th>Items read (2026 and 2027)</th><th>Wrong</th><th>Of the wrong, score 90 or more</th><th>Wrong caught at cutoff 90</th><th>Items reviewed at cutoff 90</th><th>Still wrong among unreviewed</th><th>Rank AUC</th></tr></thead>
  <tbody>
    <tr><td>Clean</td><td>7,001 and 6,896</td><td>1.6% and 3.0%</td><td>52.3% and 42.0%</td><td>47.7% and 58.0%</td><td>2.9% and 3.5%</td><td>0.85% and 1.31%</td><td>0.830 and 0.922</td></tr>
    <tr><td>Scan noise</td><td>6,688 and 6,648</td><td>9.1% and 9.1%</td><td>16.5% and 16.7%</td><td>83.5% and 83.3%</td><td>22.2% and 22.3%</td><td>1.92% and 1.96%</td><td>0.904 and 0.908</td></tr>
    <tr><td>Skew and blur</td><td>6,637 and 6,473</td><td>2.8% and 2.5%</td><td>25.3% and 25.5%</td><td>74.7% and 74.5%</td><td>7.1% and 7.2%</td><td>0.76% and 0.70%</td><td>0.938 and 0.908</td></tr>
    <tr><td>Low resolution</td><td>6,728 and 6,693</td><td>14.1% and 13.8%</td><td>3.4% and 4.0%</td><td>96.6% and 96.0%</td><td>51.5% and 49.9%</td><td>0.98% and 1.10%</td><td>0.881 and 0.879</td></tr>
  </tbody>
</table>
<p>On the low resolution tier, only 3.4% and 4.0% of wrong items scored 90 or more, and a cutoff of 90 caught 96.6% and 96.0% of them, at the price of reviewing 51.5% and 49.9% of items. On the clean tier, 52.3% and 42.0% of the wrong items scored 90 or more, and the same cutoff caught only 47.7% and 58.0% while reviewing 2.9% and 3.5%.</p>
<p>The clean tier deserves its own paragraph, because its error rates differ between seeds (1.6% and 3.0%) for a reason we can name. In seed 2026, 79 of its 111 wrong items were amounts on the monospace receipt. In seed 2027 it was 199 of 207. The items file shows many of those amounts split at the decimal point, with a space or a dash inside the number, even on a clean 200 dpi page, and some of them scored high. Which receipt amounts it got wrong varied from seed to seed. So a clean scan is not a guarantee, and a clean tier tells you about templates as much as about scan quality.</p>
<table>
  <thead><tr><th>Quality tier</th><th>Lowest cutoff that catches 90% of wrong items, seed 2026</th><th>Same, seed 2027</th></tr></thead>
  <tbody>
    <tr><td>Clean</td><td>under 97 (99.7% reviewed)</td><td>under 96 (28.7% reviewed)</td></tr>
    <tr><td>Scan noise</td><td>under 93 (29.8% reviewed)</td><td>under 93 (30.3% reviewed)</td></tr>
    <tr><td>Skew and blur</td><td>under 95 (18.5% reviewed)</td><td>under 96 (33.4% reviewed)</td></tr>
    <tr><td>Low resolution</td><td>under 86 (41.2% reviewed)</td><td>under 87 (42.1% reviewed)</td></tr>
  </tbody>
</table>
<p>Cutoffs that catch 90% of errors differ by tier. Low resolution pages need a cutoff in the high 80s and send about two in five items to review. Noise needs 93. On the clean tier the cutoff for 90% catch sits at or near the top of the scale, which means the score is the wrong tool there and a format or arithmetic check should do the work. If your inbox mixes tiers, one global cutoff is a compromise, and a per tier cutoff costs less review for the same catch. That needs a quality signal per page, such as the page's mean confidence or its resolution. Our <a href="/resources/blogs/ocr-accuracy-benchmark-2026">OCR accuracy benchmark</a> shows how far accuracy moves with document type.</p>

<h2>What about words the engine never returned?</h2>
<p>They are invisible to any confidence cutoff, and in this set they were not rare on one layout.</p>
<table>
  <thead><tr><th>Layout</th><th>Wrong (2026 and 2027)</th><th>Words with no OCR result (2026 and 2027)</th></tr></thead>
  <tbody>
    <tr><td>Invoice, sans serif</td><td>7.0% and 6.2%</td><td>108 of 9,548 (1.1%) and 157 of 9,537 (1.6%)</td></tr>
    <tr><td>Invoice, serif</td><td>6.3% and 6.7%</td><td>38 of 8,133 (0.5%) and 57 of 8,072 (0.7%)</td></tr>
    <tr><td>Receipt, monospace</td><td>12.7% and 15.2%</td><td>406 of 4,739 (8.6%) and 569 of 4,691 (12.1%)</td></tr>
    <tr><td>Loan form</td><td>2.4% and 2.8%</td><td>94 of 5,280 (1.8%) and 87 of 5,280 (1.6%)</td></tr>
  </tbody>
</table>
<p>Across both seeds, 2.3% and 3.1% of items had no OCR result. On receipts it was 8.6% and 12.1%. On the skew and blur tier it was 4.7% and 6.5% overall. Whether it was a whole page or a single word the engine dropped, the confidence list never contains the item, so the only protection is a rule about what must be present, such as a required total, a date and an id on every invoice. Do not read a clean looking confidence table as proof that every field was found.</p>

<h2>What happens at page level?</h2>
<p>Pages carry many items, so small error rates add up. 318 of 480 pages in seed 2026 (66.2%) held at least one wrong item, and 332 in seed 2027 (69.2%). That is for strict exact matching of every word, so some of those would be harmless in practice, such as a changed letter case.</p>
<p>For fields only (amounts, dates, ids and names), we asked how many pages could be accepted automatically if every field had to be found and score at least a given value, and how many of those pages still held a wrong field.</p>
<table>
  <thead><tr><th>Fields (amount, date, id, name) must all be read and score at least</th><th>Pages auto accepted, seed 2026</th><th>Of those, with a wrong field</th><th>Pages auto accepted, seed 2027</th><th>Of those, with a wrong field</th></tr></thead>
  <tbody>
    <tr><td>80</td><td>137</td><td>10 (4.0 to 12.9)</td><td>136</td><td>10 (4.0 to 13.0)</td></tr>
    <tr><td>90</td><td>68</td><td>0 (0.0 to 5.3)</td><td>73</td><td>0 (0.0 to 5.0)</td></tr>
    <tr><td>95</td><td>0</td><td>0 (n/a)</td><td>0</td><td>0 (n/a)</td></tr>
  </tbody>
</table>
<p>At a field cutoff of 90, only 68 and 73 of 480 pages went straight through, and none of them held a wrong field. The 95% upper bound on that is about 5% of the accepted pages. At 80, 137 and 136 pages passed, and 10 and 10 of them held a wrong field. At 95, no page passed in either seed, since a page has many fields and one of them nearly always scores lower. A strict page level rule on a raw Tesseract score gives you very little straight through volume. In practice you would review fields, not pages, and use the page level view to estimate how many pages need a person at all.</p>

<h2>How do you pick a threshold for your own documents?</h2>
<p>Start with the target, not the cutoff. Decide what share of wrong values you can leave in the unreviewed set and how many reviews a week your team can handle. Then read both off the curve. Five steps:</p>
<ol>
  <li>Label 300 to 500 real items per document type, spread over the quality you really receive, and keep the phone photos and faxes in the sample.</li>
  <li>Read them with your engine, join each item to its score, and mark wrong or right with exact comparison. Count missing items on their own line.</li>
  <li>Build the curve per field type and per quality tier. Look at reviews per wrong item caught, not only at the share caught.</li>
  <li>Pick a cutoff per field type where the marginal reviews per extra error found stop being worth it. Amounts usually need a higher cutoff than plain words.</li>
  <li>Add checks that do not depend on the engine, such as format rules and totals that must add up, and measure the confident errors that remain. We ran nine such checks next to a cutoff of 90 on 960 generated invoices in <a href="/resources/blogs/ocr-validation-rules-invoice-math-checks">our invoice math checks test</a>. Re-run the curve whenever the engine, the scanner settings or the document mix changes.</li>
</ol>
<p>The same threshold sweep applies to a classifier's confidence, and our <a href="/resources/blogs/document-classification-accuracy-test">document classification accuracy test</a> shows that one. A general guide to scoring OCR output is in <a href="/resources/blogs/how-to-measure-ocr-accuracy">how to measure OCR accuracy</a>.</p>
<p>On pay stubs the cutoff did better against wrong values that still look valid, such as a digit replaced inside a dental premium. The numbers are in <a href="/resources/blogs/pay-stub-ocr-accuracy-test">our pay stub OCR accuracy test</a>.</p>
<p>If you would rather test a hosted API than tune an open source engine, run it on the same labeled items and compare the curves. DocsAPI is built by HyperVerge and starts from $0.02 per page, with a demo and then a free 30 day trial for qualified lenders. Its published 2026 benchmark covers 1,700 real documents. We have not measured its confidence scores in this test, so no confidence figure here applies to it. See <a href="/pricing">pricing</a> for the trial. The <a href="/use-cases/invoice-processing">use case page for invoice processing</a> is the place to start if invoices are your documents.</p>

<h2>How do you run this on your own pages?</h2>
<p>The script needs Python 3.9 or newer, numpy, Pillow and Tesseract 5 on the path. The three steps below generate pages, read them and score them. The final step writes <code>items.csv</code>, one row per item, and <code>results.json</code> with every figure in this post.</p>
<pre><code>python3 ocr_confidence_test.py generate data --seed 2026 --per-cell 30
python3 ocr_confidence_test.py ocr data
python3 ocr_confidence_test.py score data</code></pre>
<p>To score your own pages, write a <code>truth.json</code> in the same shape the generator writes (an object with seed, per_cell and a pages list, each page with an id, a file, a layout, a tier, a params object and a list of items with a kind, a truth string and a box in pixels) and run the last two steps. The script then gives you the calibration table, the hidden error share, the cutoff curve and the splits by kind and tier for your documents.</p>

<h2>What this test cannot tell you</h2>
<ul>
  <li>The pages are generated, in four templates, in English with Latin letters. There is no handwriting, no stamps and no real scanner behavior.</li>
  <li>One engine, Tesseract 5.5.2, in its default mode. Commercial APIs and other open source engines report confidence on different scales, so repeat the sweep for any engine you evaluate.</li>
  <li>The damage in each tier is our own recipe and we tuned its strength on a pilot seed. The absolute error rates would change with a different recipe. The shapes are the part to compare.</li>
  <li>Matching uses the centre of each OCR word. An item that the engine merged with its neighbour counts as wrong or missing even when a human would call it read.</li>
  <li>Exact string matching treats a trailing period or a changed letter case as an error. A downstream system may not care, and then the hidden error counts are too high for you.</li>
  <li>Both seeds come from the same generator, so two seeds that agree show stable sampling, not that the result carries over to your documents.</li>
</ul>

<h2>The script and the results</h2>
<p>Download the script and the outputs for both seeds:</p>
<ul>
  <li><a href="/downloads/ocr-confidence-test/ocr_confidence_test.py">ocr_confidence_test.py</a></li>
  <li><a href="/downloads/ocr-confidence-test/items_seed2026.csv">items_seed2026.csv</a> and <a href="/downloads/ocr-confidence-test/items_seed2027.csv">items_seed2027.csv</a>, one row per item with the truth, the OCR text, the score and the status</li>
  <li><a href="/downloads/ocr-confidence-test/results_seed2026.json">results_seed2026.json</a> and <a href="/downloads/ocr-confidence-test/results_seed2027.json">results_seed2027.json</a>, every figure used above</li>
</ul>
<p>The full script follows.</p>
<pre><code>#!/usr/bin/env python3
"""Does an OCR confidence score predict errors? Generate pages with known text, OCR them, score.

  python3 ocr_confidence_test.py generate DIR --seed 2026 --per-cell 25
  python3 ocr_confidence_test.py ocr DIR
  python3 ocr_confidence_test.py score DIR
  python3 ocr_confidence_test.py all DIR --seed 2026 --per-cell 25     (the three steps in a row)

Writes DIR/truth.json, DIR/ocr.json, DIR/items.csv (one row per known item: truth text, OCR text,
confidence, kind, tier, layout, status) and DIR/results.json (every figure used in the post).

Each item is one word of ordinary text or one field value (amount, date, id, name). An item is matched
to the OCR words whose box centre falls inside the item's box. Its text is the matched words joined
by a space, its confidence is the lowest word confidence among them (Tesseract's 0 to 100 word score,
floored to an integer). Item is "ok" when the text equals the truth exactly, "wrong" when text was read but differs,
"missing" when no OCR word landed on it. Missing items have no confidence, so they are reported
separately and left out of the calibration and threshold tables.

Needs Python 3.9+, numpy, pillow and tesseract 5 on PATH. Everything here is our own baseline test on
generated pages. It is not a vendor benchmark and not a DocsAPI result.
To score your own pages: write truth.json in the same shape (see generate) with real page images.
"""
import argparse, csv, json, math, os, random, subprocess, sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

LAYOUTS = ["invoice_sans", "invoice_serif", "receipt", "loan_form"]
TIERS = ["clean", "noise", "skew_blur", "low_res"]
KINDS = ["amount", "date", "id", "name", "text"]
DPI = 200
W, H = int(8.5 * DPI), int(11 * DPI)

FONT_DIRS = ["/System/Library/Fonts/Supplemental/", "/Library/Fonts/", "/usr/share/fonts/truetype/msttcorefonts/",
             "/usr/share/fonts/truetype/dejavu/", "C:/Windows/Fonts/"]
FONT_FILES = {"sans": ["Arial.ttf", "arial.ttf", "DejaVuSans.ttf"], "sansb": ["Arial Bold.ttf", "arialbd.ttf", "DejaVuSans-Bold.ttf"],
              "serif": ["Times New Roman.ttf", "times.ttf", "DejaVuSerif.ttf"], "serifb": ["Times New Roman Bold.ttf", "timesbd.ttf", "DejaVuSerif-Bold.ttf"],
              "mono": ["Courier New.ttf", "cour.ttf", "DejaVuSansMono.ttf"], "monob": ["Courier New Bold.ttf", "courbd.ttf", "DejaVuSansMono-Bold.ttf"],
              "verd": ["Verdana.ttf", "verdana.ttf", "DejaVuSans.ttf"], "verdb": ["Verdana Bold.ttf", "verdanab.ttf", "DejaVuSans-Bold.ttf"]}
_FC = {}


def font(name, pt):
    px = max(8, int(round(pt * DPI / 72)))
    if (name, px) not in _FC:
        f = None
        for fn in FONT_FILES[name]:
            for d in FONT_DIRS:
                if os.path.exists(d + fn):
                    f = ImageFont.truetype(d + fn, px)
                    break
            if f:
                break
        _FC[(name, px)] = f or ImageFont.load_default(px)
    return _FC[(name, px)]


class Page:
    def __init__(self):
        self.im = Image.new("L", (W, H), 255)
        self.d = ImageDraw.Draw(self.im)
        self.items = []

    def t(self, x, y, s, f="sans", pt=10, kind="text", right=False, center=False, reg=True):
        """Draw s. kind=text registers each word as its own item; other kinds register the whole string."""
        s = str(s)
        fo = font(f, pt)
        total = self.d.textlength(s, font=fo)
        x0 = x - total if right else (x - total / 2 if center else x)
        if kind == "text":
            sp = self.d.textlength(" ", font=fo)
            cx = x0
            for w in s.split():
                self.d.text((cx, y), w, font=fo, fill=0)
                if reg:
                    self.items.append({"kind": "text", "truth": w, "box": [round(v, 1) for v in self.d.textbbox((cx, y), w, font=fo)]})
                cx += self.d.textlength(w, font=fo) + sp
        else:
            self.d.text((x0, y), s, font=fo, fill=0)
            if reg:
                self.items.append({"kind": kind, "truth": s, "box": [round(v, 1) for v in self.d.textbbox((x0, y), s, font=fo)]})

    def line(self, x1, y1, x2, y2, w=2):
        self.d.line((x1, y1, x2, y2), fill=0, width=w)


def I(pt): return int(pt * DPI / 72)


CO1 = ["Northwind", "Alder", "Birch", "Cobalt", "Dunmore", "Everly", "Fairhaven", "Granite", "Harlow", "Ironbridge", "Juniper", "Kestrel", "Larkspur", "Mercer", "Norfolk", "Oakridge", "Pinecrest", "Quillon", "Ridgeway", "Stonebrook"]
CO2 = ["Supply", "Logistics", "Industrial", "Packaging", "Hardware", "Freight", "Foods", "Tools", "Textiles", "Machining"]
FIRST = ["Maria", "James", "Priya", "Daniel", "Aisha", "Tomas", "Grace", "Omar", "Elena", "Kevin", "Linh", "Robert", "Sofia", "Marcus", "Hannah", "Victor"]
LAST = ["Alvarez", "Brooks", "Chen", "Dawson", "Edwards", "Fischer", "Gupta", "Hughes", "Ibrahim", "Jensen", "Kowalski", "Lopez", "Morgan", "Nguyen", "Okafor", "Patel"]
STREET = ["Mill Road", "Station Lane", "Harbor Street", "Foundry Way", "Elm Avenue", "Canal Row", "Maple Drive", "Cedar Court"]
CITY = ["Springfield", "Riverton", "Lakeview", "Fairmont", "Ashland", "Brookline", "Glenwood", "Westbury"]
ITEMS = ["Thermal paper rolls", "Pipe fittings", "Label ribbon", "Safety gloves", "Pallet wrap", "Bearing set", "Cable ties", "Filter cartridges", "Hex bolts", "Storage bins", "Work lamps", "Drill bits", "Printer toner", "Copy paper", "Cleaning supplies", "Steel brackets"]
GROC = ["Whole milk", "Brown bread", "Eggs", "Bananas", "Chicken breast", "Coffee beans", "Orange juice", "Pasta", "Tomatoes", "Cheddar", "Dish soap", "Batteries"]
MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
BANK = ["Harbor Credit Union", "Summit Savings", "Cedar Trust Bank", "Lakeshore Bank"]


def rn(r, k): return "".join(str(r.randint(0, 9)) for _ in range(k))
def person(r): return f"{r.choice(FIRST)} {r.choice(LAST)}"
def company(r): return f"{r.choice(CO1)} {r.choice(CO2)}"
def addr(r): return f"{r.randint(2, 980)} {r.choice(STREET)} {r.choice(CITY)}"
def amt(r, lo, hi, dollar=False):
    s = f"{r.randint(lo, hi):,}.{r.randint(0, 99):02d}"
    return "$" + s if dollar else s
def amt_of(x, dollar=False):
    s = f"{x:,.2f}"
    return "$" + s if dollar else s
def date_us(r): return f"{r.randint(1, 12):02d}/{r.randint(1, 28):02d}/{r.choice([2025, 2026])}"
def date_txt(r): return f"{r.randint(1, 28)} {r.choice(MON)} {r.choice([2025, 2026])}"


def draw_invoice_sans(p, r):
    dollar = r.random() &lt; 0.5
    p.t(150, 150, company(r), "sansb", 20, "name")
    p.t(150, 215, addr(r), "sans", 10)
    p.t(W - 150, 150, "INVOICE", "sansb", 26, right=True)
    y = 260
    for lab, val, kind in [("Invoice number", "INV-" + rn(r, 5), "id"), ("Invoice date", date_us(r), "date"), ("Due date", date_us(r), "date"), ("PO number", "PO-" + rn(r, 6), "id")]:
        p.t(W - 700, y, lab, "sans", 10)
        p.t(W - 150, y, val, "sans", 10, kind, right=True)
        y += 42
    p.t(150, 330, "Bill to", "sansb", 10)
    p.t(150, 370, person(r), "sans", 11, "name")
    p.t(150, 410, addr(r), "sans", 10)
    y = 560
    p.line(150, y - 10, W - 150, y - 10, 3)
    for x, lab, rt in [(150, "Description", False), (800, "Quantity", False), (1150, "Unit price", True), (W - 150, "Amount", True)]:
        p.t(x, y, lab, "sansb", 10, right=rt)
    y += 60
    sub = 0
    for _ in range(r.randint(6, 10)):
        q = r.randint(1, 40)
        up = r.randint(2, 480) + r.randint(0, 99) / 100
        p.t(150, y, r.choice(ITEMS), "sans", 10)
        p.t(800, y, str(q), "sans", 10, reg=False)
        p.t(1150, y, amt_of(up, dollar), "sans", 10, "amount", right=True)
        p.t(W - 150, y, amt_of(q * up, dollar), "sans", 10, "amount", right=True)
        sub += round(q * up, 2)
        y += 58
    y += 30
    p.line(1250, y - 10, W - 150, y - 10, 2)
    tax = round(sub * 0.08, 2)
    for lab, v in [("Subtotal", sub), ("Tax 8%", tax), ("Total due", sub + tax)]:
        p.t(1250, y, lab, "sansb" if lab == "Total due" else "sans", 11)
        p.t(W - 150, y, amt_of(v, dollar), "sansb" if lab == "Total due" else "sans", 11, "amount", right=True)
        y += 52
    y += 60
    p.t(150, y, "Pay to account", "sans", 10)
    p.t(560, y, rn(r, 10), "sans", 10, "id")
    p.t(150, y + 45, "Payment terms net 30 days", "sans", 10)


def draw_invoice_serif(p, r):
    p.t(W // 2, 140, company(r), "serifb", 22, "name", center=True)
    p.t(W // 2, 205, addr(r), "serif", 11, center=True)
    p.t(150, 300, "Tax invoice", "serifb", 16)
    y = 360
    for lab, val, kind in [("Reference", "REF-" + rn(r, 7), "id"), ("Issued", date_txt(r), "date"), ("Customer", person(r), "name"), ("Customer account", rn(r, 8), "id")]:
        p.t(150, y, lab, "serifb", 11)
        p.t(560, y, val, "serif", 11, kind)
        y += 46
    y += 60
    p.line(150, y - 8, W - 150, y - 8, 3)
    for x, lab, rt in [(150, "Code", False), (400, "Service date", False), (780, "Details", False), (W - 150, "Charge", True)]:
        p.t(x, y, lab, "serifb", 11, right=rt)
    y += 56
    tot = 0.0
    for _ in range(r.randint(6, 10)):
        v = r.randint(15, 4800) + r.randint(0, 99) / 100
        tot += v
        p.t(150, y, r.choice("ABCDEFGH") + rn(r, 6), "serif", 11, "id")
        p.t(400, y, date_us(r), "serif", 11, "date")
        p.t(780, y, r.choice(ITEMS), "serif", 11)
        p.t(W - 150, y, amt_of(v), "serif", 11, "amount", right=True)
        y += 58
    y += 40
    p.t(780, y, "Amount payable", "serifb", 12)
    p.t(W - 150, y, amt_of(tot), "serifb", 12, "amount", right=True)
    p.t(150, y + 140, "Remit to " + company(r), "serif", 10, "text")


def draw_receipt(p, r):
    cx = W // 2
    left, right = cx - 330, cx + 330
    y = 160
    p.t(cx, y, company(r), "monob", 13, "name", center=True)
    p.t(cx, y + 50, addr(r), "mono", 11, center=True)
    y += 130
    p.t(left, y, date_us(r), "mono", 11, "date")
    p.t(right, y, "RC" + rn(r, 7), "mono", 11, "id", right=True)
    y += 70
    tot = 0.0
    for _ in range(r.randint(6, 11)):
        v = r.randint(1, 60) + r.randint(0, 99) / 100
        tot += v
        p.t(left, y, r.choice(GROC), "mono", 11)
        p.t(right, y, amt_of(v), "mono", 11, "amount", right=True)
        y += 48
    y += 20
    tax = round(tot * 0.07, 2)
    for lab, v in [("Subtotal", tot), ("Tax", tax), ("Total", tot + tax)]:
        p.t(left, y, lab, "monob" if lab == "Total" else "mono", 11)
        p.t(right, y, amt_of(v), "monob" if lab == "Total" else "mono", 11, "amount", right=True)
        y += 50
    y += 30
    p.t(left, y, "Card ending", "mono", 11)
    p.t(right, y, rn(r, 4), "mono", 11, "id", right=True)
    p.t(left, y + 50, "Cashier", "mono", 11)
    p.t(right, y + 50, person(r), "mono", 11, "name", right=True)


def draw_loan_form(p, r):
    p.t(150, 140, "Loan application", "verdb", 18)
    p.t(150, 215, r.choice(BANK), "verd", 11, "name")
    rows = [("Applicant", person(r), "name"), ("Co applicant", person(r), "name"), ("Date of birth", date_us(r).replace("2026", "1984").replace("2025", "1979"), "date"),
            ("Application", "LN-" + rn(r, 8), "id"), ("Employer", company(r), "name"), ("Monthly income", amt(r, 1800, 9800, True), "amount"),
            ("Loan amount", amt(r, 5000, 80000, True), "amount"), ("Monthly payment", amt(r, 120, 1900, True), "amount"), ("Account number", rn(r, 10), "id"),
            ("Routing number", rn(r, 9), "id"), ("Date submitted", date_txt(r), "date"), ("Signed on", date_us(r), "date")]
    y = 330
    for lab, val, kind in rows:
        p.t(150, y, lab, "verdb", 10)
        p.t(760, y, val, "verd", 10, kind)
        p.line(150, y + 52, W - 150, y + 52, 1)
        y += 90
    p.t(150, y + 40, "I confirm the details above are correct", "verd", 9)


DRAW = {"invoice_sans": draw_invoice_sans, "invoice_serif": draw_invoice_serif, "receipt": draw_receipt, "loan_form": draw_loan_form}


def degrade(im, items, tier, rng, nrng):
    """Return degraded image, transformed items, file extension, params."""
    w0, h0 = im.size
    if tier == "clean":
        return im, items, "png", {}
    if tier == "noise":
        im = im.filter(ImageFilter.GaussianBlur(0.8))
        a = np.asarray(im, dtype=np.float32) + nrng.normal(0, 20, (h0, w0))
        m = nrng.random((h0, w0))
        a[m &lt; 0.004] = 0
        a[m &gt; 0.996] = 255
        return Image.fromarray(np.clip(a, 0, 255).astype("uint8")), items, "png", {"sigma": 20}
    if tier == "skew_blur":
        ang = rng.choice([-1, 1]) * rng.uniform(1.5, 3.5)
        im = im.rotate(ang, resample=Image.BICUBIC, fillcolor=255).filter(ImageFilter.GaussianBlur(1.1))
        a = np.asarray(im, dtype=np.float32) + nrng.normal(0, 14, (h0, w0))
        # boxes stay in unrotated page coordinates; match() maps OCR boxes back with the inverse rotation
        out = items
        return Image.fromarray(np.clip(a, 0, 255).astype("uint8")), out, "png", {"angle": round(ang, 2)}
    # low_res: 85 dpi, noise, heavy JPEG
    s = 85 / DPI
    im = im.resize((int(w0 * s), int(h0 * s)), Image.BILINEAR)
    a = np.asarray(im, dtype=np.float32) + nrng.normal(0, 8, (im.height, im.width))
    out = [dict(it, box=[round(v * s, 1) for v in it["box"]]) for it in items]
    return Image.fromarray(np.clip(a, 0, 255).astype("uint8")), out, "jpg", {"quality": 50, "dpi": 85}


def generate(a):
    d = Path(a.dir)
    (d / "images").mkdir(parents=True, exist_ok=True)
    truth = []
    n = 0
    for li, lay in enumerate(LAYOUTS):
        for ti, tier in enumerate(TIERS):
            for k in range(a.per_cell):
                r = random.Random(a.seed * 1000003 + li * 10007 + ti * 1009 + k)
                nrng = np.random.default_rng(a.seed * 1000003 + li * 10007 + ti * 1009 + k)
                p = Page()
                DRAW[lay](p, r)
                im, items, ext, par = degrade(p.im, p.items, tier, r, nrng)
                pid = f"p{n:04d}"
                fn = f"images/{pid}_{lay}_{tier}.{ext}"
                if ext == "jpg":
                    im.save(d / fn, quality=par["quality"])
                else:
                    im.save(d / fn)
                truth.append({"id": pid, "file": fn, "layout": lay, "tier": tier, "items": items, "params": par})
                n += 1
    json.dump({"seed": a.seed, "per_cell": a.per_cell, "pages": truth}, open(d / "truth.json", "w"))
    print("pages", n, "items", sum(len(t["items"]) for t in truth))


def ocr_one(args):
    d, pg = args
    env = dict(os.environ, OMP_THREAD_LIMIT="1")
    out = subprocess.run(["tesseract", str(Path(d) / pg["file"]), "stdout", "--psm", "3", "tsv"], capture_output=True, text=True, env=env).stdout
    words = []
    for ln in out.splitlines()[1:]:
        c = ln.split("\\\\t")
        if len(c) &lt; 12 or c[0] != "5" or not c[11].strip():
            continue
        l, t, w, h = int(c[6]), int(c[7]), int(c[8]), int(c[9])
        words.append({"text": c[11], "conf": float(c[10]), "box": [l, t, l + w, t + h], "line": [int(c[2]), int(c[3]), int(c[4])]})
    return pg["id"], words


def ocr(a):
    d = Path(a.dir)
    T = json.load(open(d / "truth.json"))
    with Pool(max(1, (os.cpu_count() or 2) - 1)) as pool:
        res = dict(pool.map(ocr_one, [(str(d), pg) for pg in T["pages"]], chunksize=4))
    json.dump(res, open(d / "ocr.json", "w"))
    print("ocr pages", len(res), "words", sum(len(v) for v in res.values()))


# ------------------------------------------------------------------ scoring
def match(pg, words):
    rows = []
    for it in pg["items"]:
        x1, y1, x2, y2 = it["box"]
        hit = []
        for w in words:
            cx, cy = (w["box"][0] + w["box"][2]) / 2, (w["box"][1] + w["box"][3]) / 2
            ang = pg["params"].get("angle")
            if ang:
                th, mx, my = math.radians(ang), W / 2, H / 2
                dx, dy = cx - mx, cy - my
                cx, cy = mx + dx * math.cos(th) - dy * math.sin(th), my + dx * math.sin(th) + dy * math.cos(th)
            if x1 - 1 &lt;= cx &lt;= x2 + 1 and y1 - 1 &lt;= cy &lt;= y2 + 1:
                hit.append(w)
        hit.sort(key=lambda w: (w["box"][0]))
        if not hit:
            rows.append(dict(it, ocr="", conf=None, status="missing"))
            continue
        txt = " ".join(w["text"] for w in hit)
        conf = int(math.floor(min(w["conf"] for w in hit)))
        rows.append(dict(it, ocr=txt, conf=max(0, min(100, conf)), status="ok" if txt == it["truth"] else "wrong"))
    return rows


def wilson(k, n, z=1.96):
    if n == 0:
        return [None, None]
    p = k / n
    den = 1 + z * z / n
    c = (p + z * z / (2 * n)) / den
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / den
    return [round(100 * (c - h), 2), round(100 * (c + h), 2)]


THR = [50, 60, 70, 80, 85, 90, 93, 95, 97, 98, 99]
BUCKETS = [(0, 49), (50, 69), (70, 79), (80, 89), (90, 94), (95, 96), (97, 98), (99, 100)]


def hists(rows_by_page):
    """Per page histograms over integer confidence 0..100: errors and correct."""
    E = np.zeros((len(rows_by_page), 101))
    O = np.zeros((len(rows_by_page), 101))
    for i, rows in enumerate(rows_by_page):
        for r in rows:
            if r["status"] == "wrong":
                E[i, r["conf"]] += 1
            elif r["status"] == "ok":
                O[i, r["conf"]] += 1
    return E, O


def core(E, O):
    """Figures from summed histograms E (errors) and O (correct), each length 101."""
    ne, no = E.sum(), O.sum()
    n = ne + no
    cumE = np.concatenate([[0], np.cumsum(E)])   # cumE[t] = errors with conf &lt; t
    cumO = np.concatenate([[0], np.cumsum(O)])
    out = {"n": int(n), "errors": int(ne), "error_rate": 100 * ne / n if n else None}
    if not n:
        return out
    out["hidden_ge90"] = 100 * (ne - cumE[90]) / ne if ne else None   # share of errors with conf &gt;= 90
    out["hidden_ge95"] = 100 * (ne - cumE[95]) / ne if ne else None
    out["hidden_ge99"] = 100 * (ne - cumE[99]) / ne if ne else None
    curve = {}
    for t in THR:
        fl_e, fl_o = cumE[t], cumO[t]
        curve[t] = {"review_share": 100 * (fl_e + fl_o) / n if n else None, "errors_caught": 100 * fl_e / ne if ne else None,
                    "correct_sent": 100 * fl_o / no if no else None, "reviewed_per_error_caught": (fl_e + fl_o) / fl_e if fl_e else None,
                    "error_rate_unreviewed": 100 * (ne - fl_e) / (n - fl_e - fl_o) if n - fl_e - fl_o else None}
    out["curve"] = curve
    # rank AUC: chance that a random error has lower confidence than a random correct item
    if ne and no:
        less = 0.0
        cO = np.cumsum(O)
        for c in range(101):
            below = cO[c - 1] if c else 0
            less += E[c] * (no - cO[c] + 0.5 * O[c])   # correct items with higher conf, ties half
        out["auc"] = float(less / (ne * no))
    # smallest threshold (conf &lt; t is reviewed) reaching a target catch rate
    for tgt in (90, 95):
        for t in range(1, 102):
            if ne and 100 * cumE[t] / ne &gt;= tgt and (cumE[t] + cumO[t]) &gt; 0:
                out[f"thr_for_{tgt}"] = {"threshold": t, "review_share": 100 * (cumE[t] + cumO[t]) / n, "correct_sent": 100 * cumO[t] / no}
                break
    return out


def boot(E, O, reps=1000, seed=7):
    """Cluster bootstrap by page. Returns percentile 95% intervals for headline figures."""
    rng = np.random.default_rng(seed)
    P = E.shape[0]
    keys = {}
    for _ in range(reps):
        idx = rng.integers(0, P, P)
        c = core(E[idx].sum(0), O[idx].sum(0))
        for k in ("error_rate", "hidden_ge90", "hidden_ge95", "auc"):
            if c.get(k) is not None:
                keys.setdefault(k, []).append(c[k])
        for t in (80, 90, 95):
            for m in ("review_share", "errors_caught", "correct_sent"):
                v = c["curve"][t][m]
                if v is not None:
                    keys.setdefault(f"{m}@{t}", []).append(v)
    return {k: [round(float(np.percentile(v, 2.5)), 3), round(float(np.percentile(v, 97.5)), 3)] for k, v in keys.items()}


def calibration(rows):
    out = []
    ece_num, N = 0.0, 0
    for lo, hi in BUCKETS:
        s = [r for r in rows if r["status"] in ("ok", "wrong") and lo &lt;= r["conf"] &lt;= hi]
        n = len(s)
        e = sum(r["status"] == "wrong" for r in s)
        mc = float(np.mean([r["conf"] for r in s])) if n else None
        out.append({"bucket": f"{lo} to {hi}", "n": n, "errors": e, "error_rate": round(100 * e / n, 2) if n else None, "error_ci": wilson(e, n),
                    "mean_conf": round(mc, 2) if n else None, "accuracy": round(100 * (n - e) / n, 2) if n else None,
                    "share_of_all_errors": None})
        if n:
            ece_num += n * abs((n - e) / n - mc / 100)
            N += n
    te = sum(b["errors"] for b in out)
    for b in out:
        b["share_of_all_errors"] = round(100 * b["errors"] / te, 2) if te else None
    return out, round(100 * ece_num / N, 2) if N else None


def err_type(r):
    t, o = r["truth"], r["ocr"]
    if o.rstrip(".,:;]") == t and o != t:
        return "extra punctuation after the value"
    if o.lower() == t.lower():
        return "upper or lower case only"
    if " " in o and o.replace(" ", "") == t.replace(" ", ""):
        return "value split by a space"
    if len(o) == len(t):
        return "same length substitution"
    if len(o) &lt; len(t) and (t.endswith(o) or t.startswith(o)):
        return "characters dropped at the start or end"
    if len(o) &gt; len(t) and t in o:
        return "extra text added around the value"
    return "other"


def summarize(rows, pages_rows, label):
    E, O = hists(pages_rows)
    c = core(E.sum(0), O.sum(0))
    c["error_rate_ci"] = wilson(c["errors"], c["n"])
    c["ci"] = boot(E, O)
    c["missing"] = sum(1 for r in rows if r["status"] == "missing")
    c["items_total"] = c["n"] + c["missing"]
    c["missing_rate"] = round(100 * c["missing"] / c["items_total"], 2) if c["items_total"] else None
    c["calibration"], c["ece_points"] = calibration(rows)
    return c


def score(a):
    d = Path(a.dir)
    T = json.load(open(d / "truth.json"))
    O = json.load(open(d / "ocr.json"))
    pages = T["pages"]
    allrows, per_page = [], []
    for pg in pages:
        rs = match(pg, O[pg["id"]])
        for r in rs:
            r.update(page=pg["id"], tier=pg["tier"], layout=pg["layout"])
        per_page.append(rs)
        allrows += rs
    with open(d / "items.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["page", "layout", "tier", "kind", "truth", "ocr", "conf", "status"])
        for r in allrows:
            w.writerow([r["page"], r["layout"], r["tier"], r["kind"], r["truth"], r["ocr"].replace("\\\\u2014", "[em dash]").replace("\\\\u2013", "[en dash]"), "" if r["conf"] is None else r["conf"], r["status"]])
    res = {"seed": T["seed"], "per_cell": T["per_cell"], "pages": len(pages), "items": len(allrows), "overall": summarize(allrows, per_page, "all")}

    def sub(pred):
        pr = [[r for r in rs if pred(r)] for rs in per_page]
        return summarize([r for rs in pr for r in rs], pr, "")
    res["by_tier"] = {t: sub(lambda r, t=t: r["tier"] == t) for t in TIERS}
    res["by_kind"] = {k: sub(lambda r, k=k: r["kind"] == k) for k in KINDS}
    res["by_layout"] = {l: sub(lambda r, l=l: r["layout"] == l) for l in LAYOUTS}
    res["by_kind_tier"] = {f"{k}|{t}": sub(lambda r, k=k, t=t: r["kind"] == k and r["tier"] == t) for k in KINDS for t in TIERS}
    # the same threshold applied to every tier: what each tier pays
    wrong = [r for r in allrows if r["status"] == "wrong"]
    res["error_types"] = {}
    for name, sel in (("conf_lt_90", [r for r in wrong if r["conf"] &lt; 90]), ("conf_ge_90", [r for r in wrong if r["conf"] &gt;= 90])):
        cnt = {}
        for r in sel:
            cnt[err_type(r)] = cnt.get(err_type(r), 0) + 1
        res["error_types"][name] = {"n": len(sel), "counts": cnt}
    cw = {}
    for r in wrong:
        if r["tier"] == "clean":
            key = r["layout"] + "|" + r["kind"]
            cw[key] = cw.get(key, 0) + 1
    res["clean_tier_wrong_by_layout_kind"] = dict(sorted(cw.items(), key=lambda kv: -kv[1]))
    top = sorted(wrong, key=lambda r: -r["conf"])[:20]
    res["highest_confidence_errors"] = [{"kind": r["kind"], "tier": r["tier"], "truth": r["truth"], "ocr": r["ocr"], "conf": r["conf"]} for r in top]
    # page level: pages with at least one error among fields, and review share at page level
    pg_err = [any(r["status"] == "wrong" for r in rs) for rs in per_page]
    res["pages_with_any_error"] = {"pages": len(pg_err), "with_error": int(sum(pg_err)), "ci": wilson(int(sum(pg_err)), len(pg_err))}
    # a field-level rule: fields only (amount, date, id, name), review when min conf below t
    fr = [[r for r in rs if r["kind"] != "text"] for rs in per_page]
    res["fields_only"] = summarize([r for rs in fr for r in rs], fr, "")
    # pages where every field would be auto accepted at t, and how many of those hold an error among fields
    pa = {}
    for t in (80, 90, 95):
        acc = err_acc = 0
        for rs in fr:
            if any(r["status"] == "missing" or (r["status"] != "missing" and r["conf"] &lt; t) for r in rs):
                continue
            acc += 1
            err_acc += any(r["status"] == "wrong" for r in rs)
        pa[t] = {"pages_fully_auto_accepted": acc, "of_which_with_wrong_field": err_acc, "ci": wilson(err_acc, acc)}
    res["page_level_autoaccept_fields"] = pa
    json.dump(res, open(d / "results.json", "w"), indent=1)
    o = res["overall"]
    print(f"items {len(allrows)} read {o['n']} missing {o['missing']} errors {o['errors']} ({o['error_rate']:.2f}%) AUC {o.get('auc'):.3f} ece {o['ece_points']}")
    for t in TIERS:
        x = res["by_tier"][t]
        print(f"  {t:10s} n={x['n']} err={x['errors']} ({x['error_rate']:.2f}%) missing={x['missing']} hidden&gt;=90 {x['hidden_ge90'] if x['hidden_ge90'] is None else round(x['hidden_ge90'],1)}")


def main():
    ap = argparse.ArgumentParser()
    sp = ap.add_subparsers(dest="cmd", required=True)
    for name in ("generate", "all"):
        g = sp.add_parser(name)
        g.add_argument("dir")
        g.add_argument("--seed", type=int, default=2026)
        g.add_argument("--per-cell", type=int, default=25)
    for name in ("ocr", "score"):
        sp.add_parser(name).add_argument("dir")
    a = ap.parse_args()
    if a.cmd in ("generate", "all"):
        generate(a)
    if a.cmd in ("ocr", "all"):
        ocr(a)
    if a.cmd in ("score", "all"):
        score(a)


if __name__ == "__main__":
    main()
</code></pre>

  `,
  image: "/images/intelligent-document-processing.png",
  featuredImage: "/images/intelligent-document-processing.png",
  category: "OCR How-To",
  date: "December 4, 2026",
  datePublished: "2026-12-04T00:00:00.000Z",
  dateModified: "2026-12-04T00:00:00.000Z",
  last_updated: "December 4, 2026",
  readTime: "18 min read",
  author: nupuraUghade,
  primary_keyword: "ocr confidence score",
  secondary_keywords: [
    "tesseract confidence threshold",
    "ocr confidence score accuracy",
    "ocr confidence score human review threshold",
    "how reliable is ocr confidence",
    "ocr review threshold",
    "tesseract word confidence",
  ],
  tags: ["OCR confidence", "Tesseract", "human review", "accuracy testing"],
  cluster: "ai-doc",
  faq: [
    {
      question: "Can you trust an OCR confidence score?",
      answer:
        "Use it to rank risk, not as a probability. In our test of 960 generated pages read by Tesseract 5.5.2, the score ranked wrong items below right ones with an AUC of 0.921 and 0.921, but 12.8% and 14.1% of wrong items still scored 90 or more. Pair it with format and arithmetic checks, and measure it on your own pages.",
    },
    {
      question: "What confidence threshold should I use for human review?",
      answer:
        "Read it off a curve built from your own labeled items. In our test a cutoff of 90 caught 87.2% and 85.9% of wrong items and reviewed 20.8% and 20.7% of all items. A cutoff of 95 caught 95.5% and 95.4% but reviewed 35.5% and 35.5%. Amounts needed higher cutoffs than ids.",
    },
    {
      question: "Does a confidence of 90 mean the word is 90 percent likely to be right?",
      answer:
        "Not in our data. Items scoring 90 to 94 were wrong 3.9% and 4.5% of the time, and items at 80 to 89 were wrong 11.8% and 12.4%. The same score meant different error rates on different quality tiers, so calibrate on your own page mix.",
    },
    {
      question: "Why are some OCR errors reported with high confidence?",
      answer:
        "In our test the confident errors were mostly a space or stray punctuation inside a value, a changed character, or a dropped leading digit. The engine does not know the value is wrong, so no cutoff on its score finds them. A format check or an arithmetic check can.",
    },
    {
      question: "Which fields are riskiest to auto accept?",
      answer:
        "In our set, amounts. At a cutoff of 90, 3.1% and 4.2% of the amounts nobody reviewed were still wrong, against 0.6% and 0.7% of ids. Field type is tangled with layout and font in this test, so measure it on your own documents.",
    },
    {
      question: "Does the confidence score cover words OCR missed?",
      answer:
        "No. An item the engine never returns has no score. In our test 2.3% and 3.1% of items had no OCR result, and 8.6% and 12.1% on the monospace receipt layout. Use required field rules to catch missing values.",
    },
  ],
}

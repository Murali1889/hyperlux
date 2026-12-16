import type { BlogPost } from "@/types/resources"
import { nupuraUghade } from "../authors"

export const blog26: BlogPost = {
  id: "new-26",
  title: "Document Classification Tools: What They Cost and How to Choose",
  slug: "document-classification-software",
  excerpt:
    "Azure charges $3 and Google $5 per 1,000 pages to classify documents, AWS Comprehend charges by the character, and Textract Analyze Lending charges $0.07 a page with extraction included. Prices, training minimums and limits from each vendor's own page on December 16, 2026, the licenses on open models, and what our own 480-page test says about where classifiers fail.",
  description:
    "Document classification software compared: Azure $3 and Google $5 per 1,000 pages, AWS by the character, open models, training minimums. Checked Dec 16, 2026.",
  metaTag: "Document Classification Software: 2026 Prices Compared",
  content: `
<p>Document classification software looks at each page or file and names it (invoice, bank statement, pay stub, driver's license) so the right extraction runs next and unsure pages go to a person. On list prices checked on December 16, 2026, Azure AI Document Intelligence charges $3 per 1,000 pages for custom classification and Google Document AI charges $5 per 1,000 pages for its custom classifier. Amazon Comprehend charges by the character, which works out to $12.50 per 1,000 pages of 2,500 characters. Amazon Textract Analyze Lending costs $0.07 a page, but that price includes field extraction and covers mortgage documents only. Open models cost nothing to download, and one of the best known is licensed for non-commercial use only.</p>

<p>Before comparing prices, check three things. Can the tool learn your document types from the number of labeled pages you have? The minimum runs from one page per type at Google to 50 at AWS. Does its confidence score tell you which pages to send to a person? And what does the extraction step after it cost? On the same price lists, extraction costs 3 to 10 times as much as classification, so the classifier is rarely the line that decides your bill.</p>

<p>We have not run Azure, Google or AWS on our documents. The prices and limits below come from each vendor's own pricing and documentation pages, read on December 16, 2026. What we have measured is a classification test of our own: 480 generated loan packet pages, scored with simple classifiers we wrote. A plain text classifier got 95.0% of them right, and nearly all of its mistakes were pages the OCR could barely read, not lookalike layouts. The method, data and script are in our <a href="/resources/blogs/document-classification-accuracy-test">document classification accuracy test</a>. DocsAPI is our product. It includes classification in its per-page price, and it is covered near the end.</p>

<h2>What does document classification software cost in 2026?</h2>

<p>These are list prices for the classification step alone, in US regions. Azure and Google bill per page. AWS Comprehend bills per 100 characters, so its row shows the arithmetic for a 2,500-character page, the page size AWS uses in its own pricing example.</p>

<table>
  <thead><tr><th>Option</th><th>Classification price, December 16, 2026</th><th>Free allowance</th><th>Labeled examples needed</th><th>Limits to know</th></tr></thead>
  <tbody>
    <tr><td>Azure AI Document Intelligence, custom classification</td><td>$3 per 1,000 pages, pay as you go or batch. Training is listed at $3 an hour.</td><td>500 pages a month on the free F0 tier, which reads only the first two pages of a PDF or TIFF</td><td>2 classes, 5 samples per class at least, 100 per class at most</td><td>Up to 1,000 classes and 25,000 training pages. Files up to 2,000 pages and 500 MB.</td></tr>
    <tr><td>Google Document AI, custom classifier</td><td>$5 per 1,000 pages up to 1 million pages a month, then $3</td><td>None listed for the classifier</td><td>1 per type in both the training and test sets; Google recommends 10. Zero-shot versions need none.</td><td>Versions run on Gemini 2.5 Flash, Gemini 3.1 Flash or Gemini 3.1 Pro, or a conventional model you train</td></tr>
    <tr><td>Amazon Comprehend, custom classification</td><td>$0.0005 per 100 characters, 300-character minimum per request: $0.0125 for a 2,500-character page. Scans also pay for Textract text detection ($0.0015 a page in AWS's example).</td><td>None for custom models</td><td>50 per class in multi-class mode when you train on PDFs or images (10 per class in multi-label mode)</td><td>2 to 1,000 classes. Real-time calls take one page of up to 10,000 characters; batch jobs up to 25,000 pages. $3 an hour to train, $0.50 a month per model.</td></tr>
    <tr><td>Amazon Textract Analyze Lending</td><td>$0.07 a page up to 1 million, then $0.055, with extraction included</td><td>2,000 pages a month for three months, for new AWS customers</td><td>None: the mortgage document types are fixed</td><td>Pages of types it does not support are not classified</td></tr>
    <tr><td>Open models (DiT, Donut, LayoutLMv3)</td><td>No license fee. You pay for servers and for labeling.</td><td>Not applicable</td><td>A fine-tuning set of your own pages</td><td>DiT and Donut classification checkpoints are MIT licensed; LayoutLMv3 base is CC BY-NC-SA 4.0, non-commercial</td></tr>
  </tbody>
</table>

<p>Sources: the <a href="https://azure.microsoft.com/en-us/pricing/details/ai-document-intelligence/">Azure Document Intelligence pricing page</a> and Microsoft's documentation for the custom classification model; Google's <a href="https://cloud.google.com/document-ai/pricing">Document AI pricing page</a> and its custom classifier documentation; the <a href="https://aws.amazon.com/comprehend/pricing/">Amazon Comprehend pricing page</a> and its guidelines and quotas page; the Amazon Textract pricing page; the model cards on Hugging Face. All were read on December 16, 2026.</p>

<p>Two notes on units. Google's price table labels its tiers in "count", and the same page's worked examples price its processors per 1,000 pages ("$30 / 1,000 pages" for Form Parser), so that is how we read the classifier row. Azure's page says Document Intelligence pricing is being brought together with Azure Content Understanding in Microsoft Foundry, so these figures may move to a different page. Every vendor here also discounts for volume or commitment, which this table leaves out.</p>

<h2>What will classification cost per month at your volume?</h2>

<p>Here is the same price list multiplied out for two volumes. Nothing in this table was measured. It is arithmetic on the list prices above.</p>

<table>
  <thead><tr><th>Classifier</th><th>10,000 pages a month</th><th>100,000 pages a month</th><th>Not included</th></tr></thead>
  <tbody>
    <tr><td>Azure custom classification</td><td>$30</td><td>$300</td><td>Training time</td></tr>
    <tr><td>Google custom classifier</td><td>$50</td><td>$500</td><td>Hosting, if it applies to your classifier version: $36.50 a month at $0.05 an hour</td></tr>
    <tr><td>AWS Comprehend, batch jobs, 2,500-character pages</td><td>$125</td><td>$1,250</td><td>$0.50 a month per model; Textract for scans adds $15 or $150</td></tr>
    <tr><td>AWS Comprehend, real-time endpoint, one inference unit</td><td>$1,296</td><td>$1,296</td><td>One unit reads 100 characters a second, about 3,456 such pages a day at full load</td></tr>
    <tr><td>Amazon Textract Analyze Lending</td><td>$700</td><td>$7,000</td><td>Nothing extra for extraction, but mortgage document types only</td></tr>
  </tbody>
</table>

<p>Google's pricing page lists a hosting charge for custom processors of $0.05 an hour per deployed version, $438 a year in Google's own example. Its classifier documentation does not say which classifier versions carry it, so ask before you budget.</p>

<h2>Why does AWS Comprehend cost so much more per page?</h2>

<p>Because it charges for text, not pages. Each 100 characters is one unit at $0.0005. A one-page pay stub with 1,000 characters costs half a cent to classify. A dense bank statement page with 5,000 characters costs 2.5 cents. Azure and Google charge the same for both pages. On text-heavy pages like that statement, Comprehend costs several times as much as the other two. On short documents the gap closes, and below 600 characters a page Comprehend costs less than Azure's $3 per 1,000. The 300-character minimum still means a nearly blank page costs $0.0015.</p>

<p>The real-time option is billed differently again. You provision an endpoint, and it is billed for every second it exists, from the moment you start it until you delete it, whether or not any documents arrive. One inference unit costs $0.0005 a second, which is $43.20 a day or $1,296 for a 30-day month. Kept busy with 2,500-character pages, that comes to the same $0.0125 a page as a batch job. At a tenth of that load, every page costs ten times as much. If your documents arrive in bursts, batch jobs are the cheaper way to use Comprehend.</p>

<p>Comprehend reads text, so scanned PDFs and images go through Amazon Textract first, and that is billed separately. AWS's own example prices it at $0.0015 a page.</p>

<h2>Is classification the expensive part of a document pipeline?</h2>

<p>Usually not. On Azure's price list, custom extraction is $30 per 1,000 pages and the prebuilt models (invoice, receipt, ID, W-2 and others) are $10, against $3 for custom classification. Google lists its custom extractor at $30 per 1,000 pages, six times its classifier. A pipeline that classifies every page and then extracts every page spends most of its money on the second step. Our <a href="/resources/blogs/invoice-ocr-api">invoice OCR API comparison</a> lists extraction prices per invoice for AWS, Azure, Google, Mindee and Veryfi.</p>

<p>That changes what classification is for. Its first saving is the pages it lets you skip. Loan packets and supplier mail carry cover sheets, disclosures, terms pages and blank backs that need no fields at all. Take 1,000 pages on Azure list prices: classifying all of them costs $3. If 200 of them need no extraction, not sending those 200 to a custom extraction model saves 200 times $0.03, which is $6. The classifier has paid for itself before anyone talks about accuracy. Count the skippable pages in your own files; the 200 here is only there to show the arithmetic.</p>

<p>The second saving is routing. A pay stub sent to an invoice model returns garbage you then pay a person to fix. That cost depends on your error rate and your review time, which is why the testing section below matters more than the price table.</p>

<h2>How many labeled examples does a classifier need?</h2>

<p>The vendors' minimums are far apart. Google's custom classifier needs one document per type in the training set and one in the test set, and its documentation recommends at least 10 per label. Its generative versions can also classify from label names alone, with no examples. Azure needs two classes and five samples per class to start, and it caps training at 100 samples per class. AWS Comprehend asks for 50 training documents per class in multi-class mode when you train on PDFs or images. So the AWS minimum is half of the Azure maximum.</p>

<p>Our own test gives a sense of what those numbers buy. With a plain text classifier on Tesseract output, 2 labeled pages per class got 81.6% of 480 generated pages right, 10 per class got 92.4%, and 40 per class got 95.0%. The average hides the weakest class. At 10 pages per class its recall was 74.4%, and at 40 it was still 82.2%. These were generated pages and a baseline we wrote, not any vendor's model, so read them as a shape and not a forecast: the first 10 examples per class do most of the work, and the classes that stay weak need examples picked from their failures, not more of the same.</p>

<p>One more result from that test matters when you collect examples. A layout the model had never seen cost 5 to 10 points against layouts it had trained on. If you receive statements from 30 banks, a training set drawn from three of them will look better in a demo than it does in production.</p>

<h2>Can you use open-source software for document classification?</h2>

<p>Yes, with two catches to check before anyone writes code.</p>

<p>The first is the license. Microsoft's DiT (dit-base-finetuned-rvlcdip) and Naver's Donut (donut-base-finetuned-rvlcdip) have classification checkpoints on Hugging Face under the MIT license. LayoutLMv3, which comes up in almost every discussion of layout-aware models, is released under CC BY-NC-SA 4.0, according to its model card. The NC stands for non-commercial, which rules out using the published weights in a lender's or a fintech's product on those terms.</p>

<p>The second is the classes. Both MIT checkpoints were fine-tuned on RVL-CDIP, a set of 400,000 grayscale images in 16 classes drawn from the Legacy Tobacco Document Library. The classes are letter, form, email, handwritten, advertisement, scientific report, scientific publication, specification, file folder, news article, budget, invoice, presentation, questionnaire, resume and memo. Invoice is the only one a lending file shares. There is no bank statement, pay stub, tax form or ID, so an off-the-shelf checkpoint has to put a pay stub into one of those 16 boxes. You will fine-tune on your own labeled pages, and from then on you own the training, the hosting and the retraining when layouts change. The DiT paper reports document image classification rising from 91.11 to 92.69 with its method. That says how good these models are on RVL-CDIP, not on your files.</p>

<p>The simplest open route skips image models entirely. Run OCR, then a text classifier on the words. In our test that was a TF-IDF logistic regression written for the test, and it got 95.0% of the 480 pages right: 100.0% of clean scans and 87.5% of noisy ones. Hand-written keyword rules got 88.3%, and their confidence score was misleading, as the next section shows. If you are choosing the OCR engine for this route, our <a href="/resources/blogs/paddleocr-vs-tesseract-vs-docsapi">PaddleOCR, Tesseract and DocsAPI test</a> compares the two free engines on the same images.</p>

<h2>Which pages do document classifiers get wrong?</h2>

<p>In our test, mostly pages the OCR could not read. We ran the same classifiers on the text the generator printed and on the text Tesseract read back. On the printed text, the logistic regression got all 480 pages right, lookalike headers included. On Tesseract's text it got 95.0%, so reading the page cost it 5.0 points. Twenty-one of its 24 errors were pages where Tesseract found fewer than 10 words.</p>

<p>So before paying for a smarter classifier, find out how many of your pages the OCR cannot read. A better model will not bring back text that was never read. Straighten and crop the scans first (our <a href="/resources/blogs/document-detection-before-ocr">document detection guide</a> covers deskew and cropping), and send near-empty pages to a person. If the engine itself is the weak link, the <a href="/resources/blogs/ocr-accuracy-benchmark-2026">OCR accuracy benchmark</a> compares eight engines and APIs on real documents.</p>

<h3>Does the confidence score catch the mistakes?</h3>

<p>It depends on the score. With the logistic regression, accepting only pages that scored 0.50 or higher let 441 pages through with none wrong and sent 8.1% to review. The keyword rules looked confident and were not. At a 0.80 cutoff, 12.2% of the pages they accepted were wrong, worse than with no cutoff at all, because the rules gave blank pages a confident "other".</p>

<p>Microsoft's documentation for its classifier makes a related point. The model tries to put every document into one of the classes it was trained on, so if your stream can contain types you did not train for, set a threshold on the score or add an "other" class with a few examples. Ask any vendor for a score per page, then check what the score means on your own labeled pages. OCR engines have the same problem: in our <a href="/resources/blogs/ocr-confidence-score-accuracy">OCR confidence score test</a>, 12.8% to 14.1% of wrong items still scored 90 or more. At volume, the review queue those scores feed is where the hours go, and <a href="/resources/blogs/bulk-and-high-volume-ocr-processing">bulk OCR processing</a> measures what that costs.</p>

<h2>Do you need a splitter as well as a classifier?</h2>

<p>If your files arrive as packets, yes, and check how each tool handles them. Azure's classifier can label each page or find where each document starts and ends, but in the current v4.0 API (2024-11-30) its splitMode setting defaults to none, which returns one class for the whole file. Send a 40-page loan packet with the defaults and you get one label back. Set splitMode to auto to get page ranges for each document, or to perPage to label every page. Google sells a custom splitter as a separate processor, priced the same as its classifier. Comprehend's real-time call takes one page at a time, so packets go through batch jobs, which take up to 25,000 pages per job.</p>

<p>Type labels alone split packets badly. In our <a href="/resources/blogs/split-loan-packet-pdf">loan packet splitting test</a>, starting a new document wherever the page type changed got 8 of 120 packets right, because packets often hold three statements or two pay stubs in a row. Adding page numbers, account numbers, statement periods and first-page cues got 118.</p>

<h2>Which document classification software should you pick?</h2>

<table>
  <thead><tr><th>If this is you</th><th>Start with</th><th>Why</th></tr></thead>
  <tbody>
    <tr><td>Mixed documents, 5 to 50 labeled pages per type</td><td>Azure custom classification or Google's custom classifier</td><td>Both train on small sets and return a confidence per document. Azure is $3 and Google $5 per 1,000 pages.</td></tr>
    <tr><td>No labeled pages yet</td><td>Google's generative classifier versions</td><td>They classify from label names alone. Test them on labeled pages before you trust them.</td></tr>
    <tr><td>Mortgage packets, and you need fields too</td><td>Amazon Textract Analyze Lending</td><td>Classification and extraction of its supported mortgage documents for $0.07 a page</td></tr>
    <tr><td>Short text documents, already on AWS</td><td>Amazon Comprehend, batch jobs</td><td>Below 600 characters a page it costs less than Azure; it needs 50 examples per class</td></tr>
    <tr><td>Documents cannot leave your servers</td><td>OCR plus a text classifier, or a fine-tuned MIT-licensed model</td><td>No per-page fee. You need labeled pages, a server and someone to retrain it.</td></tr>
    <tr><td>One document type only</td><td>No classifier</td><td>There is nothing to route. Validate the extracted fields instead.</td></tr>
  </tbody>
</table>

<p>At a few hundred pages a month, the differences in the price table come to a few dollars. Labeling 10 examples per class will cost more staff time than any of those bills, so choose on fit and on the cloud you already use.</p>

<p>Lenders have one extra question: does the tool know the documents in a loan file? Analyze Lending covers mortgage forms (our <a href="/resources/blogs/mortgage-ocr">mortgage OCR guide</a> lists what a packet holds and which documents are hard), and Google's price list includes a pretrained Lending document splitter and classifier at $0.05 per classified document. AWS describes Analyze Lending as built for mortgage packages, so business tax returns and other small-business loan documents fall outside it. That is where a classifier trained on your own files, or a lending-specific API, comes in. Our guide to <a href="/resources/blogs/smb-lending-automation-document-processing">SMB lending document processing tools</a> compares those, and the <a href="/resources/blogs/aws-textract-vs-docsapi">AWS Textract and DocsAPI comparison</a> covers what Textract does outside Analyze Lending.</p>

<h2>How should you test a classifier before you buy?</h2>

<p>Label 200 to 500 of your own pages, with at least 30 per class and about one page in eight from outside your scope. Then score four things: accuracy by scan quality, the confusion matrix, the error rate among pages the tool would accept without a person, and how that error rate moves as you add examples. A vendor's single accuracy figure answers none of them. Keep one issuer or form version out of training and test on it.</p>

<p>Score packets as well as pages. At 95% per page, a 10-page packet comes out fully right about 60% of the time if page errors are independent, and errors cluster on bad scans. The <a href="/resources/blogs/document-classification-accuracy-test">classification accuracy test</a> has a script that scores any vendor's answers from a CSV of page id, label and confidence, so every tool on your list is measured the same way.</p>

<h2>Where does DocsAPI fit?</h2>

<p>DocsAPI is a document API built by HyperVerge. It classifies each document and extracts its fields in one call, and classification is included in the per-page price, which starts at $0.02 a page. For a fair comparison, add the two steps on the cloud price lists: Azure custom classification plus custom extraction is $33 per 1,000 pages, or $13 with a prebuilt model; Google's custom classifier plus custom extractor is $35; DocsAPI starts at $20. It processes about 4 million pages a month. Access starts with a demo, then a free 30-day trial for qualified lenders. It holds SOC 2 Type II and ISO 27001 and is HIPAA-eligible with a BAA.</p>

<p>Its accuracy figures come from our own 2026 benchmark on 1,700 real documents. We have not published a classification accuracy figure for it, so test it on your pages with the same script you use for any other vendor. Prices are on the <a href="/pricing">pricing page</a>.</p>

<h2>What does this comparison leave out?</h2>

<p>List prices only, in US regions, without savings plans, commitment tiers or negotiated discounts. Google's one-year and three-year savings plans bring its classifier to $4.50 and $4.00 per 1,000 pages. Azure sells monthly commitment tiers for extraction and prebuilt models and lists none for classification. We did not run any of these services, so there are no accuracy figures for them here. Products sold by quote, without a public price for classification, are left out rather than guessed at. Every figure was read on December 16, 2026, and cloud prices change.</p>
`,
  image: "/images/intelligent-document-processing.png",
  featuredImage: "/images/intelligent-document-processing.png",
  category: "AI Document Intelligence",
  date: "June 18, 2026",
  datePublished: "2026-06-18T00:00:00.000Z",
  dateModified: "2026-12-16T00:00:00.000Z",
  last_updated: "December 16, 2026",
  readTime: "18 min read",
  author: nupuraUghade,
  primary_keyword: "document classification software",
  secondary_keywords: [
    "automatic document classification software",
    "ai document classification software",
    "document classification pricing",
    "custom document classifier",
    "ocr document classification",
    "document classifier",
    "document type classifier",
    "document sorting software",
    "ai document recognition",
  ],
  tags: ["classification", "document AI", "pricing", "Azure Document Intelligence", "Google Document AI", "Amazon Comprehend"],
  cluster: "ai-doc",
  faq: [
    {
      question: "What is document classification software?",
      answer:
        "It names each page or file by type, such as invoice, bank statement, pay stub or ID, and returns a confidence score, so the right extraction runs next and unsure pages go to a person. Cloud options include Azure AI Document Intelligence custom classification, Google Document AI's custom classifier and Amazon Comprehend custom classification. Open models such as DiT and Donut can be fine-tuned and run on your own servers.",
    },
    {
      question: "How much does document classification software cost?",
      answer:
        "On list prices checked on December 16, 2026: Azure custom classification is $3 per 1,000 pages, Google Document AI's custom classifier is $5 per 1,000 pages up to 1 million pages a month and $3 after, and Amazon Comprehend charges $0.0005 per 100 characters, about $12.50 per 1,000 pages of 2,500 characters, with no free tier. Amazon Textract Analyze Lending is $0.07 a page with extraction included, for mortgage documents only.",
    },
    {
      question: "What is the best document classification software?",
      answer:
        "It depends on your documents and how many labeled examples you have. Azure and Google train on small sets (5 per class at Azure, 1 per type at Google, with 10 recommended) and cost $3 and $5 per 1,000 pages. Amazon Comprehend needs 50 examples per class and charges by the character. Textract Analyze Lending suits mortgage packets. Whatever you pick, score it on 200 to 500 of your own labeled pages before you sign.",
    },
    {
      question: "How many training examples does a document classifier need?",
      answer:
        "The vendor minimums on December 16, 2026: Google needs 1 document per type in both the training and test sets and recommends 10; Azure needs 5 per class and allows at most 100; Amazon Comprehend needs 50 per class in multi-class mode for PDFs and images. In our own test on 480 generated pages, a text classifier reached 92.4% with 10 labeled pages per class and 95.0% with 40, though its weakest class was still at 82.2% recall.",
    },
    {
      question: "Is there free or open-source document classification software?",
      answer:
        "Yes. Microsoft's DiT and Naver's Donut have classification checkpoints on Hugging Face under the MIT license, but they were trained on RVL-CDIP's 16 classes, which have no bank statement, pay stub, tax form or ID, so you fine-tune them on your own pages. LayoutLMv3 is licensed CC BY-NC-SA 4.0, non-commercial. OCR plus a simple text classifier got 95.0% of our 480 generated pages right. Azure's free tier gives 500 pages a month.",
    },
    {
      question: "How accurate is document classification?",
      answer:
        "On our own test of 480 generated loan packet pages, a TF-IDF logistic regression we wrote got 95.0% right (100.0% of clean scans, 87.5% of noisy ones) and keyword rules got 88.3%. On the printed text with no OCR, the model got all 480 right, and 21 of its 24 errors were pages where OCR found fewer than 10 words. We have not tested any vendor, so measure them on your own labeled pages.",
    },
    {
      question: "Can a classifier split a PDF that holds several documents?",
      answer:
        "Some can. Azure's classifier returns page ranges per document when splitMode is set to auto; in the v4.0 API the default is none, which returns one class for the whole file. Google sells a custom splitter at the same price as its classifier. Type labels alone split badly: in our loan packet test, splitting where the page type changed got 8 of 120 packets right, and adding page numbers, account numbers and statement periods got 118.",
    },
    {
      question: "Do I need classification if I only have one document type?",
      answer:
        "No. Classification is for routing between types. With one type, go straight to extraction and spend the effort on validating the extracted fields instead.",
    },
    {
      question: "How does document classification differ from OCR?",
      answer:
        "OCR turns the image of a page into text. Classification decides what kind of document the page is. Most classifiers read OCR text, so bad OCR causes bad labels: in our test, reading pages with Tesseract cost a text classifier 5.0 points of accuracy compared with the printed text.",
    },
  ],
}

import type { BlogPost } from "@/types/resources"
import { nupuraUghade } from "../authors"

export const blog09: BlogPost = {
  id: "new-09",
  title: "Context Engineering for Document AI (Beyond RAG, 2026)",
  slug: "context-engineering-document-ai",
  excerpt:
    "For questions that sum or list across many documents, extract fields into a table and query it. In a synthetic test, top-k chunk retrieval recovered 18 of 66 matching invoices at k=20.",
  description:
    "Context engineering for document AI: why chunk retrieval misses sums across invoices, with test numbers, and how a table-first setup answers exactly.",
  metaTag: "Context Engineering for Document AI: Beyond Plain RAG",
  content: `
    <p>Context engineering for document AI means deciding what the model sees before it answers. For questions that need a sum, a list or a date range across many documents, that means extracting the fields into a table first and querying the table, not retrieving text chunks. In a small test with 2,400 synthetic invoices, top-k chunk retrieval recovered a fraction of a March total that a table query returned exactly.</p>

    <p>Anthropic defines context engineering as the set of strategies for curating and maintaining the best set of tokens during model inference. In a 2025 post it also notes that recall from a context window declines as the window grows, so more text is not a fix. Read the <a href="https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents" rel="nofollow noopener" target="_blank">Anthropic engineering post</a> for the full definition.</p>

    <h2>What does RAG do, and where is it a good fit?</h2>

    <p>Retrieval-augmented generation pairs a language model with an external index. The <a href="https://arxiv.org/abs/2005.11401" rel="nofollow noopener" target="_blank">original 2020 paper</a> used a dense vector index of Wikipedia and a neural retriever. In document work the usual version splits files into chunks, finds the chunks closest to the question and pastes them into the prompt.</p>

    <p>That works when the answer sits in one or two chunks. "What does the contract say about late fees?" is that kind of question. The retriever finds the clause and the model reads it. Trouble starts when the answer is spread over many documents.</p>

    <h2>Which questions break chunk retrieval?</h2>

    <p>Four kinds, all common in finance and lending files.</p>

    <ol>
      <li>Aggregates: "What did we spend on AWS in March?" The answer is a sum over every matching invoice, and no chunk holds it.</li>
      <li>Lists with a filter: "Which vendors billed us over $10,000 this quarter?" The answer is a table, and retrieval returns paragraphs.</li>
      <li>Trends: "How has the monthly spend changed since January?" Chunks carry no time axis to group by.</li>
      <li>Exact lookups: "What is the due date on invoice 1187?" Similarity search ranks by meaning, and one invoice number looks much like another.</li>
    </ol>

    <h2>What happens when you test it on invoices?</h2>

    <p>A small script in plain Python shows the aggregate failure directly. The data is synthetic. Every invoice is generated, with a vendor, a month, one to four line items and a total, and each invoice is one chunk. Retrieval is TF-IDF cosine similarity in plain Python, a keyword method, not neural embeddings. Neural embeddings may rank differently, so treat the numbers as an illustration, not a benchmark. The question was "what did we spend on Amazon Web Services in March."</p>

    <p>With 240 invoices, 8 were AWS invoices from March, totalling 10,448.11. Here is what a model would have been given at each top-k.</p>

    <ul>
      <li>Top 3 chunks: 3 of 8 invoices, sum 2,438.91.</li>
      <li>Top 5: 5 of 8, sum 4,560.35.</li>
      <li>Top 10: 7 of 8, sum 8,268.28, plus 3 unrelated chunks.</li>
      <li>Top 20: 8 of 8, the correct 10,448.11, but 12 of the 20 chunks were unrelated.</li>
    </ul>

    <p>Raising k worked here only because the answer needed 8 invoices and we knew it. At 2,400 invoices the true count was 66 and the total was 71,290.47.</p>

    <ul>
      <li>Top 5: 5 of 66 invoices, sum 1,871.31.</li>
      <li>Top 20: 18 of 66, sum 7,913.02.</li>
      <li>Top 50: 42 of 66, sum 29,207.34.</li>
      <li>Top 100: 53 of 66, sum 45,440.60, with 47 of the 100 chunks unrelated.</li>
    </ul>

    <p>A model handed any of these would add up what it saw and report a number that looks fine. Nothing in the prompt says invoices are missing. Extracting vendor, month and total into rows and summing the matching rows gave 71,290.47, the exact answer, at every size.</p>

    <h2>How do you build the table-first approach?</h2>

    <p>Run extraction once when the document arrives, and store the result. Keep the fields you will filter and sum on: vendor, document type, dates, totals, tax, and line items. Then route each question by its shape.</p>

    <ul>
      <li>Sum, count, list or trend: translate the question into a query on the table, run it, and let the model only phrase the result.</li>
      <li>Meaning questions about one document, such as a clause or a summary: filter to that document using its metadata, then retrieve chunks inside it.</li>
      <li>Mixed questions: query the table for the numbers, then retrieve the passages that explain them.</li>
    </ul>

    <p>The router can start as a few rules on words like "total", "how many", "list" and "since". A small classifier can replace the rules once you have real questions to learn from.</p>

    <h3>Keep the source position</h3>

    <p>Store the page and region for every extracted value, and keep page numbers on chunks too. An answer that cites page 7 can be checked in seconds. One that cites nothing cannot be trusted with a ledger.</p>

    <h2>Where does the table approach go wrong?</h2>

    <p>It moves the risk from retrieval to extraction. If a total is misread, the sum is wrong and nothing flags it. So validate at ingestion: line items should add to the subtotal, and subtotal plus tax should equal the total. Send failures to a person. Our <a href="/resources/blogs/data-normalization-extracted-documents">data normalization guide</a> covers the cleanup that makes vendor and date columns safe to group on.</p>

    <p>It also needs the right document type before extraction. An invoice read with a statement template gives junk fields. See <a href="/resources/blogs/document-detection-before-ocr">document detection before OCR</a>. If your files are scans, start with the <a href="/resources/blogs/optical-character-reader-2026">optical character reader guide</a>, because every layer above depends on the text being right.</p>

    <h2>Do you need a bigger context window instead?</h2>

    <p>A larger window helps when one long document must be read whole. It does not make a sum across 66 invoices correct, because the invoices still have to be found and loaded, and the Anthropic post above describes recall declining as context grows. A table query returns the answer without loading any invoice text.</p>

    <h2>What accuracy should you expect from extraction?</h2>

    <p>The table is only as good as the fields in it. In the DocsAPI team's 2026 benchmark of 1,700 real documents, invoice line items read at 93%, multi-page bank statement tables at 91% and clean typed English at 97 to 99%. Phone receipts read at 76% and handwriting at 78%, so budget review time for those. HyperVerge built DocsAPI, a document intelligence API for SMB lending and fintech. It runs at about 1.1 seconds per page from $0.02 a page, with a demo and a free 30-day trial for qualified lenders. It is an extraction service. The routing and querying described above sit on top of it and are yours to build.</p>
  `,
  image: "/images/intelligent-document-processing.png",
  featuredImage: "/images/intelligent-document-processing.png",
  category: "AI Document Intelligence",
  date: "June 17, 2026",
  datePublished: "2026-06-17T00:00:00.000Z",
  dateModified: "2026-11-30T00:00:00.000Z",
  last_updated: "November 30, 2026",
  readTime: "6 min read",
  author: nupuraUghade,
  primary_keyword: "context engineering",
  secondary_keywords: [
    "context of context",
    "context engineering ai",
    "rag failures",
    "document ai context",
    "llm context",
    "prompt engineering",
    "retrieval augmented generation",
  ],
  tags: ["context engineering", "RAG", "document AI", "LLM"],
  cluster: "ai-doc",
  faq: [
    {
      question: "What is context engineering in document AI?",
      answer:
        "It is the practice of choosing what information the model sees before it answers. Anthropic defines it as curating and maintaining the best set of tokens during inference. For documents, that includes retrieved chunks, extracted fields, metadata and routing.",
    },
    {
      question: "Why does RAG miss answers that need a sum across invoices?",
      answer:
        "Top-k retrieval returns a fixed number of chunks. In a synthetic test with 66 matching invoices, the top 20 chunks held 18 of them, so a sum over them came out far below the true total.",
    },
    {
      question: "How do you answer sum and list questions over documents?",
      answer:
        "Extract vendor, dates, totals and line items into a table when each document arrives, then query the table. The model only phrases the result. Validate totals at ingestion so extraction errors do not flow into the sums.",
    },
    {
      question: "Does a larger context window fix this?",
      answer:
        "Not for aggregates. The invoices still have to be found and loaded, and Anthropic notes that recall from a context window declines as it grows. A table query needs no invoice text at all.",
    },
    {
      question: "When is plain RAG still the right choice?",
      answer:
        "When the answer sits in one or two chunks, such as a clause in a contract or a policy statement. Filter by document metadata first, then retrieve inside the filtered set.",
    },
  ],
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        // Consolidated: removed duplicate passport blog (id 9) into id 7.
        // Both targeted primary keyword "passport ocr" — split rankings pos 43 + 67.
        source: "/resources/blogs/passport-ocr-revolutionizing-document-processing-with-intelligent-solutions",
        destination: "/resources/blogs/passport-ocr-revolutionizing-identity-verification-with-automated-data-extraction",
        permanent: true,
      },
      {
        // Consolidated: the 2025 "OCR in Finance" anecdote post competed with the 2026 pillar guide
        // for "ocr in finance". Folded into ocr-finance.
        source: "/resources/blogs/ocr-in-finance-transforming-document-processing-for-modern-financial-operations",
        destination: "/resources/blogs/ocr-finance",
        permanent: true,
      },
      {
        // Consolidated: "OCR meaning in finance" split the same queries (ocr finance, ocr accounting,
        // ocr in finance) with the pillar guide at avg positions 85+ vs 50 to 80. Folded into ocr-finance.
        source: "/resources/blogs/ocr-meaning-in-finance",
        destination: "/resources/blogs/ocr-finance",
        permanent: true,
      },
      {
        // Consolidated Dec 21 2026: eight of our pages split "accounts payable ocr"; this buyer guide sat
        // at position ~54 while the pillar sat at ~16. Its tool table, fit notes, tests and FAQs moved
        // into accounts-payable-ocr after the December 2026 core update finished (Dec 18).
        source: "/resources/blogs/best-ocr-software-for-accounts-payable",
        destination: "/resources/blogs/accounts-payable-ocr",
        permanent: true,
      },
      {
        // Removed Dec 30 2026: the post presented an invented day with an AP clerk ("I sat with an AP
        // clerk ... the numbers and the day itself are real") written in the Aug 2026 batch.
        source: "/resources/blogs/ap-clerk-day-before-after-ocr",
        destination: "/resources/blogs/accounts-payable-ocr",
        permanent: true,
      },
      {
        // Merged Dec 30 2026: both posts answered "how to make a PDF searchable" and Google indexed
        // neither. The OCRmyPDF install steps, folder loop and parallel timings moved into
        // make-pdf-searchable.
        source: "/resources/blogs/scanned-pdf-searchable",
        destination: "/resources/blogs/make-pdf-searchable",
        permanent: true,
      },
    ]
  },
}

export default nextConfig

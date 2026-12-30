// Quality pass of Dec 30 2026, after impressions fell about 95% sitewide from Dec 24 2026
// with no manual action and no technical fault.
//
// Google's spam policies (scaled content abuse) say: "If you're hosting such content on your
// site, exclude it from Search." Its core updates guidance says removing unhelpful content
// "can help the good content on your site perform better".
//
// Every post listed here:
// - had fewer than 50 Google Search impressions from Sep 28 to Dec 27 2026 (counts below);
// - has no original test data of our own;
// - with two exceptions, came from the Aug 9 to Sep 20 2026 run of three posts a day.
// Together they earned 988 impressions and 5 clicks in those three months.
//
// The pages stay live for readers and keep their internal links, so Googlebot recrawls them and
// sees the noindex. They are dropped from the sitemap. To bring one back, rewrite it with real
// data, remove it from this list, then request indexing.
export const NOINDEX_POST_SLUGS = new Set<string>([
  "4506-c-tax-transcript-ocr", // 35 impressions, 0 clicks; published 2026-08-16
  "advance-beneficiary-notice-processing", // 33 impressions, 0 clicks; published 2026-09-15
  "adverse-media-screening", // 4 impressions, 0 clicks; published 2026-08-25
  "aml-document-checks", // 3 impressions, 0 clicks; published 2026-06-17
  "ap-clerk-day-before-after-ocr", // 7 impressions, 0 clicks; published 2026-08-14
  "arbitration-clause-extraction", // 3 impressions, 0 clicks; published 2026-09-13
  "auto-loan-document-ocr", // 1 impressions, 0 clicks; published 2026-08-17
  "bank-statement-ocr-pricing", // 7 impressions, 0 clicks; published 2026-08-22
  "beneficial-ownership-verification", // 2 impressions, 1 clicks; published 2026-08-23
  "biometric-face-match-kyc", // 39 impressions, 0 clicks; published 2026-08-29
  "build-vs-buy-invoice-ocr", // 9 impressions, 0 clicks; published 2026-08-14
  "business-line-of-credit-ocr", // 1 impressions, 0 clicks; published 2026-08-18
  "cap-table-document-automation", // 34 impressions, 0 clicks; published 2026-09-15
  "ccda-document-processing", // 19 impressions, 0 clicks; published 2026-09-07
  "certificate-of-origin-verification", // 43 impressions, 0 clicks; published 2026-09-04
  "chain-of-custody-documentation", // 7 impressions, 0 clicks; published 2026-09-05
  "credit-union-lending-ocr", // 17 impressions, 1 clicks; published 2026-08-19
  "cross-border-kyc-compliance", // 4 impressions, 0 clicks; published 2026-08-28
  "customer-due-diligence-process", // 1 impressions, 0 clicks; published 2026-08-25
  "dangerous-goods-declaration-processing", // 7 impressions, 0 clicks; published 2026-09-05
  "due-diligence-data-room-software", // 3 impressions, 0 clicks; published 2026-09-09
  "e-discovery-document-review", // 13 impressions, 0 clicks; published 2026-08-31
  "early-payment-discount-capture", // 40 impressions, 0 clicks; published 2026-08-11
  "ecoa-compliance-document-ocr", // 4 impressions, 0 clicks; published 2026-08-22
  "ein-verification-kyc", // 3 impressions, 0 clicks; published 2026-08-27
  "eligibility-verification-automation", // 1 impressions, 0 clicks; published 2026-09-13
  "email-invoice-parsing", // 43 impressions, 0 clicks; published 2026-08-13
  "eob-parsing-automation", // 35 impressions, 0 clicks; published 2026-09-02
  "fintech-lending-api-ocr", // 4 impressions, 0 clicks; published 2026-08-19
  "force-majeure-clause-extraction", // 3 impressions, 0 clicks; published 2026-09-06
  "freight-bill-audit-automation", // 24 impressions, 0 clicks; published 2026-09-11
  "governing-law-clause-extraction", // 17 impressions, 0 clicks; published 2026-09-07
  "hard-money-lender-document-ocr", // 0 impressions, 0 clicks; published 2026-08-19
  "heloc-document-ocr", // 20 impressions, 0 clicks; published 2026-08-18
  "hipaa-deidentification-automation", // 22 impressions, 1 clicks; published 2026-08-31
  "hipaa-minimum-necessary-redaction", // 1 impressions, 0 clicks; published 2026-09-11
  "hs-code-classification", // 20 impressions, 0 clicks; published 2026-08-31
  "incoterms-clause-extraction", // 27 impressions, 0 clicks; published 2026-09-08
  "invoice-fraud-detection", // 20 impressions, 0 clicks; published 2026-08-12
  "invoice-ocr-cfo-business-case", // 8 impressions, 0 clicks; published 2026-08-14
  "invoice-ocr-netsuite", // 35 impressions, 0 clicks; published 2026-08-09
  "invoice-ocr-parallel-run-sample-size", // 0 impressions, 0 clicks; published 2026-08-15
  "invoice-ocr-quickbooks-integration", // 7 impressions, 0 clicks; published 2026-08-09
  "invoice-ocr-xero", // 36 impressions, 0 clicks; published 2026-08-10
  "kyc-document-expiry-automation", // 0 impressions, 0 clicks; published 2026-08-28
  "legal-deadline-extraction", // 6 impressions, 0 clicks; published 2026-09-19
  "legal-hold-custodian-tracking", // 15 impressions, 0 clicks; published 2026-09-16
  "litigation-hold-software", // 4 impressions, 0 clicks; published 2026-09-01
  "liveness-detection-kyc", // 9 impressions, 0 clicks; published 2026-08-26
  "loinc-code-extraction", // 19 impressions, 0 clicks; published 2026-09-16
  "medical-necessity-documentation", // 5 impressions, 0 clicks; published 2026-09-10
  "month-end-ap-close-bottleneck", // 0 impressions, 0 clicks; published 2026-08-12
  "multi-currency-invoice-ocr", // 19 impressions, 0 clicks; published 2026-08-12
  "nda-clause-extraction", // 17 impressions, 1 clicks; published 2026-09-12
  "non-po-invoice-exception-routing", // 5 impressions, 0 clicks; published 2026-08-11
  "packing-list-reconciliation", // 23 impressions, 0 clicks; published 2026-09-07
  "patent-claim-extraction", // 20 impressions, 1 clicks; published 2026-09-11
  "pep-screening-kyc", // 10 impressions, 0 clicks; published 2026-08-24
  "perpetual-kyc-monitoring", // 13 impressions, 0 clicks; published 2026-08-27
  "privilege-log-automation", // 14 impressions, 0 clicks; published 2026-09-03
  "proof-of-delivery-processing", // 2 impressions, 0 clicks; published 2026-09-10
  "real-time-sanctions-screening", // 4 impressions, 0 clicks; published 2026-08-29
  "release-of-information-processing", // 14 impressions, 0 clicks; published 2026-09-14
  "revenue-cycle-management-document-intake", // 1 impressions, 0 clicks; published 2026-06-17
  "sanctions-screening-ocr", // 7 impressions, 0 clicks; published 2026-08-24
  "section-321-de-minimis-processing", // 14 impressions, 0 clicks; published 2026-09-17
  "state-mortgage-document-requirements", // 2 impressions, 0 clicks; published 2026-08-22
  "student-loan-refinance-ocr", // 23 impressions, 0 clicks; published 2026-08-18
  "suspicious-activity-report-filing", // 34 impressions, 0 clicks; published 2026-08-25
  "synthetic-identity-fraud-detection", // 2 impressions, 0 clicks; published 2026-08-28
  "travel-rule-compliance-crypto", // 0 impressions, 0 clicks; published 2026-08-26
  "verification-of-assets-ocr", // 1 impressions, 0 clicks; published 2026-08-17
  "w2-1099-tax-form-ocr-underwriting", // 0 impressions, 0 clicks; published 2026-08-16
  "warehouse-receipt-processing", // 40 impressions, 0 clicks; published 2026-09-13
  "watchlist-screening-automation", // 3 impressions, 0 clicks; published 2026-08-24
])

import type { BlogPost } from "@/types/resources"
import { blog01 } from "./new-blogs/01-make-pdf-searchable"
import { blog02 } from "./new-blogs/02-readable-pdf-vs-image-pdf"
import { blog03 } from "./new-blogs/03-ocr-pdf-honest-guide"
import { blog04 } from "./new-blogs/04-pdf-text-recognition"
import { blog05 } from "./new-blogs/05-scanned-pdf-searchable"
import { blog06 } from "./new-blogs/06-free-online-ocr-tools"
import { blog07 } from "./new-blogs/07-pdf-parser-online"
import { blog08 } from "./new-blogs/08-optical-character-reader-2026"
import { blog09 } from "./new-blogs/09-context-engineering-document-ai"
import { blog10 } from "./new-blogs/10-document-detection-before-ocr"
import { blog11 } from "./new-blogs/11-docling-vs-llamaparse-vs-docsapi"
import { blog12 } from "./new-blogs/12-data-normalization-extracted-documents"
import { blog13 } from "./new-blogs/13-vlm-vs-ocr"
import { blog14 } from "./new-blogs/14-kyc-document-verification"
import { blog15 } from "./new-blogs/15-aml-document-checks"
import { blog16 } from "./new-blogs/16-revenue-cycle-management-document-intake"
import { blog17 } from "./new-blogs/17-know-your-customer-documents"
import { blog18 } from "./new-blogs/18-aws-textract-vs-docsapi"
import { blog19 } from "./new-blogs/19-abbyy-finereader-alternative"
import { blog20 } from "./new-blogs/20-paddleocr-vs-tesseract-vs-docsapi"
import { blog21 } from "./new-blogs/21-ocr-accounting"
import { blog22 } from "./new-blogs/22-ocr-banking"
import { blog23 } from "./new-blogs/23-document-fraud-detection-api"
import { blog24 } from "./new-blogs/24-mortgage-ocr"
import { blog25 } from "./new-blogs/25-credit-card-statement-ocr"
import { blog26 } from "./new-blogs/26-document-classification-software"
import { blog28 } from "./new-blogs/28-real-time-document-validation-api"
import { blog29 } from "./new-blogs/29-ocr-finance"
import { blog30 } from "./new-blogs/30-accounts-payable-ocr"
import { blog31 } from "./new-blogs/31-best-ocr-software-accounts-payable"
import { blog32 } from "./new-blogs/32-enterprise-document-ocr"
import { blog33 } from "./new-blogs/33-contract-ocr"
import { blog34 } from "./new-blogs/34-ocr-accuracy-benchmark-2026"
import { keywordPages } from "./new-blogs/keyword-pages"
import { blog35 } from "./new-blogs/35-best-ocr-software-2026"
import { blog36 } from "./new-blogs/36-how-does-ocr-work"
import { blog37 } from "./new-blogs/37-bulk-and-high-volume-ocr-processing"
import { blog38 } from "./new-blogs/38-ocr-layout-analysis-and-key-value-extraction"
import { blog39 } from "./new-blogs/39-how-to-fix-ocr-errors"
import { blog40 } from "./new-blogs/40-convert-fax-tiff-jpg-png-to-text"
import { blog41 } from "./new-blogs/41-what-is-zonal-ocr"
import { blog42 } from "./new-blogs/42-multilingual-ocr-guide"
import { blog43 } from "./new-blogs/43-ocr-upside-down-sideways-pages"
import { blog44 } from "./new-blogs/44-ocr-stamps-watermarks-highlighter"
import { blog45 } from "./new-blogs/45-ocr-image-preprocessing-what-helps-what-hurts"
import { blog46 } from "./new-blogs/46-ocr-checkbox-and-signature-detection"
import { blog47 } from "./new-blogs/47-extract-tables-from-scanned-pdf"
import { blog48 } from "./new-blogs/48-duplicate-invoice-detection-ocr"
import { blog49 } from "./new-blogs/49-bank-statement-ocr-errors-balance-check"
import { blog50 } from "./new-blogs/50-extract-invoice-data-to-excel"
import { blog51 } from "./new-blogs/51-split-loan-packet-pdf"
import { blog52 } from "./new-blogs/52-detect-edited-bank-statement-pdf"
import { blog53 } from "./new-blogs/53-invoice-ocr-test-accounts-payable"
import { blog54 } from "./new-blogs/54-document-classification-accuracy-test"
import { blog55 } from "./new-blogs/55-ocr-confidence-score-accuracy"
import { blog56 } from "./new-blogs/56-ocr-validation-rules-invoice-math-checks"
import { blog57 } from "./new-blogs/57-pay-stub-ocr-accuracy-test"
import { blog58 } from "./new-blogs/58-phone-photo-vs-scan-ocr-accuracy"
import { blog59 } from "./new-blogs/59-mrz-ocr-check-digit-accuracy-test"
import { blog60 } from "./new-blogs/60-photocopy-of-a-photocopy-ocr-accuracy"
import { blog61 } from "./new-blogs/61-ocr-low-contrast-reversed-text-test"

// Invoice/AP-OCR cluster (topic 1 of 3, 21 posts) — see
// docs/superpowers/specs/2026-08-07-invoice-ap-ocr-cluster-design.md
import { blogAp01 } from "./new-blogs/invoice-ap-ocr/01-invoice-ocr-quickbooks"
import { blogAp02 } from "./new-blogs/invoice-ap-ocr/02-invoice-ocr-netsuite"
import { blogAp03 } from "./new-blogs/invoice-ap-ocr/03-invoice-ocr-sap"
import { blogAp04 } from "./new-blogs/invoice-ap-ocr/04-invoice-ocr-xero"
import { blogAp05 } from "./new-blogs/invoice-ap-ocr/05-3-way-match-invoice-automation"
import { blogAp06 } from "./new-blogs/invoice-ap-ocr/06-duplicate-invoice-detection"
import { blogAp07 } from "./new-blogs/invoice-ap-ocr/07-invoice-line-item-ocr"
import { blogAp08 } from "./new-blogs/invoice-ap-ocr/08-early-payment-discount-capture"
import { blogAp09 } from "./new-blogs/invoice-ap-ocr/09-non-po-invoice-exception-routing"
import { blogAp10 } from "./new-blogs/invoice-ap-ocr/10-invoice-fraud-detection"
import { blogAp11 } from "./new-blogs/invoice-ap-ocr/11-month-end-ap-close"
import { blogAp12 } from "./new-blogs/invoice-ap-ocr/12-multi-currency-invoice-ocr"
import { blogAp13 } from "./new-blogs/invoice-ap-ocr/13-email-invoice-parsing"
import { blogAp14 } from "./new-blogs/invoice-ap-ocr/14-handwritten-faxed-invoice-ocr"
import { blogAp15 } from "./new-blogs/invoice-ap-ocr/15-partial-shipment-invoice-matching"
import { blogAp16 } from "./new-blogs/invoice-ap-ocr/16-ap-clerk-day-before-after-ocr"
import { blogAp17 } from "./new-blogs/invoice-ap-ocr/17-invoice-ocr-cfo-business-case"
import { blogAp18 } from "./new-blogs/invoice-ap-ocr/18-build-vs-buy-invoice-ocr"
import { blogAp19 } from "./new-blogs/invoice-ap-ocr/19-invoice-ocr-pricing-models"
import { blogAp20 } from "./new-blogs/invoice-ap-ocr/20-rules-based-vs-ai-invoice-extraction"
import { blogAp21 } from "./new-blogs/invoice-ap-ocr/21-invoice-ocr-parallel-run-sample-size"

// Bank Statement/Lending OCR cluster (topic 2 of 3, 21 posts) — see
// docs/superpowers/specs/2026-08-08-bank-statement-lending-ocr-cluster-design.md
import { blogBl01 } from "./new-blogs/bank-statement-lending-ocr/01-pay-stub-income-verification-ocr"
import { blogBl02 } from "./new-blogs/bank-statement-lending-ocr/02-w2-1099-tax-form-ocr-underwriting"
import { blogBl03 } from "./new-blogs/bank-statement-lending-ocr/03-4506-c-tax-transcript-ocr"
import { blogBl04 } from "./new-blogs/bank-statement-lending-ocr/04-verification-of-assets-ocr"
import { blogBl05 } from "./new-blogs/bank-statement-lending-ocr/05-auto-loan-document-ocr"
import { blogBl06 } from "./new-blogs/bank-statement-lending-ocr/06-personal-loan-document-ocr"
import { blogBl07 } from "./new-blogs/bank-statement-lending-ocr/07-heloc-document-ocr"
import { blogBl08 } from "./new-blogs/bank-statement-lending-ocr/08-business-line-of-credit-ocr"
import { blogBl09 } from "./new-blogs/bank-statement-lending-ocr/09-student-loan-refinance-ocr"
import { blogBl10 } from "./new-blogs/bank-statement-lending-ocr/10-credit-union-lending-ocr"
import { blogBl11 } from "./new-blogs/bank-statement-lending-ocr/11-hard-money-lender-document-ocr"
import { blogBl12 } from "./new-blogs/bank-statement-lending-ocr/12-fintech-lending-api-ocr"
import { blogBl13 } from "./new-blogs/bank-statement-lending-ocr/13-dti-calculation-ocr"
import { blogBl14 } from "./new-blogs/bank-statement-lending-ocr/14-cash-flow-underwriting-ocr"
import { blogBl15 } from "./new-blogs/bank-statement-lending-ocr/15-nsf-overdraft-detection-ocr"
import { blogBl16 } from "./new-blogs/bank-statement-lending-ocr/16-multi-account-bank-statement-ocr"
import { blogBl17 } from "./new-blogs/bank-statement-lending-ocr/17-bank-statement-fraud-detection"
import { blogBl18 } from "./new-blogs/bank-statement-lending-ocr/18-real-time-bank-statement-processing"
import { blogBl19 } from "./new-blogs/bank-statement-lending-ocr/19-ecoa-compliance-document-ocr"
import { blogBl20 } from "./new-blogs/bank-statement-lending-ocr/20-state-mortgage-document-requirements"
import { blogBl21 } from "./new-blogs/bank-statement-lending-ocr/21-bank-statement-ocr-pricing"

// KYC/AML/Compliance OCR cluster (topic 3 of 3, 21 posts) — see
// docs/superpowers/specs/2026-08-08-kyc-aml-compliance-ocr-cluster-design.md
import { blogKa01 } from "./new-blogs/kyc-aml-compliance-ocr/01-mrz-passport-verification"
import { blogKa02 } from "./new-blogs/kyc-aml-compliance-ocr/02-beneficial-ownership-verification"
import { blogKa03 } from "./new-blogs/kyc-aml-compliance-ocr/03-kyb-verification"
import { blogKa04 } from "./new-blogs/kyc-aml-compliance-ocr/04-sanctions-screening-ocr"
import { blogKa05 } from "./new-blogs/kyc-aml-compliance-ocr/05-pep-screening-kyc"
import { blogKa06 } from "./new-blogs/kyc-aml-compliance-ocr/06-watchlist-screening-automation"
import { blogKa07 } from "./new-blogs/kyc-aml-compliance-ocr/07-adverse-media-screening"
import { blogKa08 } from "./new-blogs/kyc-aml-compliance-ocr/08-customer-due-diligence-process"
import { blogKa09 } from "./new-blogs/kyc-aml-compliance-ocr/09-suspicious-activity-report-filing"
import { blogKa10 } from "./new-blogs/kyc-aml-compliance-ocr/10-travel-rule-compliance-crypto"
import { blogKa11 } from "./new-blogs/kyc-aml-compliance-ocr/11-liveness-detection-kyc"
import { blogKa12 } from "./new-blogs/kyc-aml-compliance-ocr/12-proof-of-address-verification"
import { blogKa13 } from "./new-blogs/kyc-aml-compliance-ocr/13-national-id-verification-ocr"
import { blogKa14 } from "./new-blogs/kyc-aml-compliance-ocr/14-ein-verification-kyc"
import { blogKa15 } from "./new-blogs/kyc-aml-compliance-ocr/15-perpetual-kyc-monitoring"
import { blogKa16 } from "./new-blogs/kyc-aml-compliance-ocr/16-kyc-document-expiry-automation"
import { blogKa17 } from "./new-blogs/kyc-aml-compliance-ocr/17-synthetic-identity-fraud-detection"
import { blogKa18 } from "./new-blogs/kyc-aml-compliance-ocr/18-cross-border-kyc-compliance"
import { blogKa19 } from "./new-blogs/kyc-aml-compliance-ocr/19-kyc-record-retention-requirements"
import { blogKa20 } from "./new-blogs/kyc-aml-compliance-ocr/20-real-time-sanctions-screening"
import { blogKa21 } from "./new-blogs/kyc-aml-compliance-ocr/21-biometric-face-match-kyc"

// Legal Document OCR cluster (topic 4 of 6, 21 posts) — see
// docs/superpowers/specs/2026-09-02-legal-document-ocr-cluster-design.md
import { blogLd01 } from "./new-blogs/legal-document-ocr/01-contract-redlining-software"
import { blogLd02 } from "./new-blogs/legal-document-ocr/02-e-discovery-document-review"
import { blogLd03 } from "./new-blogs/legal-document-ocr/03-litigation-hold-software"
import { blogLd04 } from "./new-blogs/legal-document-ocr/04-legal-citation-checker"
import { blogLd05 } from "./new-blogs/legal-document-ocr/05-privilege-log-automation"
import { blogLd06 } from "./new-blogs/legal-document-ocr/06-ledes-billing-format"
import { blogLd07 } from "./new-blogs/legal-document-ocr/07-chain-of-custody-documentation"
import { blogLd08 } from "./new-blogs/legal-document-ocr/08-force-majeure-clause-extraction"
import { blogLd09 } from "./new-blogs/legal-document-ocr/09-governing-law-clause-extraction"
import { blogLd10 } from "./new-blogs/legal-document-ocr/10-remote-online-notarization-verification"
import { blogLd11 } from "./new-blogs/legal-document-ocr/11-due-diligence-data-room-software"
import { blogLd12 } from "./new-blogs/legal-document-ocr/12-deposition-transcript-ocr"
import { blogLd13 } from "./new-blogs/legal-document-ocr/13-patent-claim-extraction"
import { blogLd14 } from "./new-blogs/legal-document-ocr/14-nda-clause-extraction"
import { blogLd15 } from "./new-blogs/legal-document-ocr/15-arbitration-clause-extraction"
import { blogLd16 } from "./new-blogs/legal-document-ocr/16-court-docket-ocr"
import { blogLd17 } from "./new-blogs/legal-document-ocr/17-cap-table-document-automation"
import { blogLd18 } from "./new-blogs/legal-document-ocr/18-legal-hold-custodian-tracking"
import { blogLd19 } from "./new-blogs/legal-document-ocr/19-title-document-ocr"
import { blogLd20 } from "./new-blogs/legal-document-ocr/20-legal-document-translation-ocr"
import { blogLd21 } from "./new-blogs/legal-document-ocr/21-legal-deadline-extraction"

// Shipping/Logistics Document OCR cluster (topic 6 of 6, 21 posts) — see
// docs/superpowers/specs/2026-09-02-shipping-document-ocr-cluster-design.md
import { blogSd01 } from "./new-blogs/shipping-document-ocr/01-bill-of-lading-processing"
import { blogSd02 } from "./new-blogs/shipping-document-ocr/02-hs-code-classification"
import { blogSd03 } from "./new-blogs/shipping-document-ocr/03-advance-ship-notice-processing"
import { blogSd04 } from "./new-blogs/shipping-document-ocr/04-freight-invoice-automation"
import { blogSd05 } from "./new-blogs/shipping-document-ocr/05-customs-entry-summary-processing"
import { blogSd06 } from "./new-blogs/shipping-document-ocr/06-certificate-of-origin-verification"
import { blogSd07 } from "./new-blogs/shipping-document-ocr/07-dangerous-goods-declaration-processing"
import { blogSd08 } from "./new-blogs/shipping-document-ocr/08-container-number-verification"
import { blogSd09 } from "./new-blogs/shipping-document-ocr/09-packing-list-reconciliation"
import { blogSd10 } from "./new-blogs/shipping-document-ocr/10-incoterms-clause-extraction"
import { blogSd11 } from "./new-blogs/shipping-document-ocr/11-letter-of-credit-document-compliance"
import { blogSd12 } from "./new-blogs/shipping-document-ocr/12-proof-of-delivery-processing"
import { blogSd13 } from "./new-blogs/shipping-document-ocr/13-freight-bill-audit-automation"
import { blogSd14 } from "./new-blogs/shipping-document-ocr/14-shipment-status-edi-processing"
import { blogSd15 } from "./new-blogs/shipping-document-ocr/15-warehouse-receipt-processing"
import { blogSd16 } from "./new-blogs/shipping-document-ocr/16-air-waybill-verification"
import { blogSd17 } from "./new-blogs/shipping-document-ocr/17-vgm-declaration-processing"
import { blogSd18 } from "./new-blogs/shipping-document-ocr/18-customs-power-of-attorney-processing"
import { blogSd19 } from "./new-blogs/shipping-document-ocr/19-section-321-de-minimis-processing"
import { blogSd20 } from "./new-blogs/shipping-document-ocr/20-demurrage-detention-documentation"
import { blogSd21 } from "./new-blogs/shipping-document-ocr/21-master-house-bill-of-lading-reconciliation"

// Medical/Healthcare Document OCR cluster (topic 5 of 6, 21 posts) — see
// docs/superpowers/specs/2026-09-02-medical-document-ocr-cluster-design.md
import { blogMd01 } from "./new-blogs/medical-document-ocr/01-hl7-fhir-document-processing"
import { blogMd02 } from "./new-blogs/medical-document-ocr/02-hipaa-deidentification-automation"
import { blogMd03 } from "./new-blogs/medical-document-ocr/03-medical-coding-automation"
import { blogMd04 } from "./new-blogs/medical-document-ocr/04-eob-parsing-automation"
import { blogMd05 } from "./new-blogs/medical-document-ocr/05-cms-1500-form-processing"
import { blogMd06 } from "./new-blogs/medical-document-ocr/06-npi-verification-api"
import { blogMd07 } from "./new-blogs/medical-document-ocr/07-prior-authorization-automation"
import { blogMd08 } from "./new-blogs/medical-document-ocr/08-hcc-risk-adjustment-coding"
import { blogMd09 } from "./new-blogs/medical-document-ocr/09-ccda-document-processing"
import { blogMd10 } from "./new-blogs/medical-document-ocr/10-dea-number-verification"
import { blogMd11 } from "./new-blogs/medical-document-ocr/11-ndc-code-extraction"
import { blogMd12 } from "./new-blogs/medical-document-ocr/12-medical-necessity-documentation"
import { blogMd13 } from "./new-blogs/medical-document-ocr/13-hipaa-minimum-necessary-redaction"
import { blogMd14 } from "./new-blogs/medical-document-ocr/14-835-remittance-advice-processing"
import { blogMd15 } from "./new-blogs/medical-document-ocr/15-eligibility-verification-automation"
import { blogMd16 } from "./new-blogs/medical-document-ocr/16-release-of-information-processing"
import { blogMd17 } from "./new-blogs/medical-document-ocr/17-advance-beneficiary-notice-processing"
import { blogMd18 } from "./new-blogs/medical-document-ocr/18-loinc-code-extraction"
import { blogMd19 } from "./new-blogs/medical-document-ocr/19-medical-fax-automation"
import { blogMd20 } from "./new-blogs/medical-document-ocr/20-insurance-card-ocr"
import { blogMd21 } from "./new-blogs/medical-document-ocr/21-denial-code-extraction"

export const newBlogs: BlogPost[] = [
  ...keywordPages,
  blog01,
  blog02,
  blog03,
  blog04,
  blog05,
  blog06,
  blog07,
  blog08,
  blog09,
  blog10,
  blog11,
  blog12,
  blog13,
  blog14,
  blog15,
  blog16,
  blog17,
  blog18,
  blog19,
  blog20,
  blog21,
  blog22,
  blog23,
  blog24,
  blog25,
  blog26,
  blog28,
  blog29,
  blog30,
  blog31,
  blog32,
  blog33,
  blog34,
  blog35,
  blog36,
  blog37,
  blog38,
  blog39,
  blog40,
  blog41,
  blog42,
  blog43,
  blog44,
  blog45,
  blog46,
  blog47,
  blog48,
  blog49,
  blog50,
  blog51,
  blog52,
  blog53,
  blog54,
  blog55,
  blog56,
  blog57,
  blog58,
  blog59,
  blog60,
  blog61,
  blogAp01,
  blogAp02,
  blogAp03,
  blogAp04,
  blogAp05,
  blogAp06,
  blogAp07,
  blogAp08,
  blogAp09,
  blogAp10,
  blogAp11,
  blogAp12,
  blogAp13,
  blogAp14,
  blogAp15,
  blogAp16,
  blogAp17,
  blogAp18,
  blogAp19,
  blogAp20,
  blogAp21,
  blogBl01,
  blogBl02,
  blogBl03,
  blogBl04,
  blogBl05,
  blogBl06,
  blogBl07,
  blogBl08,
  blogBl09,
  blogBl10,
  blogBl11,
  blogBl12,
  blogBl13,
  blogBl14,
  blogBl15,
  blogBl16,
  blogBl17,
  blogBl18,
  blogBl19,
  blogBl20,
  blogBl21,
  blogKa01,
  blogKa02,
  blogKa03,
  blogKa04,
  blogKa05,
  blogKa06,
  blogKa07,
  blogKa08,
  blogKa09,
  blogKa10,
  blogKa11,
  blogKa12,
  blogKa13,
  blogKa14,
  blogKa15,
  blogKa16,
  blogKa17,
  blogKa18,
  blogKa19,
  blogKa20,
  blogKa21,
  blogLd01,
  blogLd02,
  blogLd03,
  blogLd04,
  blogLd05,
  blogLd06,
  blogLd07,
  blogLd08,
  blogLd09,
  blogLd10,
  blogLd11,
  blogLd12,
  blogLd13,
  blogLd14,
  blogLd15,
  blogLd16,
  blogLd17,
  blogLd18,
  blogLd19,
  blogLd20,
  blogLd21,
  blogSd01,
  blogSd02,
  blogSd03,
  blogSd04,
  blogSd05,
  blogSd06,
  blogSd07,
  blogSd08,
  blogSd09,
  blogSd10,
  blogSd11,
  blogSd12,
  blogSd13,
  blogSd14,
  blogSd15,
  blogSd16,
  blogSd17,
  blogSd18,
  blogSd19,
  blogSd20,
  blogSd21,
  blogMd01,
  blogMd02,
  blogMd03,
  blogMd04,
  blogMd05,
  blogMd06,
  blogMd07,
  blogMd08,
  blogMd09,
  blogMd10,
  blogMd11,
  blogMd12,
  blogMd13,
  blogMd14,
  blogMd15,
  blogMd16,
  blogMd17,
  blogMd18,
  blogMd19,
  blogMd20,
  blogMd21,
]

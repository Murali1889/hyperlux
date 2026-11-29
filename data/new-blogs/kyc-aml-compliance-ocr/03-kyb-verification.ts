import type { BlogPost } from "@/types/resources"
import { nupuraUghade } from "../../authors"

export const blogKa03: BlogPost = {
  id: "ka-03",
  title: "KYB Verification: What Good Standing Doesn't Prove",
  slug: "kyb-verification",
  excerpt:
    "A certificate of good standing shows the state considers the entity current on its filings and taxes. It says nothing about owners, operations or intent.",
  description:
    "What a certificate of good standing proves in KYB, what it misses, and how clustered formation dates and repeated officers point to shell entities.",
  metaTag: "KYB Verification: Good Standing Explained (2026)",
  content: `
<p>A certificate of good standing tells you one thing: the state that formed the entity says it is current on its own filing and tax obligations. It does not tell you who owns the company, whether it trades, or whether the people behind it are who they say they are. In a KYB check it answers "does this entity legally exist right now?" and nothing more.</p>

<p>That narrow answer still matters, and so do the shell-entity signals a registry record can show: formation dates bunched together and the same officer name across sibling entities. Below is what the certificate covers, what it misses, and how to read those signals without flooding a review queue.</p>

<h2>What does a certificate of good standing confirm?</h2>

<p>Each state decides what "good standing" means, so the wording differs. California's Secretary of State describes its <a href="https://www.sos.ca.gov/business-programs/business-entities/information-requests" rel="nofollow noopener" target="_blank">Certificate of Status</a> as certifying "the current status of an entity," with examples such as active/good standing, suspended, dissolved and cancelled. Delaware ties the question to its yearly cycle: domestic corporations must file an annual report and pay franchise tax by March 1, as the Division of Corporations <a href="https://corp.delaware.gov/?p=184" rel="nofollow noopener" target="_blank">states on its inquiries page</a>. Delaware also says its cheap online status check "is not a good standing certificate, certified by the Secretary of State," so a screenshot of that search is not the same evidence as the certificate.</p>

<p>In both states the certificate speaks to the entity's standing with the state. It is a statement about paperwork and taxes, issued on a date. A shell built to hide money can pay its fees on time and hold a clean certificate.</p>

<table>
<thead><tr><th>Question a reviewer has</th><th>Does good standing answer it?</th></tr></thead>
<tbody>
<tr><td>Was this entity formed, and does it still exist?</td><td>Yes, as of the certificate date</td></tr>
<tr><td>Is it current with the state on filings and taxes?</td><td>Yes, by that state's definition</td></tr>
<tr><td>Who owns 25% or more?</td><td>No</td></tr>
<tr><td>Who controls it day to day?</td><td>No</td></tr>
<tr><td>Is it operating, and is the stated purpose real?</td><td>No</td></tr>
<tr><td>Is the person opening the account authorized?</td><td>No</td></tr>
</tbody>
</table>

<p>Two practical points follow. The certificate is a snapshot, so a 90-day-old PDF says nothing about last week. And a status such as "suspended" or "cancelled" is the finding, so read the status line before anything else.</p>

<h2>What does the federal rule ask for instead?</h2>

<p>For banks and other covered institutions, the customer due diligence rule at <a href="https://www.ecfr.gov/current/title-31/subtitle-B/chapter-X/part-1010/subpart-B/section-1010.230" rel="nofollow noopener" target="_blank">31 CFR 1010.230</a> asks for two kinds of beneficial owner. The ownership prong is each individual who owns 25 percent or more of the equity. The control prong is a single individual with significant responsibility to control, manage or direct the entity, such as an executive officer or senior manager.</p>

<p>The institution can collect this on the appendix A certification form from the person opening the account. It must then verify the identity of each beneficial owner under its risk-based procedures. It may rely on what the customer reports, but only if it has no knowledge of facts that would reasonably call that information into question.</p>

<p>That last clause matters for shells. If a registry shows the same officer on six sibling entities and the customer's form lists nobody, you now hold knowledge that questions the form. Our <a href="/resources/blogs/beneficial-ownership-verification">beneficial ownership verification guide</a> covers the two prongs in more detail.</p>

<h2>What changed with the Corporate Transparency Act?</h2>

<p>If you planned to pull ownership from FinCEN, you cannot. FinCEN's <a href="https://www.fincen.gov/boi" rel="nofollow noopener" target="_blank">BOI page</a> says an August 11, 2026 final rule made permanent the exemptions first set in the March 2025 interim final rule, effective August 14, 2026. U.S.-created companies no longer file beneficial ownership reports. Foreign entities registered to do business in a U.S. state were covered by the interim rule, and the page does not explain how the final rule treats them, so check FinCEN directly if you onboard foreign-formed customers.</p>

<p>In practice the customer's own certification, plus your checks against the registry and ID documents, is the main ownership evidence for U.S. entities. The registry extract and the ownership form are separate documents and should be compared with each other, since neither replaces the other.</p>

<h2>Why does the same name on sibling entities matter?</h2>

<p>Public registry records often show a registered agent and sometimes officers or managers, along with a formation date. What each state shows varies, so confirm what your target state's extract lists before you build a rule on it. Where both fields exist, two patterns are worth a look: many entities formed within days of each other, and one person listed as officer on several of them.</p>

<p>Neither pattern proves anything alone. Law firms and formation services file in batches, and a founder with a legitimate group of holding companies will appear on several entities. A shared registered agent address is weaker still, since formation services put thousands of customers at one address. These are screening heuristics from practice, not rules from a regulator, so tune them against your own data.</p>

<h2>A hypothetical comparison</h2>

<p>Take two imagined applicants, both using the same formation-service address. Entity A was formed eight years ago and lists one managing member, who appears on no other entity. It makes industrial parts. Entity B was formed 11 days before it applied. Its listed manager also appears on six other entities formed in the same two-week window, and its stated purpose is "general consulting services."</p>

<p>The address does not separate them, and both could hold a clean certificate. The clustered dates, the repeated name and the vague purpose together make B a case for a human reviewer. Even then, the next step is a question, not a rejection: who are the owners, and why does the business need a wire limit this week?</p>

<h2>Why does business name matching trip up KYB?</h2>

<p>The same entity appears as "Acme Logistics LLC" on the certificate, "ACME LOGISTICS L.L.C." in the articles and "Acme Freight" on a bank statement. Exact string matching calls these three different companies. Normalize suffixes (LLC, L.L.C., Limited Liability Company) to one form before comparing, and treat a trade name as a separate check. A trade name has no text overlap with the legal name, so fuzzy matching will not bridge it. You need a filing or a document that links the two, and which office holds that filing depends on the state, so do not assume one registry covers it.</p>

<h2>What to check in your pipeline</h2>

<ul>
<li>Does your intake read the status line and the issue date on the certificate, and reject anything stale or not "active"?</li>
<li>Is the certificate recorded as proof of existence only, and never as proof of ownership or legitimacy?</li>
<li>Do shell flags need at least two signals, such as clustered formation dates plus a repeated officer, before they open a case?</li>
<li>Is the registry extract compared against the customer's beneficial ownership form, with a mismatch routed to review?</li>
</ul>

<p>Most of this is reading documents closely and cross-checking fields. DocsAPI, built by HyperVerge, extracts fields from KYC and corporate documents such as these from $0.02 per page, which can feed the comparisons above. Related guide: <a href="/resources/blogs/ocr-for-kyc-verification">OCR for KYC verification</a>, plus the <a href="/solutions/compliance-risk">compliance risk automation</a> overview. Written by <a href="/author/nupura-ughade">Nupura Ughade</a>.</p>
  `,
  image: "/images/intelligent-document-processing.png",
  featuredImage: "/images/intelligent-document-processing.png",
  category: "Compliance",
  date: "August 23, 2026",
  datePublished: "2026-08-23T00:00:00.000Z",
  dateModified: "2026-11-29T00:00:00.000Z",
  last_updated: "November 29, 2026",
  readTime: "6 min read",
  author: nupuraUghade,
  primary_keyword: "kyb verification",
  secondary_keywords: [
    "certificate of good standing meaning",
    "know your business documents",
    "business name matching kyb",
    "shell company red flags kyb",
    "registered agent address risk signal",
    "kyb document checklist",
  ],
  tags: ["compliance", "KYC", "KYB", "AML", "fraud detection"],
  cluster: "compliance",
  faq: [
    {
      question: "What does a certificate of good standing confirm?",
      answer:
        "That the state considers the entity formed and current on its own filing and tax obligations on the certificate date. It does not show owners, operations or intent.",
    },
    {
      question: "Can a shell company hold a clean certificate of good standing?",
      answer:
        "Yes. The certificate reflects paperwork and tax status with the state, so an entity can be in good standing and still be set up to hide ownership.",
    },
    {
      question: "Is beneficial ownership reporting to FinCEN still required for U.S. companies?",
      answer:
        "No. FinCEN says an August 11, 2026 final rule made permanent the exemption for U.S.-created entities, effective August 14, 2026. Check FinCEN directly for foreign entities registered in the U.S.",
    },
    {
      question: "What beneficial owners does 31 CFR 1010.230 require?",
      answer:
        "Each individual owning 25 percent or more of the equity, and one individual with significant responsibility to control the entity, verified under risk-based procedures.",
    },
    {
      question: "Is a shared registered agent address a shell company signal?",
      answer:
        "Not alone, since formation services put many legitimate customers at one address. Clustered formation dates plus a repeated officer name across sibling entities is a stronger combination.",
    },
  ],
}

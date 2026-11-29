import type { BlogPost } from "@/types/resources"
import { nupuraUghade } from "../../authors"

export const blogSd20: BlogPost = {
  id: "sd-20",
  title: "Demurrage vs Detention: Documentation That Wins Disputes",
  slug: "demurrage-detention-documentation",
  excerpt:
    "Demurrage is the charge for a container held inside the terminal past free time, and detention is the charge for holding it outside. Each runs its own clock, and disputes go to whoever can show the container's timestamped movement record.",
  description:
    "Demurrage and detention run on different clocks. See what 46 CFR 541 requires on an invoice and which records win a dispute, with a worked example.",
  metaTag: "Demurrage vs Detention: Proving the Real Timeline",
  content: `
    <p>Demurrage is the charge for a container sitting inside the terminal past its free time. Detention is the charge for the same box sitting outside the terminal, in your custody, past its free time. Each has its own clock, and when a bill is wrong the winner is usually the side that can produce the container's timestamped movement record.</p>
    <p>US rules now push in the same direction. Since May 28, 2024, a demurrage or detention invoice has to carry the dates, container number and rate source that let you check it. This post covers the two charges, what the Federal Maritime Commission requires on an invoice, and one hypothetical dispute worked through with dates and dollars.</p>

    <h2>What is the difference between demurrage and detention?</h2>
    <p>The FMC's rule lumps the two together. It defines them as charges "related to the use of marine terminal space (e.g., land) or shipping containers," excluding freight, in <a href="https://www.ecfr.gov/current/title-46/chapter-IV/subchapter-B/part-541" rel="nofollow noopener" target="_blank">46 CFR 541.3</a>. The split between them comes from each carrier's own terms, and they are written by location.</p>
    <p>Maersk's published <a href="https://terms.maersk.com/dnd" rel="nofollow noopener" target="_blank">detention and demurrage terms</a> are a clear example. Demurrage is for holding the container inside the port, terminal or depot beyond free time. Detention is for holding it outside, beyond free time. A combined charge covers both stretches as one clock. Other carriers set their own rules, so read the tariff named on the invoice.</p>
    <table>
      <thead>
        <tr><th>Import container</th><th>Demurrage clock</th><th>Detention clock</th></tr>
      </thead>
      <tbody>
        <tr><td>Starts</td><td>Discharge from the vessel</td><td>Gate out with the trucker</td></tr>
        <tr><td>Stops</td><td>Gate out from the port of discharge</td><td>Empty container gated back in</td></tr>
        <tr><td>Where the box is</td><td>Terminal, port or depot</td><td>Customer's or trucker's custody</td></tr>
      </tbody>
    </table>
    <p>Exports run the other way. By Maersk's terms, detention starts when the empty leaves the depot and stops when the loaded box gates in at the terminal. Demurrage then runs from that gate in until the box is loaded on the vessel. A shipper who watches only the terminal clock misses detention that began days earlier.</p>
    <p>The "who sends the bill" shortcut does not work. A carrier can bill demurrage, and the free time itself is whatever the carrier and the merchant agreed. The trucker side has a second layer. The Uniform Intermodal Interchange Agreement, run by IANA, covers equipment handed to motor carriers, and its <a href="https://intermodal.org/uiia/uiia-binding-arbitration-process" rel="nofollow noopener" target="_blank">arbitration process</a> handles per diem and equipment use claims. Free time there can come from the equipment provider's own addendum.</p>

    <h2>What must a demurrage or detention invoice contain?</h2>
    <p>Part 541 applies to ocean carriers, marine terminal operators and NVOCCs. Section <a href="https://www.ecfr.gov/current/title-46/chapter-IV/subchapter-B/part-541" rel="nofollow noopener" target="_blank">541.5</a> says an invoice missing any required information "eliminates any obligation of the billed party to pay." Section 541.6 lists what must be there.</p>
    <table>
      <thead>
        <tr><th>Group</th><th>Required items</th></tr>
      </thead>
      <tbody>
        <tr><td>Identifying</td><td>Bill of lading number, container number, port of discharge for imports, and why the billed party is liable</td></tr>
        <tr><td>Timing</td><td>Invoice date, due date, free time in days, free time start and end, container availability date (imports) or earliest return date (exports), and the dates charged</td></tr>
        <tr><td>Rate</td><td>Total due, the tariff rule or contract section the rate comes from, and the rate itself</td></tr>
        <tr><td>Dispute</td><td>A contact, a link or QR code to the documents needed to request relief, and the time limits</td></tr>
        <tr><td>Certifications</td><td>A statement that the charges follow FMC rules and that the billing party's own performance did not cause or add to them</td></tr>
      </tbody>
    </table>
    <p>Two time limits matter. Under 541.7 the invoice must be issued within 30 calendar days of the date the charge was last incurred, or the billed party need not pay. Under 541.8 the billed party gets at least 30 days from the invoice date to ask for mitigation, refund or waiver, and the billing party must try to resolve the request within 30 days of receiving it.</p>
    <p>The FMC's separate reasonableness guidance, <a href="https://www.ecfr.gov/current/title-46/chapter-IV/subchapter-B/part-545" rel="nofollow noopener" target="_blank">46 CFR 545.5</a>, explains why dates matter. It looks at whether charges work as incentives for freight to keep moving. It says free time may be tied to cargo availability, and that detention when an empty cannot be returned is likely unreasonable absent extenuating circumstances. It also names government inspections and notice of availability as factors. Each of those turns on a timestamp.</p>

    <h2>Worked example: a customs hold and a $450 invoice</h2>
    <p>This is a hypothetical, with invented container and carrier details. The tariff gives four calendar days of free time on imports, counted from the day after the container is posted available, at $150 a day after that.</p>
    <table>
      <thead>
        <tr><th>Date and time</th><th>Event</th><th>Record that shows it</th></tr>
      </thead>
      <tbody>
        <tr><td>Mon June 1, 2:00 PM</td><td>Container discharged and posted available</td><td>Vessel discharge confirmation, carrier notice</td></tr>
        <tr><td>June 1</td><td>Customs hold placed on the entry</td><td>Customs entry record</td></tr>
        <tr><td>Thu June 4, 9:42 AM</td><td>Trucker turned away, reason "hold, not released"</td><td>Terminal gate transaction log</td></tr>
        <tr><td>June 4, 6:00 PM</td><td>Hold lifted</td><td>Customs release timestamp</td></tr>
        <tr><td>Mon June 8, 7:15 AM</td><td>Container gated out</td><td>Equipment interchange receipt</td></tr>
      </tbody>
    </table>
    <p>The carrier's system counts from the posting. Free time runs June 2 to 5, so demurrage is billed for June 6, 7 and 8: 3 days at $150 is $450. The deadline under 541.7 is 30 days after June 8, which is July 8. Every required field is present, so 541.5 gives no help.</p>
    <p>The dispute is about the start date. The customs release shows the box could not be collected until the evening of June 4. Count four free days from June 5 and free time runs to June 8, through the June 8 gate out. The trucker files a mitigation request under 541.8 with four records: the posting, the gate log entry with its hold code, the release timestamp and the interchange receipt. A reviewer can check each date against the next without a phone call.</p>
    <p>That request is an argument, not a guarantee. The tariff may count free time differently, and a carrier could answer that availability meant the terminal's posting. The record at least shows the dispute is about the tariff and not about anyone's memory.</p>

    <h2>Where do these disputes go wrong?</h2>
    <p>Billing systems compare two dates in their own data. They have no field for a hold, a closed gate or a chassis shortage. If the trucker never logged the failed attempt, no timestamp exists to cite.</p>
    <p>Combined invoices hide which clock ran. A verbal extension from a carrier rep leaves nothing in the billing system. Records also fail on the receiving end, when a paid invoice is filed without the interchange receipt, or the container number was misread and the receipt sits under the wrong box.</p>
    <p>Records also cannot save a late box that had no excuse. If the container was reachable and sat six days on a three day allowance, a complete file confirms the charge.</p>

    <h2>What to check before paying</h2>
    <ol>
      <li>Is every 541.6 field present, with the container number and bill of lading matching your own copy?</li>
      <li>Was the invoice issued within 30 days of the last day charged?</li>
      <li>Does the free time start match the carrier's availability notice, and does the clock type (demurrage, detention or combined) match where the box was?</li>
      <li>Do the gate in and gate out times on your interchange receipts agree with the charged dates?</li>
      <li>Did anything block pickup or return: a hold, a closed gate, a failed appointment? Is there a record?</li>
    </ol>
    <p>Calendar the 30 day request window when each invoice arrives, since 541.8 sets the minimum, not the maximum, a carrier may allow. Match every box by container number. The check digit in <a href="/resources/blogs/container-number-verification">container number verification</a> catches misreads. The free time terms usually trace to the <a href="/resources/blogs/bill-of-lading-processing">bill of lading</a>, and the line by line comparison is the same one used in <a href="/resources/blogs/freight-bill-audit-automation">freight bill audit</a>. For the wider document set, see <a href="/documents/shipping-docs">shipping documents</a>.</p>
    <p>If you want the dates and container numbers pulled from interchange receipts and invoices automatically, DocsAPI, built by HyperVerge, reads a page in about 1.1 seconds from $0.02 a page. Its 2026 benchmark showed 97 to 99% accuracy on clean typed English and 76% on phone receipts, so a photographed gate slip still needs a person to confirm the timestamp.</p>

    <p>Written by <a href="/author/nupura-ughade">Nupura Ughade</a>.</p>

    <p>Related guide: <a href="/resources/blogs/ocr-for-shipping-and-logistics-documents">OCR for shipping and logistics documents</a>.</p>
  `,
  image: "/images/ocr-process.png",
  featuredImage: "/images/ocr-process.png",
  category: "Logistics",
  date: "September 18, 2026",
  datePublished: "2026-09-18T00:00:00.000Z",
  dateModified: "2026-11-29T00:00:00.000Z",
  last_updated: "November 29, 2026",
  readTime: "7 min read",
  author: nupuraUghade,
  primary_keyword: "demurrage detention documentation",
  secondary_keywords: [
    "demurrage vs detention",
    "free time last free day",
    "equipment interchange receipt",
    "container detention dispute",
    "FMC demurrage detention rule",
    "container gate out timestamp",
  ],
  tags: ["logistics", "OCR", "document AI", "demurrage", "detention", "shipping"],
  cluster: "logistics",
  faq: [
    {
      question: "What is the difference between demurrage and detention?",
      answer:
        "Demurrage is charged for a container held inside the port, terminal or depot beyond free time. Detention is charged for holding it outside, beyond free time. Under Maersk's published terms, the import demurrage clock runs from vessel discharge to gate out, and the detention clock runs from gate out to the empty being gated back in. Other carriers write their own terms.",
    },
    {
      question: "Does the FMC rule set demurrage rates or free time?",
      answer:
        "No. 46 CFR part 541 sets what an invoice must contain and when it must be issued. Rates and free time come from the carrier's tariff or service contract. The rule requires the invoice to name that tariff rule or contract section and the free time dates.",
    },
    {
      question: "What happens if a demurrage invoice is missing required information?",
      answer:
        "Under 46 CFR 541.5, failing to include any required minimum information eliminates the billed party's obligation to pay that charge. Section 541.6 lists the required items, including the bill of lading, container number, free time dates, availability date, rate source and dispute contact.",
    },
    {
      question: "How long does a carrier have to send a demurrage or detention invoice?",
      answer:
        "Thirty calendar days from the date the charge was last incurred, under 46 CFR 541.7. After that the billed party is not required to pay. The billed party must also get at least 30 days from the invoice date to request mitigation, refund or waiver under 541.8.",
    },
    {
      question: "Which documents prove the timeline in a dispute?",
      answer:
        "The vessel discharge confirmation, the carrier's availability notice, the terminal gate log with any hold or denial code, the customs release timestamp, and the equipment interchange receipt showing gate in and gate out. They only help if they were captured at the time, so a failed pickup attempt needs a record.",
    },
  ],
}

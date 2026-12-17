// Step 1: generate synthetic, text-based bank statement PDFs plus ground truth.
//
// Every statement is made up. Bank names are generic ("Sample Bank", "Example
// Savings Bank"), the account holder is "Jane Example", and no real bank's
// branding or exact layout is copied. HTML is printed to PDF with headless
// Chromium (Playwright page.pdf), so the PDFs carry real text, not images.
//
// A fixed seed makes reruns byte-identical: the only bytes Chromium varies
// between runs are the CreationDate and ModDate stamps, which are pinned below.
//
// Usage: node research/bank-statement-converter-test/generate.mjs

import fs from "node:fs"
import path from "node:path"
import crypto from "node:crypto"
import { fileURLToPath } from "node:url"
import { chromium } from "playwright"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const OUT_DIR = path.join(HERE, "statements")
const SEED = 20261217
const FIXED_PDF_DATE = "D:20261217000000+00'00'"

// ---------------------------------------------------------------- random

function makeRng(seed) {
  let a = seed >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    cents: (lo, hi) => Math.round((lo + next() * (hi - lo)) * 100),
    digits: (n) => {
      let s = String(1 + Math.floor(next() * 9))
      while (s.length < n) s += Math.floor(next() * 10)
      return s
    },
    alnum: (n) => {
      const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
      let s = ""
      for (let i = 0; i < n; i++) s += A[Math.floor(next() * A.length)]
      return s
    },
    weighted: (list) => {
      const total = list.reduce((s, [w]) => s + w, 0)
      let x = next() * total
      for (const [w, v] of list) if ((x -= w) < 0) return v
      return list[list.length - 1][1]
    },
  }
}

const seedFor = (id) => (SEED ^ parseInt(crypto.createHash("sha256").update(id).digest("hex").slice(0, 8), 16)) >>> 0

// ---------------------------------------------------------------- dates

const DAY = 86400000
const D = (s) => {
  const [y, m, d] = s.split("-").map(Number)
  return Date.UTC(y, m - 1, d)
}
const parts = (t) => {
  const d = new Date(t)
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }
}
const p2 = (n) => String(n).padStart(2, "0")
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
const fmtDate = {
  iso: (t) => new Date(t).toISOString().slice(0, 10),
  mmdd: (t) => { const { m, d } = parts(t); return `${p2(m)}/${p2(d)}` },
  ddMonYY: (t) => { const { y, m, d } = parts(t); return `${p2(d)} ${MON[m - 1]} ${String(y).slice(2)}` },
  ddmmyyyyDash: (t) => { const { y, m, d } = parts(t); return `${p2(d)}-${p2(m)}-${y}` },
  ddmmyyyySlash: (t) => { const { y, m, d } = parts(t); return `${p2(d)}/${p2(m)}/${y}` },
  ddmmyyyyDot: (t) => { const { y, m, d } = parts(t); return `${p2(d)}.${p2(m)}.${y}` },
  monDD: (t) => { const { m, d } = parts(t); return `${MON[m - 1]} ${p2(d)}` },
  long: (t) => { const { y, m, d } = parts(t); return `${MONTH[m - 1]} ${d}, ${y}` },
  dMonthY: (t) => { const { y, m, d } = parts(t); return `${d} ${MONTH[m - 1]} ${y}` },
}

function monthlyOn(start, end, day) {
  const out = []
  let { y, m } = parts(start)
  for (;;) {
    const dim = new Date(Date.UTC(y, m, 0)).getUTCDate()
    const t = Date.UTC(y, m - 1, Math.min(day, dim))
    if (t > end) break
    if (t >= start) out.push(t)
    m++
    if (m > 12) { m = 1; y++ }
  }
  return out
}
function every(start, end, firstOffsetDays, stepDays) {
  const out = []
  for (let t = start + firstOffsetDays * DAY; t <= end; t += stepDays * DAY) out.push(t)
  return out
}

// ---------------------------------------------------------------- money

function groupDigits(intStr, style, sep) {
  if (style === "indian") {
    if (intStr.length <= 3) return intStr
    const last3 = intStr.slice(-3)
    let rest = intStr.slice(0, -3)
    const groups = []
    while (rest.length > 2) { groups.unshift(rest.slice(-2)); rest = rest.slice(0, -2) }
    if (rest) groups.unshift(rest)
    return groups.join(sep) + sep + last3
  }
  return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, sep)
}
// Absolute value only; callers add signs and suffixes.
function money(cents, { style = "western", thou = ",", dec = "." } = {}) {
  const abs = Math.abs(cents)
  return groupDigits(String(Math.floor(abs / 100)), style, thou) + dec + p2(abs % 100)
}
const num = (cents) => (cents == null ? null : Math.round(cents) / 100)
const sum = (rows, type) => rows.filter((r) => r.type === type).reduce((s, r) => s + r.cents, 0)

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

// Split a long narration into lines of at most maxLen characters, breaking
// after "/", "-" or a space. Ground truth joins the lines with single spaces.
function wrapNarration(text, maxLen) {
  const tokens = text.match(/[^/\- ]+[/\- ]?|[/\- ]/g)
  const lines = []
  let cur = ""
  for (const tok of tokens) {
    if (cur && (cur + tok).trimEnd().length > maxLen) { lines.push(cur.trim()); cur = "" }
    cur += tok
  }
  if (cur.trim()) lines.push(cur.trim())
  return lines
}

// ---------------------------------------------------------------- ledgers

// Bank account ledger. Scheduled items (salary, rent) land on fixed days; the
// rest are drawn from weighted templates. A debit that would take the balance
// under `floor` is swapped for the region's "rescue" credit (a transfer in),
// unless the item is marked force (used to push one statement overdrawn).
function buildLedger(rng, o) {
  const ctx = { check: o.firstCheck || 1041 }
  const rows = []
  for (const s of o.scheduled || []) {
    for (const t of s.dates) rows.push({ date: t, force: !!s.force, ...s.make(rng, t, ctx) })
  }
  if (rows.length > o.n) throw new Error(`${o.id}: ${rows.length} scheduled rows exceed n=${o.n}`)
  const span = Math.round((o.end - o.start) / DAY)
  while (rows.length < o.n) {
    const t = o.start + rng.int(0, span) * DAY
    const isCredit = rng.chance(o.creditShare)
    const maker = rng.weighted(isCredit ? o.region.credit : o.region.debit)
    rows.push({ date: t, type: isCredit ? "credit" : "debit", ...maker(rng, t, ctx) })
  }
  for (const r of rows) r.k = rng.next()
  rows.sort((a, b) => a.date - b.date || a.k - b.k)
  let bal = o.opening
  for (const r of rows) {
    if (r.type === "debit" && !r.force && bal - r.cents < o.floor) {
      Object.assign(r, { ref: undefined }, o.region.rescue(rng, r.date, ctx))
    }
    bal += r.type === "credit" ? r.cents : -r.cents
    r.bal = bal
  }
  if (o.post) o.post(rng, rows)
  return { rows, opening: o.opening, closing: bal }
}

// ---------------------------------------------------------------- region data

const US_SHOPS = [
  ["Whole Foods Market #10234 Austin TX", 14, 210], ["Trader Joe's #552 Austin TX", 11, 150],
  ["Target T-1842 Austin TX", 8, 230], ["Starbucks Store 08812 Austin TX", 3.45, 17.8],
  ["Shell Oil 57442389 Round Rock TX", 24, 72], ["Chevron 0204417 Austin TX", 22, 68],
  ["Chipotle 1971 Austin TX", 9, 31], ["CVS/Pharmacy #07713 Austin TX", 5, 78],
  ["H-E-B #612 Austin TX", 18, 205], ["Home Depot #6538 Austin TX", 12, 390],
  ["Walgreens #11871 Austin TX", 4, 58], ["Costco Whse #0681 Austin TX", 38, 360],
  ["Panera Bread #204417 Austin TX", 8, 27], ["Amazon Mktpl*2K4L91Q03 Amzn.com/bill WA", 9, 160],
  ["Uber *Trip Help.uber.com CA", 8, 46], ["DoorDash*Thai Basil San Francisco CA", 18, 55],
  ["Spotify USA New York NY", 11.99, 11.99], ["Netflix.com Los Gatos CA", 15.49, 15.49],
]
const US_PEOPLE = ["Maria Lopez", "Alex Rivera", "Sam Patel", "Chris Nguyen", "Jordan Lee", "Taylor Brooks"]
const US_ACH = [
  ["Austin Energy Utility Pymt", 70, 210], ["Comcast Cable Comm", 79.99, 89.99],
  ["Lone Star Auto Insurance", 96, 142], ["Verizon Wireless Payments", 65, 118],
  ["Student Loan Servicing", 210, 210],
]
const US = {
  debit: [
    [46, (r, t) => {
      const [m, lo, hi] = r.pick(US_SHOPS)
      const when = r.chance(0.4) ? `${fmtDate.mmdd(t - r.int(0, 2) * DAY)} ` : ""
      return { lines: [`Card Purchase ${when}${m}`], cents: r.cents(lo, hi) }
    }],
    [8, (r) => ({ lines: ["ATM Withdrawal 1200 S Congress Ave Austin TX"], cents: r.int(2, 15) * 2000 })],
    [8, (r) => ({ lines: [`Zelle Payment To ${r.pick(US_PEOPLE)} Conf# ${r.alnum(8)}`], cents: r.cents(15, 260) })],
    [10, (r) => { const [p, lo, hi] = r.pick(US_ACH); return { lines: [`ACH Debit ${p}`], cents: r.cents(lo, hi) } }],
    [5, (r, t, ctx) => ({ lines: [`Check #${ctx.check++}`], cents: r.cents(40, 850) })],
    [5, (r) => ({ lines: ["Online Transfer to Savings xxxx6620"], cents: r.int(1, 10) * 5000 })],
  ],
  credit: [
    [5, (r) => ({ lines: [`Zelle Payment From ${r.pick(US_PEOPLE)} Conf# ${r.alnum(8)}`], cents: r.cents(20, 300) })],
    [3, (r) => ({ lines: [`Mobile Deposit Ref ${r.digits(6)}`], cents: r.cents(50, 1200) })],
    [2, (r) => { const [m, lo, hi] = r.pick(US_SHOPS); return { lines: [`Card Refund ${m}`], cents: r.cents(lo, Math.max(lo, hi / 2)) } }],
  ],
  rescue: (r) => ({ type: "credit", lines: ["Online Transfer from Savings xxxx6620"], cents: r.int(5, 20) * 10000 }),
}

const UK_SHOPS = [
  ["TESCO STORES 3021", 3, 85], ["SAINSBURYS S/MKT", 4, 92], ["PRET A MANGER", 3, 14], ["COSTA COFFEE 43012", 2.6, 9],
  ["TFL TRAVEL CH", 2.8, 16], ["AMAZON.CO.UK*1X2Y3", 6, 120], ["BOOTS 1182", 3, 45], ["WAITROSE 617", 8, 110],
  ["M&S SIMPLY FOOD", 4, 38], ["DELIVEROO", 14, 42], ["SHELL CAMDEN", 30, 80], ["GREGGS", 2, 9],
  ["WHSMITH", 3, 25], ["TRAINLINE", 12, 140], ["NANDOS", 15, 55], ["JUST EAT", 13, 40],
]
const UK_TOWNS = ["LONDON", "CAMDEN TOWN", "ISLINGTON", "KINGS CROSS"]
const UK_DD = [["OCTOPUS ENERGY", 68, 140], ["THAMES WATER", 32, 48], ["VODAFONE LTD", 18, 36], ["PUREGYM", 24.99, 24.99], ["TV LICENCE MBP", 14.25, 14.25], ["SKY DIGITAL", 29, 62]]
const UK_PEOPLE = ["M PATEL", "S OKAFOR", "L HUGHES", "R CHEN", "A KOWALSKI"]
const UK = {
  debit: [
    [40, (r) => {
      const [shop, lo, hi] = r.pick(UK_SHOPS)
      const lines = [`${r.pick(["VIS", ")))"])} ${shop}`]
      if (r.chance(0.35)) lines.push(r.pick(UK_TOWNS))
      return { lines, cents: r.cents(lo, hi) }
    }],
    [12, (r) => {
      const [p, lo, hi] = r.pick(UK_DD)
      const lines = [`DD ${p}`]
      if (r.chance(0.5)) lines.push(`REF ${r.digits(9)}`)
      return { lines, cents: r.cents(lo, hi) }
    }],
    [6, (r) => {
      const lines = [`BP ${r.pick(UK_PEOPLE)}`, r.pick(["DINNER", "HOLIDAY DEPOSIT", "FLAT BILLS", "CONCERT TICKETS"])]
      if (r.chance(0.5)) lines.push(`REF ${r.digits(6)}`)
      return { lines, cents: r.cents(12, 320) }
    }],
    [6, (r) => ({ lines: [`ATM CASH ${r.pick(["HIGH ST", "STATION RD", "CAMDEN TOWN"])}`], cents: r.int(1, 20) * 1000 })],
    [3, (r) => ({ lines: ["SO J EXAMPLE", "SAVINGS POT"], cents: r.int(1, 8) * 5000 })],
  ],
  credit: [
    [5, (r) => ({ lines: [`CR ${r.pick(UK_PEOPLE)}`, r.pick(["DINNER", "TICKETS", "BILLS SHARE"])], cents: r.cents(10, 180) })],
    [2, (r) => { const [shop] = r.pick(UK_SHOPS); return { lines: [`CR ${shop}`, "REFUND"], cents: r.cents(4, 60) } }],
  ],
  rescue: (r) => ({ type: "credit", lines: ["CR J EXAMPLE", "FROM SAVINGS POT"], cents: r.int(4, 12) * 10000 }),
}

const IN_MERCH = ["SWIGGY", "ZOMATO", "BIGBASKET", "FLIPKART", "AMAZON PAY", "DMART", "IRCTC", "OLA CABS", "AIRTEL PREPAID", "TATA POWER", "APOLLO PHARMACY", "BOOKMYSHOW", "RAPIDO"]
const IN_PEOPLE = ["RAHUL SHARMA", "PRIYA NAIR", "ANIL KUMAR", "SNEHA REDDY", "VIKRAM SINGH", "MEERA IYER"]
const IN_BANKS = ["SMPL", "EXSB", "DEMO"]
const IN_IFSC = ["SMPL0000123", "EXSB0004567", "DEMO0001234"]
const IN_MERCH_NOTES = ["Payment from Phone", "Pay to merchant", "UPI"]
const IN_NOTES = ["dinner", "groceries", "rent share", "tickets", "UPI"]
const handle = (r, name) => `${name.toLowerCase().replace(/[^a-z]/g, "").slice(0, 10)}${r.digits(2)}@${r.pick(["exmpl", "smplpay", "demoupi"])}`
const IN = {
  debit: [
    [30, (r) => {
      const ref = r.digits(12), m = r.pick(IN_MERCH)
      return { text: `UPI/DR/${ref}/${m}/${r.pick(IN_BANKS)}/${handle(r, m)}/${r.pick(IN_MERCH_NOTES)}`, ref, cents: r.cents(60, 2800) }
    }],
    [10, (r) => {
      const ref = r.digits(12), p = r.pick(IN_PEOPLE)
      return { text: `UPI/DR/${ref}/${p}/${r.pick(IN_BANKS)}/${handle(r, p)}/${r.pick(IN_NOTES)}`, ref, cents: r.cents(100, 8000) }
    }],
    [5, (r) => ({ text: `POS 4512XXXXXXXX1234 ${r.pick(IN_MERCH)} BENGALURU`, ref: "0000" + r.digits(12), cents: r.cents(300, 6500) })],
    [5, (r) => ({ text: `ATM WDL/MG ROAD BENGALURU/${r.digits(6)}`, ref: "0000" + r.digits(12), cents: r.int(2, 20) * 50000 })],
    [5, (r) => ({ text: `NEFT DR-${r.pick(IN_IFSC)}-${r.pick(IN_PEOPLE)}-NETBANK-N${r.digits(12)}-${r.pick(["RENT", "FEES", "LOAN EMI", "TRANSFER"])}`, ref: "0000" + r.digits(12), cents: r.cents(2000, 50000) })],
    [3, (r) => { const ref = r.digits(12); return { text: `IMPS/P2A/${ref}/${r.pick(IN_PEOPLE)}/${r.pick(IN_BANKS)}/XXXXXXX${r.digits(4)}/${r.pick(IN_NOTES)}`, ref, cents: r.cents(500, 20000) } }],
    [3, (r) => ({ text: `ACH D- SIP EXAMPLE MUTUAL FUND-${r.digits(10)}`, ref: "0000" + r.digits(12), cents: r.pick([2000, 5000, 10000]) * 100 })],
    [1, (r) => ({ text: r.pick(["SMS CHARGES FOR QTR", "DEBIT CARD ANNUAL FEE"]), ref: "", cents: r.pick([1770, 59000]) })],
  ],
  credit: [
    [6, (r) => { const ref = r.digits(12), p = r.pick(IN_PEOPLE); return { text: `UPI/CR/${ref}/${p}/${r.pick(IN_BANKS)}/${handle(r, p)}/${r.pick(IN_NOTES)}`, ref, cents: r.cents(200, 15000) } }],
    [2, (r) => { const ref = r.digits(12); return { text: `IMPS/P2A/${ref}/${r.pick(IN_PEOPLE)}/${r.pick(IN_BANKS)}/XXXXXXX${r.digits(4)}/${r.pick(IN_NOTES)}`, ref, cents: r.cents(1000, 25000) } }],
    [2, (r) => { const ref = r.digits(12), m = r.pick(IN_MERCH); return { text: `UPI/CR/${ref}/${m}/${r.pick(IN_BANKS)}/${handle(r, m)}/REFUND`, ref, cents: r.cents(80, 2400) } }],
  ],
  rescue: (r) => { const ref = r.digits(12); return { type: "credit", text: `IMPS/P2A/${ref}/JANE EXAMPLE/EXSB/XXXXXXX0098/SELF TRANSFER`, ref, cents: r.int(2, 8) * 1000000 } },
}

const L4_CARD = [["Fresh Fields Market", 8, 140], ["Metro Transit", 2.5, 45], ["Corner Bakery Cafe", 3, 22], ["Northside Pharmacy", 4, 60], ["Harbor Fuel", 30, 90], ["Bookworm Books", 8, 55], ["Pizza Palace", 14, 48], ["Shopwell Online", 12, 180], ["Green Leaf Grocers", 6, 95]]
const L4_DD = [["City Power and Light", 60, 180], ["Northwind Mobile", 25, 65], ["Fitzone Gym", 39, 39], ["Streamflix", 12.99, 12.99], ["Harbour Insurance", 48, 92]]
const L4 = {
  debit: [
    [50, (r) => { const [m, lo, hi] = r.pick(L4_CARD); return { lines: [`Card payment ${m}`], cents: r.cents(lo, hi) } }],
    [12, (r) => { const [m, lo, hi] = r.pick(L4_DD); return { lines: [`Direct debit ${m}`], cents: r.cents(lo, hi) } }],
    [6, (r) => ({ lines: ["Transfer to Savings 4410"], cents: r.int(1, 8) * 5000 })],
    [6, (r) => ({ lines: [`ATM withdrawal ${r.pick(["Station Rd", "Queen St", "Mall Level 2"])}`], cents: r.int(2, 15) * 2000 })],
  ],
  credit: [
    [5, (r) => ({ lines: [`Transfer from ${r.pick(["Sam Example", "Lee Example", "R Morgan"])}`], cents: r.cents(15, 400) })],
    [2, (r) => { const [m, lo, hi] = r.pick(L4_CARD); return { lines: [`Refund ${m}`], cents: r.cents(lo, hi) } }],
  ],
  rescue: (r) => ({ type: "credit", lines: ["Transfer from Savings 4410"], cents: r.int(5, 15) * 10000 }),
}

const L5 = {
  debit: [
    [30, (r) => ({ lines: [`POS PURCHASE ${r.pick(["FRESHMART SUPERSTORE", "CITY PHARMACY", "BUYMART ONLINE", "GOLDEN SPOON RESTAURANT", "HOMEPLUS HARDWARE"])}`], cents: r.cents(6, 240) })],
    [8, (r) => ({ lines: [`ATM CASH WITHDRAWAL ${r.pick(["CITY MALL", "MAIN STREET BRANCH", "AIRPORT ROAD"])}`], cents: r.int(1, 20) * 2000 })],
    [6, (r) => ({ lines: [`TRANSFER TO ${r.pick(["K MENSAH", "A OWUSU", "SAVINGS A/C 2210"])}`], cents: r.cents(20, 600) })],
    [4, (r, t, ctx) => ({ lines: [`CHEQUE NO ${String(ctx.check++).padStart(6, "0")}`], cents: r.cents(50, 900) })],
    [6, (r) => ({ lines: [r.pick(["MOBILE AIRTIME PURCHASE", "ELECTRICITY BILL PAYMENT", "WATER BILL PAYMENT", "CABLE TV SUBSCRIPTION"])], cents: r.cents(5, 120) })],
    [2, (r) => ({ lines: ["SMS ALERT CHARGES"], cents: r.cents(0.5, 2.5) })],
  ],
  credit: [
    [5, (r) => ({ lines: [`INWARD TRANSFER FROM ${r.pick(["K MENSAH", "A OWUSU", "E BOATENG"])}`], cents: r.cents(20, 700) })],
    [2, (r) => ({ lines: ["CASH DEPOSIT MAIN STREET BRANCH"], cents: r.int(2, 30) * 1000 })],
    [1, (r) => ({ lines: ["REVERSAL POS PURCHASE BUYMART ONLINE"], cents: r.cents(6, 120) })],
  ],
  rescue: (r) => ({ type: "credit", lines: ["INWARD TRANSFER FROM SAVINGS A/C 2210"], cents: r.int(3, 10) * 10000 }),
}

const L6_CARD = [["Bäckerei Schäfer", 2, 15], ["REWE Markt Musterstadt", 8, 95], ["Café Zentral", 3, 18], ["Lidl Filiale 4471", 6, 70], ["Drogerie Sonne", 3, 40], ["Tankstelle Nord", 35, 85], ["Buchhandlung Lorenz", 9, 48], ["Modehaus Weber", 25, 150]]
const L6_DD = [["Stadtwerke Musterstadt", 60, 140], ["Mobilfunk Nord GmbH", 20, 45], ["Versicherung Adler AG", 30, 90], ["Fitnessclub Aktiv", 29.9, 29.9], ["Streamingdienst Kino+", 9.99, 9.99]]
const L6 = {
  debit: [
    [48, (r) => { const [m, lo, hi] = r.pick(L6_CARD); return { lines: [`Card payment ${m}`], cents: r.cents(lo, hi) } }],
    [12, (r) => { const [m, lo, hi] = r.pick(L6_DD); return { lines: [`SEPA direct debit ${m}`], cents: r.cents(lo, hi) } }],
    [6, (r) => ({ lines: ["Cash withdrawal ATM Hauptbahnhof"], cents: r.int(2, 30) * 1000 })],
    [5, (r) => ({ lines: [`Transfer to ${r.pick(["Lukas Becker", "Mia Wagner", "Jonas Hoffmann"])}`], cents: r.cents(10, 220) })],
  ],
  credit: [
    [5, (r) => ({ lines: [`Transfer from ${r.pick(["Anna Fischer", "Lukas Becker", "Mia Wagner"])}`], cents: r.cents(10, 200) })],
    [2, (r) => ({ lines: ["Refund Modehaus Weber"], cents: r.cents(25, 150) })],
  ],
  rescue: (r) => ({ type: "credit", lines: ["Transfer from Tagesgeld account"], cents: r.int(5, 15) * 10000 }),
}

const CC_SHOPS = [
  ["AMAZON MKTPL*2K4L91Q03 AMZN.COM/BILL WA", 9, 180], ["STARBUCKS STORE 08812 AUSTIN TX", 3.45, 17.8],
  ["UBER *TRIP HELP.UBER.COM CA", 8, 52], ["SHELL OIL 57442389 ROUND ROCK TX", 24, 72],
  ["TARGET T-1842 AUSTIN TX", 8, 230], ["WHOLE FOODS MARKET #10234 AUSTIN TX", 14, 210],
  ["DELTA AIR LINES ATLANTA GA", 120, 680], ["LAKESIDE HOTEL DENVER CO", 140, 520],
  ["CHIPOTLE 1971 AUSTIN TX", 9, 31], ["HOME DEPOT #6538 AUSTIN TX", 12, 390],
  ["NETFLIX.COM LOS GATOS CA", 15.49, 15.49], ["SPOTIFY USA NEW YORK NY", 11.99, 11.99],
  ["APPLE.COM/BILL CUPERTINO CA", 0.99, 14.99], ["DOORDASH*THAI BASIL SAN FRANCISCO CA", 18, 55],
]
const CREDIT_LIMIT = 1500000
const CC_FOREIGN = [["CAFE LISBOA LISBON PRT", 6, 40], ["LIBRERIA CENTRAL MADRID ESP", 12, 60], ["TRATTORIA ROMA ROME ITA", 22, 95]]

function buildCard(rng, o) {
  const prev = rng.cents(o.prevLo, o.prevHi)
  const span = Math.round((o.end - o.start) / DAY)
  const rows = []
  // Payments: the first pays the previous balance in full; long statements get a second, partial one.
  rows.push({ date: o.start + rng.int(6, 14) * DAY, type: "credit", kind: "payment", lines: ["ONLINE PAYMENT THANK YOU"], cents: prev })
  if (o.n > 80) rows.push({ date: o.start + rng.int(18, span) * DAY, type: "credit", kind: "payment", lines: ["AUTOPAY PAYMENT THANK YOU"], cents: rng.int(3, 10) * 10000 })
  const refunds = o.n > 80 ? 3 : o.n > 30 ? 2 : 1
  for (let i = 0; i < refunds; i++) {
    const [m, lo, hi] = rng.pick(CC_SHOPS.filter(([, , hi]) => hi > 20))
    rows.push({ date: o.start + rng.int(2, span) * DAY, type: "credit", kind: "refund", lines: [`RETURN ${m}`], cents: rng.cents(lo, hi / 2) })
  }
  while (rows.length < o.n) {
    const t = o.start + rng.int(0, span) * DAY
    if (rows.length < o.n - 1 && rng.chance(0.06)) {
      const [m, lo, hi] = rng.pick(CC_FOREIGN)
      const c = rng.cents(lo, hi)
      const purchase = { date: t, type: "debit", kind: "purchase", lines: [m], cents: c }
      rows.push(purchase, { date: t, type: "debit", kind: "fee", parent: purchase, lines: ["FOREIGN TRANSACTION FEE"], cents: Math.max(1, Math.round(c * 0.03)) })
      continue
    }
    const [m, lo, hi] = rng.pick(CC_SHOPS)
    rows.push({ date: t, type: "debit", kind: "purchase", lines: [m], cents: rng.cents(lo, hi) })
  }
  // each foreign transaction fee sorts directly after its purchase
  for (const r of rows) if (!r.parent) r.k = rng.next()
  for (const r of rows) if (r.parent) r.k = r.parent.k
  rows.sort((a, b) => a.date - b.date || a.k - b.k || (a.parent ? 1 : 0) - (b.parent ? 1 : 0))
  const closing = prev + sum(rows, "debit") - sum(rows, "credit")
  if (closing <= 0 || closing >= CREDIT_LIMIT) throw new Error(`${o.id}: new balance outside 0 to the credit limit`)
  for (const r of rows) r.bal = null
  return { rows, opening: prev, closing }
}

// ---------------------------------------------------------------- HTML helpers

function docHtml({ font, size, css, body }) {
  return `<!doctype html>
<html><head><meta charset="utf-8"><title>Account statement</title>
<style>
html, body { margin: 0; padding: 0; background: #fff; color: #161616; }
body { font-family: ${font}; font-size: ${size}px; line-height: 1.32; }
table.tx { width: 100%; border-collapse: collapse; table-layout: fixed; }
table.tx thead { display: table-header-group; }
table.tx tr { break-inside: avoid; page-break-inside: avoid; }
table.tx th, table.tx td { padding: 2px 5px; white-space: nowrap; overflow: hidden; vertical-align: top; text-align: left; }
table.tx th { font-weight: bold; }
.r { text-align: right !important; }
.muted { color: #555; }
${css}
</style></head><body>${body}</body></html>`
}
const cols = (widths) => `<colgroup>${widths.map((w) => `<col style="width:${w}px">`).join("")}</colgroup>`
const descHtml = (lines) => lines.map(esc).join("<br>")
const footer = (font, left) =>
  `<div style="font-family:${font};font-size:8px;color:#444;width:100%;padding:0 40px;display:flex;justify-content:space-between;"><span>${esc(left)}</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`
const runningHeader = (font, text) =>
  text ? `<div style="font-family:${font};font-size:8px;color:#444;width:100%;padding:0 40px;text-align:right;">${esc(text)}</div>` : "<div></div>"

// ---------------------------------------------------------------- layouts

const LAYOUTS = [
  {
    id: "L1", slug: "us-checking", name: "US checking", font: "Arial, sans-serif", size: 10.5, paper: "Letter", bank: "Sample Bank",
    order: "oldest-first",
    statements: [
      { n: 16, start: "2026-01-01", end: "2026-01-31" },
      { n: 58, start: "2026-03-01", end: "2026-03-31", dollar: true, note: "$ sign on every amount" },
      { n: 152, start: "2025-12-15", end: "2026-01-14", note: "statement period crosses a year end; dates are MM/DD only" },
    ],
    build(rng, s) {
      const start = D(s.start), end = D(s.end)
      const pay = rng.cents(2400, 3100)
      return buildLedger(rng, {
        id: s.id, start, end, n: s.n, opening: rng.cents(1800, 5200), floor: 5000, creditShare: 0.12, region: US,
        scheduled: [
          { dates: every(start, end, rng.int(2, 6), 14), make: () => ({ type: "credit", lines: ["Direct Deposit Acme Corp Payroll"], cents: pay }) },
          { dates: monthlyOn(start, end, 1), make: () => ({ type: "debit", lines: ["Online Payment Example Property Mgmt Rent"], cents: 185000 }) },
          { dates: [end], make: (r) => ({ type: "credit", lines: ["Interest Payment"], cents: r.int(4, 260) }) },
        ],
      })
    },
    render(st) {
      const { s, rows, opening, closing } = st
      const $ = s.dollar ? "$" : ""
      const m = (c) => $ + money(c)
      const out = sum(rows, "debit"), inn = sum(rows, "credit")
      const tr = rows.map((r) => `<tr><td>${fmtDate.mmdd(r.date)}</td><td>${descHtml(r.lines)}</td><td class="r">${r.type === "debit" ? m(r.cents) : ""}</td><td class="r">${r.type === "credit" ? m(r.cents) : ""}</td><td class="r">${m(r.bal)}</td></tr>`).join("\n")
      const body = `
<div class="top"><div><div class="bank">Sample Bank</div><div class="muted">PO Box 4100, Springfield</div><div class="muted">Customer service 1-800-555-0100</div></div>
<div class="who"><b>Jane Example</b><br>42 Example Lane<br>Austin TX 78701</div></div>
<div class="acct"><div><b>Everyday Checking</b></div><div>Account number: XXXXXX4821</div><div>Statement period: ${fmtDate.long(D(s.start))} through ${fmtDate.long(D(s.end))}</div></div>
<h3>Account summary</h3>
<table class="sum"><tr><td>Beginning balance</td><td class="r">$${money(opening)}</td></tr><tr><td>Deposits and additions</td><td class="r">${money(inn)}</td></tr><tr><td>Withdrawals and subtractions</td><td class="r">-${money(out)}</td></tr><tr><td><b>Ending balance</b></td><td class="r"><b>$${money(closing)}</b></td></tr></table>
<h3>Transaction detail</h3>
<table class="tx">${cols([54, 382, 100, 100, 100])}
<thead><tr><th>Date</th><th>Description</th><th class="r">Withdrawals</th><th class="r">Deposits</th><th class="r">Balance</th></tr></thead>
<tbody>
<tr class="b"><td></td><td>Beginning balance</td><td></td><td></td><td class="r">$${money(opening)}</td></tr>
${tr}
<tr class="b"><td></td><td>Ending balance</td><td></td><td></td><td class="r">$${money(closing)}</td></tr>
<tr class="t"><td></td><td>Totals</td><td class="r">${m(out)}</td><td class="r">${m(inn)}</td><td></td></tr>
</tbody></table>`
      return {
        html: docHtml({
          font: this.font, size: this.size, body,
          css: `.top{display:flex;justify-content:space-between;margin-bottom:14px}.bank{font-size:20px;font-weight:bold;color:#0b3d6e}.who{text-align:right}.acct{border-top:2px solid #0b3d6e;border-bottom:1px solid #999;padding:6px 0;margin-bottom:8px}
h3{font-size:12px;margin:12px 0 4px;color:#0b3d6e}table.sum td{padding:1px 18px 1px 0}table.tx thead th{border-bottom:1.5px solid #0b3d6e}table.tx tbody td{border-bottom:0.5px solid #ddd}tr.b td,tr.t td{font-weight:bold}`,
        }),
        header: runningHeader(this.font, "Jane Example | Everyday Checking XXXXXX4821"),
        footer: footer(this.font, "Sample Bank. Deposit products offered by Sample Bank."),
      }
    },
  },
  {
    id: "L2", slug: "uk-current", name: "UK current account", font: "Helvetica, Arial, sans-serif", size: 10, paper: "A4", bank: "Example Savings Bank",
    order: "oldest-first",
    statements: [
      { n: 22, start: "2026-01-01", end: "2026-01-31", poundHeader: true },
      { n: 74, start: "2026-02-10", end: "2026-03-09", poundHeader: false, note: "no currency symbol anywhere in the table" },
      { n: 140, start: "2026-04-01", end: "2026-04-30", poundHeader: true },
    ],
    build(rng, s) {
      const start = D(s.start), end = D(s.end)
      return buildLedger(rng, {
        id: s.id, start, end, n: s.n, opening: rng.cents(900, 3800), floor: 5000, creditShare: 0.1, region: UK,
        scheduled: [
          { dates: monthlyOn(start, end, 28), make: (r) => ({ type: "credit", lines: ["CR ACME LTD", "SALARY"], cents: r.cents(2450, 3300) }) },
          { dates: monthlyOn(start, end, 1), make: () => ({ type: "debit", lines: ["SO HOLMES LETTINGS", "RENT"], cents: 125000 }) },
          { dates: monthlyOn(start, end, 15), make: () => ({ type: "debit", lines: ["DD LB CAMDEN", "COUNCIL TAX"], cents: 16200 }) },
        ],
      })
    },
    render(st) {
      const { s, rows, opening, closing } = st
      const cur = s.poundHeader ? " (£)" : ""
      let lastShown = null
      const dateCell = (t) => { if (t === lastShown) return ""; lastShown = t; return fmtDate.ddMonYY(t) }
      // brought and carried forward rows carry a balance only (no date); the date
      // is printed on the first transaction of each day
      const bbf = `<tr class="b"><td></td><td>BALANCE BROUGHT FORWARD</td><td></td><td></td><td class="r">${money(opening)}</td></tr>`
      const tr = rows.map((r) => `<tr><td>${dateCell(r.date)}</td><td>${descHtml(r.lines)}</td><td class="r">${r.type === "debit" ? money(r.cents) : ""}</td><td class="r">${r.type === "credit" ? money(r.cents) : ""}</td><td class="r">${money(r.bal)}</td></tr>`).join("\n")
      const bcf = `<tr class="b"><td></td><td>BALANCE CARRIED FORWARD</td><td></td><td></td><td class="r">${money(closing)}</td></tr>`
      const body = `
<div class="top"><div class="bank">Example Savings Bank</div><div class="r muted">Your Current Account statement</div></div>
<div class="grid"><div><b>Jane Example</b><br>Flat 4, 12 Sample Road<br>London<br>NW1 0AA</div>
<div><div>Sort code: 12-34-56</div><div>Account number: XXXX5562</div><div>Statement period: ${fmtDate.dMonthY(D(s.start))} to ${fmtDate.dMonthY(D(s.end))}</div>
<div>Opening balance${cur}: ${money(opening)}</div><div>Payments in${cur}: ${money(sum(rows, "credit"))}</div><div>Payments out${cur}: ${money(sum(rows, "debit"))}</div><div>Closing balance${cur}: ${money(closing)}</div></div></div>
<div class="title">Your account details</div>
<table class="tx">${cols([72, 330, 100, 100, 110])}
<thead><tr><th>Date</th><th>Payment type and details</th><th class="r">Paid out${cur}</th><th class="r">Paid in${cur}</th><th class="r">Balance${cur}</th></tr></thead>
<tbody>
${bbf}
${tr}
${bcf}
</tbody></table>`
      return {
        html: docHtml({
          font: this.font, size: this.size, body,
          css: `.top{display:flex;justify-content:space-between;align-items:baseline;border-bottom:3px solid #6a1b4d;padding-bottom:4px;margin-bottom:10px}.bank{font-size:19px;font-weight:bold;color:#6a1b4d}
.grid{display:flex;justify-content:space-between;margin-bottom:12px}.title{font-weight:bold;font-size:12px;margin:6px 0}table.tx thead th{background:#efe6ec;border-bottom:1px solid #6a1b4d}tr.b td{font-weight:bold}`,
        }),
        header: "<div></div>",
        footer: footer(this.font, "Example Savings Bank. Registered office: 1 Example Square, London."),
      }
    },
  },
  {
    id: "L3", slug: "india-savings", name: "India savings", font: "'Times New Roman', Times, serif", size: 9, paper: "A4", bank: "Sample Bank",
    order: "oldest-first",
    statements: [
      { n: 18, start: "2026-01-01", end: "2026-01-31" },
      { n: 66, start: "2025-10-01", end: "2025-12-31" },
      { n: 128, start: "2026-01-01", end: "2026-06-30" },
    ],
    build(rng, s) {
      const start = D(s.start), end = D(s.end)
      const ledger = buildLedger(rng, {
        id: s.id, start, end, n: s.n, opening: rng.cents(45000, 250000), floor: 100000, creditShare: 0.12, region: IN,
        scheduled: [
          { dates: monthlyOn(start, end, 28), make: (r) => ({ type: "credit", text: `NEFT CR-SMPL0000456-ACME TECHNOLOGIES PVT LTD-JANE EXAMPLE-N${r.digits(12)}`, ref: "0000" + r.digits(12), cents: r.cents(85000, 145000) }) },
          { dates: monthlyOn(start, end, 5), make: (r) => { const ref = r.digits(12); return { type: "debit", text: `IMPS/P2A/${ref}/SURESH MENON/EXSB/XXXXXXX7710/RENT`, ref, cents: 2800000 } } },
          { dates: [end], make: (r) => ({ type: "credit", text: "SAVINGS INTEREST CREDIT", ref: "", cents: r.cents(120, 2400) }) },
        ],
        post: (r, rows) => { for (const row of rows) row.valueDate = row.date + (r.chance(0.12) ? DAY : 0) },
      })
      for (const row of ledger.rows) row.lines = wrapNarration(row.text, 30)
      return ledger
    },
    render(st) {
      const { s, rows, opening, closing } = st
      const m = (c) => money(c, { style: "indian" })
      const tr = rows.map((r) => `<tr><td>${fmtDate.ddmmyyyyDash(r.date)}</td><td>${fmtDate.ddmmyyyyDash(r.valueDate)}</td><td>${descHtml(r.lines)}</td><td>${esc(r.ref || "")}</td><td class="r">${r.type === "debit" ? m(r.cents) : ""}</td><td class="r">${r.type === "credit" ? m(r.cents) : ""}</td><td class="r">${m(r.bal)}</td></tr>`).join("\n")
      const body = `
<div class="top"><div><div class="bank">Sample Bank</div><div class="muted">MG Road Branch, Bengaluru 560001</div></div><div class="r"><b>Statement of Account</b><br>From ${fmtDate.ddmmyyyyDash(D(s.start))} To ${fmtDate.ddmmyyyyDash(D(s.end))}</div></div>
<table class="info"><tr><td>Account Holder</td><td>: JANE EXAMPLE</td><td>Account No</td><td>: XXXXXXXX1234</td></tr>
<tr><td>Address</td><td>: 21, SAMPLE LAYOUT, INDIRANAGAR, BENGALURU</td><td>IFSC</td><td>: SMPL0000123</td></tr>
<tr><td>Account Type</td><td>: SAVINGS</td><td>Currency</td><td>: INR</td></tr></table>
<table class="tx">${cols([64, 64, 206, 122, 82, 82, 94])}
<thead><tr><th>Txn Date</th><th>Value Date</th><th>Description</th><th>Ref No./Cheque No.</th><th class="r">Debit</th><th class="r">Credit</th><th class="r">Balance</th></tr></thead>
<tbody>
<tr class="b"><td></td><td></td><td>Opening Balance</td><td></td><td></td><td></td><td class="r">${m(opening)}</td></tr>
${tr}
<tr class="b"><td></td><td></td><td>Total</td><td></td><td class="r">${m(sum(rows, "debit"))}</td><td class="r">${m(sum(rows, "credit"))}</td><td></td></tr>
<tr class="b"><td></td><td></td><td>Closing Balance</td><td></td><td></td><td></td><td class="r">${m(closing)}</td></tr>
</tbody></table>
<p class="muted">This is a computer generated statement and does not require a signature.</p>`
      return {
        html: docHtml({
          font: this.font, size: this.size, body,
          css: `.top{display:flex;justify-content:space-between;margin-bottom:8px}.bank{font-size:18px;font-weight:bold;color:#7a2e00}table.info{margin-bottom:10px;font-size:9.5px}table.info td{padding:1px 10px 1px 0}
table.tx th{border-top:1px solid #333;border-bottom:1px solid #333;background:#f6efe9}table.tx tbody td{border-bottom:0.5px solid #e2d6cc;padding-top:3px;padding-bottom:3px}tr.b td{font-weight:bold}`,
        }),
        header: runningHeader(this.font, "Sample Bank | Account No XXXXXXXX1234"),
        footer: footer(this.font, "Sample Bank Ltd. Statement of Account"),
      }
    },
  },
  {
    id: "L4", slug: "single-amount", name: "Single signed amount column", font: "'Courier New', Courier, monospace", size: 9.5, paper: "A4", bank: "Example Bank",
    order: "oldest-first",
    statements: [
      { n: 15, start: "2026-02-01", end: "2026-02-28" },
      { n: 80, start: "2026-03-01", end: "2026-04-30" },
      { n: 160, start: "2026-01-01", end: "2026-03-31" },
    ],
    build(rng, s) {
      const start = D(s.start), end = D(s.end)
      const pay = rng.cents(3000, 4500)
      return buildLedger(rng, {
        id: s.id, start, end, n: s.n, opening: rng.cents(600, 4200), floor: 5000, creditShare: 0.1, region: L4,
        scheduled: [
          { dates: monthlyOn(start, end, 15), make: () => ({ type: "credit", lines: ["Salary Acme Ltd"], cents: pay }) },
          { dates: monthlyOn(start, end, 3), make: () => ({ type: "debit", lines: ["Direct debit Riverside Rentals"], cents: 142000 }) },
        ],
      })
    },
    render(st) {
      const { s, rows, opening, closing } = st
      const tr = rows.map((r) => `<tr><td>${fmtDate.iso(r.date)}</td><td>${descHtml(r.lines)}</td><td class="r">${r.type === "debit" ? "-" : ""}${money(r.cents)}</td><td class="r">${money(r.bal)}</td></tr>`).join("\n")
      const body = `
<div class="bank">EXAMPLE BANK</div>
<div>Statement for: Jane Example</div><div>Account: ****-****-7032 (Everyday account)</div><div>Period: ${fmtDate.iso(D(s.start))} to ${fmtDate.iso(D(s.end))}</div>
<table class="sum"><tr><td>Opening balance</td><td class="r">${money(opening)}</td></tr><tr><td>Money in</td><td class="r">${money(sum(rows, "credit"))}</td></tr><tr><td>Money out</td><td class="r">-${money(sum(rows, "debit"))}</td></tr><tr><td>Closing balance</td><td class="r">${money(closing)}</td></tr></table>
<table class="tx">${cols([86, 370, 120, 128])}
<thead><tr><th>Date</th><th>Description</th><th class="r">Amount</th><th class="r">Balance</th></tr></thead>
<tbody>
${tr}
</tbody></table>`
      return {
        html: docHtml({
          font: this.font, size: this.size, body,
          css: `.bank{font-size:16px;font-weight:bold;letter-spacing:2px;margin-bottom:6px}table.sum{margin:10px 0 12px;border:1px solid #444}table.sum td{padding:2px 14px}
table.tx thead th{border-top:1px dashed #444;border-bottom:1px dashed #444}`,
        }),
        header: "<div></div>",
        footer: footer("Courier New, monospace", "Example Bank account statement"),
      }
    },
  },
  {
    id: "L5", slug: "cr-dr-newest-first", name: "Cr/Dr suffixes, newest first", font: "Georgia, serif", size: 10, paper: "A4", bank: "Sample Bank",
    order: "newest-first",
    statements: [
      { n: 20, start: "2026-01-01", end: "2026-01-31" },
      { n: 62, start: "2026-02-01", end: "2026-03-31", overdraft: true, note: "account goes overdrawn; negative balances shown with a Dr suffix" },
      { n: 135, start: "2025-10-01", end: "2025-12-31" },
    ],
    build(rng, s) {
      const start = D(s.start), end = D(s.end)
      const scheduled = [
        { dates: monthlyOn(start, end, 25), make: (r) => ({ type: "credit", lines: ["SALARY CREDIT ACME LTD"], cents: r.cents(1800, 2600) }) },
      ]
      if (s.overdraft) {
        scheduled.push({ dates: [start + 2 * DAY], force: true, make: () => ({ type: "debit", lines: ["RENT PAYMENT LANDLORD K ADJEI"], cents: 165000 }) })
      }
      const ledger = buildLedger(rng, {
        id: s.id, start, end, n: s.n, opening: s.overdraft ? 124055 : rng.cents(1500, 6000), floor: s.overdraft ? -150000 : 5000,
        creditShare: 0.1, region: L5, scheduled, firstCheck: 4511,
      })
      if (s.overdraft && !ledger.rows.some((r) => r.bal < 0)) throw new Error(`${s.id}: overdraft statement never went overdrawn`)
      return ledger
    },
    render(st) {
      const { s, rows, opening, closing } = st
      const bal = (c) => `${money(c)} ${c < 0 ? "Dr" : "Cr"}`
      const tr = [...rows].reverse().map((r) => `<tr><td>${fmtDate.ddmmyyyySlash(r.date)}</td><td>${descHtml(r.lines)}</td><td class="r">${money(r.cents)} ${r.type === "debit" ? "Dr" : "Cr"}</td><td class="r">${bal(r.bal)}</td></tr>`).join("\n")
      const body = `
<div class="bank">Sample Bank</div>
<div class="sub">STATEMENT OF ACCOUNT</div>
<table class="info"><tr><td>Account Name</td><td>JANE EXAMPLE</td><td>Period</td><td>${fmtDate.ddmmyyyySlash(D(s.start))} to ${fmtDate.ddmmyyyySlash(D(s.end))}</td></tr>
<tr><td>Account Number</td><td>XXXXXX9081</td><td>Branch</td><td>MAIN STREET</td></tr></table>
<table class="sum"><tr><th>Opening Balance</th><th>Total Debits</th><th>Total Credits</th><th>Closing Balance</th></tr>
<tr><td>${bal(opening)}</td><td>${money(sum(rows, "debit"))}</td><td>${money(sum(rows, "credit"))}</td><td>${bal(closing)}</td></tr></table>
<p class="muted">Transactions are listed with the most recent first.</p>
<table class="tx">${cols([84, 354, 130, 140])}
<thead><tr><th>Date</th><th>Narration</th><th class="r">Amount</th><th class="r">Balance</th></tr></thead>
<tbody>
${tr}
<tr class="b"><td></td><td>BALANCE B/F</td><td></td><td class="r">${bal(opening)}</td></tr>
</tbody></table>`
      return {
        html: docHtml({
          font: this.font, size: this.size, body,
          css: `.bank{font-size:21px;font-style:italic;color:#14532d}.sub{letter-spacing:1px;font-size:11px;margin:2px 0 8px}table.info td{padding:1px 14px 1px 0}table.sum{border-collapse:collapse;margin:10px 0 4px}table.sum th,table.sum td{border:1px solid #9ab;padding:3px 10px;text-align:right}
table.tx thead th{background:#14532d;color:#fff}table.tx tbody tr:nth-child(even) td{background:#f1f6f2}tr.b td{font-weight:bold}`,
        }),
        header: runningHeader(this.font, "Sample Bank | JANE EXAMPLE | XXXXXX9081"),
        footer: footer(this.font, "Sample Bank. Please report any discrepancy within 15 days."),
      }
    },
  },
  {
    id: "L6", slug: "european-format", name: "European number format", font: "Helvetica, Arial, sans-serif", size: 10, paper: "A4", bank: "Example Savings Bank",
    order: "oldest-first",
    statements: [
      { n: 17, start: "2026-01-01", end: "2026-01-31" },
      { n: 70, start: "2026-02-01", end: "2026-03-31" },
      { n: 155, start: "2026-04-01", end: "2026-06-30" },
    ],
    build(rng, s) {
      const start = D(s.start), end = D(s.end)
      const pay = rng.cents(2800, 3900)
      return buildLedger(rng, {
        id: s.id, start, end, n: s.n, opening: rng.cents(900, 5200), floor: 5000, creditShare: 0.1, region: L6,
        scheduled: [
          { dates: monthlyOn(start, end, 28), make: () => ({ type: "credit", lines: ["Salary Acme GmbH"], cents: pay }) },
          { dates: monthlyOn(start, end, 1), make: () => ({ type: "debit", lines: ["Standing order Rent Hausverwaltung Klein"], cents: 98000 }) },
        ],
      })
    },
    render(st) {
      const { s, rows, opening, closing } = st
      const m = (c) => money(c, { thou: ".", dec: "," })
      const tr = rows.map((r) => `<tr><td>${fmtDate.ddmmyyyyDot(r.date)}</td><td>${descHtml(r.lines)}</td><td class="r">${r.type === "debit" ? m(r.cents) : ""}</td><td class="r">${r.type === "credit" ? m(r.cents) : ""}</td><td class="r">${m(r.bal)}</td></tr>`).join("\n")
      const body = `
<div class="top"><div class="bank">Example Savings Bank</div><div class="r">Account statement no. ${parts(D(s.start)).m}/${parts(D(s.start)).y}</div></div>
<div class="grid"><div>Jane Example<br>Beispielstraße 7<br>12345 Musterstadt</div>
<div>Account number: ****4912<br>Statement period: ${fmtDate.ddmmyyyyDot(D(s.start))} to ${fmtDate.ddmmyyyyDot(D(s.end))}<br>Currency: EUR</div></div>
<table class="tx">${cols([78, 328, 100, 100, 108])}
<thead><tr><th>Date</th><th>Description</th><th class="r">Debit (€)</th><th class="r">Credit (€)</th><th class="r">Balance (€)</th></tr></thead>
<tbody>
<tr class="b"><td>${fmtDate.ddmmyyyyDot(D(s.start))}</td><td>Opening balance</td><td></td><td></td><td class="r">${m(opening)}</td></tr>
${tr}
<tr class="b"><td></td><td>Total</td><td class="r">${m(sum(rows, "debit"))}</td><td class="r">${m(sum(rows, "credit"))}</td><td></td></tr>
<tr class="b"><td>${fmtDate.ddmmyyyyDot(D(s.end))}</td><td>Closing balance</td><td></td><td></td><td class="r">${m(closing)}</td></tr>
</tbody></table>`
      return {
        html: docHtml({
          font: this.font, size: this.size, body,
          css: `.top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px}.bank{font-size:18px;font-weight:bold;color:#1e3a8a}.grid{display:flex;justify-content:space-between;margin-bottom:12px;padding:6px 0;border-top:1px solid #1e3a8a;border-bottom:1px solid #1e3a8a}
table.tx thead th{border-bottom:1px solid #1e3a8a}tr.b td{font-weight:bold;border-top:0.5px solid #999}`,
        }),
        header: "<div></div>",
        footer: footer(this.font, "Example Savings Bank. Account statement"),
      }
    },
  },
  {
    id: "L7", slug: "credit-card", name: "Credit card, no balance column", font: "Arial, sans-serif", size: 10.5, paper: "Letter", bank: "Sample Bank",
    order: "oldest-first",
    statements: [
      { n: 24, start: "2026-01-09", end: "2026-02-08", payments: "minus", note: "payments and refunds shown as negative amounts" },
      { n: 48, start: "2025-12-09", end: "2026-01-08", payments: "CR", note: "payments and refunds shown with a CR suffix; statement period crosses a year end" },
      { n: 110, start: "2026-02-09", end: "2026-03-08", payments: "minus", note: "payments and refunds shown as negative amounts" },
    ],
    build(rng, s) {
      return buildCard(rng, { id: s.id, start: D(s.start), end: D(s.end), n: s.n, prevLo: 450, prevHi: 2600 })
    },
    render(st) {
      const { s, rows, opening, closing } = st
      const amt = (r) => (r.type === "credit" ? (s.payments === "CR" ? `${money(r.cents)} CR` : `-${money(r.cents)}`) : money(r.cents))
      const credits = sum(rows, "credit"), debits = sum(rows, "debit")
      const neg = (c) => (s.payments === "CR" ? `${money(c)} CR` : `-${money(c)}`)
      const tr = rows.map((r) => `<tr><td>${fmtDate.monDD(r.date)}</td><td>${descHtml(r.lines)}</td><td class="r">${amt(r)}</td></tr>`).join("\n")
      const due = D(s.end) + 25 * DAY
      const body = `
<div class="top"><div><div class="bank">Sample Bank</div><div class="muted">Card Services</div></div><div class="r"><b>Sample Rewards Card</b><br>Account number ending in 7731<br>Jane Example</div></div>
<div class="period">Statement period: ${fmtDate.long(D(s.start))} to ${fmtDate.long(D(s.end))}</div>
<div class="boxes"><table class="sum">
<tr><td>Previous balance</td><td class="r">$${money(opening)}</td></tr>
<tr><td>Payments and credits</td><td class="r">${neg(credits)}</td></tr>
<tr><td>Purchases and fees</td><td class="r">+${money(debits)}</td></tr>
<tr><td><b>New balance</b></td><td class="r"><b>$${money(closing)}</b></td></tr></table>
<table class="sum"><tr><td>Payment due date</td><td class="r">${fmtDate.long(due)}</td></tr><tr><td>Minimum payment due</td><td class="r">$${money(Math.max(3500, Math.round(closing * 0.02)))}</td></tr><tr><td>Credit limit</td><td class="r">$${money(CREDIT_LIMIT)}</td></tr><tr><td>Available credit</td><td class="r">$${money(CREDIT_LIMIT - closing)}</td></tr></table></div>
<h3>Transactions</h3>
<table class="tx">${cols([72, 504, 160])}
<thead><tr><th>Date</th><th>Description</th><th class="r">Amount</th></tr></thead>
<tbody>
${tr}
<tr class="t"><td></td><td>Total payments and credits</td><td class="r">${neg(credits)}</td></tr>
<tr class="t"><td></td><td>Total purchases and fees</td><td class="r">${money(debits)}</td></tr>
</tbody></table>`
      return {
        html: docHtml({
          font: this.font, size: this.size, body,
          css: `.top{display:flex;justify-content:space-between;margin-bottom:8px}.bank{font-size:20px;font-weight:bold;color:#4c1d95}.period{border-top:2px solid #4c1d95;padding-top:5px;margin-bottom:8px}
.boxes{display:flex;gap:30px;margin-bottom:6px}table.sum{border:1px solid #bbb}table.sum td{padding:2px 10px}h3{font-size:12px;color:#4c1d95;margin:10px 0 4px}
table.tx thead th{border-bottom:1.5px solid #4c1d95}table.tx tbody td{border-bottom:0.5px solid #e4e4e4}tr.t td{font-weight:bold}`,
        }),
        header: runningHeader(this.font, "Sample Rewards Card | Jane Example | ending 7731"),
        footer: footer(this.font, "Sample Bank Card Services"),
      }
    },
  },
]

// ---------------------------------------------------------------- truth

function truthFor(layout, s, ledger, pages, fonts) {
  const chrono = ledger.rows.map((r) => ({
    date: fmtDate.iso(r.date),
    description: r.lines.join(" ").replace(/\s+/g, " ").trim(),
    debit: r.type === "debit" ? num(r.cents) : null,
    credit: r.type === "credit" ? num(r.cents) : null,
    balance: num(r.bal),
  }))
  // reconcile check; a credit card balance is money owed, so purchases raise it
  const owed = layout.id === "L7" ? -1 : 1
  let bal = ledger.opening
  for (const r of ledger.rows) {
    bal += owed * (r.type === "credit" ? r.cents : -r.cents)
    if (r.bal != null && r.bal !== bal) throw new Error(`${s.id}: balance does not reconcile`)
  }
  if (bal !== ledger.closing) throw new Error(`${s.id}: closing balance does not reconcile`)
  const transactions = layout.order === "newest-first" ? [...chrono].reverse() : chrono
  return {
    id: s.id,
    layout: layout.id,
    layoutName: layout.name,
    synthetic: true,
    bank: layout.bank,
    accountHolder: "Jane Example",
    statementPeriod: { start: s.start, end: s.end },
    pages,
    paper: layout.paper,
    fontRequested: layout.font,
    fontsUsed: fonts,
    notes: s.note || null,
    order: layout.order,
    openingBalance: num(ledger.opening),
    closingBalance: num(ledger.closing),
    balanceKind: layout.id === "L7" ? "amount owed on the card (previous balance and new balance)" : "account balance",
    transactionCount: transactions.length,
    transactions,
  }
}

// ---------------------------------------------------------------- main

async function platformFonts(page) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send("DOM.enable")
  await cdp.send("CSS.enable")
  const { root } = await cdp.send("DOM.getDocument", { depth: -1 })
  const { nodeIds } = await cdp.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: "table.tx td" })
  const totals = {}
  for (const nodeId of nodeIds) {
    const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId })
    for (const f of fonts) totals[f.familyName] = (totals[f.familyName] || 0) + f.glyphCount
  }
  await cdp.detach()
  return Object.entries(totals).sort((a, b) => b[1] - a[1]).map(([family, glyphs]) => ({ family, glyphs }))
}

function pinPdfDates(buf) {
  let s = buf.toString("latin1")
  const before = s
  s = s.replace(/\/(CreationDate|ModDate) \(D:[^)]*\)/g, (match, key) => {
    const fixed = `/${key} (${FIXED_PDF_DATE})`
    if (fixed.length !== match.length) throw new Error("PDF date stamp has an unexpected length")
    return fixed
  })
  if (s === before && /CreationDate/.test(s)) throw new Error("PDF date stamps not found")
  return Buffer.from(s, "latin1")
}

const countPages = (buf) => (buf.toString("latin1").match(/\/Type\s*\/Page(?![a-zA-Z])/g) || []).length

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true })
  for (const f of fs.readdirSync(OUT_DIR)) if (/\.(pdf|json)$/.test(f)) fs.unlinkSync(path.join(OUT_DIR, f))
  const browser = await chromium.launch()
  const page = await browser.newPage()
  await page.emulateMedia({ media: "print" })
  const index = []
  for (const layout of LAYOUTS) {
    layout.statements.forEach((s, i) => { s.id = `${layout.id.toLowerCase()}-${layout.slug}-${i + 1}` })
    for (const s of layout.statements) {
      const rng = makeRng(seedFor(s.id))
      const ledger = layout.build(rng, s)
      const { html, header, footer: foot } = layout.render({ s, ...ledger })
      await page.setContent(html, { waitUntil: "load" })
      const overflow = await page.evaluate(() =>
        [...document.querySelectorAll("table.tx td, table.tx th")].filter((c) => c.scrollWidth > c.clientWidth + 0.5).map((c) => c.textContent.slice(0, 60)))
      if (overflow.length) throw new Error(`${s.id}: ${overflow.length} cells overflow, e.g. ${JSON.stringify(overflow.slice(0, 3))}`)
      const fonts = await platformFonts(page)
      let pdf = await page.pdf({
        format: layout.paper, printBackground: true, displayHeaderFooter: true,
        headerTemplate: header, footerTemplate: foot,
        margin: { top: "44px", bottom: "52px", left: "40px", right: "40px" },
      })
      pdf = pinPdfDates(pdf)
      const pages = countPages(pdf)
      const truth = truthFor(layout, s, ledger, pages, fonts)
      fs.writeFileSync(path.join(OUT_DIR, `${s.id}.pdf`), pdf)
      fs.writeFileSync(path.join(OUT_DIR, `${s.id}.json`), JSON.stringify(truth, null, 2) + "\n")
      const sha256 = crypto.createHash("sha256").update(pdf).digest("hex")
      index.push({ id: s.id, layout: layout.id, transactions: truth.transactionCount, pages, bytes: pdf.length, sha256, fonts: fonts.map((f) => f.family).join(", ") })
      console.log(`${s.id.padEnd(34)} ${String(truth.transactionCount).padStart(4)} txns  ${pages} pages  ${(pdf.length / 1024).toFixed(1)} KB  ${fonts.map((f) => f.family).join(", ")}`)
    }
  }
  const meta = {
    generatedBy: "generate.mjs",
    seed: SEED,
    playwright: JSON.parse(fs.readFileSync(path.join(HERE, "../../node_modules/playwright/package.json"), "utf8")).version,
    chromium: browser.version(),
    node: process.version,
    totalBytes: index.reduce((s, x) => s + x.bytes, 0),
    statements: index,
  }
  fs.writeFileSync(path.join(OUT_DIR, "index.json"), JSON.stringify(meta, null, 2) + "\n")
  console.log(`total ${(meta.totalBytes / 1024).toFixed(1)} KB in ${index.length} PDFs`)
  await browser.close()
}

main().catch((e) => { console.error(e); process.exit(1) })

// Bank statement parser for the free in-browser converter (/tools/bank-statement-converter).
// Input: positioned text items from pdf.js (one per text run). Output: transactions with dates,
// descriptions, money out (debit), money in (credit) and running balance, plus a row-by-row
// balance check. Pure TypeScript with no DOM access, so the test harness runs the same code.

export interface StatementItem {
  str: string
  x: number
  y: number // distance from the top of the page down to the baseline, in PDF units
  w: number
  h: number
  page: number
}

export interface ParsedTransaction {
  date: string // ISO yyyy-mm-dd when the year is known, otherwise the date as printed
  dateRaw: string
  description: string
  debit: number | null // money out, positive
  credit: number | null // money in, positive
  balance: number | null
  page: number
  balanceOk: boolean | null // null when the row could not be checked
}

export interface ParseResult {
  transactions: ParsedTransaction[]
  openingBalance: number | null
  closingBalance: number | null
  order: "oldest-first" | "newest-first"
  dateOrder: "dmy" | "mdy" | null
  decimalComma: boolean
  columns: string[]
  balanceCheck: { checked: number; passed: number; closingMatches: boolean | null }
  warnings: string[]
  textItems: number
}

type ColType = "date" | "valuedate" | "description" | "ref" | "debit" | "credit" | "amount" | "balance"

interface Cell {
  text: string
  x0: number
  x1: number
  h: number
}

interface Line {
  page: number
  y: number
  h: number
  cells: Cell[]
  text: string
}

interface Column {
  type: ColType
  x0: number
  x1: number
  cx: number
}

interface Money {
  value: number // always positive
  negative: boolean // minus sign, parentheses or trailing minus
  suffix: "cr" | "dr" | null
}

interface DateTok {
  kind: "ymd" | "num" | "mon"
  a: number // day for mon, first number for num, year for ymd
  b: number // month for mon and ymd, second number for num
  c: number | null // year for num and mon, day for ymd
  raw: string
}

// ---------------------------------------------------------------- lines and cells

function median(xs: number[]) {
  if (!xs.length) return 0
  const s = [...xs].sort((p, q) => p - q)
  return s[Math.floor(s.length / 2)]
}

function buildLines(items: StatementItem[]): Line[] {
  const byPage = new Map<number, StatementItem[]>()
  for (const it of items) {
    if (!it.str || !it.str.trim()) continue
    if (!byPage.has(it.page)) byPage.set(it.page, [])
    byPage.get(it.page)!.push(it)
  }
  const lines: Line[] = []
  for (const page of [...byPage.keys()].sort((a, b) => a - b)) {
    const its = byPage.get(page)!.sort((a, b) => a.y - b.y || a.x - b.x)
    const hMed = median(its.map((i) => i.h).filter((h) => h > 0)) || 10
    const tol = Math.max(1.5, hMed * 0.4)
    let cur: StatementItem[] = []
    let curY = -Infinity
    const flush = () => {
      if (cur.length) lines.push(makeLine(page, cur))
      cur = []
    }
    for (const it of its) {
      if (cur.length && Math.abs(it.y - curY) > tol) flush()
      if (!cur.length) curY = it.y
      cur.push(it)
    }
    flush()
  }
  return lines
}

function makeLine(page: number, its: StatementItem[]): Line {
  const sorted = [...its].sort((a, b) => a.x - b.x)
  const cells: Cell[] = []
  let cur: Cell | null = null
  let lastCharW = 0
  for (const it of sorted) {
    const text = it.str.replace(/\s+/g, " ")
    const len = Math.max(1, it.str.length)
    const charW = it.w > 0 ? it.w / len : it.h * 0.5
    if (cur) {
      const gap = it.x - cur.x1
      const unit = Math.max(lastCharW, charW, 0.5)
      if (gap <= unit * 1.6) {
        cur.text += (gap > unit * 0.2 && !cur.text.endsWith(" ") && !text.startsWith(" ") ? " " : "") + text
        cur.x1 = Math.max(cur.x1, it.x + it.w)
        cur.h = Math.max(cur.h, it.h)
        lastCharW = charW
        continue
      }
      cells.push(cur)
    }
    cur = { text, x0: it.x, x1: it.x + it.w, h: it.h }
    lastCharW = charW
  }
  if (cur) cells.push(cur)
  for (const c of cells) c.text = c.text.trim()
  const kept = cells.filter((c) => c.text)
  return {
    page,
    y: median(its.map((i) => i.y)),
    h: Math.max(...its.map((i) => i.h), 1),
    cells: kept,
    text: kept.map((c) => c.text).join(" "),
  }
}

// ---------------------------------------------------------------- money

const CURRENCY = String.raw`(?:[$£€₹¥]|Rs\.?|INR|USD|EUR|GBP|AUD|CAD)`

function moneyRegex(decimalComma: boolean) {
  const num = decimalComma ? String.raw`\d{1,3}(?:[.\s' ]\d{3})*|\d+` : String.raw`\d{1,3}(?:[,\s' ]\d{2,3})*|\d+`
  const dec = decimalComma ? "," : "\\."
  return new RegExp(
    String.raw`^([-+(]?)\s*${CURRENCY}?\s*([-+]?)\s*(${num})${dec}(\d{2})\s*(\)?)\s*(-?)\s*(cr|dr)?\.?\s*$`,
    "i",
  )
}

function parseMoney(text: string, decimalComma: boolean): Money | null {
  const m = moneyRegex(decimalComma).exec(text.trim())
  if (!m) return null
  const [, pre, pre2, intPart, dec, close, trail, suf] = m
  const digits = intPart.replace(/[^\d]/g, "")
  const value = Number(`${digits}.${dec}`)
  if (!Number.isFinite(value)) return null
  const negative = pre === "-" || pre2 === "-" || (pre === "(" && close === ")") || trail === "-"
  return { value, negative, suffix: suf ? (suf.toLowerCase() as "cr" | "dr") : null }
}

function signedBalance(m: Money): number {
  return m.negative || m.suffix === "dr" ? -m.value : m.value
}

// ---------------------------------------------------------------- dates

const MONTHS: Record<string, number> = {
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4, may: 5, jun: 6, june: 6,
  jul: 7, july: 7, aug: 8, august: 8, sep: 9, sept: 9, september: 9, oct: 10, october: 10, nov: 11,
  november: 11, dec: 12, december: 12,
}

function year4(y: number | null) {
  if (y === null) return null
  return y < 100 ? 2000 + y : y
}

// Parses a date at the start of the text. Returns the token and the rest of the text.
function parseDatePrefix(text: string): { tok: DateTok; rest: string } | null {
  const t = text.trim()
  let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?=\s|$)/.exec(t)
  if (m) return done({ kind: "ymd", a: +m[1], b: +m[2], c: +m[3], raw: m[0] }, t, m[0])
  m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})(?=\s|$)/.exec(t)
  if (m) return done({ kind: "num", a: +m[1], b: +m[2], c: +m[3], raw: m[0] }, t, m[0])
  m = /^(\d{1,2})[/-](\d{1,2})(?=\s|$)/.exec(t)
  if (m) return done({ kind: "num", a: +m[1], b: +m[2], c: null, raw: m[0] }, t, m[0])
  m = /^(\d{1,2})(?:st|nd|rd|th)?[\s-]+([A-Za-z]{3,9})\.?(?:,?[\s-]+(\d{4}|\d{2}))?(?=\s|$)/.exec(t)
  if (m && MONTHS[m[2].toLowerCase()]) {
    return done({ kind: "mon", a: +m[1], b: MONTHS[m[2].toLowerCase()], c: m[3] ? +m[3] : null, raw: m[0] }, t, m[0])
  }
  m = /^([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?(?=\s|$|,)/.exec(t)
  if (m && MONTHS[m[1].toLowerCase()]) {
    return done({ kind: "mon", a: +m[2], b: MONTHS[m[1].toLowerCase()], c: m[3] ? +m[3] : null, raw: m[0] }, t, m[0])
  }
  return null
}

function done(tok: DateTok, t: string, matched: string) {
  if (tok.kind === "mon" && (tok.a < 1 || tok.a > 31)) return null
  if (tok.kind === "ymd" && (tok.b < 1 || tok.b > 12 || tok.c! < 1 || tok.c! > 31)) return null
  if (tok.kind === "num" && (tok.a < 1 || tok.b < 1 || tok.a > 31 || tok.b > 31 || (tok.a > 12 && tok.b > 12))) return null
  return { tok, rest: t.slice(matched.length).trim() }
}

function dayMonthYear(tok: DateTok, dateOrder: "dmy" | "mdy" | null): { d: number; m: number; y: number | null } {
  if (tok.kind === "ymd") return { d: tok.c!, m: tok.b, y: tok.a }
  if (tok.kind === "mon") return { d: tok.a, m: tok.b, y: year4(tok.c) }
  return dateOrder === "mdy" ? { d: tok.b, m: tok.a, y: year4(tok.c) } : { d: tok.a, m: tok.b, y: year4(tok.c) }
}

function iso(y: number, m: number, d: number) {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`
}

// ---------------------------------------------------------------- headers

function classifyHeader(text: string): ColType | null {
  const t = text.toLowerCase().replace(/\s+/g, " ").trim()
  if (!t || t.length > 40) return null
  if (/balance/.test(t)) return "balance"
  if (/value\s*d(a)?te?|value\s*dt/.test(t)) return "valuedate"
  if (/\bdate\b|^dt\.?$/.test(t)) return "date"
  if (/(ref|cheque|chq|check)\.?\s*(no|number|#)|^ref(erence)?\.?$|^cheque|^chq/.test(t)) return "ref"
  if (/details|description|particulars|narration|narrative|remarks|memo|payee|merchant|transaction/.test(t)) return "description"
  if (/amount/.test(t)) return "amount"
  if (/debit|withdraw|paid out|money out|^dr\.?$|^out$|payments? out/.test(t)) return "debit"
  if (/credit|deposit|paid in|money in|^cr\.?$|^in$|receipts?/.test(t)) return "credit"
  return null
}

function headerColumns(line: Line): Column[] | null {
  const cols: Column[] = []
  for (const c of line.cells) {
    const type = classifyHeader(c.text)
    if (!type) continue
    cols.push({ type, x0: c.x0, x1: c.x1, cx: (c.x0 + c.x1) / 2 })
  }
  const types = new Set(cols.map((c) => c.type))
  const hasMoney = ["debit", "credit", "amount", "balance"].some((t) => types.has(t as ColType))
  if (cols.length < 3 || !types.has("date") || !hasMoney) return null
  if (!types.has("description")) {
    // Description column with an unusual name: the widest unclassified cell between date and money columns
    const other = line.cells.filter((c) => !classifyHeader(c.text))
    if (other.length) {
      const c = other[0]
      cols.push({ type: "description", x0: c.x0, x1: c.x1, cx: (c.x0 + c.x1) / 2 })
    }
  }
  return cols.sort((a, b) => a.x0 - b.x0)
}

const MONEY_COLS: ColType[] = ["debit", "credit", "amount", "balance"]

function firstMoneyIn(cells: Cell[] | undefined, decimalComma: boolean): Money | null {
  for (const c of cells || []) {
    const m = parseMoney(c.text, decimalComma)
    if (m) return m
  }
  return null
}

// Assigns each cell of a line to a header column
function assign(line: Line, cols: Column[], decimalComma: boolean): Map<ColType, Cell[]> {
  const out = new Map<ColType, Cell[]>()
  const push = (t: ColType, c: Cell) => {
    if (!out.has(t)) out.set(t, [])
    out.get(t)!.push(c)
  }
  const moneyCols = cols.filter((c) => MONEY_COLS.includes(c.type))
  const firstMoneyX = moneyCols.length ? Math.min(...moneyCols.map((c) => c.x0)) : Infinity
  for (const cell of line.cells) {
    const cx = (cell.x0 + cell.x1) / 2
    const money = parseMoney(cell.text, decimalComma)
    if (money && moneyCols.length && cell.x1 > firstMoneyX - 4) {
      // Amounts are usually right-aligned: take the rightmost money column that starts left of the
      // amount's right edge. Fall back to the nearest column.
      const sorted = [...moneyCols].sort((p, q) => p.x0 - q.x0)
      let best: Column | null = null
      for (const col of sorted) if (col.x0 < cell.x1 - 2) best = col
      if (!best) {
        let bestScore = Infinity
        for (const col of sorted) {
          const score = Math.min(Math.abs(cell.x1 - col.x1), Math.abs(cx - col.cx))
          if (score < bestScore) {
            bestScore = score
            best = col
          }
        }
      }
      push(best!.type, cell)
      continue
    }
    // Text: the column whose band contains the cell's left edge or centre
    let best = cols[0]
    let bestDist = Infinity
    for (let i = 0; i < cols.length; i++) {
      const col = cols[i]
      const left = i === 0 ? -Infinity : (cols[i - 1].x1 + col.x0) / 2
      const right = i === cols.length - 1 ? Infinity : (col.x1 + cols[i + 1].x0) / 2
      if (cell.x0 + 1 >= left && cell.x0 < right) {
        best = col
        bestDist = 0
        break
      }
      const d = Math.abs(cx - col.cx)
      if (d < bestDist) {
        bestDist = d
        best = col
      }
    }
    push(best.type, cell)
  }
  return out
}

// ---------------------------------------------------------------- special lines

const OPENING = /(opening|beginning|previous|starting|start|old)\s+balance|balance\s+(brought|b\/f|forward)|brought\s+forward|\bb\/f\b/i
const CLOSING = /(closing|ending|new|final|end)\s+balance|balance\s+carried|carried\s+forward|\bc\/f\b/i
const NOISE = /^(page\s+\d+(\s+of\s+\d+)?|continued|\(?continued\)?|.*\bpage\s+\d+\s+of\s+\d+\b.*)$/i
const TOTALS = /^(total|totals|sub\s*total|grand\s+total)\b/i

// The value that belongs to a balance label. Summary boxes print it right after the label
// ("New balance $3,595.75  Available credit $11,404.25") or underneath it, in the next line.
function labelledMoney(line: Line, re: RegExp, next: Line | undefined, decimalComma: boolean): Money | null {
  const i = line.cells.findIndex((c) => re.test(c.text))
  if (i < 0) return null
  const label = line.cells[i]
  const m = re.exec(label.text)
  if (m) {
    const after = label.text.slice(m.index + m[0].length).replace(/^[\s:=]+/, "")
    const v = after ? parseMoney(after, decimalComma) : null
    if (v) return v
  }
  for (let j = i + 1; j < line.cells.length; j++) {
    const t = line.cells[j].text
    const v = parseMoney(t, decimalComma)
    if (v) return v
    if (/[a-z]{3,}/i.test(t)) break
  }
  if (next && next.page === line.page && next.y - line.y < Math.max(line.h, next.h) * 3) {
    const cx = (label.x0 + label.x1) / 2
    let best: Money | null = null
    let bestD = Infinity
    for (const c of next.cells) {
      const v = parseMoney(c.text, decimalComma)
      if (!v) continue
      const overlap = Math.min(c.x1, label.x1) - Math.max(c.x0, label.x0)
      const d = overlap > 0 ? 0 : Math.abs((c.x0 + c.x1) / 2 - cx)
      if (d < bestD) {
        bestD = d
        best = v
      }
    }
    if (best && bestD < Math.max(label.x1 - label.x0, 40)) return best
  }
  return null
}

// ---------------------------------------------------------------- main

interface Draft {
  dateTok: DateTok | null
  dateRaw: string
  desc: string[]
  debit: Money | null
  credit: Money | null
  amount: Money | null
  balance: Money | null
  page: number
  lastY: number
  lineH: number
}

export function parseStatement(items: StatementItem[]): ParseResult {
  const warnings: string[] = []
  const lines = buildLines(items)
  const allCells = lines.flatMap((l) => l.cells.map((c) => c.text))

  // Decimal separator for the document
  let dot = 0
  let comma = 0
  for (const t of allCells) {
    if (parseMoney(t, false)) dot++
    if (parseMoney(t, true)) comma++
  }
  const decimalComma = comma > dot

  // Header lines per page
  const headerAt = new Map<number, { y: number; cols: Column[] }>()
  for (const line of lines) {
    if (headerAt.has(line.page)) continue
    const cols = headerColumns(line)
    if (cols) headerAt.set(line.page, { y: line.y, cols })
  }
  const anyHeader = headerAt.size > 0
  const isHeaderLine = (l: Line) => !!headerColumns(l)

  // Date order (day first or month first) from every date-like token at the start of a line or cell
  let dayFirst = 0
  let monthFirst = 0
  for (const t of allCells) {
    if (parseMoney(t, decimalComma)) continue
    const p = parseDatePrefix(t)
    if (!p || p.tok.kind !== "num") continue
    if (p.tok.a > 12) dayFirst++
    if (p.tok.b > 12) monthFirst++
  }
  const usesDollar = /\$/.test(allCells.join(" "))
  const dateOrder: "dmy" | "mdy" | null = dayFirst > monthFirst ? "dmy" : monthFirst > dayFirst ? "mdy" : usesDollar ? "mdy" : "dmy"

  let openingBalance: number | null = null
  let closingBalance: number | null = null
  const drafts: Draft[] = []
  let cols: Column[] | null = null
  let lastPage = -1
  let lastDateTok: DateTok | null = null
  let lastDateRaw = ""
  const contextText: string[] = []

  for (let li = 0; li < lines.length; li++) {
    const line = lines[li]
    if (line.page !== lastPage) {
      lastPage = line.page
      const h = headerAt.get(line.page)
      if (h) cols = h.cols
    }
    const header = headerAt.get(line.page)
    const beforeHeader = header ? line.y < header.y - 0.5 : !cols && anyHeader
    if (isHeaderLine(line)) continue

    const text = line.text
    const lastMoney = [...line.cells].reverse().map((c) => parseMoney(c.text, decimalComma)).find(Boolean) || null

    // Opening and closing balance lines are never transactions. Inside the table the figure is
    // the one in the balance column; in a summary box it is the one next to or under the label.
    const isOpening = OPENING.test(text)
    const isClosing = CLOSING.test(text)
    if (isOpening || isClosing) {
      const inTable = !beforeHeader && cols ? firstMoneyIn(assign(line, cols, decimalComma).get("balance"), decimalComma) : null
      const next = lines[li + 1]
      if (isOpening) {
        const v = inTable || labelledMoney(line, OPENING, next, decimalComma) || (isClosing ? null : lastMoney)
        if (v && openingBalance === null) openingBalance = signedBalance(v)
        if (!beforeHeader && v && drafts.length === 0) openingBalance = signedBalance(v)
        // A dated "balance brought forward" row sets the date for the undated rows after it
        const p = !beforeHeader && line.cells[0] ? parseDatePrefix(line.cells[0].text) : null
        if (p) {
          lastDateTok = p.tok
          lastDateRaw = p.tok.raw
        }
      }
      if (isClosing) {
        const v = inTable || labelledMoney(line, CLOSING, next, decimalComma) || (isOpening ? null : lastMoney)
        if (v) closingBalance = signedBalance(v)
      }
      continue
    }
    if (beforeHeader) {
      contextText.push(text)
      continue
    }
    if (NOISE.test(text)) continue

    let dateTok: DateTok | null = null
    let dateRaw = ""
    let descParts: string[] = []
    let debit: Money | null = null
    let credit: Money | null = null
    let amount: Money | null = null
    let balance: Money | null = null

    if (cols) {
      const a = assign(line, cols, decimalComma)
      const dateCells = a.get("date") || []
      const descCells = a.get("description") || []
      if (dateCells.length) {
        const p = parseDatePrefix(dateCells[0].text)
        if (p) {
          dateTok = p.tok
          dateRaw = p.tok.raw
          if (p.rest) descParts.push(p.rest)
          for (const c of dateCells.slice(1)) descParts.push(c.text)
        } else {
          for (const c of dateCells) descParts.push(c.text)
        }
      }
      for (const c of descCells) {
        if (!dateTok && descParts.length === 0 && !dateCells.length) {
          const p = parseDatePrefix(c.text)
          if (p && cols.findIndex((k) => k.type === "description") === 0) {
            dateTok = p.tok
            dateRaw = p.tok.raw
            if (p.rest) descParts.push(p.rest)
            continue
          }
        }
        descParts.push(c.text)
      }
      const firstMoney = (t: ColType) => {
        for (const c of a.get(t) || []) {
          const m = parseMoney(c.text, decimalComma)
          if (m) return m
        }
        return null
      }
      debit = firstMoney("debit")
      credit = firstMoney("credit")
      amount = firstMoney("amount")
      balance = firstMoney("balance")
      // A separate "Cr" or "Dr" cell next to an amount
      for (const t of ["amount", "balance"] as ColType[]) {
        const cs = a.get(t) || []
        const tag = cs.find((c) => /^(cr|dr)\.?$/i.test(c.text))
        const m = t === "amount" ? amount : balance
        if (tag && m && !m.suffix) m.suffix = tag.text.toLowerCase().startsWith("c") ? "cr" : "dr"
      }
      const strayTags = line.cells.filter((c) => /^(cr|dr)\.?$/i.test(c.text))
      if (strayTags.length) descParts = descParts.filter((p) => !/^(cr|dr)\.?$/i.test(p))
    } else {
      // No header: date at the start of the line, trailing money cells are amount(s) and balance
      const first = line.cells[0]
      const p = first ? parseDatePrefix(first.text) : null
      const cells = [...line.cells]
      if (p) {
        dateTok = p.tok
        dateRaw = p.tok.raw
        cells.shift()
        if (p.rest) cells.unshift({ ...first, text: p.rest })
        // Skip a second (value) date
        if (cells[0] && parseDatePrefix(cells[0].text)?.rest === "") cells.shift()
      }
      const trailing: Money[] = []
      while (cells.length) {
        const m = parseMoney(cells[cells.length - 1].text, decimalComma)
        if (!m) break
        trailing.unshift(m)
        cells.pop()
      }
      descParts = cells.map((c) => c.text)
      if (trailing.length >= 3) {
        debit = trailing[trailing.length - 3]
        credit = trailing[trailing.length - 2]
        balance = trailing[trailing.length - 1]
        if (debit.value === 0) debit = null
        if (credit.value === 0) credit = null
      } else if (trailing.length === 2) {
        amount = trailing[0]
        balance = trailing[1]
      } else if (trailing.length === 1) {
        amount = trailing[0]
      }
    }

    const hasMoney = !!(debit || credit || amount)
    const descText = descParts.join(" ").replace(/\s+/g, " ").trim()
    const prev = drafts[drafts.length - 1]

    if (!dateTok && TOTALS.test(descText || text)) continue

    if (dateTok) {
      lastDateTok = dateTok
      lastDateRaw = dateRaw
      if (!hasMoney && !balance && !descText) continue
      drafts.push({ dateTok, dateRaw, desc: descText ? [descText] : [], debit, credit, amount, balance, page: line.page, lastY: line.y, lineH: line.h })
      continue
    }

    const near = prev && prev.page === line.page && line.y - prev.lastY < Math.max(prev.lineH, line.h) * 2.6

    if (hasMoney && descText && lastDateTok) {
      // Same-day row with the date left blank
      drafts.push({ dateTok: lastDateTok, dateRaw: lastDateRaw, desc: [descText], debit, credit, amount, balance, page: line.page, lastY: line.y, lineH: line.h })
      continue
    }
    if (hasMoney && !descText && prev && near && !prev.debit && !prev.credit && !prev.amount) {
      prev.debit = debit
      prev.credit = credit
      prev.amount = amount
      prev.balance = prev.balance || balance
      prev.lastY = line.y
      continue
    }
    if (!hasMoney && descText && prev && near) {
      prev.desc.push(descText)
      if (balance && !prev.balance) prev.balance = balance
      prev.lastY = line.y
      continue
    }
    if (!hasMoney && balance && prev && near && !prev.balance) {
      prev.balance = balance
      prev.lastY = line.y
    }
  }

  // ------------------------------------------------------------ years for dates printed without one
  const fullDates: { y: number; m: number }[] = []
  for (const t of contextText.concat(lines.slice(0, 60).map((l) => l.text))) {
    const re = /(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})|(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})|(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})|([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})/g
    let m: RegExpExecArray | null
    while ((m = re.exec(t))) {
      if (m[1]) fullDates.push({ y: +m[1], m: +m[2] })
      else if (m[6]) fullDates.push({ y: +m[6], m: dateOrder === "mdy" ? +m[4] : +m[5] })
      else if (m[9] && MONTHS[m[8].toLowerCase()]) fullDates.push({ y: +m[9], m: MONTHS[m[8].toLowerCase()] })
      else if (m[12] && MONTHS[m[10].toLowerCase()]) fullDates.push({ y: +m[12], m: MONTHS[m[10].toLowerCase()] })
    }
  }
  const valid = fullDates.filter((d) => d.y >= 1990 && d.y <= 2100 && d.m >= 1 && d.m <= 12)
  valid.sort((a, b) => a.y - b.y || a.m - b.m)
  const startD = valid[0] || null
  const endD = valid[valid.length - 1] || null
  const yearFor = (m: number) => {
    if (!startD || !endD) return null
    if (startD.y !== endD.y) return m >= startD.m ? startD.y : endD.y
    return endD.y
  }

  // ------------------------------------------------------------ order (oldest or newest first)
  const isoOf = (d: Draft) => {
    if (!d.dateTok) return ""
    const { d: day, m, y } = dayMonthYear(d.dateTok, dateOrder)
    const yy = y ?? yearFor(m)
    return yy ? iso(yy, m, day) : ""
  }
  const isos = drafts.map(isoOf).filter(Boolean)
  let ascending = 0
  let descending = 0
  for (let i = 1; i < isos.length; i++) {
    if (isos[i] > isos[i - 1]) ascending++
    else if (isos[i] < isos[i - 1]) descending++
  }
  let order: "oldest-first" | "newest-first" = descending > ascending ? "newest-first" : "oldest-first"
  if (ascending === descending) {
    // Fall back to which direction the balances reconcile in
    const fit = (dir: 1 | -1) => {
      let ok = 0
      for (let i = 1; i < drafts.length; i++) {
        const cur = dir === 1 ? drafts[i] : drafts[i - 1]
        const prv = dir === 1 ? drafts[i - 1] : drafts[i]
        if (!cur.balance || !prv.balance) continue
        const delta = signedBalance(cur.balance) - signedBalance(prv.balance)
        const amt = cur.amount?.value ?? (cur.credit?.value ?? 0) - (cur.debit?.value ?? 0)
        if (Math.abs(Math.abs(delta) - Math.abs(amt)) < 0.005) ok++
      }
      return ok
    }
    if (fit(-1) > fit(1)) order = "newest-first"
  }

  // ------------------------------------------------------------ money in and out
  const hasBalanceCol = drafts.some((d) => d.balance)
  const amountRows = drafts.filter((d) => d.amount)
  const anyNegative = amountRows.some((d) => d.amount!.negative)
  const anySuffix = amountRows.some((d) => d.amount!.suffix)
  const chron = order === "oldest-first" ? drafts : [...drafts].reverse()

  const txByDraft = new Map<Draft, { debit: number | null; credit: number | null; balance: number | null }>()
  let prevBal: number | null = order === "oldest-first" ? openingBalance : null
  for (let i = 0; i < chron.length; i++) {
    const d = chron[i]
    const bal = d.balance ? signedBalance(d.balance) : null
    let debit = d.debit ? d.debit.value : null
    let credit = d.credit ? d.credit.value : null
    if (d.debit && d.debit.value === 0) debit = null
    if (d.credit && d.credit.value === 0) credit = null
    if (d.amount) {
      const a = d.amount
      let sign: 1 | -1 | 0 = 0
      if (a.suffix === "cr") sign = 1
      else if (a.suffix === "dr") sign = -1
      else if (a.negative) sign = hasBalanceCol || !anyNegative ? -1 : 1
      // Balance movement decides when it agrees with the amount
      if (bal !== null && prevBal !== null) {
        const delta = Math.round((bal - prevBal) * 100) / 100
        if (Math.abs(Math.abs(delta) - a.value) < 0.005) sign = delta >= 0 ? 1 : -1
      }
      if (sign === 0) {
        // Card statements with no balance column: plain amounts are charges, minus or CR are payments
        if (!hasBalanceCol) sign = a.negative ? 1 : -1
        else sign = anyNegative || anySuffix ? 1 : -1
      }
      if (!hasBalanceCol && a.negative && !a.suffix) sign = 1
      if (sign === 1) credit = a.value
      else debit = a.value
    }
    txByDraft.set(d, { debit, credit, balance: bal })
    if (bal !== null) prevBal = bal
    else if (prevBal !== null) prevBal = Math.round((prevBal + (credit ?? 0) - (debit ?? 0)) * 100) / 100
  }

  // ------------------------------------------------------------ balance check
  let checked = 0
  let passed = 0
  const okByDraft = new Map<Draft, boolean | null>()
  let running: number | null = order === "oldest-first" ? openingBalance : null
  if (order === "newest-first" && openingBalance !== null) running = openingBalance
  for (const d of chron) {
    const t = txByDraft.get(d)!
    if (running !== null) running = Math.round((running + (t.credit ?? 0) - (t.debit ?? 0)) * 100) / 100
    if (t.balance !== null) {
      if (running !== null) {
        checked++
        const ok = Math.abs(running - t.balance) < 0.005
        if (ok) passed++
        okByDraft.set(d, ok)
      } else okByDraft.set(d, null)
      running = t.balance
    } else okByDraft.set(d, null)
  }
  let closingMatches: boolean | null = null
  if (closingBalance !== null && running !== null && hasBalanceCol) closingMatches = Math.abs(running - closingBalance) < 0.005
  if (closingBalance !== null && openingBalance !== null && !hasBalanceCol) {
    const out = drafts.reduce((s, d) => s + (txByDraft.get(d)!.debit ?? 0), 0)
    const inn = drafts.reduce((s, d) => s + (txByDraft.get(d)!.credit ?? 0), 0)
    const asAccount = Math.abs(openingBalance + inn - out - closingBalance) < 0.005
    const asCard = Math.abs(openingBalance + out - inn - closingBalance) < 0.005
    closingMatches = asAccount || asCard
  }

  // ------------------------------------------------------------ output
  const transactions: ParsedTransaction[] = drafts.map((d) => {
    const t = txByDraft.get(d)!
    let date = d.dateRaw
    if (d.dateTok) {
      const { d: day, m, y } = dayMonthYear(d.dateTok, dateOrder)
      const yy = y ?? yearFor(m)
      if (yy && m >= 1 && m <= 12 && day >= 1 && day <= 31) date = iso(yy, m, day)
    }
    return {
      date,
      dateRaw: d.dateRaw,
      description: d.desc.join(" ").replace(/\s+/g, " ").trim(),
      debit: t.debit,
      credit: t.credit,
      balance: t.balance,
      page: d.page,
      balanceOk: okByDraft.get(d) ?? null,
    }
  })

  if (!items.some((i) => i.str.trim())) warnings.push("no-text")
  else if (!transactions.length) warnings.push("no-transactions")
  if (!anyHeader && transactions.length) warnings.push("no-header")
  if (checked && passed < checked) warnings.push("balance-mismatch")

  const usedCols = new Set<string>()
  for (const h of headerAt.values()) for (const c of h.cols) usedCols.add(c.type)

  return {
    transactions,
    openingBalance,
    closingBalance,
    order,
    dateOrder,
    decimalComma,
    columns: [...usedCols],
    balanceCheck: { checked, passed, closingMatches },
    warnings,
    textItems: items.length,
  }
}

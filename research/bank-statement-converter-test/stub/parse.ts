// Deliberately naive stub parser, used only to test score.mjs before the real
// parser exists. It understands ISO and DD/MM/YYYY dates at the start of a line
// and western amounts; the last amount on a line is the balance.
import { groupLines, parseWesternAmount, TextItem } from "./util"

export function parseStatement(items: TextItem[]) {
  const transactions: any[] = []
  for (const line of groupLines(items)) {
    const first = line.cells[0].str.trim()
    let date: string | null = null
    let m = first.match(/^(\d{4})-(\d{2})-(\d{2})$/)
    if (m) date = `${m[1]}-${m[2]}-${m[3]}`
    m = first.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
    if (m) date = `${m[3]}-${m[2]}-${m[1]}`
    if (!date) continue
    const amounts = line.cells.map((c) => parseWesternAmount(c.str)).filter((v): v is number => v !== null)
    if (amounts.length < 2) continue
    const balance = amounts[amounts.length - 1]
    const amount = amounts[amounts.length - 2]
    const description = line.cells.slice(1).filter((c) => parseWesternAmount(c.str) === null).map((c) => c.str.trim()).join(" ")
    transactions.push({ date, dateRaw: first, description, debit: amount < 0 ? -amount : null, credit: amount > 0 ? amount : null, balance, page: line.page, balanceOk: null })
  }
  return { transactions, openingBalance: null, closingBalance: null, order: "oldest-first", balanceCheck: { checked: 0, passed: 0 }, warnings: ["stub parser"] }
}

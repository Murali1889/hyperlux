// CSV, tab-separated and Excel (.xlsx) output for the bank statement converter. Pure functions:
// the component zips the xlsx parts with JSZip in the browser.
import type { ParsedTransaction } from "./parse"

const HEADERS = ["Date", "Description", "Money out", "Money in", "Amount", "Balance", "Balance check", "Page"]

function amount(t: ParsedTransaction) {
  if (t.debit === null && t.credit === null) return null
  return Math.round(((t.credit ?? 0) - (t.debit ?? 0)) * 100) / 100
}

function check(t: ParsedTransaction) {
  return t.balanceOk === null ? "" : t.balanceOk ? "OK" : "Does not match"
}

// Stops spreadsheet apps from treating a description as a formula
function safeText(s: string) {
  return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s
}

function num(n: number | null) {
  return n === null ? "" : n.toFixed(2)
}

function rows(txs: ParsedTransaction[]) {
  return txs.map((t) => [t.date, safeText(t.description), num(t.debit), num(t.credit), num(amount(t)), num(t.balance), check(t), String(t.page)])
}

export function toCsv(txs: ParsedTransaction[]) {
  const esc = (v: string) => (/[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)
  return [HEADERS, ...rows(txs)].map((r) => r.map(esc).join(",")).join("\r\n") + "\r\n"
}

export function toTsv(txs: ParsedTransaction[]) {
  return [HEADERS, ...rows(txs)].map((r) => r.map((v) => v.replace(/[\t\r\n]+/g, " ")).join("\t")).join("\n")
}

function xml(s: string) {
  return s
    .replace(/[^\u0009\u000A\u000D -퟿-�\u{10000}-\u{10FFFF}]/gu, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function colName(i: number) {
  let s = ""
  let n = i + 1
  while (n > 0) {
    const m = (n - 1) % 26
    s = String.fromCharCode(65 + m) + s
    n = Math.floor((n - 1) / 26)
  }
  return s
}

function excelSerial(isoDate: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate)
  if (!m) return null
  const ms = Date.UTC(+m[1], +m[2] - 1, +m[3])
  return ms / 86400000 + 25569
}

// Style ids in styles.xml: 0 default, 1 number with 2 decimals, 2 date, 3 bold header
export function toXlsxParts(txs: ParsedTransaction[]): Record<string, string> {
  const str = (ref: string, v: string, s = 0) =>
    v === "" ? "" : `<c r="${ref}" t="inlineStr"${s ? ` s="${s}"` : ""}><is><t xml:space="preserve">${xml(v)}</t></is></c>`
  const numCell = (ref: string, v: number | null, s: number) => (v === null ? "" : `<c r="${ref}" s="${s}"><v>${v}</v></c>`)
  const sheetRows: string[] = []
  sheetRows.push(`<row r="1">${HEADERS.map((h, i) => str(`${colName(i)}1`, h, 3)).join("")}</row>`)
  txs.forEach((t, i) => {
    const r = i + 2
    const serial = excelSerial(t.date)
    const cells = [
      serial !== null ? numCell(`A${r}`, serial, 2) : str(`A${r}`, t.date),
      str(`B${r}`, t.description),
      numCell(`C${r}`, t.debit, 1),
      numCell(`D${r}`, t.credit, 1),
      numCell(`E${r}`, amount(t), 1),
      numCell(`F${r}`, t.balance, 1),
      str(`G${r}`, check(t)),
      numCell(`H${r}`, t.page, 0),
    ]
    sheetRows.push(`<row r="${r}">${cells.join("")}</row>`)
  })
  const widths = [12, 60, 14, 14, 14, 16, 16, 6]
  const sheet =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>` +
    `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols>` +
    `<sheetData>${sheetRows.join("")}</sheetData></worksheet>`
  return {
    "[Content_Types].xml":
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
      `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>` +
      `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
      `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
      `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    "_rels/.rels":
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml":
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
      `<sheets><sheet name="Transactions" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    "xl/_rels/workbook.xml.rels":
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>` +
      `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    "xl/styles.xml":
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
      `<numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy-mm-dd"/></numFmts>` +
      `<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>` +
      `<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>` +
      `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>` +
      `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
      `<cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>` +
      `<xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>` +
      `<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>` +
      `<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs>` +
      `<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
    "xl/worksheets/sheet1.xml": sheet,
  }
}

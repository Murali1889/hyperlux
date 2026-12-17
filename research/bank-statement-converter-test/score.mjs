// Step 3: compile the parser, run it on every statement's text items, and
// score the output against ground truth.
//
// Usage (from the repo root):
//   node research/bank-statement-converter-test/score.mjs
//       scores lib/bank-statement/parse.ts and writes results.json,
//       results.csv and results-detail.json next to this file
//   node research/bank-statement-converter-test/score.mjs --parser <file.ts> --out <dir>
//       scores another parser file and writes the results to <dir>
//   node research/bank-statement-converter-test/score.mjs --self-test
//       checks the scorer itself with fake parser output built from ground truth
//
// How rows are matched: parsed rows and true rows are aligned in order with a
// weighted sequence alignment (Needleman-Wunsch style, gaps cost nothing).
// A pair may only be aligned when its similarity is at least MIN_SIM, where
// similarity = 1 for the same date + 2 for the same signed amount (1 if only
// the absolute amount matches) + 1 for the same balance + description token
// overlap (0 to 1). One missing or extra row therefore costs one row, not every
// row after it. If the parser lists rows in the opposite order to the PDF
// (for example oldest first for a newest-first statement), its output is also
// aligned reversed and the better of the two is kept; parsedReversed says so.
//
// Field rates are divided by the number of TRUE rows, so a missing row counts
// as wrong in every field. Amounts match when they differ by less than half a
// cent. For debit and credit, null and 0 both mean "empty". Descriptions are
// compared after Unicode NFKC, whitespace collapsing and lower-casing.

import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import crypto from "node:crypto"
import { spawnSync } from "node:child_process"
import { fileURLToPath, pathToFileURL } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const REPO = path.resolve(HERE, "../..")
const STATEMENTS = path.join(HERE, "statements")
const ITEMS = path.join(HERE, "items")
const MIN_SIM = 2
const CENT = 0.005

const args = process.argv.slice(2)
const argVal = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined }

// ---------------------------------------------------------------- comparisons

const isNum = (v) => typeof v === "number" && Number.isFinite(v)
const close = (a, b) => Math.abs(a - b) < CENT
const amountOrNull = (v) => (isNum(v) && v !== 0 ? v : null)
const sameAmount = (p, t) => {
  const a = amountOrNull(p), b = amountOrNull(t)
  return a === null || b === null ? a === b : close(a, b)
}
const sameBalance = (p, t) => (t === null || t === undefined ? p === null || p === undefined : isNum(p) && close(p, t))
const normDesc = (s) => (s == null ? "" : String(s)).normalize("NFKC").replace(/\s+/g, " ").trim().toLowerCase()
function tokenF1(a, b) {
  const ta = normDesc(a).split(" ").filter(Boolean)
  const tb = normDesc(b).split(" ").filter(Boolean)
  if (!ta.length && !tb.length) return 1
  if (!ta.length || !tb.length) return 0
  const counts = new Map()
  for (const t of ta) counts.set(t, (counts.get(t) || 0) + 1)
  let common = 0
  for (const t of tb) { const c = counts.get(t); if (c) { common++; counts.set(t, c - 1) } }
  return (2 * common) / (ta.length + tb.length)
}
const net = (x) => {
  const d = amountOrNull(x.debit), c = amountOrNull(x.credit)
  return d === null && c === null ? null : (c || 0) - (d || 0)
}
function sim(p, t) {
  let s = 0
  if (typeof p.date === "string" && p.date === t.date) s += 1
  const pn = net(p), tn = net(t)
  if (pn !== null && tn !== null) {
    if (close(pn, tn)) s += 2
    else if (close(Math.abs(pn), Math.abs(tn))) s += 1
  }
  if (t.balance !== null && isNum(p.balance) && close(p.balance, t.balance)) s += 1
  return s + tokenF1(p.description, t.description)
}

// Maximum-weight monotone alignment. Returns pairs [parsedIndex, trueIndex] and the total weight.
function align(parsed, truth) {
  const n = parsed.length, m = truth.length, W = m + 1
  const S = new Float64Array((n + 1) * (m + 1))
  const sims = new Float64Array(n * m)
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) sims[i * m + j] = sim(parsed[i], truth[j])
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      let best = Math.max(S[(i - 1) * W + j], S[i * W + j - 1])
      const s = sims[(i - 1) * m + (j - 1)]
      if (s >= MIN_SIM) best = Math.max(best, S[(i - 1) * W + j - 1] + s)
      S[i * W + j] = best
    }
  }
  const pairs = []
  let i = n, j = m
  while (i > 0 && j > 0) {
    const s = sims[(i - 1) * m + (j - 1)]
    if (s >= MIN_SIM && S[i * W + j] === S[(i - 1) * W + j - 1] + s) { pairs.push([i - 1, j - 1]); i--; j-- }
    else if (S[i * W + j] === S[(i - 1) * W + j]) i--
    else j--
  }
  return { pairs: pairs.reverse(), total: S[n * W + m] }
}

// ---------------------------------------------------------------- scoring

function scoreStatement(truth, result, extra = {}) {
  const T = truth.transactions
  const P = Array.isArray(result?.transactions) ? result.transactions : []
  const fwd = align(P, T)
  const revP = [...P].reverse()
  const rev = P.length > 1 ? align(revP, T) : { total: -1 }
  const parsedReversed = rev.total > fwd.total
  const { pairs } = parsedReversed ? rev : fwd
  const rows = parsedReversed ? revP : P
  const parsedIndex = (k) => (parsedReversed ? P.length - 1 - k : k)

  const correct = { date: 0, debit: 0, credit: 0, balance: 0, descExact: 0, fullRow: 0 }
  let descTokenF1Sum = 0
  const wrongRows = []
  const matchedTrue = new Set(), matchedParsed = new Set()
  for (const [pi, ti] of pairs) {
    const p = rows[pi], t = T[ti]
    matchedTrue.add(ti); matchedParsed.add(pi)
    const ok = {
      date: typeof p.date === "string" && p.date === t.date,
      debit: sameAmount(p.debit, t.debit),
      credit: sameAmount(p.credit, t.credit),
      balance: sameBalance(p.balance, t.balance),
      description: normDesc(p.description) === normDesc(t.description),
    }
    if (ok.date) correct.date++
    if (ok.debit) correct.debit++
    if (ok.credit) correct.credit++
    if (ok.balance) correct.balance++
    if (ok.description) correct.descExact++
    descTokenF1Sum += tokenF1(p.description, t.description)
    const wrong = Object.keys(ok).filter((k) => !ok[k])
    if (!wrong.length) correct.fullRow++
    else wrongRows.push({ trueIndex: ti, parsedIndex: parsedIndex(pi), wrong, truth: t, parsed: pick(p) })
  }
  const missingRows = T.map((t, ti) => ({ trueIndex: ti, truth: t })).filter((r) => !matchedTrue.has(r.trueIndex))
  const extraRows = rows.map((p, pi) => ({ parsedIndex: parsedIndex(pi), parsed: pick(p) })).filter((r, pi) => !matchedParsed.has(pi))

  const n = T.length
  const rate = (c) => (n ? c / n : null)
  const bc = result?.balanceCheck
  const record = {
    id: truth.id,
    layout: truth.layout,
    pages: truth.pages,
    trueRows: n,
    parsedRows: P.length,
    matched: pairs.length,
    missing: n - pairs.length,
    extra: P.length - pairs.length,
    correct,
    descTokenF1Sum,
    rates: {
      date: rate(correct.date), debit: rate(correct.debit), credit: rate(correct.credit), balance: rate(correct.balance),
      descExact: rate(correct.descExact), descTokenF1: rate(descTokenF1Sum), fullRow: rate(correct.fullRow),
    },
    opening: { truth: truth.openingBalance, parsed: result?.openingBalance ?? null, ok: sameBalance(result?.openingBalance ?? null, truth.openingBalance) },
    closing: { truth: truth.closingBalance, parsed: result?.closingBalance ?? null, ok: sameBalance(result?.closingBalance ?? null, truth.closingBalance) },
    order: { truth: truth.order, parsed: result?.order ?? null, ok: result?.order === truth.order },
    balanceCheck: { passed: isNum(bc?.passed) ? bc.passed : null, checked: isNum(bc?.checked) ? bc.checked : null },
    parserWarnings: Array.isArray(result?.warnings) ? result.warnings.length : null,
    parsedReversed,
    ...extra,
  }
  return { record, detail: { id: truth.id, wrongRows, missingRows, extraRows } }
}
const pick = (p) => ({ date: p.date ?? null, dateRaw: p.dateRaw ?? null, description: p.description ?? null, debit: p.debit ?? null, credit: p.credit ?? null, balance: p.balance ?? null, page: p.page ?? null })

function aggregate(records, label) {
  const s = (f) => records.reduce((a, r) => a + f(r), 0)
  const n = s((r) => r.trueRows)
  const c = (k) => s((r) => r.correct[k])
  const bcNums = records.filter((r) => r.balanceCheck.checked !== null)
  return {
    group: label,
    statements: records.length,
    pages: s((r) => r.pages),
    trueRows: n,
    parsedRows: s((r) => r.parsedRows),
    matched: s((r) => r.matched),
    missing: s((r) => r.missing),
    extra: s((r) => r.extra),
    rates: {
      date: c("date") / n, debit: c("debit") / n, credit: c("credit") / n, balance: c("balance") / n,
      descExact: c("descExact") / n, descTokenF1: s((r) => r.descTokenF1Sum) / n, fullRow: c("fullRow") / n,
    },
    openingOk: `${records.filter((r) => r.opening.ok).length}/${records.length}`,
    closingOk: `${records.filter((r) => r.closing.ok).length}/${records.length}`,
    orderOk: `${records.filter((r) => r.order.ok).length}/${records.length}`,
    balanceCheck: bcNums.length ? { passed: bcNums.reduce((a, r) => a + r.balanceCheck.passed, 0), checked: bcNums.reduce((a, r) => a + r.balanceCheck.checked, 0) } : null,
    parsedReversedStatements: records.filter((r) => r.parsedReversed).length,
    errors: records.filter((r) => r.error).length,
  }
}

// ---------------------------------------------------------------- compile

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))
}

// tsc with --module es2020 keeps extensionless relative imports ("./types"),
// which Node's ESM loader cannot resolve. Add ".js" or "/index.js" where the
// compiled file exists.
function fixRelativeImports(dir) {
  for (const file of walk(dir).filter((f) => f.endsWith(".js"))) {
    const src = fs.readFileSync(file, "utf8")
    const out = src.replace(/((?:from|import)\s*\(?\s*)(["'])(\.{1,2}\/[^"']*)\2/g, (m, pre, q, spec) => {
      if (/\.(m?js|json)$/.test(spec)) return m
      const abs = path.resolve(path.dirname(file), spec)
      if (fs.existsSync(abs + ".js")) return `${pre}${q}${spec}.js${q}`
      if (fs.existsSync(path.join(abs, "index.js"))) return `${pre}${q}${spec}/index.js${q}`
      return m
    })
    if (out !== src) fs.writeFileSync(file, out)
  }
}

function compile(parserFile) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bank-statement-score-"))
  const rel = path.relative(REPO, parserFile)
  const cmd = ["tsc", rel, "--outDir", tmp, "--module", "es2020", "--target", "es2020", "--moduleResolution", "node", "--skipLibCheck"]
  const res = spawnSync("npx", cmd, { cwd: REPO, encoding: "utf8" })
  fs.writeFileSync(path.join(tmp, "package.json"), '{ "type": "module" }\n')
  fixRelativeImports(tmp)
  const want = rel.replace(/\.tsx?$/, ".js").split(path.sep).join("/")
  const candidates = walk(tmp)
    .map((f) => path.relative(tmp, f).split(path.sep).join("/"))
    .filter((r) => want.endsWith(r) && (r === want || want.endsWith("/" + r)))
    .sort((a, b) => b.length - a.length)
  return {
    command: `npx ${cmd.join(" ").replace(tmp, "<tmp>")}`,
    exitCode: res.status,
    output: (res.stdout + res.stderr).trim(),
    outDir: tmp,
    compiled: candidates.length ? path.join(tmp, candidates[0]) : null,
  }
}

// ---------------------------------------------------------------- I/O

function loadStatements() {
  const index = JSON.parse(fs.readFileSync(path.join(STATEMENTS, "index.json"), "utf8"))
  return index.statements.map((s) => ({
    truth: JSON.parse(fs.readFileSync(path.join(STATEMENTS, `${s.id}.json`), "utf8")),
    itemsFile: path.join(ITEMS, `${s.id}.json`),
  }))
}

const pct = (x) => (x === null || x === undefined ? "" : (100 * x).toFixed(1))

function printTable(rows) {
  const head = ["group", "true", "found", "miss", "extra", "date%", "debit%", "credit%", "bal%", "descEx%", "descTok%", "row%", "open", "close", "order", "balChk"]
  const lines = rows.map((a) => [
    a.group, a.trueRows, a.matched, a.missing, a.extra, pct(a.rates.date), pct(a.rates.debit), pct(a.rates.credit), pct(a.rates.balance),
    pct(a.rates.descExact), pct(a.rates.descTokenF1), pct(a.rates.fullRow), a.openingOk, a.closingOk, a.orderOk,
    a.balanceCheck ? `${a.balanceCheck.passed}/${a.balanceCheck.checked}` : "n/a",
  ].map(String))
  const widths = head.map((h, i) => Math.max(h.length, ...lines.map((l) => l[i].length)))
  const fmt = (cells) => cells.map((c, i) => (i === 0 ? c.padEnd(widths[i]) : c.padStart(widths[i]))).join("  ")
  console.log(fmt(head))
  for (const l of lines) console.log(fmt(l))
}

const CSV_COLUMNS = [
  ["id", (r) => r.id], ["layout", (r) => r.layout], ["pages", (r) => r.pages], ["true_rows", (r) => r.trueRows], ["parsed_rows", (r) => r.parsedRows],
  ["matched", (r) => r.matched], ["missing", (r) => r.missing], ["extra", (r) => r.extra],
  ["date_pct", (r) => pct(r.rates.date)], ["debit_pct", (r) => pct(r.rates.debit)], ["credit_pct", (r) => pct(r.rates.credit)], ["balance_pct", (r) => pct(r.rates.balance)],
  ["desc_exact_pct", (r) => pct(r.rates.descExact)], ["desc_token_f1_pct", (r) => pct(r.rates.descTokenF1)], ["row_fully_right_pct", (r) => pct(r.rates.fullRow)],
  ["opening_ok", (r) => r.opening.ok], ["closing_ok", (r) => r.closing.ok], ["order_ok", (r) => r.order.ok], ["parsed_reversed", (r) => r.parsedReversed],
  ["balance_check_passed", (r) => r.balanceCheck.passed ?? ""], ["balance_check_checked", (r) => r.balanceCheck.checked ?? ""],
  ["parser_warnings", (r) => r.parserWarnings ?? ""], ["parse_ms", (r) => r.ms ?? ""], ["error", (r) => r.error ?? ""],
]
const csvCell = (v) => { const s = String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }

// ---------------------------------------------------------------- self-test

function selfTest() {
  const toParsed = (t) => ({ date: t.date, dateRaw: null, description: t.description, debit: t.debit, credit: t.credit, balance: t.balance, page: 1, balanceOk: true })
  let failures = 0
  const expect = (cond, msg) => { if (!cond) { failures++; console.log(`FAIL ${msg}`) } }
  for (const { truth } of loadStatements()) {
    const T = truth.transactions
    const base = { openingBalance: truth.openingBalance, closingBalance: truth.closingBalance, order: truth.order, balanceCheck: { checked: 0, passed: 0 }, warnings: [] }
    // 1. perfect output
    let { record: r } = scoreStatement(truth, { ...base, transactions: T.map(toParsed) })
    expect(r.matched === T.length && r.missing === 0 && r.extra === 0 && r.correct.fullRow === T.length && !r.parsedReversed, `${truth.id} perfect`)
    expect(r.opening.ok && r.closing.ok && r.order.ok, `${truth.id} perfect summary fields`)
    // 2. reversed order
    ;({ record: r } = scoreStatement(truth, { ...base, transactions: T.map(toParsed).reverse() }))
    expect(r.correct.fullRow === T.length && r.parsedReversed, `${truth.id} reversed`)
    // 3. one row dropped, one junk row added, one date and one description wrong
    const P = T.map(toParsed)
    P[7].date = "1999-01-01"
    P[9].description = "something else entirely"
    P.splice(5, 0, { date: null, description: "Total", debit: 99999.99, credit: null, balance: null })
    P.splice(2, 1)
    ;({ record: r } = scoreStatement(truth, { ...base, transactions: P }))
    expect(r.matched === T.length - 1 && r.missing === 1 && r.extra === 1, `${truth.id} perturbed counts ${r.matched}/${r.missing}/${r.extra}`)
    expect(r.correct.date === T.length - 2 && r.correct.descExact === T.length - 2 && r.correct.fullRow === T.length - 3, `${truth.id} perturbed fields`)
    expect(r.correct.debit === T.length - 1 && r.correct.credit === T.length - 1 && r.correct.balance === T.length - 1, `${truth.id} perturbed amounts`)
    // 4. a debit and credit swapped on one row (still aligned via date, balance, description)
    const Q = T.map(toParsed)
    ;[Q[3].debit, Q[3].credit] = [Q[3].credit, Q[3].debit]
    ;({ record: r } = scoreStatement(truth, { ...base, transactions: Q }))
    expect(r.matched === T.length && r.correct.fullRow === T.length - 1, `${truth.id} swapped sign`)
    // 5. a parser that throws or returns nothing
    ;({ record: r } = scoreStatement(truth, null))
    expect(r.matched === 0 && r.missing === T.length && !r.opening.ok, `${truth.id} empty`)
  }
  console.log(failures ? `self-test: ${failures} failure(s)` : "self-test: all checks passed")
  process.exit(failures ? 1 : 0)
}

// ---------------------------------------------------------------- main

async function main() {
  if (args.includes("--self-test")) return selfTest()
  const parserFile = path.resolve(REPO, argVal("--parser") || "lib/bank-statement/parse.ts")
  const outDir = path.resolve(argVal("--out") || HERE)
  if (!fs.existsSync(parserFile)) {
    console.error(`Parser not found: ${path.relative(REPO, parserFile)}`)
    process.exit(2)
  }
  const build = compile(parserFile)
  if (build.output) console.log(`tsc (exit ${build.exitCode}):\n${build.output}\n`)
  if (!build.compiled) {
    console.error(`tsc did not produce a compiled parser in ${build.outDir}`)
    process.exit(1)
  }
  const mod = await import(pathToFileURL(build.compiled).href)
  if (typeof mod.parseStatement !== "function") {
    console.error("The compiled parser does not export parseStatement")
    process.exit(1)
  }

  const records = [], details = []
  for (const { truth, itemsFile } of loadStatements()) {
    const items = JSON.parse(fs.readFileSync(itemsFile, "utf8"))
    let result = null, error = null
    const t0 = performance.now()
    try { result = await mod.parseStatement(items) } catch (e) { error = String(e && e.stack ? e.stack.split("\n")[0] : e) }
    const ms = Math.round((performance.now() - t0) * 10) / 10
    const { record, detail } = scoreStatement(truth, result, { ms, error })
    records.push(record)
    details.push(detail)
  }

  const layoutIds = [...new Set(records.map((r) => r.layout))]
  const layouts = layoutIds.map((id) => aggregate(records.filter((r) => r.layout === id), id))
  const overall = aggregate(records, "all")
  const extractLog = JSON.parse(fs.readFileSync(path.join(HERE, "extract-log.json"), "utf8"))
  const generated = JSON.parse(fs.readFileSync(path.join(STATEMENTS, "index.json"), "utf8"))
  const results = {
    runAt: new Date().toISOString(),
    node: process.version,
    parser: {
      file: path.relative(REPO, parserFile),
      sha256: crypto.createHash("sha256").update(fs.readFileSync(parserFile)).digest("hex"),
      tsc: { command: build.command, exitCode: build.exitCode, output: build.output },
    },
    testSet: {
      synthetic: true,
      statements: records.length,
      transactions: overall.trueRows,
      pages: overall.pages,
      seed: generated.seed,
      generatedWith: { playwright: generated.playwright, chromium: generated.chromium },
      extractedWith: { pdfjs: extractLog.pdfjs.version, pdfjsBuild: extractLog.pdfjs.build, chromium: extractLog.chromium },
    },
    method: {
      alignment: `weighted in-order alignment; a pair needs similarity >= ${MIN_SIM} (date 1, signed amount 2 or absolute amount 1, balance 1, description token F1 up to 1); reversed parser output is tried too`,
      rates: "correct / true rows; missing rows count as wrong",
      amounts: "equal when within half a cent; for debit and credit null and 0 both mean empty",
      descriptionExact: "equal after NFKC, whitespace collapsing and lower-casing",
      descriptionTokenF1: "token-overlap F1 on the same normalized text, averaged over true rows",
      fullRow: "date, debit, credit, balance and description all correct",
    },
    overall,
    layouts,
    statements: records,
  }
  fs.mkdirSync(outDir, { recursive: true })
  fs.writeFileSync(path.join(outDir, "results.json"), JSON.stringify(results, null, 2) + "\n")
  fs.writeFileSync(path.join(outDir, "results-detail.json"), JSON.stringify(details, null, 2) + "\n")
  fs.writeFileSync(path.join(outDir, "results.csv"),
    [CSV_COLUMNS.map(([h]) => h).join(","), ...records.map((r) => CSV_COLUMNS.map(([, f]) => csvCell(f(r))).join(","))].join("\n") + "\n")

  printTable([...layouts, overall])
  const errs = records.filter((r) => r.error)
  if (errs.length) console.log(`\n${errs.length} statement(s) threw: ${errs.map((r) => `${r.id}: ${r.error}`).join("; ")}`)
  const rev = records.filter((r) => r.parsedReversed)
  if (rev.length) console.log(`\nscored with parser output reversed: ${rev.map((r) => r.id).join(", ")}`)
  console.log(`\nwrote ${path.relative(REPO, path.join(outDir, "results.json"))}, results.csv, results-detail.json`)
  fs.rmSync(build.outDir, { recursive: true, force: true })
}

main().catch((e) => { console.error(e); process.exit(1) })

// Stress checks: run the parser on altered copies of the extracted text and count how many
// transactions still come out with the right date, money out, money in and balance.
//
//   node research/bank-statement-converter-test/stress.mjs
//
// Variants:
//   noSpaceItems     drop every text item that is only whitespace (other PDF producers emit fewer)
//   jitter           move every item by up to 0.6 points across and 0.4 points down or up
//   headerPage1Only  remove the column header line from every page after the first
//   shuffled         feed the items in random order
//   datedBroughtFwd  UK layout only: move the first transaction date onto the
//                    "BALANCE BROUGHT FORWARD" row, as many UK banks print it, so the
//                    first day's transactions have blank date cells
//
// Descriptions are not compared here; score.mjs covers them. Writes stress-results.json.
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { fileURLToPath, pathToFileURL } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const REPO = path.resolve(HERE, "../..")
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bsc-stress-"))
const res = spawnSync(
  "npx",
  ["tsc", "lib/bank-statement/parse.ts", "--outDir", tmp, "--module", "es2020", "--target", "es2020", "--moduleResolution", "node", "--skipLibCheck"],
  { cwd: REPO, encoding: "utf8" },
)
if (res.status !== 0) {
  console.error(res.stdout, res.stderr)
  process.exit(1)
}
fs.writeFileSync(path.join(tmp, "package.json"), '{ "type": "module" }\n')
const { parseStatement } = await import(pathToFileURL(path.join(tmp, "parse.js")).href)

const index = JSON.parse(fs.readFileSync(path.join(HERE, "statements/index.json"), "utf8"))
const ids = (index.statements || index).map((s) => s.id || s)

let seed = 7
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648

const variants = {
  noSpaceItems: (it) => it.filter((i) => i.str.trim() !== ""),
  jitter: (it) => it.map((i) => ({ ...i, x: i.x + (rnd() - 0.5) * 1.2, y: i.y + (rnd() - 0.5) * 0.8 })),
  headerPage1Only: (it) => {
    const headerY = {}
    for (const i of it) if (/^(date|txn date)$/i.test(i.str.trim()) && headerY[i.page] === undefined) headerY[i.page] = i.y
    return it.filter((i) => i.page === 1 || headerY[i.page] === undefined || Math.abs(i.y - headerY[i.page]) > 1)
  },
  shuffled: (it) => it.map((i) => [rnd(), i]).sort((a, b) => a[0] - b[0]).map((p) => p[1]),
  datedBroughtFwd: (it, id) => {
    if (!id.startsWith("l2-")) return null
    const bbf = it.find((i) => /BALANCE BROUGHT FORWARD/i.test(i.str))
    const first = it
      .filter((i) => i.page === bbf.page && i.y > bbf.y && /^\d{2} [A-Z][a-z]{2} \d{2}$/.test(i.str.trim()))
      .sort((a, b) => a.y - b.y)[0]
    const out = it.map((i) => (i === first ? { ...i, str: " " } : i))
    out.push({ ...first, y: bbf.y })
    return out
  },
}

const key = (x) => `${x.date}|${(x.debit ?? 0).toFixed(2)}|${(x.credit ?? 0).toFixed(2)}|${x.balance === null || x.balance === undefined ? "" : x.balance.toFixed(2)}`
const results = {}
for (const [name, fn] of Object.entries(variants)) {
  const v = { statements: 0, trueRows: 0, parsedRows: 0, right: 0 }
  for (const id of ids) {
    const raw = JSON.parse(fs.readFileSync(path.join(HERE, "items", `${id}.json`), "utf8"))
    const truth = JSON.parse(fs.readFileSync(path.join(HERE, "statements", `${id}.json`), "utf8"))
    const items = fn((raw.items || raw).map((i) => ({ ...i })), id)
    if (!items) continue
    const r = parseStatement(items)
    const pool = new Map()
    for (const t of truth.transactions) pool.set(key(t), (pool.get(key(t)) || 0) + 1)
    for (const t of r.transactions) {
      const k = key(t)
      if (pool.get(k)) {
        v.right++
        pool.set(k, pool.get(k) - 1)
      }
    }
    v.statements++
    v.trueRows += truth.transactions.length
    v.parsedRows += r.transactions.length
  }
  results[name] = v
  console.log(name.padEnd(16), `${v.right}/${v.trueRows} right, ${v.parsedRows} parsed, ${v.statements} statements`)
}
fs.writeFileSync(path.join(HERE, "stress-results.json"), JSON.stringify({ runAt: new Date().toISOString(), seed: 7, variants: results }, null, 2) + "\n")
fs.rmSync(tmp, { recursive: true, force: true })

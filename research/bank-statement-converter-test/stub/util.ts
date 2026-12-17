// Helpers for the stub parser. Only used to test score.mjs; not the real parser.
export interface TextItem { str: string; x: number; y: number; w: number; h: number; page: number }
export interface Line { page: number; y: number; cells: TextItem[] }

// Group items into visual lines (same page, baselines within 2 points), left to right.
export function groupLines(items: TextItem[]): Line[] {
  const sorted = items.filter((i) => i.str.trim() !== "").slice().sort((a, b) => a.page - b.page || a.y - b.y || a.x - b.x)
  const lines: Line[] = []
  for (const it of sorted) {
    const last = lines[lines.length - 1]
    if (last && last.page === it.page && Math.abs(last.y - it.y) < 2) last.cells.push(it)
    else lines.push({ page: it.page, y: it.y, cells: [it] })
  }
  for (const l of lines) l.cells.sort((a, b) => a.x - b.x)
  return lines
}

export function parseWesternAmount(s: string): number | null {
  const m = s.trim().match(/^(-)?\$?([\d,]+\.\d{2})$/)
  if (!m) return null
  const v = Number(m[2].replace(/,/g, ""))
  return m[1] ? -v : v
}

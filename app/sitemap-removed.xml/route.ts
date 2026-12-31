import { blogs } from "@/data/blogs"
import { SITE_URL } from "@/lib/seo"

// TEMPORARY, added Dec 31 2026. Lists URLs we took out of Search so Google recrawls them sooner:
// blog posts set to noindex on Dec 30 2026 (data/noindex-posts.ts) and posts removed with a 308
// in next.config.mjs. Google's John Mueller has suggested a temporary sitemap whose lastmod
// reflects the robots meta change, rather than dropping such URLs from every sitemap.
// Remove this route and its robots.txt line once Search Console shows these URLs as
// "Excluded by 'noindex' tag" or "Page with redirect".
const NOINDEX_ADDED = "2026-12-30"

const REDIRECTED: { path: string; since: string }[] = [
  { path: "/resources/blogs/ap-clerk-day-before-after-ocr", since: "2026-12-30" },
  { path: "/resources/blogs/scanned-pdf-searchable", since: "2026-12-30" },
  {
    path: "/resources/blogs/passport-ocr-revolutionizing-identity-verification-with-automated-data-extraction",
    since: "2026-12-31",
  },
]

export const dynamic = "force-static"

export function GET() {
  const entries = [
    ...blogs
      .filter((b) => b.noindex)
      .map((b) => ({ loc: `${SITE_URL}/resources/blogs/${b.slug}`, lastmod: NOINDEX_ADDED })),
    ...REDIRECTED.map((r) => ({ loc: `${SITE_URL}${r.path}`, lastmod: r.since })),
  ]
  const body = entries
    .map((e) => `  <url>\n    <loc>${e.loc}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n  </url>`)
    .join("\n")
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } })
}

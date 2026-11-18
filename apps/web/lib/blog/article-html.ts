/**
 * Tidies an article's HTML on its way to the page, without touching the
 * wording.
 *
 * The articles are cleaned WordPress output (see lib/blog/posts.ts) and a
 * re-import would overwrite any edit made to posts.json, so everything here
 * is applied when the page renders:
 *
 *  - the "Written by Kevin Parker of KPH" first line comes off, because the
 *    page now carries a byline;
 *  - a first heading that only repeats the title comes off;
 *  - headings are renumbered. Most articles went h1 -> h3 -> h4 or
 *    h1 -> h4, which gives search engines and screen readers no outline.
 *    The levels an article uses are mapped, in order, onto h2, h3, h4;
 *  - pictures whose files were never migrated are left out, so no article
 *    shows a broken image;
 *  - links the migration flattened to /models are pointed at the page they
 *    name;
 *  - a few plain mentions ("3.5 tonnes") are linked, once each.
 */
import { stripByline } from './authors'

export type InlineLink = { phrase: string; href: string }
/** `anchor` is the link's visible text. `text`, when given, replaces it. */
export type Repoint = { anchor: string; href: string; text?: string }

const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const key = (text: string) => plain(text).toLowerCase().replace(/[^a-z0-9]/g, '')

function dropTitleHeading(html: string, title: string): string {
  const first = html.match(/^\s*<h([2-6])\b[^>]*>([\s\S]*?)<\/h\1>\s*/)
  return first && key(first[2]) === key(title) ? html.slice(first[0].length) : html
}

/**
 * Pictures the articles point at that were never brought across from the
 * old site. Each returns 404, so a reader saw a broken-image icon and the
 * browser made a wasted request: sixteen of them, ten in the payloads
 * article alone.
 *
 * They are left out of the page until the files are found. To restore one,
 * put the file at this path under public/ and delete its line here.
 */
const MISSING_IMAGES = new Set([
  '/images/blog/aeos-discovery-45-horse-area-protected-by-coat-x-300x169.webp',
  '/images/blog/coat-x-seamless-protection-in-helios-horsebox-300x169.webp',
  '/images/blog/equi-travel-safe-300x225.webp',
  '/images/blog/coat-x-400-1-300x150.webp',
  '/images/blog/amazing-coat-x-protective-coating-from-kph-1024x640.webp',
  '/images/blog/aeos-discovery-72-horse-area.webp',
  '/images/blog/horse-small.webp',
  '/images/blog/fuel-small.webp',
  '/images/blog/water-small.webp',
  '/images/blog/saddle-small.webp',
  '/images/blog/people-small.webp',
  '/images/blog/hay-small.webp',
  '/images/blog/shavings-small.webp',
  '/images/blog/equipment-small.webp',
  '/images/blog/axle-loading-3-5-and-4-5-tonne-1024x571.webp',
  '/images/blog/axle-loading-for-7-5-tonnes-1024x534.webp',
])

function dropMissingImages(html: string): string {
  return html
    .replace(/<img\b[^>]*\bsrc="([^"]+)"[^>]*>/g, (tag, src: string) => (MISSING_IMAGES.has(src) ? '' : tag))
    .replace(/<a\b[^>]*>\s*<\/a>/g, '')
    .replace(/<(p|figure|div)>\s*<\/\1>/g, '')
}

function renumberHeadings(source: string): string {
  // A heading with no words in it is not a heading. The payloads article
  // wraps six diagrams in <h5>; they become paragraphs.
  const html = source.replace(/<h([2-6])\b[^>]*>([\s\S]*?)<\/h\1>/g, (whole, _n, inner: string) =>
    plain(inner) === '' ? (inner.trim() ? `<p>${inner}</p>` : '') : whole
  )

  const sequence = Array.from(html.matchAll(/<h([2-6])\b/g), (m) => Number(m[1]))
  let ranks = Array.from(new Set(sequence)).sort()
  if (ranks.length === 0) return html

  // One article has a single higher-level heading part-way down, above
  // sections that started before it. Treat it as one of those sections, or
  // the article would open on an h3.
  const top = ranks[0]
  const lone = ranks.length > 1 && sequence[0] !== top && sequence.filter((n) => n === top).length === 1
  if (lone) ranks = ranks.slice(1)

  const level = (n: string) => Math.min(2 + Math.max(ranks.indexOf(Number(n)), 0), 6)
  return html
    .replace(/<h([2-6])\b/g, (_, n) => `<h${level(n)}`)
    .replace(/<\/h([2-6])>/g, (_, n) => `</h${level(n)}>`)
}

function repointLinks(html: string, repoint: Repoint[] = []): string {
  if (repoint.length === 0) return html
  return html.replace(/<a\b[^>]*>([\s\S]*?)<\/a>/g, (whole, inner: string) => {
    const match = repoint.find((r) => plain(inner) === r.anchor)
    return match ? `<a href="${match.href}">${match.text ?? inner}</a>` : whole
  })
}

function addInlineLinks(html: string, links: InlineLink[] = []): string {
  if (links.length === 0) return html
  const pending = [...links]
  let skip = 0 // inside a link or a heading

  return html
    .split(/(<[^>]+>)/)
    .map((part) => {
      if (part.startsWith('<')) {
        if (/^<(a|h[1-6])\b/i.test(part)) skip += 1
        else if (/^<\/(a|h[1-6])>/i.test(part)) skip = Math.max(0, skip - 1)
        return part
      }
      if (skip > 0) return part

      // Link the earliest pending phrase in this run of text, then carry on
      // after it, so two phrases in one sentence never overlap.
      let rest = part
      let out = ''
      while (pending.length > 0) {
        let best: { link: InlineLink; at: number; text: string } | null = null
        for (const link of pending) {
          const escaped = link.phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          const found = rest.match(new RegExp(`(^|[^\\w])(${escaped})(?!\\w)`, 'i'))
          if (!found || found.index === undefined) continue
          const at = found.index + found[1].length
          if (!best || at < best.at) best = { link, at, text: found[2] }
        }
        if (!best) break
        out += `${rest.slice(0, best.at)}<a href="${best.link.href}">${best.text}</a>`
        rest = rest.slice(best.at + best.text.length)
        pending.splice(pending.indexOf(best.link), 1)
      }
      return out + rest
    })
    .join('')
}

export function prepareArticleHtml(
  content: string,
  options: { title: string; inline?: InlineLink[]; repoint?: Repoint[] }
): string {
  let html = stripByline(content)
  html = dropTitleHeading(html, options.title)
  html = dropMissingImages(html)
  html = renumberHeadings(html)
  html = repointLinks(html, options.repoint)
  html = addInlineLinks(html, options.inline)
  return html
}

/** True when the excerpt only repeats the article's opening words. */
export function excerptRepeatsOpening(excerpt: string | undefined, content: string | undefined): boolean {
  if (!excerpt || !content) return false
  const body = key(stripByline(content).replace(/<h[2-6]\b[^>]*>[\s\S]*?<\/h[2-6]>/g, ' ')).slice(0, 1400)
  return body.includes(key(excerpt).slice(0, 50))
}

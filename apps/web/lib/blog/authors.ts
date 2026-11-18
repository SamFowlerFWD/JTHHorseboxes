/**
 * Who wrote the articles.
 *
 * All 19 open with the line "Written by Kevin Parker of KPH", but the page
 * around them said "JTH Team" and the structured data named the company as
 * author. Search engines weigh advice on safety by who is giving it, so the
 * author is now a person with a page of his own.
 *
 * An article's author is read from that opening line, never assumed: a
 * future article without it is credited to JTH.
 *
 * His role is as Sam gave it on 18 Nov 2026: Kevin owned KPH before James
 * Taylor took the business over and renamed it JTH. Anything more (years in
 * the trade, qualifications, a photograph) needs to come from JTH before it
 * is published.
 */
export type Author = {
  slug: string
  name: string
  /** As the articles sign him. */
  organisation: string
  path: string
  url: string
  /** Stable identifier that ties each article's structured data to the author page. */
  personId: string
  sameAs: string[]
  /** One sentence, for bylines, the author box and structured data. */
  summary: string
  knowsAbout: string[]
}

export const KEVIN_PARKER: Author = {
  slug: 'kevin-parker',
  name: 'Kevin Parker',
  organisation: 'Kevin Parker Horseboxes (KPH)',
  path: '/authors/kevin-parker',
  url: 'https://jthltd.co.uk/authors/kevin-parker',
  personId: 'https://jthltd.co.uk/authors/kevin-parker#person',
  sameAs: ['https://www.youtube.com/@KevinParkerHorseboxes'],
  summary:
    'Kevin Parker owned Kevin Parker Horseboxes (KPH), the business James Taylor took over in 2025 and renamed J Taylor Horseboxes (JTH).',
  knowsAbout: [
    'Horsebox design',
    'Horsebox payload and weight',
    'Horse transport safety',
    'Horsebox ventilation',
  ],
}

const BYLINE = /^\s*<p>\s*<strong>\s*Written by Kevin Parker\b[^<]*<\/strong>\s*<\/p>\s*/i

/** The author an article names in its own first line, or null. */
export function authorOf(content: string | undefined): Author | null {
  return content && BYLINE.test(content) ? KEVIN_PARKER : null
}

/** The article without that first line, for pages that show a byline of their own. */
export function stripByline(content: string): string {
  return content.replace(BYLINE, '')
}

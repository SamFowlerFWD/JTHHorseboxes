/**
 * The two public sites this one app serves, and the pages that exist on both.
 *
 * jthltd.co.uk is the UK site. jthltd.ie is the Irish site: its pages live
 * under /ireland, priced in euro, and it sells two models. Both hostnames
 * reach the same deployment, so anything that must differ by site (robots,
 * sitemap, hreflang, redirects) reads from here.
 */

export const UK_ORIGIN = 'https://jthltd.co.uk'
export const IE_ORIGIN = 'https://jthltd.ie'

/** The Irish homepage. jthltd.ie/ redirects here permanently. */
export const IE_HOME = `${IE_ORIGIN}/ireland`

/** Models sold in Ireland. Each has a page on both sites. */
export const IRELAND_MODEL_SLUGS = ['principle-35', 'professional-35'] as const

export type Site = 'uk' | 'ie' | 'preview'

/**
 * Which site a request is for, from its Host header.
 *
 * Anything unrecognised counts as the UK site. Only *.pages.dev is treated
 * as a preview: guessing "preview" for an unknown host would serve
 * `Disallow: /` to a real domain the day one is added.
 */
export function siteForHost(host: string | null | undefined): Site {
  const hostname = (host ?? '').toLowerCase().split(':')[0]
  if (hostname.endsWith('.pages.dev')) return 'preview'
  // Same test the middleware uses to force the Irish region.
  if (hostname.endsWith('.ie')) return 'ie'
  return 'uk'
}

type PairedPage = 'home' | { model: string }

/**
 * hreflang for a page that exists on both sites: the UK address for en-GB,
 * the Irish one for en-IE, and the UK one as the default for everyone else.
 * Returns undefined for a page with no counterpart.
 *
 * Both pages of a pair must carry the same set, each including itself, or
 * Google ignores the annotation. Use this on both sides.
 */
export function regionAlternates(page: PairedPage): Record<string, string> | undefined {
  if (page === 'home') {
    return { 'en-GB': UK_ORIGIN, 'en-IE': IE_HOME, 'x-default': UK_ORIGIN }
  }
  if (!(IRELAND_MODEL_SLUGS as readonly string[]).includes(page.model)) return undefined
  const uk = `${UK_ORIGIN}/models/${page.model}`
  return {
    'en-GB': uk,
    'en-IE': `${IE_ORIGIN}/ireland/models/${page.model}`,
    'x-default': uk,
  }
}

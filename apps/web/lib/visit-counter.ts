/**
 * Visit counting: Cloudflare Web Analytics, on jthltd.co.uk only.
 *
 * Added 20 Nov 2026. Until then nothing counted real visitors: Cloudflare's
 * own traffic figures include bots, and its "automatic setup" for this domain
 * had been on for two weeks and recorded nothing, because it does not reach a
 * site served by Pages. So the tag is loaded by hand, from
 * components/VisitCounter.tsx.
 *
 * It sets no cookies and stores nothing on the visitor's device. The cookie
 * and privacy policies describe it, and the cookie policy carries the switch
 * that turns it off (components/VisitCountSwitch.tsx). If what is counted or
 * where changes, change those two pages in the same commit.
 *
 * Not counted, on purpose:
 *  - jthltd.ie, and visitors in the Irish region on the UK domain. EU rules
 *    ask for consent before this kind of script runs, and the cookie banner
 *    (added for Google Analytics, lib/analytics.ts) does not cover this.
 *    Cloudflare's own default leaves EU visitors out too.
 *  - the *.pages.dev previews and local development, so that testing does
 *    not show up as visitors.
 *  - browsers that send Global Privacy Control or Do Not Track.
 */
export const VISIT_COUNTER = {
  /** The one host that is counted. */
  host: 'jthltd.co.uk',
  /**
   * Cloudflare's site tag for jthltd.co.uk (Web Analytics > Manage site).
   * It is not a secret: it is in the HTML of every page.
   */
  token: 'd4f85ab869fc4afeaba97de6f9198dfc',
  /** localStorage key the switch on the cookie policy page sets to "1". */
  optOutKey: 'jth-visit-count-off',
} as const

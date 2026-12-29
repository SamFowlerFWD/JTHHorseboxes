/**
 * Google Analytics, on jthltd.co.uk only, and only for visitors who click
 * Accept on the cookie banner (components/CookieBanner.tsx).
 *
 * Added 17 Dec 2026 at Sam's request. It runs alongside the cookieless visit
 * counter (lib/visit-counter.ts), which still counts every visit; Analytics
 * only sees the people who accept, so its numbers will be lower.
 *
 * Nothing from Google loads until the visitor accepts: no script, no
 * cookieless pings. Advertising features and Google Signals are off.
 *
 * Not used, on purpose:
 *  - jthltd.ie. It has no banner, and Sam has not asked for one there.
 *  - the *.pages.dev previews and local development.
 *  - browsers that send Global Privacy Control or Do Not Track, unless the
 *    visitor accepts on the cookie policy page.
 *
 * Events (added 29 Dec 2026, Sam: "Yes, add them"):
 *  - generate_lead: an enquiry sent from the contact page, with the model
 *    picked (horsebox_model), the page viewed before the contact page
 *    (from_page) and what was used earlier in the visit (tools_used).
 *  - use_tool: the first use of a calculator on a page (tool_name).
 *  - phone_click, email_click: taps on phone numbers and email addresses.
 * horsebox_model, from_page, tools_used and tool_name are registered as
 * custom dimensions in the GA4 property, or they would not show in reports.
 * Event data is kept 14 months (Admin > Data retention), as the privacy
 * policy says.
 *
 * The cookie and privacy policies describe all of this. If what is collected
 * or where changes, change those two pages in the same commit, and the
 * Content-Security-Policy in middleware.ts if the Google hosts change.
 */

export const ANALYTICS = {
  /** The one host Analytics runs on. */
  host: 'jthltd.co.uk',
  /** The "jthltd.co.uk" web stream in the GA4 property of the same name. */
  measurementId: 'G-7L864NRWNY',
  /** localStorage key holding the visitor's choice: "granted" or "denied". */
  consentKey: 'jth-analytics-consent',
  /** Window event that reopens the banner (the "Cookie settings" link). */
  reopenEvent: 'jth:cookie-settings',
  /** Window event fired whenever the choice changes. */
  changeEvent: 'jth:analytics-consent',
  /**
   * sessionStorage key for this visit's journey (see notePage). Written only
   * for visitors who accepted; gone when the tab closes.
   */
  journeyKey: 'jth-analytics-journey',
} as const

/** Pages that count as looking at horseboxes for sale. */
const FOR_SALE_PATHS = ['/horseboxes-for-sale', '/ireland/in-stock']

export type Tool = 'payload_checker' | 'payload_calculator' | 'horse_weight'

export type Consent = 'granted' | 'denied'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

const isDev = process.env.NODE_ENV === 'development'

/**
 * Whether Analytics can run on the page being viewed. Local development
 * counts as yes so the banner can be tested, but it never loads Google's
 * script there (see loadGoogleAnalytics).
 */
export function analyticsApplies(): boolean {
  if (typeof window === 'undefined') return false
  const host = window.location.hostname
  return host === ANALYTICS.host || (isDev && host === 'localhost')
}

/** The browser is asking not to be tracked. Taken as "no" until the visitor says otherwise. */
export function browserSaysNo(): boolean {
  if (typeof navigator === 'undefined') return false
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean }
  return nav.globalPrivacyControl === true || nav.doNotTrack === '1'
}

/** The saved choice, or null if the visitor has not chosen (or storage is blocked). */
export function readConsent(): Consent | null {
  try {
    const value = localStorage.getItem(ANALYTICS.consentKey)
    return value === 'granted' || value === 'denied' ? value : null
  } catch {
    return null
  }
}

/** Saves the choice and acts on it straight away. */
export function saveConsent(consent: Consent): void {
  try {
    localStorage.setItem(ANALYTICS.consentKey, consent)
  } catch {
    // Storage blocked: the choice holds for this page only.
  }
  if (consent === 'granted') {
    loadGoogleAnalytics()
    // The page they accepted on counts as the start of the journey.
    notePage(window.location.pathname)
  } else {
    stopGoogleAnalytics()
  }
  window.dispatchEvent(new CustomEvent(ANALYTICS.changeEvent, { detail: consent }))
}

/** Google's tag has been set up on this page. */
let loaded = false
/** ...and the visitor has not since withdrawn. Events are sent only while true. */
let active = false

/** Loads Google's tag, or turns it back on. Safe to call more than once. */
export function loadGoogleAnalytics(): void {
  if (!analyticsApplies()) return
  active = true
  document.addEventListener('click', trackContactLinks, true)
  if (loaded) {
    window.gtag?.('consent', 'update', { analytics_storage: 'granted' })
    return
  }
  loaded = true

  window.dataLayer = window.dataLayer || []
  // gtag has to push the arguments object itself, not an array copy.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }
  window.gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  })
  window.gtag('js', new Date())
  window.gtag('config', ANALYTICS.measurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  })

  // In development the calls above only fill window.dataLayer, which is
  // enough to test with. Nothing is sent to Google.
  if (isDev) return

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ANALYTICS.measurementId}`
  document.head.appendChild(script)
}

/**
 * Withdraws consent on a page where Analytics had loaded: tells the tag to
 * stop storing and deletes its cookies. Google's script stays in memory until
 * the next page load, but it no longer sets or reads cookies.
 */
function stopGoogleAnalytics(): void {
  active = false
  if (loaded && window.gtag) {
    window.gtag('consent', 'update', { analytics_storage: 'denied' })
  }
  document.removeEventListener('click', trackContactLinks, true)
  deleteGoogleAnalyticsCookies()
  try {
    sessionStorage.removeItem(ANALYTICS.journeyKey)
  } catch {
    // Storage blocked: nothing was kept.
  }
}

/** _ga and _ga_<stream> are set on the whole domain, so they are cleared there too. */
function deleteGoogleAnalyticsCookies(): void {
  const names = document.cookie
    .split(';')
    .map((part) => part.split('=')[0].trim())
    .filter((name) => name === '_ga' || name.startsWith('_ga_'))
  const host = window.location.hostname
  for (const name of names) {
    for (const domain of ['', `; domain=${host}`, `; domain=.${host}`]) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`
    }
  }
}

/**
 * Sends an event, if the visitor accepted. Does nothing otherwise, so callers
 * need no checks of their own. Never pass anything that identifies a person.
 */
export function trackEvent(name: string, params: Record<string, string | number> = {}): void {
  if (!active || !window.gtag) return
  window.gtag('event', name, params)
}

/**
 * This visit so far: the page being viewed, the one before it, and the
 * calculators and For Sale pages used. Sent with an enquiry, so the reports
 * show which pages lead to enquiries.
 */
type Journey = { current: string; previous: string; used: string[] }

/** The visitor accepted, on the one host Analytics runs on. */
function consented(): boolean {
  return analyticsApplies() && readConsent() === 'granted'
}

function readJourney(): Journey {
  const empty: Journey = { current: '', previous: '', used: [] }
  try {
    const saved = JSON.parse(sessionStorage.getItem(ANALYTICS.journeyKey) || 'null')
    if (saved && typeof saved.current === 'string' && typeof saved.previous === 'string' && Array.isArray(saved.used)) {
      return saved as Journey
    }
  } catch {
    // Storage blocked or unreadable: start afresh.
  }
  return empty
}

function remember(journey: Journey, used?: string): void {
  if (used && !journey.used.includes(used)) journey.used.push(used)
  try {
    sessionStorage.setItem(ANALYTICS.journeyKey, JSON.stringify(journey))
  } catch {
    // Storage blocked: the enquiry goes without it.
  }
}

/** Called on every page change (components/AnalyticsJourney.tsx). */
export function notePage(path: string): void {
  if (!consented()) return
  const journey = readJourney()
  if (journey.current === path) return
  journey.previous = journey.current
  journey.current = path
  const forSale = FOR_SALE_PATHS.some((p) => path === p || path.startsWith(`${p}/`))
  remember(journey, forSale ? 'for_sale' : undefined)
}

/** Calculators already counted, per page, since the last full page load. */
const toolsCounted = new Set<string>()

/** The first use of a calculator on a page: counted once, and kept for the enquiry. */
export function trackToolUse(tool: Tool): void {
  if (!consented()) return
  const key = `${tool}@${window.location.pathname}`
  if (toolsCounted.has(key)) return
  toolsCounted.add(key)
  trackEvent('use_tool', { tool_name: tool })
  remember(readJourney(), tool)
}

/**
 * Spread onto a calculator's outer element. Any change to a field, or a
 * click on one of its buttons, counts as using it; the figures typed are
 * never sent.
 */
export function toolUseProps(tool: Tool) {
  return {
    onChange: () => trackToolUse(tool),
    onClick: (event: { target: EventTarget | null }) => {
      const target = event.target as Element | null
      if (target?.closest?.('button')) trackToolUse(tool)
    },
  }
}

/** The page before the contact page, and what was used on the way, for generate_lead. */
export function journeyForLead(): { from_page: string; tools_used: string } {
  const journey = readJourney()
  return {
    from_page: journey.previous || '(none)',
    tools_used: journey.used.length ? journey.used.join(',') : 'none',
  }
}

/** Phone and email taps anywhere on the site. */
function trackContactLinks(event: MouseEvent): void {
  const target = event.target as Element | null
  const link = target?.closest?.('a[href^="tel:"], a[href^="mailto:"]') as HTMLAnchorElement | null
  if (!link) return
  const href = link.getAttribute('href') || ''
  if (href.startsWith('tel:')) {
    trackEvent('phone_click', { phone_number: href.slice(4) })
  } else {
    trackEvent('email_click', { email_address: href.slice(7).split('?')[0] })
  }
}

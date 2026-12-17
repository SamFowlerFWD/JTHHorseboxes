'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ANALYTICS,
  analyticsApplies,
  browserSaysNo,
  loadGoogleAnalytics,
  readConsent,
  saveConsent,
  type Consent,
} from '@/lib/analytics'

/**
 * Asks once whether Google Analytics may set cookies, on jthltd.co.uk only
 * (lib/analytics.ts says why). Accept and Reject carry equal weight, as the
 * ICO asks. The choice is kept in this browser; the "Cookie settings" link in
 * the footer opens the banner again.
 *
 * Pages are built once and served on both domains, so whether to show it is
 * decided in the browser, after the page has loaded.
 */
export default function CookieBanner() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!analyticsApplies()) return

    const saved = readConsent()
    if (saved === 'granted') loadGoogleAnalytics()
    else if (saved === null && !browserSaysNo()) setOpen(true)

    const reopen = () => setOpen(true)
    window.addEventListener(ANALYTICS.reopenEvent, reopen)
    return () => window.removeEventListener(ANALYTICS.reopenEvent, reopen)
  }, [])

  if (!open) return null

  function choose(consent: Consent) {
    saveConsent(consent)
    setOpen(false)
  }

  const button =
    'inline-flex h-11 flex-1 sm:flex-none items-center justify-center rounded-md bg-blue-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2'

  return (
    <section
      aria-labelledby="cookie-banner-title"
      className="fixed inset-x-0 bottom-0 z-[60] p-3 sm:p-4 print:hidden"
    >
      <div className="mx-auto max-w-3xl rounded-lg border border-line bg-white p-5 shadow-[0_8px_30px_rgba(13,31,45,0.18)] sm:flex sm:items-center sm:gap-6">
        <div className="text-sm leading-relaxed text-slate-700">
          <h2 id="cookie-banner-title" className="mb-1 text-base font-semibold text-ink">
            Can we use analytics cookies?
          </h2>
          <p>
            Google Analytics shows us which pages help people, so we can improve the site. It
            only sets cookies if you accept. No advertising cookies.{' '}
            <Link href="/cookie-policy" className="text-blue-600 underline underline-offset-2">
              Cookie policy
            </Link>
          </p>
        </div>
        <div className="mt-4 flex gap-3 sm:mt-0 sm:shrink-0">
          <button type="button" className={button} onClick={() => choose('granted')}>
            Accept
          </button>
          <button type="button" className={button} onClick={() => choose('denied')}>
            Reject
          </button>
        </div>
      </div>
    </section>
  )
}

/** The footer's "Cookie settings" link. Shown only where the banner can appear. */
export function CookieSettingsButton({ className }: { className?: string }) {
  const [show, setShow] = useState(false)
  useEffect(() => setShow(analyticsApplies()), [])
  if (!show) return null
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event(ANALYTICS.reopenEvent))}
    >
      Cookie settings
    </button>
  )
}

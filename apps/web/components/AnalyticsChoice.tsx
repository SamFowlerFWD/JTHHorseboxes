'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { ANALYTICS, analyticsApplies, readConsent, saveConsent, type Consent } from '@/lib/analytics'

type State = 'loading' | 'elsewhere' | 'unset' | Consent

/**
 * On the cookie policy page: shows whether this browser accepted Google
 * Analytics, and lets the visitor change it. Same choice as the banner.
 */
export default function AnalyticsChoice() {
  const [state, setState] = useState<State>('loading')

  useEffect(() => {
    if (!analyticsApplies()) {
      setState('elsewhere')
      return
    }
    setState(readConsent() ?? 'unset')
    const onChange = (event: Event) => setState((event as CustomEvent<Consent>).detail)
    window.addEventListener(ANALYTICS.changeEvent, onChange)
    return () => window.removeEventListener(ANALYTICS.changeEvent, onChange)
  }, [])

  if (state === 'loading') return null

  if (state === 'elsewhere') {
    return (
      <p className="mt-4 text-sm text-slate-600">
        Google Analytics is not used on this website, so there is nothing to choose here.
      </p>
    )
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => saveConsent('granted')}
        disabled={state === 'granted'}
      >
        Accept analytics cookies
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => saveConsent('denied')}
        disabled={state === 'denied'}
      >
        Reject analytics cookies
      </Button>
      <span className="text-sm text-slate-600" aria-live="polite">
        {state === 'granted' && 'You have accepted analytics cookies in this browser.'}
        {state === 'denied' && 'You have rejected analytics cookies in this browser.'}
        {state === 'unset' && 'You have not chosen yet, so no analytics cookies are set.'}
      </span>
    </div>
  )
}

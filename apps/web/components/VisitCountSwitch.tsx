'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { VISIT_COUNTER } from '@/lib/visit-counter'

type State = 'loading' | 'on' | 'off' | 'unavailable'

/**
 * The switch on the cookie policy page that turns visit counting off for this
 * browser. It keeps the choice in localStorage, which components/VisitCounter
 * reads before it loads anything.
 */
export default function VisitCountSwitch() {
  const [state, setState] = useState<State>('loading')

  useEffect(() => {
    try {
      setState(localStorage.getItem(VISIT_COUNTER.optOutKey) === '1' ? 'off' : 'on')
    } catch {
      setState('unavailable')
    }
  }, [])

  function toggle() {
    try {
      if (state === 'off') {
        localStorage.removeItem(VISIT_COUNTER.optOutKey)
        setState('on')
      } else {
        localStorage.setItem(VISIT_COUNTER.optOutKey, '1')
        setState('off')
      }
    } catch {
      setState('unavailable')
    }
  }

  if (state === 'unavailable') {
    return (
      <p className="mt-4 text-sm text-slate-600">
        Your browser is blocking site storage, so this choice cannot be saved here. Blocking
        scripts from cloudflareinsights.com in your browser has the same effect.
      </p>
    )
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <Button type="button" variant="outline" size="sm" onClick={toggle} disabled={state === 'loading'}>
        {state === 'off' ? 'Count my visits again' : 'Do not count my visits'}
      </Button>
      <span className="text-sm text-slate-600" aria-live="polite">
        {state === 'off' && 'Your visits in this browser are not counted from the next page you open.'}
        {state === 'on' && 'Your choice is saved in this browser only.'}
      </span>
    </div>
  )
}

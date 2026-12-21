'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { CheckCircle, Navigation, Phone } from 'lucide-react'
import { trackEvent } from '@/lib/analytics'
import { WORKSHOP_ADDRESS_LINE, WORKSHOP_DIRECTIONS_URL } from '@/lib/workshop'
import {
  VISIT_TIMES,
  isSaturday,
  localTodayISO,
  parseISODate,
  visitDayLabel,
  visitWeeks,
  visitWhenLabel,
  type VisitTime,
} from '@/lib/visit'

export type VisitModelGroup = { label: string; models: { slug: string; name: string }[] }

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const field =
  'w-full px-4 py-3 border border-slate-300 bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-200 transition-colors'
const labelClass = 'block text-sm font-semibold text-slate-700 mb-2'

type Sent = { firstName: string; when: string; phone: string }

/**
 * Pick a day, morning or afternoon, and leave a phone number. JTH calls to
 * confirm, so this is a request, not a fixed booking, and the form says so.
 *
 * The days are worked out in the browser after it loads: the page itself
 * is built once, and "the next four weeks" has to mean from today.
 */
export default function VisitForm({ modelGroups }: { modelGroups: VisitModelGroup[] }) {
  const [today, setToday] = useState<string | null>(null)
  const [date, setDate] = useState('')
  const [time, setTime] = useState<VisitTime | ''>('')
  const [form, setForm] = useState({ name: '', phone: '', email: '', model: '', message: '', website: '' })
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle')
  const [errorText, setErrorText] = useState('')
  const [sent, setSent] = useState<Sent | null>(null)
  const thanks = useRef<HTMLDivElement>(null)

  const slugs = useMemo(() => new Set(modelGroups.flatMap((g) => g.models.map((m) => m.slug))), [modelGroups])

  useEffect(() => {
    setToday(localTodayISO())
    // "Book a visit" on a model page arrives with ?model=<slug>.
    const model = new URLSearchParams(window.location.search).get('model')
    if (model && slugs.has(model)) setForm((f) => ({ ...f, model }))
  }, [slugs])

  // The thank-you is much shorter than the form it replaces, so bring it
  // into view (and give it focus, for screen readers) once it appears.
  useEffect(() => {
    if (!sent || !thanks.current) return
    thanks.current.scrollIntoView({ block: 'start' })
    thanks.current.focus({ preventScroll: true })
  }, [sent])

  const weeks = useMemo(() => (today ? visitWeeks(today) : []), [today])
  const saturday = date !== '' && isSaturday(date)

  const pickDate = (iso: string) => {
    setDate(iso)
    // Saturday is mornings only.
    if (isSaturday(iso) && time === 'afternoon') setTime('morning')
  }

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!date || !time) return
    setStatus('sending')
    try {
      const res = await fetch('/api/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, model: form.model || undefined, date, time, today }),
      })
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string }
        setErrorText(
          body.error === 'That day is not available'
            ? 'That day is no longer available. Please pick another.'
            : ''
        )
        setStatus('error')
        return
      }
      // Counted in Google Analytics only if the visitor accepted cookies.
      trackEvent('generate_lead', { form: 'visit', region: 'GB' })
      setSent({ firstName: form.name.trim().split(/\s+/)[0], when: visitWhenLabel(date, time, false), phone: form.phone })
    } catch {
      setErrorText('')
      setStatus('error')
    }
  }

  if (sent) {
    return (
      <div ref={thanks} tabIndex={-1} className="bg-white border border-line p-8 md:p-10 scroll-mt-28 outline-none" role="status">
        <CheckCircle className="w-10 h-10 text-brass mb-5" strokeWidth={1.25} aria-hidden="true" />
        <h2 className="font-display text-3xl text-ink leading-[1.1]">Thank you, {sent.firstName}</h2>
        <p className="mt-4 text-lg text-slate-700 leading-relaxed">
          We have your request for <strong>{sent.when}</strong>. We will call you on {sent.phone} to
          confirm the day and time. A copy is on its way to your email.
        </p>
        <div className="mt-8 border-t border-line pt-6 text-slate-700">
          <p className="font-semibold text-slate-900">Where to find us</p>
          <address className="not-italic mt-1">{WORKSHOP_ADDRESS_LINE}</address>
          <a
            href={WORKSHOP_DIRECTIONS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center font-semibold text-blue-700 hover:text-blue-800"
          >
            Get directions
            <Navigation className="ml-2 w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="bg-white border border-line p-6 md:p-10 space-y-10">
      {/* 1. The day */}
      <fieldset>
        <legend className="text-xl font-semibold text-slate-900">1. Pick a day</legend>
        <p className="mt-1 text-sm text-slate-600">Closed on Sundays and bank holidays.</p>

        <div className="mt-5 grid grid-cols-6 gap-1.5 sm:gap-2" aria-hidden="true">
          {WEEKDAYS.map((d) => (
            <div key={d} className="text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
              {d}
            </div>
          ))}
        </div>

        {weeks.length === 0 ? (
          // Until the browser has worked out today's date.
          <div className="mt-2 grid grid-cols-6 gap-1.5 sm:gap-2">
            {Array.from({ length: 24 }, (_, i) => (
              <div key={i} className="h-14 sm:h-16 bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="mt-2 grid grid-cols-6 gap-1.5 sm:gap-2">
            {weeks.flat().map(({ iso, bookable }) => {
              const d = parseISODate(iso)!
              const checked = date === iso
              const month = d.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' })
              return (
                <label
                  key={iso}
                  className={[
                    'relative flex h-14 sm:h-16 flex-col items-center justify-center border text-center transition-colors',
                    'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue-600 has-[:focus-visible]:ring-offset-2',
                    !bookable
                      ? 'border-transparent bg-slate-50 text-slate-500 cursor-not-allowed'
                      : checked
                        ? 'border-blue-800 bg-blue-800 text-white cursor-pointer'
                        : 'border-slate-300 bg-white text-slate-900 hover:border-blue-700 cursor-pointer',
                  ].join(' ')}
                >
                  <input
                    type="radio"
                    name="date"
                    value={iso}
                    checked={checked}
                    disabled={!bookable}
                    required
                    onChange={() => pickDate(iso)}
                    className="sr-only"
                  />
                  <span className="text-lg sm:text-xl font-semibold leading-none" aria-hidden="true">
                    {d.getUTCDate()}
                  </span>
                  <span className={`mt-1 text-[11px] sm:text-xs ${checked ? 'text-blue-100' : ''}`} aria-hidden="true">
                    {month}
                  </span>
                  <span className="sr-only">{visitDayLabel(iso, false)}</span>
                </label>
              )
            })}
          </div>
        )}
      </fieldset>

      {/* 2. Morning or afternoon */}
      <fieldset>
        <legend className="text-xl font-semibold text-slate-900">2. Morning or afternoon?</legend>
        <p className="mt-1 text-sm text-slate-600">
          {saturday
            ? 'On Saturday we are open 9am to 1pm, so mornings only.'
            : 'We are open 8am to 5pm on weekdays, and 9am to 1pm on Saturday.'}
        </p>
        {/* Flex, not a two-column grid: styles/responsive.css turns every
            grid-cols-2 into one column on phones. */}
        <div className="mt-4 flex gap-3">
          {VISIT_TIMES.map(({ value, label }) => {
            const disabled = value === 'afternoon' && saturday
            const checked = time === value
            return (
              <label
                key={value}
                className={[
                  'flex flex-1 items-center justify-center border px-4 py-4 font-semibold transition-colors',
                  'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue-600 has-[:focus-visible]:ring-offset-2',
                  disabled
                    ? 'border-transparent bg-slate-50 text-slate-500 cursor-not-allowed'
                    : checked
                      ? 'border-blue-800 bg-blue-800 text-white cursor-pointer'
                      : 'border-slate-300 bg-white text-slate-900 hover:border-blue-700 cursor-pointer',
                ].join(' ')}
              >
                <input
                  type="radio"
                  name="time"
                  value={value}
                  checked={checked}
                  disabled={disabled}
                  required
                  onChange={() => setTime(value)}
                  className="sr-only"
                />
                {label}
              </label>
            )
          })}
        </div>
      </fieldset>

      {/* 3. Contact details */}
      <fieldset className="space-y-6">
        <legend className="text-xl font-semibold text-slate-900">3. Your details</legend>
        <div className="mt-4">
          <label htmlFor="visit-name" className={labelClass}>Name</label>
          <input id="visit-name" name="name" type="text" required autoComplete="name" value={form.name} onChange={onChange} className={field} />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label htmlFor="visit-phone" className={labelClass}>Phone</label>
            <input id="visit-phone" name="phone" type="tel" required autoComplete="tel" value={form.phone} onChange={onChange} className={field} />
            <p className="mt-1 text-xs text-slate-600">So we can call to confirm.</p>
          </div>
          <div>
            <label htmlFor="visit-email" className={labelClass}>Email</label>
            <input id="visit-email" name="email" type="email" required autoComplete="email" value={form.email} onChange={onChange} className={field} />
            <p className="mt-1 text-xs text-slate-600">We will send you a copy.</p>
          </div>
        </div>
        <div>
          <label htmlFor="visit-model" className={labelClass}>
            Is there a model you would like to see? <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <select id="visit-model" name="model" value={form.model} onChange={onChange} className={field}>
            <option value="">No particular model</option>
            {modelGroups.map((g) => (
              <optgroup key={g.label} label={g.label}>
                {g.models.map((m) => (
                  <option key={m.slug} value={m.slug}>{m.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-600">
            We can&apos;t promise a particular model will be in, but there are always horseboxes to see.
          </p>
        </div>
        <div>
          <label htmlFor="visit-message" className={labelClass}>
            Anything else we should know? <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <textarea id="visit-message" name="message" rows={3} maxLength={2000} value={form.message} onChange={onChange} className={`${field} resize-none`} />
        </div>

        {/* For bots only: people never see or reach this field. */}
        <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
          <label htmlFor="visit-website">Website</label>
          <input id="visit-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={onChange} />
        </div>
      </fieldset>

      {status === 'error' && (
        <div className="bg-red-50 border border-red-200 p-4 text-sm text-red-700" role="alert">
          {errorText || 'Sorry, your request did not send. Please try again, or call us on 01603 552109.'}
        </div>
      )}

      <div>
        <button type="submit" disabled={status === 'sending'} className="w-full btn-premium disabled:opacity-50 disabled:cursor-not-allowed">
          {status === 'sending'
            ? 'Sending...'
            : date && time
              ? `Ask to visit on ${visitWhenLabel(date, time, false)}`
              : 'Ask to visit'}
        </button>
        <p className="mt-4 text-center text-sm text-slate-600">
          We will call you to confirm. Rather talk now?{' '}
          <a href="tel:01603552109" className="font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap">
            <Phone className="inline w-4 h-4 mr-1" aria-hidden="true" />01603 552109
          </a>
        </p>
        <p className="mt-2 text-center text-xs text-slate-600">
          We use your details to arrange your visit. We don&apos;t sell them or share them for anyone
          else&apos;s marketing.
        </p>
      </div>
    </form>
  )
}

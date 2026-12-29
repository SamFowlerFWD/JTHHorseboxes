"use client"

import { useId, useState } from 'react'
import { CM_PER_INCH, estimateWeightKg } from '@/lib/horse-weight'
import { toolUseProps } from '@/lib/analytics'

type Props = {
  /** When set, shows a button that hands the estimate back (the payload
   *  calculator uses it to fill in a horse). */
  onUse?: (kg: number) => void
  /** Link from the result to the payload calculator, with the weight filled in. */
  linkToPayload?: boolean
  /** Tighter layout, for use inside another tool. */
  compact?: boolean
}

/**
 * Estimates a horse's weight from girth and length (Carroll and Huntington,
 * see lib/horse-weight.ts). Centimetres or inches. The measurements are never
 * sent anywhere; for visitors who accept analytics, Google Analytics counts
 * only that it was used (lib/analytics.ts).
 */
export default function HorseWeightCalculator({ onUse, linkToPayload = false, compact = false }: Props) {
  const id = useId()
  const [unit, setUnit] = useState<'cm' | 'in'>('cm')
  const [girth, setGirth] = useState(unit === 'cm' ? '180' : '71')
  const [length, setLength] = useState(unit === 'cm' ? '175' : '69')

  const toCm = (v: string) => {
    const n = parseFloat(v)
    return unit === 'cm' ? n : n * CM_PER_INCH
  }
  const kg = estimateWeightKg(toCm(girth), toCm(length))

  function switchUnit(next: 'cm' | 'in') {
    if (next === unit) return
    const convert = (v: string) => {
      const n = parseFloat(v)
      if (!Number.isFinite(n)) return v
      const out = next === 'in' ? n / CM_PER_INCH : n * CM_PER_INCH
      return String(Math.round(out))
    }
    setGirth(convert(girth))
    setLength(convert(length))
    setUnit(next)
  }

  const field = 'mt-1 block w-full border border-line bg-white px-3 py-2.5 text-ink tabular-nums focus:border-ink focus:outline-none focus:ring-2 focus:ring-blue-700/30'
  const label = 'block text-sm font-medium text-ink'
  const hint = 'mt-1 text-xs text-slate-500 leading-relaxed'

  return (
    <div {...toolUseProps('horse_weight')} className={compact ? '' : 'border border-line bg-white'}>
      <div className={compact ? '' : 'grid sm:grid-cols-[1.2fr_1fr]'}>
        <div className={compact ? '' : 'p-6 sm:p-8 border-b border-line sm:border-b-0 sm:border-r'}>
          <fieldset>
            <legend className="sr-only">Units</legend>
            <div className="inline-flex border border-line" role="radiogroup" aria-label="Units">
              {(['cm', 'in'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  role="radio"
                  aria-checked={unit === u}
                  onClick={() => switchUnit(u)}
                  className={`px-4 py-1.5 text-sm font-medium ${unit === u ? 'bg-ink text-white' : 'bg-white text-slate-700 hover:bg-paper'}`}
                >
                  {u === 'cm' ? 'Centimetres' : 'Inches'}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-5 grid grid-cols-2 gap-4">
            <div>
              <label htmlFor={`${id}-girth`} className={label}>Girth ({unit})</label>
              <input id={`${id}-girth`} type="number" inputMode="decimal" min={0} value={girth} onChange={(e) => setGirth(e.target.value)} className={field} />
              <p className={hint}>Round the body just behind the elbow, read when the horse has breathed out.</p>
            </div>
            <div>
              <label htmlFor={`${id}-length`} className={label}>Length ({unit})</label>
              <input id={`${id}-length`} type="number" inputMode="decimal" min={0} value={length} onChange={(e) => setLength(e.target.value)} className={field} />
              <p className={hint}>Point of the shoulder to the point of the buttock.</p>
            </div>
          </div>
        </div>

        <div className={compact ? 'mt-4' : 'p-6 sm:p-8 bg-paper flex flex-col justify-center'} aria-live="polite">
          <p className="text-sm text-slate-600">Estimated weight</p>
          <p className="mt-1 font-display text-4xl text-ink tabular-nums">
            {kg ? `${kg.toLocaleString('en-GB')}kg` : '–'}
          </p>
          {!kg && <p className={hint}>Enter both measurements for an adult horse or pony.</p>}
          {kg && onUse && (
            <button
              type="button"
              onClick={() => onUse(kg)}
              className="mt-4 inline-flex items-center justify-center bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Use {kg.toLocaleString('en-GB')}kg for this horse
            </button>
          )}
          {kg && linkToPayload && (
            <a
              href={`/horsebox-payload-calculator?horses=${kg}`}
              className="mt-4 font-medium text-blue-700 underline underline-offset-4 hover:text-blue-800"
            >
              Will a horsebox carry {kg.toLocaleString('en-GB')}kg of horse? Check it
            </a>
          )}
          {!compact && (
            <p className="mt-6 text-xs text-slate-500 leading-relaxed">
              An estimate from the Carroll and Huntington formula, for adult horses and ponies, not foals. A weighbridge gives
              the true figure.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

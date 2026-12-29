"use client"

import { useEffect, useId, useMemo, useState } from 'react'
import { Minus, Plus, Ruler } from 'lucide-react'
import HorseWeightCalculator from '@/components/tools/HorseWeightCalculator'
import { licenceForPlate } from '@/lib/horse-weight'
import { toolUseProps } from '@/lib/analytics'

export type CalcBox = {
  slug: string
  name: string
  payloadKg: number
  /** The figure is the most the box carries ("up to"), before extras. */
  upTo?: boolean
}

export type CalcClass = {
  /** "3.5 tonne" */
  title: string
  /** "3,500kg" or "7,200kg or 7,500kg" */
  plateText: string
  /** Short licence line: "Car licence (category B)". */
  licence: string
  href: string
  /** Our models in the class that state a payload. */
  models: CalcBox[]
  /** Our models in the class that do not, by name. */
  unstated: string[]
}

type Props = {
  classes: CalcClass[]
  /** Every model with a stated payload, for checking one box. */
  boxes: CalcBox[]
}

const MAX_HORSES = 4
const OWN = '__own__'

function num(value: string, max = 10000): number {
  const n = parseFloat(value)
  if (!Number.isFinite(n) || n < 0) return 0
  return Math.min(n, max)
}

const kg = (n: number) => `${Math.round(n).toLocaleString('en-GB')}kg`

/**
 * The standalone payload calculator: adds up a load, then sets it against
 * each weight class JTH builds, so the visitor sees which weight carries it.
 * It opens on two larger horses and two people, the load that most often
 * outgrows a 3.5 tonne box. Every default is a starting point, and the copy
 * never calls a load "safe": only under, near or over a stated payload.
 *
 * ?horses=520,480 in the address fills in the horses (the horse weight
 * calculator links here that way).
 */
export default function PayloadCalculator({ classes, boxes }: Props) {
  const id = useId()
  const [horses, setHorses] = useState<string[]>(['550', '550'])
  const [measuring, setMeasuring] = useState<number | null>(null)
  const [people, setPeople] = useState('2')
  const [personKg, setPersonKg] = useState('80')
  const [water, setWater] = useState('40')
  const [kit, setKit] = useState('120')
  const [slug, setSlug] = useState(boxes[0]?.slug ?? OWN)
  const [plate, setPlate] = useState('3500')
  const [unladen, setUnladen] = useState('2600')

  useEffect(() => {
    try {
      const raw = new URLSearchParams(window.location.search).get('horses')
      if (!raw) return
      const list = raw
        .split(',')
        .map((v) => Math.round(num(v, 1500)))
        .filter((v) => v > 0)
        .slice(0, MAX_HORSES)
      if (list.length) setHorses(list.map(String))
    } catch {
      /* a malformed address leaves the defaults */
    }
  }, [])

  const parts = useMemo(() => {
    const horseKg = horses.reduce((s, h) => s + num(h, 1500), 0)
    return [
      { label: horses.length === 1 ? 'Horse' : `${horses.length} horses`, kg: horseKg },
      { label: 'People', kg: num(people, 9) * num(personKg, 250) },
      { label: 'Water', kg: num(water, 1000) },
      { label: 'Tack, feed and kit', kg: num(kit, 3000) },
    ]
  }, [horses, people, personKg, water, kit])
  const total = parts.reduce((s, p) => s + p.kg, 0)

  // Each class against the load: how many of our models in it carry it.
  const verdicts = classes.map((c) => {
    const fits = c.models.filter((m) => m.payloadKg >= total)
    const best = Math.max(0, ...c.models.map((m) => m.payloadKg))
    const allUpTo = c.models.length > 0 && c.models.every((m) => m.upTo)
    const tight = fits.length > 0 && fits.every((m) => m.payloadKg - total < m.payloadKg * 0.1)
    return { c, fits, best, allUpTo, tight }
  })
  // The lightest class where at least one model carries it with some room.
  const answer = verdicts.find((v) => v.fits.length > 0 && !v.tight) ?? verdicts.find((v) => v.fits.length > 0)

  // One particular box.
  const selected = slug === OWN ? undefined : boxes.find((b) => b.slug === slug)
  const plateKg = num(plate, 44000)
  const ownPayload = Math.max(0, plateKg - num(unladen, 44000))
  const boxPayload = selected ? selected.payloadKg : ownPayload
  const boxMargin = boxPayload - total
  const ownLicence = slug === OWN ? licenceForPlate(plateKg) : null

  const field = 'mt-1 block w-full border border-line bg-white px-3 py-2.5 text-ink tabular-nums focus:border-ink focus:outline-none focus:ring-2 focus:ring-blue-700/30'
  const label = 'block text-sm font-medium text-ink'
  const hint = 'mt-1 text-xs text-slate-500 leading-relaxed'

  return (
    <div {...toolUseProps('payload_calculator')} className="border border-line bg-white">
      <div className="grid lg:grid-cols-[1fr_1.1fr]">
        {/* The load */}
        <div className="p-6 sm:p-8 border-b border-line lg:border-b-0 lg:border-r">
          <h3 className="font-display text-2xl text-ink">1. What you carry</h3>

          <fieldset className="mt-6">
            <legend className={label}>Horses (kg each)</legend>
            <div className="mt-1 space-y-3">
              {horses.map((h, i) => (
                <div key={i}>
                  <div className="flex items-center gap-2">
                    <label htmlFor={`${id}-horse-${i}`} className="sr-only">Horse {i + 1} weight in kilograms</label>
                    <input
                      id={`${id}-horse-${i}`}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      value={h}
                      onChange={(e) => setHorses(horses.map((v, j) => (j === i ? e.target.value : v)))}
                      className={field + ' mt-0'}
                    />
                    <button
                      type="button"
                      onClick={() => setMeasuring(measuring === i ? null : i)}
                      aria-expanded={measuring === i}
                      className="shrink-0 inline-flex items-center gap-1.5 border border-line px-3 py-2.5 text-sm text-slate-700 hover:border-ink hover:text-ink"
                    >
                      <Ruler className="h-4 w-4" aria-hidden="true" />
                      <span>Measure</span>
                    </button>
                    {horses.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setHorses(horses.filter((_, j) => j !== i))
                          setMeasuring(null)
                        }}
                        className="shrink-0 border border-line p-2.5 text-slate-600 hover:border-ink hover:text-ink"
                        aria-label={`Remove horse ${i + 1}`}
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  {measuring === i && (
                    <div className="mt-3 border border-line bg-paper p-4">
                      <p className="mb-3 text-sm text-slate-700">Work out horse {i + 1}&apos;s weight from a tape measure:</p>
                      <HorseWeightCalculator
                        compact
                        onUse={(w) => {
                          setHorses(horses.map((v, j) => (j === i ? String(w) : v)))
                          setMeasuring(null)
                        }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
            {horses.length < MAX_HORSES && (
              <button
                type="button"
                onClick={() => setHorses([...horses, horses[horses.length - 1] ?? '550'])}
                className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800"
              >
                <Plus className="h-4 w-4" aria-hidden="true" /> Add a horse
              </button>
            )}
            <p className={hint}>Use a weighbridge, a weigh tape or Measure. Most owners guess light.</p>
          </fieldset>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div>
              <label htmlFor={`${id}-people`} className={label}>People on board</label>
              <input id={`${id}-people`} type="number" inputMode="numeric" min={0} max={9} value={people} onChange={(e) => setPeople(e.target.value)} className={field} />
            </div>
            <div>
              <label htmlFor={`${id}-person`} className={label}>kg each</label>
              <input id={`${id}-person`} type="number" inputMode="numeric" min={0} value={personKg} onChange={(e) => setPersonKg(e.target.value)} className={field} />
            </div>
          </div>
          <p className={hint}>Count the driver unless the box was weighed with the driver aboard.</p>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div>
              <label htmlFor={`${id}-water`} className={label}>Water (litres)</label>
              <input id={`${id}-water`} type="number" inputMode="numeric" min={0} value={water} onChange={(e) => setWater(e.target.value)} className={field} />
              <p className={hint}>A litre weighs a kilo. Count a full living tank if you travel with it full.</p>
            </div>
            <div>
              <label htmlFor={`${id}-kit`} className={label}>Tack, feed, kit (kg)</label>
              <input id={`${id}-kit`} type="number" inputMode="numeric" min={0} value={kit} onChange={(e) => setKit(e.target.value)} className={field} />
              <p className={hint}>Saddles, hay, rugs, buckets, gas.</p>
            </div>
          </div>

          <dl className="mt-8 border-t border-line">
            {parts.map((p) => (
              <div key={p.label} className="flex items-baseline justify-between gap-6 border-b border-line py-2">
                <dt className="text-slate-600">{p.label}</dt>
                <dd className="tabular-nums text-ink">{kg(p.kg)}</dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-6 py-3">
              <dt className="font-medium text-ink">Your load</dt>
              <dd className="tabular-nums font-display text-2xl text-ink">{kg(total)}</dd>
            </div>
          </dl>
        </div>

        {/* Against each weight */}
        <div className="p-6 sm:p-8 bg-paper">
          <h3 className="font-display text-2xl text-ink">2. Which weight carries it</h3>
          <p className="mt-4 text-lg text-ink" aria-live="polite">
            {answer ? (
              <>
                The lightest horsebox that carries this load is a{' '}
                <strong className="font-semibold">{answer.c.title}</strong>
                {answer.allUpTo ? <>, before extras</> : null}
                {answer.tight ? <>, with very little to spare</> : null}.
              </>
            ) : (
              <>This load is more than any horsebox we build will carry.</>
            )}
          </p>

          <ul className="mt-6 space-y-4">
            {verdicts.map(({ c, fits, best, allUpTo }) => {
              const over = fits.length === 0
              const tone = over ? 'border-red-600' : 'border-emerald-600'
              return (
                <li key={c.title} className={`border-l-4 ${tone} bg-white p-4`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <p className="font-display text-xl text-ink">{c.title}</p>
                    <p className="text-sm text-slate-600">{c.licence}</p>
                  </div>
                  <p className={`mt-2 font-medium ${over ? 'text-red-700' : 'text-emerald-800'}`}>
                    {c.models.length === 0
                      ? 'Payload on request'
                      : over
                      ? `Over by ${kg(total - best)} on every model we build`
                      : fits.length === c.models.length
                      ? c.models.length === 1
                        ? `Carries it, with ${kg(fits[0].payloadKg - total)} to spare`
                        : `All ${c.models.length} of our models carry it`
                      : `${fits.length} of our ${c.models.length} models carry it`}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {c.models.length > 0 ? (
                      <>
                        Payload {allUpTo ? 'up to ' : ''}
                        {c.models.length > 1 && !allUpTo
                          ? `${kg(Math.min(...c.models.map((m) => m.payloadKg)))} to ${kg(best)}`
                          : kg(best)}
                        {allUpTo ? ', depending on extras' : ''}
                        {c.unstated.length ? `. ${c.unstated.join(' and ')}: ask us` : ''}.
                      </>
                    ) : (
                      <>{c.unstated.join(' and ')}: ask us for the figure for your build.</>
                    )}{' '}
                    <a href={c.href} className="text-blue-700 underline underline-offset-4 hover:text-blue-800">See our {c.title} horseboxes</a>
                  </p>
                  {!over && allUpTo && (
                    <p className="mt-2 text-sm text-slate-600">
                      That figure is before extras: each one you add to the build comes off it.
                    </p>
                  )}
                </li>
              )
            })}
          </ul>

          <div className="mt-8 border-t border-line pt-6">
            <h4 className="text-sm font-medium tracking-wide text-slate-600">Check one horsebox</h4>
            <label htmlFor={`${id}-box`} className="sr-only">Horsebox</label>
            <select id={`${id}-box`} value={slug} onChange={(e) => setSlug(e.target.value)} className={field}>
              {boxes.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name} · {b.upTo ? 'up to ' : ''}{kg(b.payloadKg)}
                </option>
              ))}
              <option value={OWN}>Another horsebox: enter its weights</option>
            </select>
            {slug === OWN && (
              <div className="mt-3 grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor={`${id}-plate`} className={label}>Plated weight (kg)</label>
                  <input id={`${id}-plate`} type="number" inputMode="numeric" min={0} value={plate} onChange={(e) => setPlate(e.target.value)} className={field} />
                </div>
                <div>
                  <label htmlFor={`${id}-unladen`} className={label}>Empty weight (kg)</label>
                  <input id={`${id}-unladen`} type="number" inputMode="numeric" min={0} value={unladen} onChange={(e) => setUnladen(e.target.value)} className={field} />
                </div>
                <p className="col-span-2 -mt-2 text-xs text-slate-500 leading-relaxed">
                  The plated weight is on the plate or the V5C; the empty weight from a weighbridge ticket, with fuel and your
                  usual water on board.
                </p>
              </div>
            )}
            <p className="mt-4 text-ink" aria-live="polite">
              {boxPayload <= 0 ? (
                <>Enter the plated and empty weights.</>
              ) : boxMargin >= 0 ? (
                <>
                  Payload {selected?.upTo ? 'up to ' : ''}{kg(boxPayload)}:{' '}
                  <strong className="font-semibold text-emerald-800">{kg(boxMargin)} spare</strong>
                  {selected?.upTo ? ', before extras' : ''}.
                </>
              ) : (
                <>
                  Payload {selected?.upTo ? 'up to ' : ''}{kg(boxPayload)}:{' '}
                  <strong className="font-semibold text-red-700">{kg(-boxMargin)} over</strong>. Driving over the plated weight
                  is an offence and can invalidate your insurance.
                </>
              )}
              {ownLicence ? (
                <>
                  {' '}At {kg(plateKg)} it needs{' '}
                  {ownLicence === 'B' ? 'a car licence (category B)' : ownLicence === 'C1' ? 'a C1 licence' : 'a category C licence'}.
                </>
              ) : null}
            </p>
          </div>

          <p className="mt-8 text-xs text-slate-600 leading-relaxed">
            A guide, not a weighbridge. Our payloads are as each model page states them; the box you buy should be weighed as
            built, each axle has its own limit too, and the plate is the limit that counts.
          </p>
        </div>
      </div>
    </div>
  )
}

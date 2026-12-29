"use client"

import { useId, useMemo, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { toolUseProps } from '@/lib/analytics'

type BoxOption = {
  slug: string
  name: string
  payloadKg: number
  /** The figure is the most the box carries ("up to"), before extras. */
  upTo?: boolean
}

type Props = {
  /** Models to check against, with the payload their own page states. */
  boxes: BoxOption[]
  /** Slug selected on load. */
  initialSlug?: string
  /** One entry per horse, in kilograms. */
  initialHorses?: number[]
  /** Where to send someone whose load does not fit. */
  heavierRange?: { label: string; href: string }
}

const OWN_FIGURE = '__own__'
const MAX_HORSES = 4

function clampNumber(value: string, max = 10000): number {
  const n = parseFloat(value)
  if (!Number.isFinite(n) || n < 0) return 0
  return Math.min(n, max)
}

/**
 * Adds up a day's load against a horsebox's payload.
 *
 * Every default is a starting point for the visitor to overwrite, not a claim
 * about their horse or kit, and the copy says so. The verdict never says a
 * load is "safe": only that it is under, near or over the stated payload.
 */
export default function PayloadChecker({ boxes, initialSlug, initialHorses = [550], heavierRange }: Props) {
  const id = useId()
  const [slug, setSlug] = useState(initialSlug ?? boxes[0]?.slug ?? OWN_FIGURE)
  const [ownPayload, setOwnPayload] = useState('1000')
  const [horses, setHorses] = useState<string[]>(initialHorses.map(String))
  const [people, setPeople] = useState('2')
  const [personKg, setPersonKg] = useState('80')
  const [waterLitres, setWaterLitres] = useState('40')
  const [kitKg, setKitKg] = useState('120')

  const selected = slug === OWN_FIGURE ? undefined : boxes.find((b) => b.slug === slug)
  const payload = slug === OWN_FIGURE ? clampNumber(ownPayload) : selected?.payloadKg ?? 0
  // An "up to" payload is the box before extras. A load that fits it has
  // not been shown to fit the box someone will actually order.
  const ceiling = selected?.upTo === true

  const parts = useMemo(() => {
    const horseKg = horses.reduce((sum, h) => sum + clampNumber(h, 1500), 0)
    const peopleKg = clampNumber(people, 9) * clampNumber(personKg, 250)
    const water = clampNumber(waterLitres, 1000)
    const kit = clampNumber(kitKg, 3000)
    return [
      { label: horses.length === 1 ? 'Horse' : `${horses.length} horses`, kg: horseKg },
      { label: 'People', kg: peopleKg },
      { label: 'Water', kg: water },
      { label: 'Tack, feed and kit', kg: kit },
    ]
  }, [horses, people, personKg, waterLitres, kitKg])

  const total = parts.reduce((sum, p) => sum + p.kg, 0)
  const margin = payload - total
  const usedPct = payload > 0 ? Math.min((total / payload) * 100, 100) : 100

  // Under 10% of payload left is legal but leaves nothing for a full hay net
  // and a bucket of water, which is how boxes end up over on the day.
  const status: 'over' | 'tight' | 'ok' =
    payload <= 0 || margin < 0 ? 'over' : margin < payload * 0.1 ? 'tight' : 'ok'

  const statusCopy = {
    over: {
      title: payload <= 0 ? 'Enter a payload to check against' : `${Math.abs(Math.round(margin)).toLocaleString('en-GB')}kg over`,
      body: payload <= 0
        ? 'Use the figure from the weighbridge ticket or the plate, less the unladen weight.'
        : 'This load is over the stated payload. Driving over the plated weight is an offence, can invalidate your insurance, and makes the box slower to stop.',
      bar: 'bg-red-600',
      text: 'text-red-700',
    },
    tight: {
      title: `${Math.round(margin).toLocaleString('en-GB')}kg spare`,
      body: ceiling
        ? 'Inside the most this box carries, but with little room, and that figure is before extras. Any extra on the build, a full water tank or another passenger can take you over.'
        : 'Inside the payload, but with little room. A full water tank, an extra passenger or a heavier rug can take you over.',
      bar: 'bg-amber-500',
      text: 'text-amber-800',
    },
    ok: {
      title: `${Math.round(margin).toLocaleString('en-GB')}kg spare`,
      body: ceiling
        ? 'Inside the most this box carries. That figure is before extras, and each one you add comes off it, so ask us for the weight of the box as you would specify it and check it on a weighbridge, loaded as you would travel.'
        : 'Inside the stated payload with room to spare. Check it on a weighbridge, loaded as you would travel, before you rely on it.',
      bar: 'bg-emerald-600',
      text: 'text-emerald-800',
    },
  }[status]

  const field = 'mt-1 block w-full border border-line bg-white px-3 py-2.5 text-ink tabular-nums focus:border-ink focus:outline-none focus:ring-2 focus:ring-blue-700/30'
  const label = 'block text-sm font-medium text-ink'
  const hint = 'mt-1 text-xs text-slate-500 leading-relaxed'

  return (
    <div {...toolUseProps('payload_checker')} className="border border-line bg-white">
      <div className="grid lg:grid-cols-[1.15fr_1fr]">
        {/* Inputs */}
        <div className="p-6 sm:p-8 border-b border-line lg:border-b-0 lg:border-r">
          <div>
            <label htmlFor={`${id}-box`} className={label}>Horsebox</label>
            <select
              id={`${id}-box`}
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className={field}
            >
              {boxes.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name} · {b.upTo ? 'up to ' : ''}{b.payloadKg.toLocaleString('en-GB')}kg
                </option>
              ))}
              <option value={OWN_FIGURE}>Another horsebox: enter its payload</option>
            </select>
            {slug === OWN_FIGURE ? (
              <div className="mt-3">
                <label htmlFor={`${id}-own`} className={label}>Payload (kg)</label>
                <input
                  id={`${id}-own`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={ownPayload}
                  onChange={(e) => setOwnPayload(e.target.value)}
                  className={field}
                />
                <p className={hint}>Plated weight less the weighbridge weight of the empty box.</p>
              </div>
            ) : (
              <p className={hint}>
                Payload as stated on the model&apos;s own page.
                {ceiling
                  ? ' “Up to” is the most this box carries: every extra you add to the build comes off it, so ask us for the weight of yours.'
                  : null}
              </p>
            )}
          </div>

          <fieldset className="mt-7">
            <legend className={label}>Horses (kg each)</legend>
            <div className="mt-1 space-y-2">
              {horses.map((h, i) => (
                <div key={i} className="flex items-center gap-2">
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
                  {horses.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setHorses(horses.filter((_, j) => j !== i))}
                      className="shrink-0 border border-line p-2.5 text-slate-600 hover:border-ink hover:text-ink"
                      aria-label={`Remove horse ${i + 1}`}
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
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
            <p className={hint}>
              Use a weighbridge or weigh tape, or{' '}
              <a href="/how-much-does-a-horse-weigh" className="text-blue-700 underline underline-offset-2 hover:text-blue-800">work it out from two measurements</a>.
              Most owners guess light.
            </p>
          </fieldset>

          <div className="mt-7 grid grid-cols-2 gap-4">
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

          <div className="mt-7 grid grid-cols-2 gap-4">
            <div>
              <label htmlFor={`${id}-water`} className={label}>Water (litres)</label>
              <input id={`${id}-water`} type="number" inputMode="numeric" min={0} value={waterLitres} onChange={(e) => setWaterLitres(e.target.value)} className={field} />
              <p className={hint}>A litre weighs a kilo.</p>
            </div>
            <div>
              <label htmlFor={`${id}-kit`} className={label}>Tack, feed, kit (kg)</label>
              <input id={`${id}-kit`} type="number" inputMode="numeric" min={0} value={kitKg} onChange={(e) => setKitKg(e.target.value)} className={field} />
              <p className={hint}>Saddles, hay, rugs, buckets, gas.</p>
            </div>
          </div>
        </div>

        {/* Result */}
        <div className="p-6 sm:p-8 bg-paper flex flex-col">
          <h3 className="text-sm font-medium tracking-wide text-slate-600">Your load</h3>
          <dl className="mt-4">
            {parts.map((p) => (
              <div key={p.label} className="flex items-baseline justify-between gap-6 border-t border-line py-2.5 first:border-t-0">
                <dt className="text-slate-600">{p.label}</dt>
                <dd className="tabular-nums text-ink">{Math.round(p.kg).toLocaleString('en-GB')}kg</dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-6 border-t-2 border-ink py-3">
              <dt className="font-medium text-ink">Total</dt>
              <dd className="tabular-nums font-medium text-ink">{Math.round(total).toLocaleString('en-GB')}kg</dd>
            </div>
            <div className="flex items-baseline justify-between gap-6 pb-1">
              <dt className="text-slate-600">Payload</dt>
              <dd className="tabular-nums text-ink">{Math.round(payload).toLocaleString('en-GB')}kg</dd>
            </div>
          </dl>

          <div className="mt-5 h-2 w-full bg-line" aria-hidden="true">
            <div className={`h-2 ${statusCopy.bar} transition-[width] duration-300`} style={{ width: `${usedPct}%` }} />
          </div>

          <div className="mt-6" aria-live="polite">
            <p className={`font-display text-3xl leading-tight ${statusCopy.text}`}>{statusCopy.title}</p>
            <p className="mt-3 text-slate-700 leading-relaxed">{statusCopy.body}</p>
            {status !== 'ok' && heavierRange && (
              <p className="mt-4">
                <a href={heavierRange.href} className="font-medium text-blue-700 underline underline-offset-4 hover:text-blue-800">
                  {heavierRange.label}
                </a>
              </p>
            )}
          </div>

          <p className="mt-auto pt-8 text-xs text-slate-600 leading-relaxed">
            A guide, not a weighbridge. Payload figures are as each model page states them; the box you
            buy should be weighed as built, and the plate is the limit that counts.
          </p>
        </div>
      </div>
    </div>
  )
}

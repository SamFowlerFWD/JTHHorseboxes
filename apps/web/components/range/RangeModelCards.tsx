import Link from 'next/link'
import Image from 'next/image'
import { Check } from 'lucide-react'
import { formatGBP, type RangeModel } from '@/lib/range'

/**
 * One card per model on a range page: photograph, price, the three figures a
 * buyer compares first, and the safety list exactly as the model page has it.
 * Everything comes from lib/range.ts, so there is nothing here to keep in step.
 */
export default function RangeModelCards({ models, headingLevel = 'h3' }: { models: RangeModel[]; headingLevel?: 'h2' | 'h3' }) {
  const Heading = headingLevel

  return (
    <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
      {models.map((m) => (
        <article key={m.slug} className="group flex flex-col border border-line bg-white">
          <Link href={`/models/${m.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-paper" tabIndex={-1} aria-hidden="true">
            {m.image ? (
              <Image
                src={m.image}
                alt=""
                fill
                sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
            ) : (
              <span className="flex h-full items-center justify-center text-sm text-slate-500">Photography in preparation</span>
            )}
          </Link>

          <div className="flex flex-1 flex-col p-6">
            <div className="flex items-baseline justify-between gap-4">
              <Heading className="font-display text-2xl leading-tight text-ink">
                <Link href={`/models/${m.slug}`} className="hover:text-blue-700">
                  {m.name}
                </Link>
              </Heading>
              <p className="shrink-0 text-right">
                {m.priceGBP ? (
                  <>
                    <span className="mr-1 text-sm text-slate-500">From</span>
                    <span className="text-xl tabular-nums text-ink">{formatGBP(m.priceGBP)}</span>
                  </>
                ) : (
                  <span className="text-sm text-slate-500">Price on application</span>
                )}
              </p>
            </div>
            {m.priceGBP ? <p className="mt-1 text-right text-xs text-slate-500">body build only · exc. VAT</p> : null}

            <dl className="mt-5 border-t border-line">
              <div className="flex items-baseline justify-between gap-6 border-b border-line py-2.5">
                <dt className="text-slate-600">Payload</dt>
                <dd className="text-right tabular-nums font-medium text-ink">{m.payloadText || 'See model page'}</dd>
              </div>
              {m.length && (
                <div className="flex items-baseline justify-between gap-6 border-b border-line py-2.5">
                  <dt className="text-slate-600">Overall length</dt>
                  <dd className="text-right tabular-nums text-ink">{m.length}</dd>
                </div>
              )}
              {m.licence && (
                <div className="flex items-baseline justify-between gap-6 border-b border-line py-2.5">
                  <dt className="text-slate-600">Licence</dt>
                  <dd className="text-right text-ink">{m.licence}</dd>
                </div>
              )}
            </dl>
            {m.advice && (
              <p className="mt-4 border-l-2 border-brass pl-3 text-sm leading-relaxed text-slate-700">{m.advice}</p>
            )}

            <h4 className="mt-6 text-sm font-medium tracking-wide text-slate-600">Safety equipment</h4>
            <ul className="mt-3 space-y-2">
              {m.safety.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brass" strokeWidth={1.75} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-6">
              <Link
                href={`/models/${m.slug}`}
                className="inline-flex w-full items-center justify-center bg-blue-700 px-4 py-3 font-semibold text-white transition-colors hover:bg-blue-800"
              >
                {m.name}: full specification
              </Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}

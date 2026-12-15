import Link from 'next/link'
import type { Metadata } from 'next'
import { Phone } from 'lucide-react'
import Schema, { generateBreadcrumbSchema, generateFAQSchema } from '@/components/Schema'
import RangeFaq, { overweightFaq, type FaqItem } from '@/components/range/RangeFaq'
import { loadRange, payloadSpan, payloadRangeText, formatKg, SOURCES, type RangeModel } from '@/lib/range'

/*
 * "How much does a horsebox weigh" and its wordings: small (10 to 30 searches
 * a month each in the UK, Google Ads via DataForSEO, 15 Dec 2026), but the
 * people asking are about to buy. On 15 Dec 2026 page one was one builder's
 * weight-class page, forums and a marketplace, and Google's AI overview was
 * quoting payload ranges from nowhere in particular.
 *
 * What no other page has is real empty weights. These are worked out, not
 * typed: the plated weight less the payload each model page states, so they
 * move when a payload is corrected. Where a payload is a ceiling ("up to 1
 * tonne, depending on extras") the empty weight is a floor ("or more").
 * Models with no stated payload (Progeny 35, Helios 75) are left out of the
 * figures rather than guessed.
 *
 * Definitions are GOV.UK's ("Vehicle weights explained"); weighing advice is
 * the British Horse Society's and GOV.UK's. Kevin Parker's older article,
 * /blog/horsebox-payloads, covers the terms and weight certificates in more
 * depth, so this page links to it rather than repeating it.
 */

const PAGE_URL = 'https://jthltd.co.uk/how-much-does-a-horsebox-weigh'
const ext = 'text-blue-700 underline underline-offset-4 hover:text-blue-800'
const PAYLOADS_ARTICLE = '/blog/horsebox-payloads'

const SRC = {
  WEIGHTS: 'https://www.gov.uk/vehicle-weights-explained',
  WEIGHBRIDGE: 'https://www.gov.uk/find-weighbridge',
  BHS: SOURCES.BHS_WEIGHING,
  LICENCE: SOURCES.LICENCE_CATEGORIES,
} as const

/** Empty weight for a range: plated weight less the stated payloads. */
function emptyText(models: RangeModel[], plateKg: number): string | null {
  const span = payloadSpan(models)
  if (!span) return null
  const stated = models.filter((m) => m.payloadKg != null)
  if (stated.every((m) => m.payloadUpTo)) return `${formatKg(plateKg - span.max)} or more`
  const lo = plateKg - span.max
  const hi = plateKg - span.min
  return lo === hi ? `about ${formatKg(lo)}` : `about ${formatKg(lo)} to ${formatKg(hi)}`
}

const R35 = loadRange('35')
const R45 = loadRange('45')
const R72 = loadRange('72')

const EMPTY_35 = emptyText(R35, 3500)
const EMPTY_45 = emptyText(R45, 4500)
const EMPTY_72 = emptyText(R72, 7200)
const NAMED_72 = R72.filter((m) => m.payloadKg != null).map((m) => m.name)

const ROWS = [
  { size: '3.5 tonne', href: '/3-5-tonne-horseboxes', plate: 3500, payload: payloadRangeText(R35), empty: EMPTY_35, note: null },
  { size: '4.5 tonne', href: '/4-5-tonne-horseboxes', plate: 4500, payload: payloadRangeText(R45), empty: EMPTY_45, note: null },
  {
    size: '7.2 tonne',
    href: '/7-5-tonne-horseboxes',
    plate: 7200,
    payload: payloadRangeText(R72),
    empty: EMPTY_72,
    note: NAMED_72.length === 1 ? NAMED_72[0] : null,
  },
].filter((r) => r.payload && r.empty)

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** "a, b and c". The figures themselves contain commas, so no regex. */
function listOf(parts: (string | null | false)[]): string {
  const p = parts.filter((x): x is string => Boolean(x))
  return p.length > 1 ? `${p.slice(0, -1).join(', ')} and ${p[p.length - 1]}` : p[0] ?? ''
}

const SHORT_ANSWER = listOf([
  EMPTY_35 && `our 3.5 tonne horseboxes weigh ${EMPTY_35}`,
  EMPTY_45 && `our 4.5 tonne horseboxes ${EMPTY_45}`,
  EMPTY_72 && `the 7.2 tonne ${NAMED_72.length === 1 ? NAMED_72[0] : 'horseboxes'} ${EMPTY_72}`,
])

/** Models on sale with no payload figure, so not in the table. */
const UNSTATED = [...R35, ...R45, ...R72, ...loadRange('75')]
  .filter((m) => m.payloadKg == null)
  .map((m) => m.name)

export const metadata: Metadata = {
  title: { absolute: 'How Much Does a Horsebox Weigh? Empty Weights by Size | JTH' },
  description: `Empty, our 3.5 tonne horseboxes weigh ${EMPTY_35 ?? 'about 2.5 tonnes'} and our 4.5 tonne ${EMPTY_45 ?? 'about 3 tonnes'}. What the weights mean, and how to weigh yours.`,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: 'How much does a horsebox weigh?',
    description: 'Real empty weights for 3.5, 4.5 and 7.2 tonne horseboxes, and how to weigh your own.',
    url: PAGE_URL,
    type: 'website',
    images: ['/models/professional-35/01.webp'],
  },
}

export default function HorseboxWeightPage() {
  const span35 = payloadRangeText(R35)

  const faqs: FaqItem[] = [
    {
      question: 'How much does a horsebox weigh?',
      answerText: `It depends on the size and the build. Empty, ${SHORT_ANSWER}. That is the plated weight less the payload we state for each model. Loaded, no horsebox may weigh more than the figure on its plate.`,
      answer: (
        <p>
          It depends on the size and the build. Empty, {SHORT_ANSWER}. That is the plated weight less the payload we state for
          each model. Loaded, no horsebox may weigh more than the figure on its plate.
        </p>
      ),
    },
    {
      question: 'What weight can a 3.5 tonne horsebox carry?',
      answerText: `Ours carry ${span35 ?? 'up to about a tonne'}. That is enough for one horse, or two ponies, with their kit. Everything on board counts: horses, people, water, fuel, tack and feed. Our payload calculator adds it up for you.`,
      answer: (
        <p>
          Ours carry {span35 ?? 'up to about a tonne'}. That is enough for one horse, or two ponies, with their kit. Everything
          on board counts: horses, people, water, fuel, tack and feed. Our{' '}
          <Link href="/horsebox-payload-calculator" className={ext}>payload calculator</Link> adds it up for you.
        </p>
      ),
    },
    {
      question: 'What weight horsebox can I drive on a car licence?',
      answerText:
        'Up to 3,500kg maximum authorised mass. That is the weight on the plate, not what the horsebox weighs on the day, so a 4.5 tonne horsebox needs a C1 licence even when it is empty. If you passed your car test before 1 January 1997, your licence will usually include C1 already.',
      answer: (
        <p>
          Up to 3,500kg <a href={SRC.LICENCE} className={ext} rel="noopener">maximum authorised mass</a>. That is the weight on
          the plate, not what the horsebox weighs on the day, so a 4.5 tonne horsebox needs a{' '}
          <Link href="/c1-licence" className={ext}>C1 licence</Link> even when it is empty. If you passed your car test before 1
          January 1997, your licence will usually include C1 already.
        </p>
      ),
    },
    {
      question: 'What does down-plated mean?',
      answerText:
        'GOV.UK says a vehicle that is unlikely to be used at its potential maximum weight may be down-plated, which means a lower weight is shown on its plate. The lower figure is the one that counts, for your licence and for what you can carry, so check the plate itself rather than the advert.',
      answer: (
        <p>
          <a href={SRC.WEIGHTS} className={ext} rel="noopener">GOV.UK</a> says a vehicle that is unlikely to be used at its
          potential maximum weight may be down-plated, which means a lower weight is shown on its plate. The lower figure is the
          one that counts, for your licence and for what you can carry, so check the plate itself rather than the advert.
        </p>
      ),
    },
    {
      question: 'Where can I weigh my horsebox?',
      answerText:
        "On a weighbridge. GOV.UK's weighbridge finder lists them by postcode. Most are run by private businesses, so call first to check the cost, the opening hours and that your horsebox will fit.",
      answer: (
        <p>
          On a weighbridge. GOV.UK&apos;s <a href={SRC.WEIGHBRIDGE} className={ext} rel="noopener">weighbridge finder</a> lists
          them by postcode. Most are run by private businesses, so call first to check the cost, the opening hours and that your
          horsebox will fit.
        </p>
      ),
    },
    overweightFaq(3500, { dvsa: SOURCES.DVSA_SANCTIONS, payloadsArticle: PAYLOADS_ARTICLE }),
  ]

  const breadcrumbs = [
    { name: 'Home', url: 'https://jthltd.co.uk' },
    { name: 'How Much Does a Horsebox Weigh?', url: PAGE_URL },
  ]

  const terms = [
    {
      t: 'Plated weight',
      b: 'The most the horsebox may weigh on the road, loaded. Also called maximum authorised mass (MAM) or gross vehicle weight. It is normally on a plate or sticker fitted to the vehicle.',
    },
    {
      t: 'Empty weight',
      b: 'The horsebox with no passengers, goods or other items on board. Also called unladen weight. It includes the body and everything normally fitted, but not fuel.',
    },
    {
      t: 'Payload',
      b: 'The difference between the two: everything you can put on board. Horses, people, water, fuel, tack and feed all come out of it.',
    },
  ]

  const steps = [
    {
      t: 'Find the plated weight',
      b: <>It is on a plate or sticker fitted to the vehicle. That figure is your limit, whatever an advert says.</>,
    },
    {
      t: 'Find a weighbridge',
      b: (
        <>
          GOV.UK&apos;s <a href={SRC.WEIGHBRIDGE} className={ext} rel="noopener">weighbridge finder</a> lists them by postcode.
          Call first: most are private businesses, and you need to know the cost, the hours and that the horsebox will fit.
        </>
      ),
    },
    {
      t: 'Weigh it empty',
      b: (
        <>
          With your usual fuel and water on board, as the{' '}
          <a href={SRC.BHS} className={ext} rel="noopener">British Horse Society</a> suggests. Take that from the plated weight:
          what is left is your real payload.
        </>
      ),
    },
    {
      t: 'Weigh it loaded',
      b: (
        <>
          With the horses, people and kit you usually take. It must come in under the plate, and each axle has its own limit too.
          Before you go, the <Link href="/horsebox-payload-calculator" className={ext}>payload calculator</Link> tells you
          roughly where you will land.
        </>
      ),
    },
  ]

  return (
    <>
      <Schema schema={[generateBreadcrumbSchema(breadcrumbs), generateFAQSchema(faqs.map(({ question, answerText }) => ({ question, answer: answerText })))]} />
      <main>
        <section className="bg-paper pt-12 pb-12 md:pt-16 md:pb-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-600">
              <Link href="/" className="hover:text-ink">Home</Link>
              <span className="mx-2" aria-hidden="true">/</span>
              <span aria-current="page">How much does a horsebox weigh?</span>
            </nav>
            <h1 className="font-display text-4xl md:text-5xl text-ink leading-[1.06]">How Much Does a Horsebox Weigh?</h1>
            <p className="mt-5 text-lg md:text-xl text-slate-700 leading-relaxed">
              Empty, {SHORT_ANSWER}. Loaded, none may weigh more than the figure on its plate. The gap between the two is what you
              can carry.
            </p>
          </div>
        </section>

        {/* Figures */}
        <section className="py-16 md:py-20 bg-white" aria-labelledby="figures-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="figures-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
              Empty weights, size by size
            </h2>
            <div className="mt-8">
              <table className="w-full border-collapse text-left text-[15px] md:text-base">
                <caption className="sr-only">Plated weight, payload and empty weight of our horseboxes</caption>
                <thead>
                  <tr className="border-b-2 border-ink">
                    <th scope="col" className="py-3 pr-3 md:pr-6 font-medium text-slate-600">Horsebox</th>
                    <th scope="col" className="py-3 pr-3 md:pr-6 font-medium text-slate-600">Plated weight</th>
                    <th scope="col" className="py-3 pr-3 md:pr-6 font-medium text-slate-600">Our payloads</th>
                    <th scope="col" className="py-3 font-medium text-slate-600">Empty weight</th>
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map((r) => (
                    <tr key={r.size} className="border-b border-line align-top">
                      <th scope="row" className="py-4 pr-3 md:pr-6 font-medium text-ink">
                        <Link href={r.href} className={ext}>{r.size}</Link>
                        {r.note && <span className="block text-sm font-normal text-slate-500">{r.note}</span>}
                      </th>
                      <td className="py-4 pr-3 md:pr-6 tabular-nums text-ink">{formatKg(r.plate)}</td>
                      <td className="py-4 pr-3 md:pr-6 text-ink">{r.payload && cap(r.payload)}</td>
                      <td className="py-4 font-medium text-ink">{r.empty && cap(r.empty)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-6 text-slate-700 leading-relaxed">
              Each empty weight is the plated weight less the payload we state for that model. Every extra you add makes the
              horsebox heavier, so the one you buy should be weighed.
              {UNSTATED.length > 0 && <> We don&apos;t publish a payload figure for the {listOf(UNSTATED)}, so they aren&apos;t in the table: ask us.</>}
            </p>
          </div>
        </section>

        {/* Terms */}
        <section className="py-16 md:py-20 bg-paper" aria-labelledby="terms-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="terms-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">Three weights, one sum</h2>
            <dl className="mt-8 grid gap-8 md:grid-cols-3">
              {terms.map((t) => (
                <div key={t.t} className="border-t border-ink/15 pt-5">
                  <dt className="text-lg font-medium text-ink">{t.t}</dt>
                  <dd className="mt-2 text-slate-700 leading-relaxed">{t.b}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-8 text-lg text-slate-700 leading-relaxed">
              Plated weight less empty weight equals payload. The definitions are from GOV.UK&apos;s{' '}
              <a href={SRC.WEIGHTS} className={ext} rel="noopener">vehicle weights explained</a>. Kevin Parker&apos;s{' '}
              <Link href={PAYLOADS_ARTICLE} className={ext}>guide to horsebox payloads</Link> goes further, including what to look
              for on a weight certificate.
            </p>
          </div>
        </section>

        {/* Why they differ */}
        <section className="py-16 md:py-20 bg-white" aria-labelledby="differ-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="differ-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
              Why two horseboxes of the same size weigh differently
            </h2>
            <div className="mt-6 space-y-5 text-lg text-slate-700 leading-relaxed">
              <p>
                <strong className="font-medium text-ink">The cab.</strong> Extra seats are heavy. Our{' '}
                <Link href="/models/progeny-35" className={ext}>Progeny 35</Link> has a crew cab for up to seven, and at 3.5 tonnes
                that leaves minimal payload, so we recommend building it at 4.5 tonnes.
              </p>
              <p>
                <strong className="font-medium text-ink">Living.</strong> A bed, a kitchen, a toilet and a water tank all add to the
                empty weight, and every kilo comes off the payload. At 3.5 tonnes there is little to spare; see{' '}
                <Link href="/3-5-tonne-horsebox-with-living" className={ext}>3.5 tonne horseboxes with living</Link>.
              </p>
              <p>
                <strong className="font-medium text-ink">Extras.</strong> Each one adds weight. That is why the payload on our 3.5
                tonne horseboxes reads &ldquo;up to 1 tonne, depending on extras&rdquo;.
              </p>
              <p>
                <strong className="font-medium text-ink">Fuel and water.</strong> Neither is in the empty weight, so both come out
                of the payload.
              </p>
              <p>
                So before you buy, ask for the weight of the horsebox as it will be built, with every extra. Once it is yours,
                weigh it.
              </p>
            </div>
          </div>
        </section>

        {/* How to weigh */}
        <section className="py-16 md:py-20 bg-paper" aria-labelledby="weigh-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="weigh-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">How to weigh your horsebox</h2>
            <ol className="mt-10 space-y-8">
              {steps.map((s, i) => (
                <li key={s.t} className="flex gap-5">
                  <span className="w-10 shrink-0 font-display text-2xl text-brass tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="text-lg font-medium text-ink">{s.t}</h3>
                    <p className="mt-1 text-slate-700 leading-relaxed">{s.b}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-16 md:py-20 bg-white" aria-labelledby="faq-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="faq-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">Horsebox weight: common questions</h2>
            <div className="mt-10">
              <RangeFaq items={faqs} />
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-blue-900 py-16 md:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-display text-3xl md:text-4xl text-white leading-[1.1]">Want the weight of yours?</h2>
            <p className="mt-6 text-lg text-blue-100 leading-relaxed">
              Ask us what the horsebox you want would weigh, built the way you would specify it.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link href="/contact" className="btn-on-dark">Get a quote</Link>
              <a href="tel:01603552109" className="btn-on-dark-outline">
                <Phone className="mr-2 h-5 w-5" aria-hidden="true" />
                Call 01603 552109
              </a>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}

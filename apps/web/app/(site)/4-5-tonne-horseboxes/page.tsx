import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { Phone } from 'lucide-react'
import Hero from '@/components/Hero'
import TrustIndicators from '@/components/TrustIndicators'
import Schema, { generateBreadcrumbSchema, generateFAQSchema } from '@/components/Schema'
import PayloadChecker from '@/components/range/PayloadChecker'
import RangeModelCards from '@/components/range/RangeModelCards'
import RangeFaq, { overweightFaq, uprateFaq, type FaqItem } from '@/components/range/RangeFaq'
import { loadRange, payloadSpan, payloadRangeText, formatKg, formatGBP, SOURCES } from '@/lib/range'

/*
 * The page built to rank for "4.5 tonne horsebox(es)", and the answer to the
 * question the 3.5 tonne page raises: what do I buy when 3.5 tonnes will not
 * carry what I need? It replaces the legacy /aeos-4-5-tonne-horseboxes
 * category page, which now 301s here.
 *
 * Every model figure is read from lib/range.ts. The licence wording is the
 * approved wording (spec sheet, Wording row 37); the overloading, annual
 * test, tachograph and operator-licence points cite GOV.UK and DVSA, see
 * SOURCES in lib/range.ts.
 */

const PAGE_URL = 'https://jthltd.co.uk/4-5-tonne-horseboxes'
const ext = 'text-blue-700 underline underline-offset-4 hover:text-blue-800'

export const metadata: Metadata = {
  title: {
    // "for sale": the people searching "4.5t horsebox for sale" are buying, and
    // the site sat 8th to 10th for those searches in December 2026.
    absolute: 'New 4.5 Tonne Horseboxes for Sale, Built to Order | JTH',
  },
  description:
    "New 4.5 tonne horseboxes and horse lorries, built to order in Norfolk, for when 3.5 tonnes won't carry enough. Payload published for every model; C1 licence explained.",
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: '4.5 Tonne Horseboxes: for when 3.5 tonnes won’t carry enough',
    description:
      'Payload and safety equipment for every Aeos and JTH 4.5 tonne model, the C1 licence explained, and a checker for your own load.',
    url: PAGE_URL,
    type: 'website',
    images: ['/models/aeos-freedom-45/07.webp'],
  },
}

export default function FourPointFiveTonnePage() {
  const models = loadRange('45')
  const lighter = loadRange('35')
  const aeos = models.filter((m) => m.family === 'Aeos')
  const jth = models.filter((m) => m.family === 'JTH')
  const span = payloadSpan(models)

  const spanText = span ? `${formatKg(span.min)} to ${formatKg(span.max)}` : null
  // "up to 1,000kg, depending on extras" for the 3.5 tonne range.
  const lighterSpanText = payloadRangeText(lighter)
  const sentenceCase = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
  const jthFrom = Math.min(...jth.map((m) => m.priceGBP ?? Infinity))

  // The checker opens on the 4.5t box with the most payload and two horses,
  // the load that most often outgrows a 3.5 tonne box.
  const checkerBoxes = [...models, ...lighter]
    .filter((m) => m.payloadKg != null)
    .map((m) => ({ slug: m.slug, name: m.name, payloadKg: m.payloadKg as number, upTo: m.payloadUpTo }))
  const initialSlug = [...models].filter((m) => m.payloadKg != null).sort((a, b) => (b.payloadKg ?? 0) - (a.payloadKg ?? 0))[0]?.slug

  const faqs: FaqItem[] = [
    {
      question: 'What licence do I need to drive a 4.5 tonne horsebox?',
      answerText:
        'A 4.5 tonne horsebox needs a C1 licence, which covers vehicles from 3,500kg to 7,500kg. If you passed your car test before 1 January 1997, your licence will usually include C1 already. Check the categories on your licence record before you buy.',
      answer: (
        <p>
          A 4.5 tonne horsebox needs a C1 licence, which covers vehicles from 3,500kg to 7,500kg. If you passed your car test
          before 1 January 1997, your licence will usually include C1 already. Check the categories on{' '}
          <a href={SOURCES.LICENCE_CATEGORIES} className={ext} rel="noopener">your licence record</a> before you buy.
        </p>
      ),
    },
    {
      question: 'How do I get a C1 licence if I passed after 1997?',
      answerText:
        'Apply for provisional C1 entitlement with a D2 application form and a D4 medical report, then pass the theory and practical tests. Our C1 licence guide sets out the steps and what the tests cost. We can recommend training providers.',
      answer: (
        <p>
          Apply for provisional C1 entitlement with a D2 application form and a D4 medical report, then pass the theory and
          practical tests. Our <Link href="/c1-licence" className={ext}>C1 licence guide</Link> sets out the steps and what the tests cost. We can
          recommend training providers.
        </p>
      ),
    },
    {
      question: 'I have C1 from before 1997. Does anything change at 70?',
      answerText:
        'Yes. From 70 you renew your licence every three years, and to keep C1 you also need a D4 medical. Check where you stand before you order a 4.5 tonne box.',
      answer: (
        <p>
          Yes. From 70 you <a href={SOURCES.RENEW_AT_70} className={ext} rel="noopener">renew your licence</a> every three years,
          and to keep C1 you also need a D4 medical. Check where you stand before you order a 4.5 tonne box.
        </p>
      ),
    },
    {
      question: 'How many horses can a 4.5 tonne horsebox carry?',
      answerText: `Most 4.5 tonne horseboxes are built for two horses, and payload is what makes two full-size horses realistic. ${spanText ? `Our 4.5 tonne boxes carry ${spanText}` : 'A 4.5 tonne box carries more'}${lighterSpanText ? `, where our 3.5 tonne range carries ${lighterSpanText}` : ''}. Living, water and passengers all come out of the same figure, so check your own load.`,
      answer: (
        <p>
          Most 4.5 tonne horseboxes are built for two horses, and payload is what makes two full-size horses realistic.{' '}
          {spanText ? <>Our 4.5 tonne boxes carry {spanText}</> : <>A 4.5 tonne box carries more</>}
          {lighterSpanText ? <>, where our 3.5 tonne range carries {lighterSpanText}</> : null}. Living, water and passengers all
          come out of the same figure, so <a href="#payload" className={ext}>check your own load</a>.
        </p>
      ),
    },
    overweightFaq(4500, { dvsa: SOURCES.DVSA_SANCTIONS, payloadsArticle: '/blog/horsebox-payloads' }),
    {
      question: 'Is anything else different above 3.5 tonnes?',
      answerText:
        "Yes. Above 3,500kg a horsebox has its own annual test, and the rules on tachographs and operator licences can apply. Competing for prize money can count as commercial use. The government's guidance for horsebox and trailer owners sets out when each applies.",
      answer: (
        <p>
          Yes. Above 3,500kg a horsebox has its own annual test, and the rules on tachographs and operator licences can apply.
          Competing for prize money can count as commercial use. The government&apos;s{' '}
          <a href={SOURCES.HORSEBOX_GUIDANCE} className={ext} rel="noopener">guidance for horsebox and trailer owners</a> sets out
          when each applies.
        </p>
      ),
    },
    uprateFaq('/contact', SOURCES.HORSEBOX_GUIDANCE),
    {
      question: 'How much does a new 4.5 tonne horsebox cost?',
      answerText: `${Number.isFinite(jthFrom) ? `Our JTH 4.5 tonne models start at ${formatGBP(jthFrom)} for the body build, excluding VAT, with the base vehicle sourced separately. ` : ''}The Aeos range is priced on application. Contact us for a quotation built around your specification.`,
      answer: (
        <p>
          {Number.isFinite(jthFrom) ? (
            <>Our JTH 4.5 tonne models start at {formatGBP(jthFrom)} for the body build, excluding VAT, with the base vehicle sourced separately. </>
          ) : null}
          The Aeos range is priced on application. <Link href="/contact" className={ext}>Contact us</Link> for a quotation built
          around your specification.
        </p>
      ),
    },
  ]

  const breadcrumbs = [
    { name: 'Home', url: 'https://jthltd.co.uk' },
    { name: '4.5 Tonne Horseboxes', url: PAGE_URL },
  ]

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: '4.5 tonne horseboxes by J Taylor Horseboxes',
    itemListElement: models.map((m, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: m.name,
      url: `https://jthltd.co.uk/models/${m.slug}`,
    })),
  }

  // 3.5t against 4.5t, row by row. Only rows we can stand behind: our own
  // payloads (computed from the model data), the approved licence wording,
  // and GOV.UK for the rest.
  const comparison: { label: string; light: string; heavy: string }[] = [
    { label: 'Maximum authorised mass', light: '3,500kg', heavy: '4,500kg' },
    { label: 'Licence', light: 'Category B, a standard car licence, whenever you passed', heavy: 'C1. Usually already held if you passed your car test before 1 January 1997' },
    { label: 'Payload, our range', light: lighterSpanText ? sentenceCase(lighterSpanText) : 'See each model', heavy: spanText ?? 'See each model' },
    { label: 'Horses, typically', light: 'One horse, or two ponies', heavy: 'Two horses' },
    { label: '5% over the plate (DVSA warning limit)', light: '175kg', heavy: '225kg' },
    { label: 'Annual test, tachographs, operator licence', light: 'Rules as for a large van', heavy: 'Annual test for vehicles over 3,500kg; tachograph and operator licence rules can apply' },
  ]

  return (
    <>
      <Schema schema={[generateBreadcrumbSchema(breadcrumbs), itemList, generateFAQSchema(faqs.map(({ question, answerText }) => ({ question, answer: answerText })))]} />
      <main>
        <Hero primarySrc="/models/aeos-freedom-45/07.webp" fallbackSrc="/models/aeos-freedom-45/01.webp" height="lg" overlay="gradient">
          <div className="w-full self-end pb-16 md:pb-24">
            <div className="max-w-3xl">
              <nav aria-label="Breadcrumb" className="mb-6 text-sm text-white/75">
                <Link href="/" className="hover:text-white">Home</Link>
                <span className="mx-2" aria-hidden="true">/</span>
                <span aria-current="page">4.5 Tonne Horseboxes</span>
              </nav>
              <h1 className="font-display text-4xl md:text-6xl text-white leading-[1.06]">4.5 Tonne Horseboxes</h1>
              <p className="mt-6 text-lg md:text-xl text-white/90 leading-relaxed">
                For when 3.5 tonnes won&apos;t carry enough: room for a second horse, water, living and the people who come
                with them.
              </p>
              <div className="mt-10 flex flex-col gap-[4px]">
                <span className="block h-[2px] w-32 bg-brass-light" />
                <span className="block h-px w-20 bg-brass-light/60" />
              </div>
            </div>
          </div>
        </Hero>

        {/* The short answer */}
        <section className="bg-paper py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
              <div>
                <h2 className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">Why riders move up from 3.5 tonnes</h2>
                <p className="mt-6 text-lg text-slate-700 leading-relaxed">
                  Most people buy a 3.5 tonne horsebox for the licence, then find out about payload.
                  {lighterSpanText ? <> Ours carry {lighterSpanText}</> : <> A 3.5 tonne box carries a tonne at best</>}: one horse
                  and a day&apos;s kit, or two ponies. Add a second full-size horse, a full water tank and a passenger, and the
                  sums stop working, whoever built the box.
                </p>
                <p className="mt-5 text-lg text-slate-700 leading-relaxed">
                  A 4.5 tonne horsebox, or 4.5 tonne horse lorry, has a maximum authorised mass of 4,500kg.
                  {spanText ? <> Our 4.5 tonne horseboxes carry <strong className="font-semibold text-ink">{spanText}</strong>.</> : null}{' '}
                  On most of them that is enough for two average-sized horses, two people, water and kit, with some left
                  over. Full living takes its share, so the more the box has in it, the more carefully to check.
                </p>
                <p className="mt-5 text-lg text-slate-700 leading-relaxed">
                  A 4.5 tonne horsebox needs a C1 licence, which covers vehicles from 3,500kg to 7,500kg. If you passed your
                  car test before 1 January 1997, your licence will usually include C1 already. If not, our{' '}
                  <Link href="/c1-licence" className={ext}>C1 licence guide</Link> shows how to get it and what the tests cost.
                </p>
                <p className="mt-5 text-lg text-slate-700 leading-relaxed">
                  Not sure which you need? Put your own horses into the{' '}
                  <a href="#payload" className={ext}>payload checker</a>, or read{' '}
                  <Link href="/3-5-tonne-horseboxes" className={ext}>what a 3.5 tonne horsebox will carry</Link>. Taking three
                  horses, or staying away with full living? See our{' '}
                  <Link href="/7-5-tonne-horseboxes" className={ext}>7.2 and 7.5 tonne horseboxes</Link>, on the same C1 licence.
                </p>
              </div>
              <dl className="self-start border border-line bg-white">
                <div className="border-b border-line p-6">
                  <dt className="text-sm text-slate-600">Maximum authorised mass</dt>
                  <dd className="mt-1 font-display text-3xl text-ink tabular-nums">4,500kg</dd>
                </div>
                <div className="border-b border-line p-6">
                  <dt className="text-sm text-slate-600">Licence</dt>
                  <dd className="mt-1 font-display text-3xl text-ink">C1</dd>
                  <dd className="mt-1 text-sm text-slate-600">Usually held if you passed before 1 January 1997</dd>
                </div>
                {spanText && (
                  <div className="border-b border-line p-6">
                    <dt className="text-sm text-slate-600">Payload, our 4.5 tonne range</dt>
                    <dd className="mt-1 font-display text-3xl text-ink tabular-nums">{spanText}</dd>
                  </div>
                )}
                <div className="p-6">
                  <dt className="text-sm text-slate-600">Models</dt>
                  <dd className="mt-1 font-display text-3xl text-ink tabular-nums">{models.length}</dd>
                  <dd className="mt-1 text-sm text-slate-600">Across the Aeos and JTH ranges</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* Side by side */}
        <section className="py-16 md:py-24 bg-white" aria-labelledby="compare-heading">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <h2 id="compare-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">3.5 tonne or 4.5 tonne?</h2>
            <div className="mt-10 overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left">
                <caption className="sr-only">3.5 tonne and 4.5 tonne horseboxes compared</caption>
                <thead>
                  <tr className="border-b-2 border-ink">
                    <th scope="col" className="py-3 pr-6 font-medium text-slate-600"><span className="sr-only">Compared</span></th>
                    <th scope="col" className="py-3 pr-6 font-display text-xl font-normal text-ink">3.5 tonne</th>
                    <th scope="col" className="py-3 font-display text-xl font-normal text-ink">4.5 tonne</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.map((row) => (
                    <tr key={row.label} className="border-b border-line align-top">
                      <th scope="row" className="py-4 pr-6 font-medium text-slate-600">{row.label}</th>
                      <td className="py-4 pr-6 text-ink">{row.light}</td>
                      <td className="py-4 text-ink">{row.heavy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-6 text-sm text-slate-500 leading-relaxed">
              Payloads as stated on each model page. Licence rules from{' '}
              <a href={SOURCES.LICENCE_CATEGORIES} className="underline underline-offset-4" rel="noopener">GOV.UK</a>; overloading
              limits from <a href={SOURCES.DVSA_SANCTIONS} className="underline underline-offset-4" rel="noopener">DVSA&apos;s enforcement policy</a>;
              annual test, tachographs and operator licences from the government&apos;s{' '}
              <a href={SOURCES.HORSEBOX_GUIDANCE} className="underline underline-offset-4" rel="noopener">horsebox guidance</a>.
            </p>
          </div>
        </section>

        {/* Payload checker */}
        <section id="payload" className="py-16 md:py-24 bg-paper" aria-labelledby="payload-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
              <div>
                <h2 id="payload-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
                  Check two horses against both weights
                </h2>
                <p className="mt-6 text-slate-700 leading-relaxed">
                  Payload is the plated weight less the weight of the empty box. Everything you load comes out of it: horses,
                  every person on board, water, tack, feed, hay and gas.
                </p>
                <p className="mt-4 text-slate-700 leading-relaxed">
                  The checker starts with two horses on a 4.5 tonne box. Switch it to one of our 3.5 tonne models to see the
                  difference the extra tonne makes, then put in your own figures. Nothing is sent anywhere.
                </p>
                <p className="mt-4 text-slate-700 leading-relaxed">
                  For the box you buy, ask for a weighbridge figure taken as built. The{' '}
                  <a href={SOURCES.BHS_WEIGHING} className={ext} rel="noopener">British Horse Society</a> suggests weighing it
                  empty with your usual fuel and water, then taking that from the plate.
                </p>
              </div>
              <PayloadChecker
                boxes={checkerBoxes}
                initialSlug={initialSlug}
                initialHorses={[550, 550]}
                heavierRange={{ label: 'See what a 7.2 or 7.5 tonne horsebox carries', href: '/7-5-tonne-horseboxes' }}
              />
            </div>
          </div>
        </section>

        {/* The models */}
        <section className="py-16 md:py-24 bg-white" aria-labelledby="models-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 id="models-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">Our 4.5 tonne horseboxes for sale</h2>
              <p className="mt-5 text-lg text-slate-600 leading-relaxed">
                Payload and safety equipment for every model, as each model&apos;s own page states them.
              </p>
            </div>

            {aeos.length > 0 && (
              <div className="mt-14">
                <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-line pb-4">
                  <h3 className="font-display text-2xl text-ink">The Aeos range</h3>
                  <p className="text-slate-600">Kevin Parker&apos;s designs from KPH, the business that became JTH in 2025.</p>
                </div>
                <div className="mt-8">
                  <RangeModelCards models={aeos} />
                </div>
              </div>
            )}

            {jth.length > 0 && (
              <div className="mt-20">
                <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-line pb-4">
                  <h3 className="font-display text-2xl text-ink">Principle, Professional and Progeny 45</h3>
                  <p className="text-slate-600">The JTH models at 4.5 tonnes, including the crew-cab Progeny 45.</p>
                </div>
                <div className="mt-8">
                  <RangeModelCards models={jth} />
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Safety and build */}
        <section className="py-16 md:py-24 bg-ink" aria-labelledby="safety-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
              <div>
                <h2 id="safety-heading" className="font-display text-3xl md:text-4xl text-white leading-[1.1]">
                  What the extra tonne should buy you
                </h2>
                <p className="mt-6 text-white/75 leading-relaxed">
                  A heavier plate is not, by itself, a safer horsebox. It gives a builder room to stop cutting weight, and the
                  question is what they spend it on. Ask any builder, us included, where the extra weight has gone.
                </p>
                <ul className="mt-8 space-y-5">
                  {[
                    { t: 'Structure first', b: 'A reinforced bulkhead and walls that will take a horse’s weight in an emergency stop, before living and leather.' },
                    { t: 'Margin, not more kit', b: 'Payload you leave unused is what keeps you legal on the day you load an extra bale and fill the tank.' },
                    { t: 'Air and headroom', b: 'A taller horse area is cooler at the horse’s head, and window sizes decide whether air moves across the horses.' },
                    { t: 'A weighed box', b: 'A weight certificate or weighbridge figure for your box as built, not a brochure figure for a bare one.' },
                  ].map((x) => (
                    <li key={x.t} className="border-t border-white/15 pt-5">
                      <h3 className="text-lg font-medium text-white">{x.t}</h3>
                      <p className="mt-2 text-white/70 leading-relaxed">{x.b}</p>
                    </li>
                  ))}
                </ul>
                <p className="mt-8 text-sm">
                  <Link href="/blog/horsebox-strength" className="text-brass-light underline underline-offset-4 decoration-brass/50 hover:text-white">
                    Read Kevin Parker on horsebox strength
                  </Link>
                  <span className="mx-3 text-white/30" aria-hidden="true">·</span>
                  <Link href="/blog/horsebox-ventilation" className="text-brass-light underline underline-offset-4 decoration-brass/50 hover:text-white">
                    and on ventilation
                  </Link>
                </p>
              </div>
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src="/home/safety-first.webp"
                  alt="Lit horse area inside a JTH horsebox, with aluminium partition and padded breast bar"
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <TrustIndicators />

        {/* FAQ */}
        <section className="py-16 md:py-24 bg-white" aria-labelledby="faq-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="faq-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">4.5 tonne horseboxes: common questions</h2>
            <div className="mt-10">
              <RangeFaq items={faqs} />
            </div>
          </div>
        </section>

        {/* Further reading */}
        <section className="py-16 md:py-20 bg-paper">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl md:text-3xl text-ink leading-[1.1]">Further reading</h2>
            <ul className="mt-8 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
              {[
                { href: '/3-5-tonne-horseboxes', title: '3.5 tonne horseboxes', line: 'On a car licence, and what they will carry.' },
                { href: '/blog/horsebox-payloads', title: 'Horsebox payloads', line: 'MAM, unladen weight and payload, explained.' },
                { href: '/blog/horsebox-passenger-seatbelts', title: 'Passenger seatbelts', line: 'What the law asks of seats in the living.' },
                { href: '/blog/before-you-buy-a-horsebox', title: 'Before you buy a horsebox', line: 'Licence, size and what to ask a builder.' },
              ].map((r) => (
                <li key={r.href} className="bg-paper">
                  <Link href={r.href} className="block h-full bg-white p-6 hover:bg-paper transition-colors">
                    <span className="block font-medium text-ink">{r.title}</span>
                    <span className="mt-2 block text-sm text-slate-600 leading-relaxed">{r.line}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-blue-900 py-16 md:py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-display text-3xl md:text-4xl text-white leading-[1.1]">Talk to the people who build it</h2>
            <p className="mt-6 text-lg text-blue-100 leading-relaxed">
              Tell us what you carry and who comes with you, and we&apos;ll tell you straight which weight suits.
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

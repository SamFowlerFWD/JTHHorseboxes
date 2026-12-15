import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { Phone } from 'lucide-react'
import Hero from '@/components/Hero'
import TrustIndicators from '@/components/TrustIndicators'
import Schema, { generateBreadcrumbSchema, generateFAQSchema } from '@/components/Schema'
import PayloadChecker from '@/components/range/PayloadChecker'
import RangeModelCards from '@/components/range/RangeModelCards'
import RangeFaq, { overweightFaq, type FaqItem } from '@/components/range/RangeFaq'
import { loadRange, payloadRangeText, grossWeightToKg, formatKg, formatGBP, SOURCES } from '@/lib/range'
import { modelContent } from '@/lib/model-content'
import { modelImageAlt } from '@/lib/model-images'

/*
 * The page built to rank for "7.5 tonne horsebox(es)", "7.5 tonne horsebox
 * builders" and "7.2 tonne horsebox for sale". Search Console showed JTH for
 * those searches two to three times as often in late November 2026 as in
 * the fortnight before, at around 20th, with no page about them (Sam asked
 * for it on 15 Dec 2026). It replaces the legacy
 * /helios-7-5-tonne-horseboxes category page, which now 301s here.
 *
 * One page covers both plates. A 7.2 tonne box is a 7.5 tonne class vehicle
 * as far as a buyer is concerned: the same C1 licence and the same rules.
 *
 * Every model figure is read from data/pricing.json and lib/model-content.ts,
 * as on the 3.5 and 4.5 tonne pages. The Helios 75 has no published payload,
 * so the page says so rather than offering one. The licence wording is the
 * approved wording (spec sheet, Wording row 37); "7,500kg is the most C1
 * covers" is GOV.UK's licence categories page. The rest cites the same
 * sources as the 4.5 tonne page, see SOURCES in lib/range.ts.
 */

const PAGE_URL = 'https://jthltd.co.uk/7-5-tonne-horseboxes'
const ext = 'text-blue-700 underline underline-offset-4 hover:text-blue-800'
const LIVING_IMAGE = '/models/helios-75/14.webp'

export const metadata: Metadata = {
  title: {
    absolute: 'New 7.2 & 7.5 Tonne Horseboxes for Sale, with Living | JTH',
  },
  description:
    'New 7.2 and 7.5 tonne horseboxes and horse lorries with living, built to order in Great Dunham, Norfolk. Payload, horses carried and the C1 licence, model by model.',
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: '7.2 and 7.5 Tonne Horseboxes: two large horses or three, with living',
    description:
      'The Aeos Discovery 72 and Helios 75: payload and safety equipment for each, and why both are driven on a C1 licence.',
    url: PAGE_URL,
    type: 'website',
    images: ['/models/helios-75/02.webp'],
  },
}

/** "2 large horses (rear facing)" -> "two large horses, facing the rear". */
function horsesInWords(capacity: string | undefined): string | null {
  if (!capacity) return null
  const words: Record<string, string> = { '1': 'one', '2': 'two', '3': 'three', '4': 'four' }
  return capacity
    .replace(/^(\d)\b/, (n) => words[n] ?? n)
    .replace(/\bHorses\b/g, 'horses')
    .replace(/\s*\(rear facing\)/i, ', facing the rear')
}

export default function SevenPointFiveTonnePage() {
  const models = [...loadRange('72'), ...loadRange('75')]
  const fourPointFive = loadRange('45')

  // What each model's own page states, so the figures here cannot drift.
  const facts = models.map((m) => {
    const weights = modelContent[m.slug]?.specifications.weights ?? {}
    return {
      ...m,
      plateKg: grossWeightToKg(weights['Gross Weight']),
      horses: horsesInWords(weights['Horse Capacity']),
    }
  })
  const plates = Array.from(new Set(facts.map((f) => f.plateKg).filter((kg): kg is number => kg != null))).sort((a, b) => a - b)
  const plateText = plates.map(formatKg).join(' or ')
  const heaviestPlate = plates[plates.length - 1] ?? 7500
  const fivePctText = plates.map((kg) => formatKg(Math.round(kg * 0.05))).join(' to ')
  const withPayload = facts.filter((f) => f.payloadKg != null)
  const withoutPayload = facts.filter((f) => f.payloadKg == null)
  const priced = facts.filter((f) => f.priceGBP != null)
  const unpriced = facts.filter((f) => f.priceGBP == null)
  const fourFiveSpan = payloadRangeText(fourPointFive)
  const names = (list: { name: string }[]) => list.map((m) => m.name).join(' and ')

  // The checker opens on the heavy box that states a payload, with two
  // horses; the 4.5 tonne boxes sit beside it for comparison.
  const checkerBoxes = [...withPayload, ...fourPointFive]
    .filter((m) => m.payloadKg != null)
    .map((m) => ({ slug: m.slug, name: m.name, payloadKg: m.payloadKg as number, upTo: m.payloadUpTo }))
  const initialSlug = withPayload[0]?.slug

  const faqs: FaqItem[] = [
    {
      question: 'What licence do I need to drive a 7.5 tonne horsebox?',
      answerText:
        'A 7.2 or 7.5 tonne horsebox needs a C1 licence, which covers vehicles from 3,500kg to 7,500kg. If you passed your car test before 1 January 1997, your licence will usually include C1 already. 7,500kg is the most C1 covers: anything heavier needs a category C licence. Check the categories on your licence record before you buy.',
      answer: (
        <p>
          A 7.2 or 7.5 tonne horsebox needs a C1 licence, which covers vehicles from 3,500kg to 7,500kg. If you passed your car
          test before 1 January 1997, your licence will usually include C1 already. 7,500kg is the most C1 covers: anything
          heavier needs a category C licence. Check the categories on{' '}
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
        'Yes. From 70 you renew your licence every three years, and to keep C1 you also need a D4 medical. Check where you stand before you order a 7.5 tonne box.',
      answer: (
        <p>
          Yes. From 70 you <a href={SOURCES.RENEW_AT_70} className={ext} rel="noopener">renew your licence</a> every three years,
          and to keep C1 you also need a D4 medical. Check where you stand before you order a 7.5 tonne box.
        </p>
      ),
    },
    {
      question: 'What is the difference between a 7.2 and a 7.5 tonne horsebox?',
      answerText: `The plated weight, and so how much the box may carry. Both are driven on a C1 licence and the same rules apply to both. ${facts
        .map((f) => `The ${f.name} is plated at ${f.plateKg ? formatKg(f.plateKg) : 'its class weight'}${f.horses ? ` and carries ${f.horses}` : ''}.`)
        .join(' ')}`,
      answer: (
        <p>
          The plated weight, and so how much the box may carry. Both are driven on a C1 licence and the same rules apply to
          both.{' '}
          {facts.map((f) => (
            <span key={f.slug}>
              The <Link href={`/models/${f.slug}`} className={ext}>{f.name}</Link> is plated at{' '}
              {f.plateKg ? formatKg(f.plateKg) : 'its class weight'}
              {f.horses ? <> and carries {f.horses}</> : null}.{' '}
            </span>
          ))}
        </p>
      ),
    },
    {
      question: 'How many horses can a 7.5 tonne horsebox carry?',
      answerText: `Most carry two or three. ${facts
        .filter((f) => f.horses)
        .map((f) => `The ${f.name} carries ${f.horses}.`)
        .join(' ')} The living, the water and everyone on board come out of the same payload as the horses, so check your own load.`,
      answer: (
        <p>
          Most carry two or three.{' '}
          {facts
            .filter((f) => f.horses)
            .map((f) => (
              <span key={f.slug}>The {f.name} carries {f.horses}. </span>
            ))}
          The living, the water and everyone on board come out of the same payload as the horses, so{' '}
          <a href="#payload" className={ext}>check your own load</a>.
        </p>
      ),
    },
    overweightFaq(heaviestPlate, { dvsa: SOURCES.DVSA_SANCTIONS, payloadsArticle: '/blog/horsebox-payloads' }),
    {
      question: 'Are the rules different from a 4.5 tonne horsebox?',
      answerText:
        "No. The government's rules for horseboxes apply above 3,500kg, so a 7.5 tonne box falls under the same ones as a 4.5 tonne box: its own annual test, and the rules on tachographs and operator licences where they apply. Competing for prize money can count as commercial use. The step up changes payload and size, not the paperwork.",
      answer: (
        <p>
          No. The government&apos;s{' '}
          <a href={SOURCES.HORSEBOX_GUIDANCE} className={ext} rel="noopener">rules for horseboxes</a> apply above 3,500kg, so a
          7.5 tonne box falls under the same ones as a 4.5 tonne box: its own annual test, and the rules on tachographs and
          operator licences where they apply. Competing for prize money can count as commercial use. The step up changes
          payload and size, not the paperwork.
        </p>
      ),
    },
    {
      question: 'Do you build horseboxes heavier than 7.5 tonnes?',
      answerText:
        'Our range stops at 7.5 tonnes, the most a C1 licence covers. A heavier horsebox, such as a 12 or 18 tonne lorry, needs a category C licence.',
      answer: (
        <p>
          Our range stops at 7.5 tonnes, the most a C1 licence covers. A heavier horsebox, such as a 12 or 18 tonne lorry,
          needs a <a href={SOURCES.LICENCE_CATEGORIES} className={ext} rel="noopener">category C licence</a>.
        </p>
      ),
    },
    {
      question: 'How much does a new 7.2 or 7.5 tonne horsebox cost?',
      answerText: `${priced
        .map((f) => `The ${f.name} starts at ${formatGBP(f.priceGBP as number)} for the body build, excluding VAT, with the base vehicle sourced separately.`)
        .join(' ')}${unpriced.length ? ` The ${names(unpriced)} ${unpriced.length > 1 ? 'are' : 'is'} priced on application.` : ''} Contact us for a quotation built around your specification.`,
      answer: (
        <p>
          {priced.map((f) => (
            <span key={f.slug}>
              The {f.name} starts at {formatGBP(f.priceGBP as number)} for the body build, excluding VAT, with the base vehicle
              sourced separately.{' '}
            </span>
          ))}
          {unpriced.length ? <>The {names(unpriced)} {unpriced.length > 1 ? 'are' : 'is'} priced on application. </> : null}
          <Link href="/contact" className={ext}>Contact us</Link> for a quotation built around your specification.
        </p>
      ),
    },
  ]

  const breadcrumbs = [
    { name: 'Home', url: 'https://jthltd.co.uk' },
    { name: '7.2 and 7.5 Tonne Horseboxes', url: PAGE_URL },
  ]

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: '7.2 and 7.5 tonne horseboxes by J Taylor Horseboxes',
    itemListElement: models.map((m, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: m.name,
      url: `https://jthltd.co.uk/models/${m.slug}`,
    })),
  }

  // 4.5t against 7.2/7.5t. As on the 4.5 tonne page, only rows we can stand
  // behind: our own figures, the approved licence wording, and GOV.UK.
  const perModel = (pick: (f: (typeof facts)[number]) => string | null) =>
    facts
      .map((f) => {
        const value = pick(f)
        return value ? `${f.name}: ${value}` : null
      })
      .filter(Boolean)
      .join('. ')
  const comparison: { label: string; lighter: string; heavier: string }[] = [
    { label: 'Maximum authorised mass', lighter: '4,500kg', heavier: plateText || '7,200kg or 7,500kg' },
    { label: 'Licence', lighter: 'C1. Usually already held if you passed your car test before 1 January 1997', heavier: 'C1, the same. 7,500kg is the most it covers' },
    {
      label: 'Payload, our range',
      lighter: fourFiveSpan ?? 'See each model',
      heavier: perModel((f) => (f.payloadText ? f.payloadText : 'ask us for the figure for your build')),
    },
    { label: 'Horses', lighter: 'Two horses, typically', heavier: perModel((f) => f.horses) || 'Two or three' },
    { label: '5% over the plate (DVSA warning limit)', lighter: '225kg', heavier: fivePctText || '375kg' },
    { label: 'Annual test, tachographs, operator licence', lighter: 'Annual test for vehicles over 3,500kg; tachograph and operator licence rules can apply', heavier: 'The same as at 4.5 tonnes' },
  ]

  return (
    <>
      <Schema schema={[generateBreadcrumbSchema(breadcrumbs), itemList, generateFAQSchema(faqs.map(({ question, answerText }) => ({ question, answer: answerText })))]} />
      <main>
        <Hero primarySrc="/models/helios-75/02.webp" fallbackSrc="/models/helios-75/hero.jpg" height="lg" overlay="gradient">
          <div className="w-full self-end pb-16 md:pb-24">
            <div className="max-w-3xl">
              <nav aria-label="Breadcrumb" className="mb-6 text-sm text-white/75">
                <Link href="/" className="hover:text-white">Home</Link>
                <span className="mx-2" aria-hidden="true">/</span>
                <span aria-current="page">7.2 and 7.5 Tonne Horseboxes</span>
              </nav>
              <h1 className="font-display text-4xl md:text-6xl text-white leading-[1.06]">7.2 and 7.5 Tonne Horseboxes</h1>
              <p className="mt-6 text-lg md:text-xl text-white/90 leading-relaxed">
                For riders who stay away: two large horses or three, with a bed, a shower and a kitchen on board.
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
                <h2 className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">What the step up to 7.5 tonnes buys</h2>
                <p className="mt-6 text-lg text-slate-700 leading-relaxed">
                  {fourFiveSpan ? <>Our 4.5 tonne horseboxes carry {fourFiveSpan}: </> : <>A 4.5 tonne horsebox carries </>}
                  enough for two horses, and several of them have living. But the bed, the shower, the kitchen and a full water
                  tank come out of the same payload as the horses, and so does everyone who stays over. A 7.2 or 7.5 tonne
                  horsebox, a horse lorry to many, has room for both.
                </p>
                <p className="mt-5 text-lg text-slate-700 leading-relaxed">
                  {facts.map((f) => (
                    <span key={f.slug}>
                      The <Link href={`/models/${f.slug}`} className={ext}>{f.name}</Link>
                      {f.plateKg ? <> is plated at {formatKg(f.plateKg)}</> : null}
                      {f.payloadText ? (
                        <>
                          {' '}and carries <strong className="font-semibold text-ink">{f.payloadText}</strong>
                          {f.horses ? <>: {f.horses}</> : null}
                        </>
                      ) : f.horses ? (
                        <> and carries {f.horses}</>
                      ) : null}
                      .{' '}
                    </span>
                  ))}
                  Both have a double bed, a shower and toilet, and a kitchen.
                </p>
                <p className="mt-5 text-lg text-slate-700 leading-relaxed">
                  Both are driven on a C1 licence, the same as a 4.5 tonne box. C1 covers vehicles from 3,500kg to 7,500kg, so
                  7.5 tonnes is as heavy as it goes. If you passed your car test before 1 January 1997, your licence will usually
                  include C1 already. If not, our <Link href="/c1-licence" className={ext}>C1 licence guide</Link> shows how to
                  get it and what the tests cost.
                </p>
                <p className="mt-5 text-lg text-slate-700 leading-relaxed">
                  Weighing up the two sizes? Put your own horses into the{' '}
                  <a href="#payload" className={ext}>payload checker</a>, or read{' '}
                  <Link href="/4-5-tonne-horseboxes" className={ext}>what a 4.5 tonne horsebox will carry</Link>.
                </p>
              </div>
              <dl className="self-start border border-line bg-white">
                <div className="border-b border-line p-6">
                  <dt className="text-sm text-slate-600">Maximum authorised mass</dt>
                  <dd className="mt-1 font-display text-3xl text-ink tabular-nums">{plateText}</dd>
                </div>
                <div className="border-b border-line p-6">
                  <dt className="text-sm text-slate-600">Licence</dt>
                  <dd className="mt-1 font-display text-3xl text-ink">C1</dd>
                  <dd className="mt-1 text-sm text-slate-600">The same as at 4.5 tonnes. Usually held if you passed before 1 January 1997</dd>
                </div>
                {withPayload.map((f) => (
                  <div key={f.slug} className="border-b border-line p-6">
                    <dt className="text-sm text-slate-600">Payload, {f.name}</dt>
                    <dd className="mt-1 font-display text-3xl text-ink tabular-nums">{f.payloadText}</dd>
                  </div>
                ))}
                <div className="p-6">
                  <dt className="text-sm text-slate-600">Horses</dt>
                  {facts.filter((f) => f.horses).map((f) => (
                    <dd key={f.slug} className="mt-1 text-ink">
                      <span className="font-medium">{f.name}:</span> {f.horses}
                    </dd>
                  ))}
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* Side by side */}
        <section className="py-16 md:py-24 bg-white" aria-labelledby="compare-heading">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <h2 id="compare-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">4.5 tonne or 7.5 tonne?</h2>
            <p className="mt-6 max-w-3xl text-lg text-slate-700 leading-relaxed">
              The licence and the rules are the same at both weights. What changes is how much the box may carry, and how big it
              is to drive and park.
            </p>
            <div className="mt-10 overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left">
                <caption className="sr-only">4.5 tonne and 7.2 or 7.5 tonne horseboxes compared</caption>
                <thead>
                  <tr className="border-b-2 border-ink">
                    <th scope="col" className="py-3 pr-6 font-medium text-slate-600"><span className="sr-only">Compared</span></th>
                    <th scope="col" className="py-3 pr-6 font-display text-xl font-normal text-ink">4.5 tonne</th>
                    <th scope="col" className="py-3 font-display text-xl font-normal text-ink">7.2 and 7.5 tonne</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.map((row) => (
                    <tr key={row.label} className="border-b border-line align-top">
                      <th scope="row" className="py-4 pr-6 font-medium text-slate-600">{row.label}</th>
                      <td className="py-4 pr-6 text-ink">{row.lighter}</td>
                      <td className="py-4 text-ink">{row.heavier}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-6 text-sm text-slate-500 leading-relaxed">
              Payloads and horses as stated on each model page. Licence rules from{' '}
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
                  Check your load before you choose
                </h2>
                <p className="mt-6 text-slate-700 leading-relaxed">
                  Payload is the plated weight less the weight of the empty box. Everything you load comes out of it: horses,
                  every person on board, water, tack, feed, hay and gas. In a box with living, put in the water you actually
                  carry and everyone who stays over.
                </p>
                <p className="mt-4 text-slate-700 leading-relaxed">
                  {initialSlug ? (
                    <>
                      The checker starts on the {withPayload[0].name} with two horses. Switch it to one of our 4.5 tonne models to
                      see what the extra weight gives you, then put in your own figures. Nothing is sent anywhere.
                    </>
                  ) : (
                    <>Pick one of our 4.5 tonne models, or put in a payload of your own. Nothing is sent anywhere.</>
                  )}
                  {withoutPayload.length > 0 && (
                    <>
                      {' '}We don&apos;t publish a payload for the {names(withoutPayload)}, so {withoutPayload.length > 1 ? 'they are' : 'it is'} not
                      in the list. <Link href="/contact" className={ext}>Ask us</Link> for the figure for your build.
                    </>
                  )}
                </p>
                <p className="mt-4 text-slate-700 leading-relaxed">
                  For the box you buy, ask for a weighbridge figure taken as built. The{' '}
                  <a href={SOURCES.BHS_WEIGHING} className={ext} rel="noopener">British Horse Society</a> suggests weighing it
                  empty with your usual fuel and water, then taking that from the plate.
                </p>
              </div>
              <PayloadChecker boxes={checkerBoxes} initialSlug={initialSlug} initialHorses={[550, 550]} />
            </div>
          </div>
        </section>

        {/* The models */}
        <section className="py-16 md:py-24 bg-white" aria-labelledby="models-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-line pb-4">
              <h2 id="models-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">Our 7.2 and 7.5 tonne horseboxes for sale</h2>
              <p className="text-slate-600">Kevin Parker&apos;s designs from KPH, the business that became JTH in 2025.</p>
            </div>
            <p className="mt-6 max-w-2xl text-lg text-slate-600 leading-relaxed">
              Payload and safety equipment for each, as the model&apos;s own page states them. Both are built to order in our
              workshop in Great Dunham, Norfolk.
            </p>
            <div className="mt-10">
              <RangeModelCards models={models} />
            </div>
          </div>
        </section>

        {/* Safety and build */}
        <section className="py-16 md:py-24 bg-ink" aria-labelledby="safety-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
              <div>
                <h2 id="safety-heading" className="font-display text-3xl md:text-4xl text-white leading-[1.1]">
                  What the extra weight should buy you
                </h2>
                <p className="mt-6 text-white/75 leading-relaxed">
                  A heavier plate buys room. The question is what the builder spends it on, and what is left for the horses once
                  the living is in. Ask any builder, us included, where the weight has gone.
                </p>
                <ul className="mt-8 space-y-5">
                  {[
                    { t: 'Payload after the living', b: 'A bed, a shower, a kitchen and a full tank all come out of the same figure as the horses. Ask what is left with the living fitted and the tank full.' },
                    { t: 'Structure first', b: 'Reinforced walls and a bulkhead that will take a horse’s weight in an emergency stop, before leather and lighting.' },
                    { t: 'Gas and power, certified', b: 'Living puts gas and mains power in the same box as the horses. Ours come with gas and electrical certificates.' },
                    { t: 'A weighed box', b: 'A weight certificate for your box as built, not a brochure figure for a bare one. Ours come with one.' },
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
                  src={LIVING_IMAGE}
                  alt={modelImageAlt('helios-75', '14.webp', 'Helios 75')}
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
            <h2 id="faq-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">7.2 and 7.5 tonne horseboxes: common questions</h2>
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
                { href: '/4-5-tonne-horseboxes', title: '4.5 tonne horseboxes', line: 'The payload for two horses, on the same licence.' },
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
              Tell us how many horses you take, who comes with you and how long you stay, and we&apos;ll tell you straight which
              weight suits.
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

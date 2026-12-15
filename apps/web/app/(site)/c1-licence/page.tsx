import Link from 'next/link'
import type { Metadata } from 'next'
import { Phone } from 'lucide-react'
import Schema, { generateBreadcrumbSchema, generateFAQSchema } from '@/components/Schema'
import RangeFaq, { type FaqItem } from '@/components/range/RangeFaq'
import { loadRange, payloadRangeText, formatKg, SOURCES } from '@/lib/range'

/*
 * The C1 licence guide. "c1 licence" is searched about 6,600 times a month
 * in the UK, "how to get c1 licence" 880 and "c1 licence cost" 720 (Google
 * Ads via DataForSEO, Dec 2026). A 4.5 tonne horsebox, the one for two
 * larger horses or for living, is a C1 vehicle, so this is where a lot of
 * would-be 4.5 tonne buyers start.
 *
 * Every rule and fee is GOV.UK's, read on 15 Dec 2026. The licence wording
 * about pre-1997 car licences is the site's approved wording (spec sheet,
 * Wording row 37). Fees change: check TEST_FEES against GOV.UK's "Driving
 * test costs" page before relying on them, and update CHECKED.
 *
 * What is left out on purpose: training course prices (set by providers,
 * not GOV.UK), how long it takes beyond DVLA's three weeks for the
 * provisional, and the rules for test vehicles in detail.
 */

const PAGE_URL = 'https://jthltd.co.uk/c1-licence'
const ext = 'text-blue-700 underline underline-offset-4 hover:text-blue-800'
const CHECKED = '15 December 2026'

const GOV = {
  CATEGORIES: SOURCES.LICENCE_CATEGORIES,
  VIEW_LICENCE: 'https://www.gov.uk/view-driving-licence',
  PROVISIONAL: 'https://www.gov.uk/become-lorry-bus-driver/applying-for-a-bus-or-lorry-provisional-entitlement',
  NO_CPC: 'https://www.gov.uk/become-lorry-bus-driver/when-you-dont-need-driver-cpc',
  CPC_EXAMPLES: 'https://www.gov.uk/guidance/driver-cpc-exemptions-examples',
  PART_3A: 'https://www.gov.uk/become-lorry-bus-driver/driver-cpc-part-3a-off-road-test',
  PART_3B: 'https://www.gov.uk/become-lorry-bus-driver/driver-cpc-part-3b-on-road-test',
  TEST_COSTS: 'https://www.gov.uk/driving-test-cost',
  RENEW_45: 'https://www.gov.uk/renew-lorry-bus-coach-licence/45-or-over',
  RENEW_70: SOURCES.RENEW_AT_70,
  TEST_LORRIES: 'https://www.gov.uk/rules-for-lorries-used-for-driving-tests',
  HORSEBOX_GUIDANCE: SOURCES.HORSEBOX_GUIDANCE,
} as const

/** The tests for a C1 licence used privately, at GOV.UK's prices (pounds). */
const TEST_FEES = [
  { name: 'Part 1a: theory, multiple-choice questions', weekday: 26, evening: 26 },
  { name: 'Part 1b: theory, hazard perception', weekday: 11, evening: 11 },
  { name: 'Part 3a: off-road exercises', weekday: 40, evening: 40 },
  { name: 'Part 3b: on-road driving', weekday: 115, evening: 141 },
] as const
const totalWeekday = TEST_FEES.reduce((s, f) => s + f.weekday, 0)
const totalEvening = TEST_FEES.reduce((s, f) => s + f.evening, 0)
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

export const metadata: Metadata = {
  title: { absolute: 'C1 Licence for a Horsebox: How to Get It and the Cost | JTH' },
  description: `Which horseboxes need a C1 licence, whether you already have one, and how to get it: two forms, three tests and £${totalWeekday} in test fees, from GOV.UK.`,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: 'C1 licence for a horsebox: who needs it, and how to get it',
    description: 'The licence for a 4.5 or 7.5 tonne horsebox, in plain steps: the forms, the tests and what they cost.',
    url: PAGE_URL,
    type: 'website',
    images: ['/models/aeos-freedom-45/07.webp'],
  },
}

export default function C1LicencePage() {
  const span35 = payloadRangeText(loadRange('35'))
  const span45 = payloadRangeText(loadRange('45'))
  // The Helios 75 has no published payload, so name the model the figure is for.
  const heavy = [...loadRange('72'), ...loadRange('75')].filter((m) => m.payloadKg != null)
  const spanHeavy =
    heavy.length === 1 ? `${formatKg(heavy[0].payloadKg as number)} on the ${heavy[0].name}` : payloadRangeText(heavy)

  const faqs: FaqItem[] = [
    {
      question: 'Can I drive a 4.5 tonne horsebox on a car licence?',
      answerText:
        'Only if your car licence includes C1. A 4.5 tonne horsebox weighs more than 3,500kg, so it needs a C1 licence, which covers vehicles from 3,500kg to 7,500kg. If you passed your car test before 1 January 1997, your licence will usually include C1 already. Check the categories on your licence record.',
      answer: (
        <p>
          Only if your car licence includes C1. A 4.5 tonne horsebox weighs more than 3,500kg, so it needs a C1 licence, which
          covers vehicles from 3,500kg to 7,500kg. If you passed your car test before 1 January 1997, your licence will usually
          include C1 already. <a href={GOV.VIEW_LICENCE} className={ext} rel="noopener">Check the categories on your licence record</a>.
        </p>
      ),
    },
    {
      question: 'How much does a C1 licence cost?',
      answerText: `The tests cost £${totalWeekday} on weekdays, or £${totalEvening} if you take the on-road test in the evening or at a weekend (GOV.UK, ${CHECKED}). Applying for the provisional licence is free, but the doctor who fills in the D4 medical form can charge. Training is on top, at the provider's own price.`,
      answer: (
        <p>
          The tests cost £{totalWeekday} on weekdays, or £{totalEvening} if you take the on-road test in the evening or at a
          weekend (<a href={GOV.TEST_COSTS} className={ext} rel="noopener">GOV.UK</a>, {CHECKED}). Applying for the provisional
          licence is free, but the doctor who fills in the D4 medical form can charge. Training is on top, at the
          provider&apos;s own price.
        </p>
      ),
    },
    {
      question: 'Do I need a Driver CPC to drive my own horsebox?',
      answerText:
        "Not if you use it privately. GOV.UK says you do not need the full Driver CPC for non-commercial journeys, so you take the theory test and the two practical tests (parts 1, 3a and 3b) and not parts 2 and 4. DVSA's examples count a journey as non-commercial if you make it for your own purposes, such as a hobby, and not to earn income; sponsorship is fine if it does not exceed what the hobby costs. If the horsebox earns money, other rules can apply: GOV.UK's guidance for horsebox owners says prize money can count as commercial use. Only a court can decide, so DVSA suggests legal advice if you are not sure.",
      answer: (
        <p>
          Not if you use it privately. <a href={GOV.NO_CPC} className={ext} rel="noopener">GOV.UK</a> says you do not need the
          full Driver CPC for non-commercial journeys, so you take the theory test and the two practical tests (parts 1, 3a and
          3b) and not parts 2 and 4. <a href={GOV.CPC_EXAMPLES} className={ext} rel="noopener">DVSA&apos;s examples</a> count a
          journey as non-commercial if you make it for your own purposes, such as a hobby, and not to earn income; sponsorship is
          fine if it does not exceed what the hobby costs. If the horsebox earns money, other rules can apply: GOV.UK&apos;s{' '}
          <a href={GOV.HORSEBOX_GUIDANCE} className={ext} rel="noopener">guidance for horsebox owners</a> says prize money can
          count as commercial use. Only a court can decide, so DVSA suggests legal advice if you are not sure.
        </p>
      ),
    },
    {
      question: 'How long does it take to get a C1 licence?',
      answerText:
        'DVLA says your provisional licence should arrive within 3 weeks of it receiving your forms, longer if your health needs checking. After that it depends on your training and on test dates in your area.',
      answer: (
        <p>
          DVLA says your provisional licence should arrive within 3 weeks of it receiving your forms, longer if your health needs
          checking. After that it depends on your training and on test dates in your area.
        </p>
      ),
    },
    {
      question: 'Can I tow a trailer with a C1 licence?',
      answerText:
        'A trailer up to 750kg. For a heavier trailer behind a C1 vehicle you need C1E, and the combined weight cannot exceed 12,000kg.',
      answer: (
        <p>
          A trailer up to 750kg. For a heavier trailer behind a C1 vehicle you need C1E, and the combined weight cannot exceed
          12,000kg (<a href={GOV.CATEGORIES} className={ext} rel="noopener">GOV.UK</a>).
        </p>
      ),
    },
    {
      question: 'Do I have to renew a C1 licence?',
      answerText:
        'Yes. If you pass the C1 tests, you renew the lorry part of your licence every 5 years, and every year from 65. Renewal is free, but from 45 each one needs a D4 medical, which the doctor can charge for. If your C1 came with a car licence passed before 1997, at 70 you renew it by post rather than online, and to keep C1 you need a D4 medical.',
      answer: (
        <p>
          Yes. If you pass the C1 tests, you renew the lorry part of your licence every 5 years, and every year from 65.
          Renewal is free, but from 45 each one needs a{' '}
          <a href={GOV.RENEW_45} className={ext} rel="noopener">D4 medical</a>, which the doctor can charge for. If your C1 came
          with a car licence passed before 1997, at 70 you{' '}
          <a href={GOV.RENEW_70} className={ext} rel="noopener">renew it by post</a> rather than online, and to keep C1 you need
          a D4 medical.
        </p>
      ),
    },
  ]

  const breadcrumbs = [
    { name: 'Home', url: 'https://jthltd.co.uk' },
    { name: 'C1 Licence for a Horsebox', url: PAGE_URL },
  ]

  const steps = [
    {
      t: 'Apply for a provisional C1 licence',
      b: (
        <>
          Fill in a D2 application form and have a doctor fill in a D4 medical report; both are at Post Offices that offer DVLA
          services. Send them with your photocard licence to DVLA. There is no fee, though the doctor can charge for the D4.
          Your provisional licence should arrive within 3 weeks (
          <a href={GOV.PROVISIONAL} className={ext} rel="noopener">GOV.UK</a>).
        </>
      ),
    },
    {
      t: 'Pass the theory test (part 1)',
      b: <>Two parts: multiple-choice questions and hazard perception. You need it before you can book the on-road test.</>,
    },
    {
      t: 'Pass the off-road exercises (part 3a)',
      b: (
        <>
          Up to 30 minutes off the road, including an S-shaped reverse into a bay. You can book it with DVSA or an approved
          provider. Once you pass, you have 6 months to pass the on-road test (
          <a href={GOV.PART_3A} className={ext} rel="noopener">GOV.UK</a>).
        </>
      ),
    },
    {
      t: 'Pass the on-road test (part 3b)',
      b: (
        <>
          Vehicle safety questions and an hour of driving, including 10 minutes of independent driving. You pass with 12 or
          fewer driving faults and no serious or dangerous ones (
          <a href={GOV.PART_3B} className={ext} rel="noopener">GOV.UK</a>). The vehicle must meet{' '}
          <a href={GOV.TEST_LORRIES} className={ext} rel="noopener">DVSA&apos;s rules for test lorries</a>.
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
              <span aria-current="page">C1 licence</span>
            </nav>
            <h1 className="font-display text-4xl md:text-5xl text-ink leading-[1.06]">C1 Licence for a Horsebox</h1>
            <p className="mt-5 text-lg md:text-xl text-slate-700 leading-relaxed">
              A 4.5 or 7.5 tonne horsebox needs a C1 licence. Many drivers already have one. The rest can get it with two forms and
              three tests, for £{totalWeekday} in test fees.
            </p>
          </div>
        </section>

        {/* Which weight needs what */}
        <section className="py-16 md:py-20 bg-white" aria-labelledby="need-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="need-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">Which horseboxes need C1</h2>
            <div className="mt-8 overflow-x-auto">
              <table className="w-full border-collapse text-left text-[15px] md:text-base">
                <caption className="sr-only">Licence needed for each weight of horsebox</caption>
                <thead>
                  <tr className="border-b-2 border-ink">
                    <th scope="col" className="py-3 pr-3 md:pr-6 font-display text-lg font-normal text-ink">Horsebox</th>
                    <th scope="col" className="py-3 pr-3 md:pr-6 font-display text-lg font-normal text-ink">Licence</th>
                    <th scope="col" className="py-3 font-display text-lg font-normal text-ink">Our payloads</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-line align-top">
                    <th scope="row" className="py-4 pr-3 md:pr-6 font-medium text-ink"><Link href="/3-5-tonne-horseboxes" className={ext}>3.5 tonne</Link></th>
                    <td className="py-4 pr-3 md:pr-6 text-ink">Car licence (category B)</td>
                    <td className="py-4 text-ink">{span35 ? cap(span35) : 'See each model'}</td>
                  </tr>
                  <tr className="border-b border-line align-top">
                    <th scope="row" className="py-4 pr-3 md:pr-6 font-medium text-ink"><Link href="/4-5-tonne-horseboxes" className={ext}>4.5 tonne</Link></th>
                    <td className="py-4 pr-3 md:pr-6 text-ink">C1</td>
                    <td className="py-4 text-ink">{span45 ? cap(span45) : 'See each model'}</td>
                  </tr>
                  <tr className="border-b border-line align-top">
                    <th scope="row" className="py-4 pr-3 md:pr-6 font-medium text-ink"><Link href="/7-5-tonne-horseboxes" className={ext}>7.2 and 7.5 tonne</Link></th>
                    <td className="py-4 pr-3 md:pr-6 text-ink">C1. 7,500kg is the most it covers</td>
                    <td className="py-4 text-ink">{spanHeavy ? cap(spanHeavy) : 'See each model'}</td>
                  </tr>
                  <tr className="border-b border-line align-top">
                    <th scope="row" className="py-4 pr-3 md:pr-6 font-medium text-ink">Over 7.5 tonnes</th>
                    <td className="py-4 pr-3 md:pr-6 text-ink">Category C (HGV)</td>
                    <td className="py-4 text-slate-500">We don&apos;t build these</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-6 text-lg text-slate-700 leading-relaxed">
              The weight that counts is the plated weight (maximum authorised mass), not what the box weighs on the day. A 4.5
              tonne horsebox is the one for two larger horses or for living, which is why so many buyers end up here: our{' '}
              <Link href="/horsebox-payload-calculator" className={ext}>payload calculator</Link> shows why.
            </p>
          </div>
        </section>

        {/* Already got it? */}
        <section className="py-16 md:py-20 bg-paper" aria-labelledby="have-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="have-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">You may have it already</h2>
            <p className="mt-6 text-lg text-slate-700 leading-relaxed">
              If you passed your car test before 1 January 1997, your licence will usually include C1 already.{' '}
              <a href={GOV.VIEW_LICENCE} className={ext} rel="noopener">Check the categories on your licence record</a> before you
              book any training. If C1 is there, you can drive a 4.5 or 7.5 tonne horsebox now.
            </p>
          </div>
        </section>

        {/* How to get it */}
        <section className="py-16 md:py-20 bg-white" aria-labelledby="get-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="get-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">How to get a C1 licence</h2>
            <p className="mt-6 text-lg text-slate-700 leading-relaxed">
              You need a full car licence and to be over 18. For a horsebox you use privately, GOV.UK says you take these steps,
              without the full Driver CPC that professional lorry drivers need.
            </p>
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

        {/* Cost */}
        <section className="py-16 md:py-20 bg-paper" aria-labelledby="cost-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="cost-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">What a C1 licence costs</h2>
            <div className="mt-8 overflow-x-auto">
              <table className="w-full border-collapse text-left text-[15px] md:text-base">
                <caption className="sr-only">C1 test fees from GOV.UK</caption>
                <thead>
                  <tr className="border-b-2 border-ink">
                    <th scope="col" className="py-3 pr-3 md:pr-6 font-medium text-slate-600">Test</th>
                    <th scope="col" className="py-3 pr-3 md:pr-6 font-medium text-slate-600 text-right">Weekdays</th>
                    <th scope="col" className="py-3 font-medium text-slate-600 text-right">Evenings and weekends</th>
                  </tr>
                </thead>
                <tbody>
                  {TEST_FEES.map((f) => (
                    <tr key={f.name} className="border-b border-line">
                      <th scope="row" className="py-3 pr-3 md:pr-6 font-normal text-ink">{f.name}</th>
                      <td className="py-3 pr-3 md:pr-6 text-right tabular-nums text-ink">£{f.weekday}</td>
                      <td className="py-3 text-right tabular-nums text-ink">£{f.evening}</td>
                    </tr>
                  ))}
                  <tr>
                    <th scope="row" className="py-3 pr-3 md:pr-6 font-medium text-ink">Total</th>
                    <td className="py-3 pr-3 md:pr-6 text-right tabular-nums font-medium text-ink">£{totalWeekday}</td>
                    <td className="py-3 text-right tabular-nums font-medium text-ink">£{totalEvening}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-6 text-slate-700 leading-relaxed">
              Fees from <a href={GOV.TEST_COSTS} className={ext} rel="noopener">GOV.UK</a>, checked {CHECKED}. On top of these: the
              doctor&apos;s charge for the D4 medical, training at the provider&apos;s own price, and the full fee again for any test
              you retake.
            </p>
          </div>
        </section>

        {/* Keeping it */}
        <section className="py-16 md:py-20 bg-white" aria-labelledby="keep-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="keep-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">Keeping it</h2>
            <p className="mt-6 text-lg text-slate-700 leading-relaxed">
              Once you pass, you renew the lorry part of your licence every 5 years, and every year from 65. Renewal is free, but
              from 45 each one needs a D4 medical. If your C1 came with a car licence passed before 1997, you renew it at 70, by
              post, with a D4 medical. And if you lose your car licence, you lose the C1 with it.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-16 md:py-20 bg-paper" aria-labelledby="faq-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="faq-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">C1 licence: common questions</h2>
            <div className="mt-10">
              <RangeFaq items={faqs} />
            </div>
            <p className="mt-8 text-sm text-slate-500 leading-relaxed">
              Everything on this page is from GOV.UK, checked {CHECKED}. It is a summary, not legal advice: your licence record and
              GOV.UK are what count. For the other rules above 3,500kg, see the government&apos;s{' '}
              <a href={GOV.HORSEBOX_GUIDANCE} className="underline underline-offset-4" rel="noopener">guidance for horsebox owners</a>.
            </p>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-blue-900 py-16 md:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-display text-3xl md:text-4xl text-white leading-[1.1]">Licence sorted?</h2>
            <p className="mt-6 text-lg text-blue-100 leading-relaxed">
              Our 4.5 tonne horseboxes carry {span45 ?? 'far more than a 3.5'}: room for two larger horses, or for living.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link href="/4-5-tonne-horseboxes" className="btn-on-dark">See our 4.5 tonne horseboxes</Link>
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

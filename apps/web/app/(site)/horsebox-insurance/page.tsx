import Link from 'next/link'
import type { Metadata } from 'next'
import { Phone } from 'lucide-react'
import Schema, { generateBreadcrumbSchema, generateFAQSchema } from '@/components/Schema'
import RangeFaq, { type FaqItem } from '@/components/range/RangeFaq'
import { SOURCES } from '@/lib/range'

/*
 * Horsebox insurance. "horsebox insurance" and "insurance for horsebox" are
 * each searched about 1,000 times a month in the UK, "horse box insurance"
 * 390 (Google Ads via DataForSEO, 15 Dec 2026). Nearly all of it is people
 * after a quote, and on 15 Dec 2026 the results were thin: Reddit, Facebook,
 * Pinterest, a parked domain. So this answers what those pages don't, from
 * primary sources, without pretending to be an insurer.
 *
 * Rules kept here:
 * - No premium figures. Nobody publishes a source good enough, and a builder
 *   quoting insurance prices would be guessing.
 * - No insurer is named or recommended.
 * - Everything about the law is GOV.UK's; the cover levels are MoneyHelper's;
 *   breakdown advice is GOV.UK's and the British Horse Society's. All read on
 *   15 Dec 2026. The rest is framed as questions to ask, not as what
 *   policies do.
 */

const PAGE_URL = 'https://jthltd.co.uk/horsebox-insurance'
const ext = 'text-blue-700 underline underline-offset-4 hover:text-blue-800'
const CHECKED = '15 December 2026'

const SRC = {
  INSURANCE: 'https://www.gov.uk/vehicle-insurance',
  UNINSURED: 'https://www.gov.uk/vehicle-insurance/uninsured-vehicles',
  NO_INSURANCE: 'https://www.gov.uk/vehicle-insurance/driving-without-insurance',
  ACCIDENT: 'https://www.gov.uk/vehicle-insurance/if-youre-in-an-accident',
  ABROAD: 'https://www.gov.uk/vehicle-insurance/driving-abroad',
  SORN: 'https://www.gov.uk/register-sorn-statutory-off-road-notification',
  HORSEBOX: SOURCES.HORSEBOX_GUIDANCE,
  BHS: 'https://www.bhs.org.uk/go-riding-and-learn/riding-out-hacking/transporting-your-horse/',
  MONEYHELPER: 'https://www.moneyhelper.org.uk/en/everyday-money/insurance/car-insurance-what-you-need-to-know',
  BIBA: 'https://www.biba.org.uk/find-insurance/',
} as const

export const metadata: Metadata = {
  title: { absolute: 'Horsebox Insurance: What Cover You Need and What to Ask | JTH' },
  description:
    'What the law requires for a horsebox, what a policy may leave out, and what to check before you buy: horse recovery, prize money, value, drivers and weight.',
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: 'Horsebox insurance: what you need, and what to ask',
    description: 'The legal minimum, the levels of cover, and seven things to check before you insure a horsebox.',
    url: PAGE_URL,
    type: 'website',
    images: ['/models/professional-35/01.webp'],
  },
}

export default function HorseboxInsurancePage() {
  const faqs: FaqItem[] = [
    {
      question: 'Do I need insurance for a horsebox?',
      answerText:
        'Yes. You must have motor insurance to drive on UK roads, and third party is the legal minimum. A horsebox must stay insured even when it is parked, unless you declare it off the road (SORN).',
      answer: (
        <p>
          Yes. You must have motor insurance to drive on UK roads, and third party is the legal minimum. A horsebox must stay
          insured even when it is parked, unless you <a href={SRC.SORN} className={ext} rel="noopener">declare it off the road (SORN)</a>{' '}
          (<a href={SRC.UNINSURED} className={ext} rel="noopener">GOV.UK</a>).
        </p>
      ),
    },
    {
      question: 'How much does horsebox insurance cost?',
      answerText:
        'We do not publish figures, because two quotes are rarely alike. The price turns on the horsebox and its value, its weight, who drives it, where it is kept and how it is used. Get quotes from more than one insurer, including horsebox specialists, or use a broker.',
      answer: (
        <p>
          We do not publish figures, because two quotes are rarely alike. The price turns on the horsebox and its value, its
          weight, who drives it, where it is kept and how it is used. Get quotes from more than one insurer, including horsebox
          specialists, or use a broker.
        </p>
      ),
    },
    {
      question: 'Does horsebox insurance cover my horses?',
      answerText:
        'Do not assume it does. The policy insures the horsebox. Ask whether it pays anything if a horse is hurt while travelling; if it does not, that is a job for your horse insurance.',
      answer: (
        <p>
          Do not assume it does. The policy insures the horsebox. Ask whether it pays anything if a horse is hurt while
          travelling; if it does not, that is a job for your horse insurance.
        </p>
      ),
    },
    {
      question: 'Will breakdown cover recover my horses?',
      answerText:
        "Not always. The British Horse Society says many standard policies do not include livestock recovery, and that some providers offer equine recovery as an add-on. Look for cover that moves your horses on if the horsebox cannot be repaired at the roadside. GOV.UK's guidance for horsebox owners also says to check your breakdown cover includes recovery of horses.",
      answer: (
        <p>
          Not always. The <a href={SRC.BHS} className={ext} rel="noopener">British Horse Society</a> says many standard policies
          do not include livestock recovery, and that some providers offer equine recovery as an add-on. Look for cover that
          moves your horses on if the horsebox cannot be repaired at the roadside. GOV.UK&apos;s{' '}
          <a href={SRC.HORSEBOX} className={ext} rel="noopener">guidance for horsebox owners</a> also says to check your
          breakdown cover includes recovery of horses.
        </p>
      ),
    },
    {
      question: 'Do I need different cover if I compete for prize money?',
      answerText:
        "Tell your insurer. GOV.UK's guidance for horsebox owners counts getting prize money from competitions as a commercial purpose, alongside being paid to transport horses and using the horsebox for a business. On a horsebox over 3,500kg that can also mean you need an operator licence. Leisure use is not commercial.",
      answer: (
        <p>
          Tell your insurer. GOV.UK&apos;s <a href={SRC.HORSEBOX} className={ext} rel="noopener">guidance for horsebox owners</a>{' '}
          counts getting prize money from competitions as a commercial purpose, alongside being paid to transport horses and
          using the horsebox for a business. On a horsebox over 3,500kg that can also mean you need an operator licence.
          Leisure use is not commercial.
        </p>
      ),
    },
    {
      question: 'Am I insured to take my horsebox to Ireland or Europe?',
      answerText:
        'For the legal minimum, yes: GOV.UK says all UK vehicle insurance gives third-party cover in the EU, including Ireland, and you do not need a green card there. Cover for theft or damage abroad depends on your policy, so check with your insurer before you go.',
      answer: (
        <p>
          For the legal minimum, yes: <a href={SRC.ABROAD} className={ext} rel="noopener">GOV.UK</a> says all UK vehicle
          insurance gives third-party cover in the EU, including Ireland, and you do not need a green card there. Cover for
          theft or damage abroad depends on your policy, so check with your insurer before you go.
        </p>
      ),
    },
    {
      question: 'Do horseboxes need an MOT?',
      answerText:
        "Yes. GOV.UK's guidance for horsebox owners says the type depends on the weight: a horsebox of 3,500kg or less takes the standard MOT, and a heavier one takes the annual test for lorries.",
      answer: (
        <p>
          Yes. GOV.UK&apos;s <a href={SRC.HORSEBOX} className={ext} rel="noopener">guidance for horsebox owners</a> says the type
          depends on the weight: a horsebox of 3,500kg or less takes the standard MOT, and a heavier one takes the annual test
          for lorries.
        </p>
      ),
    },
  ]

  const breadcrumbs = [
    { name: 'Home', url: 'https://jthltd.co.uk' },
    { name: 'Horsebox Insurance', url: PAGE_URL },
  ]

  const levels = [
    {
      t: 'Third party',
      b: 'The legal minimum. It pays for injury or damage you cause to other people and their property, but nothing if your own horsebox is damaged or stolen.',
    },
    {
      t: 'Third party, fire and theft',
      b: 'The same, plus repair or replacement if the horsebox is stolen or damaged by fire.',
    },
    {
      t: 'Comprehensive',
      b: 'All of that, plus damage to your own horsebox in an accident. It is not always the dearest: MoneyHelper says to compare prices.',
    },
  ]

  const checks = [
    {
      t: 'Breakdown, and recovery of your horses',
      b: (
        <>
          A breakdown policy that recovers the horsebox may not move the horses. The{' '}
          <a href={SRC.BHS} className={ext} rel="noopener">British Horse Society</a> says many standard policies do not include
          livestock recovery, and some providers sell equine recovery as an add-on. Check what happens to your horses if the
          horsebox cannot be fixed at the roadside.
        </>
      ),
    },
    {
      t: 'How you use it',
      b: (
        <>
          Tell your insurer exactly how you use the horsebox. GOV.UK counts{' '}
          <a href={SRC.HORSEBOX} className={ext} rel="noopener">prize money from competitions</a> as a commercial purpose, as well
          as being paid to transport horses, or using the horsebox for a business.
        </>
      ),
    },
    {
      t: 'Who drives it',
      b: (
        <>
          Everyone who drives needs to be insured to drive it, and to hold the right licence: a car licence for 3.5 tonnes,{' '}
          <Link href="/c1-licence" className={ext}>C1</Link> above that. GOV.UK says that even if the vehicle is insured, a
          driver who is not insured to drive it can still be penalised.
        </>
      ),
    },
    {
      t: 'What it is worth',
      b: (
        <>
          Insure the whole horsebox: chassis, body, living and extras. Our prices are for the body build only, exc. VAT, so a
          price from us is not the whole value. Ask whether a claim pays the market value or an agreed value.
        </>
      ),
    },
    {
      t: 'Your horses',
      b: <>Ask whether the policy pays anything if a horse is hurt while travelling. If not, that is for your horse insurance.</>,
    },
    {
      t: 'Tack, kit and living',
      b: <>Ask whether the contents are covered, and up to what amount: saddles, rugs, and whatever is kept in the living.</>,
    },
    {
      t: 'The weight',
      b: (
        <>
          Give your insurer the plated weight, and tell them before it changes, for example if a 3.5 tonne box is uprated to 4.5
          tonnes. Driving over the plated weight is an offence and can invalidate your insurance: the{' '}
          <Link href="/horsebox-payload-calculator" className={ext}>payload calculator</Link> shows whether your load fits.
        </>
      ),
    },
  ]

  const ready = [
    'The registration, and the year it was first registered',
    'The plated weight (maximum authorised mass)',
    'The value of the whole horsebox',
    'Who built the body, and what is fitted, living included',
    'Where it is kept overnight, and how it is secured',
    'Everyone who will drive it, with their ages and licences',
    'How you use it: leisure, competing, or a business',
    'Roughly how many miles a year',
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
              <span aria-current="page">Horsebox insurance</span>
            </nav>
            <h1 className="font-display text-4xl md:text-5xl text-ink leading-[1.06]">Horsebox Insurance</h1>
            <p className="mt-5 text-lg md:text-xl text-slate-700 leading-relaxed">
              By law you need at least third-party cover to drive a horsebox on the road. The rest is your choice, and a horsebox
              has more to weigh up than a car: horses on board, breakdown recovery, kit, and how you use it.
            </p>
          </div>
        </section>

        {/* The law */}
        <section className="py-16 md:py-20 bg-white" aria-labelledby="law-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="law-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">What the law requires</h2>
            <div className="mt-6 space-y-5 text-lg text-slate-700 leading-relaxed">
              <p>
                You must have motor insurance to drive on UK roads, and third party is the legal minimum. It covers damage or
                injury you cause to anyone else, their vehicle, animals or property, but not repairs to your own horsebox (
                <a href={SRC.INSURANCE} className={ext} rel="noopener">GOV.UK</a>).
              </p>
              <p>
                The horsebox has to stay insured even when it is parked between shows, unless you declare it off the road (SORN).
                If it isn&apos;t, the registered keeper can be fined £100, have it clamped or impounded, or face a court fine of up
                to £1,000 (<a href={SRC.UNINSURED} className={ext} rel="noopener">GOV.UK</a>).
              </p>
              <p>
                Driving without insurance carries a £300 fixed penalty and 6 points, or in court an unlimited fine and a ban (
                <a href={SRC.NO_INSURANCE} className={ext} rel="noopener">GOV.UK</a>). After an accident you must tell your insurer,
                even if you are not making a claim (<a href={SRC.ACCIDENT} className={ext} rel="noopener">GOV.UK</a>).
              </p>
            </div>
          </div>
        </section>

        {/* Levels of cover */}
        <section className="py-16 md:py-20 bg-paper" aria-labelledby="levels-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="levels-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">The three levels of cover</h2>
            <dl className="mt-8 grid gap-8 md:grid-cols-3">
              {levels.map((l) => (
                <div key={l.t} className="border-t border-ink/15 pt-5">
                  <dt className="text-lg font-medium text-ink">{l.t}</dt>
                  <dd className="mt-2 text-slate-700 leading-relaxed">{l.b}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-8 text-sm text-slate-500">
              From <a href={SRC.MONEYHELPER} className="underline underline-offset-4" rel="noopener">MoneyHelper</a>, the
              government-backed money guidance service.
            </p>
          </div>
        </section>

        {/* Checks */}
        <section className="py-16 md:py-20 bg-white" aria-labelledby="checks-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="checks-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
              Seven things to check before you buy a policy
            </h2>
            <ol className="mt-10 space-y-8">
              {checks.map((c, i) => (
                <li key={c.t} className="flex gap-5">
                  <span className="w-10 shrink-0 font-display text-2xl text-brass tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="text-lg font-medium text-ink">{c.t}</h3>
                    <p className="mt-1 text-slate-700 leading-relaxed">{c.b}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Have ready */}
        <section className="py-16 md:py-20 bg-paper" aria-labelledby="ready-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="ready-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">Have these ready for a quote</h2>
            <ul className="mt-8 grid gap-x-10 gap-y-3 md:grid-cols-2">
              {ready.map((r) => (
                <li key={r} className="flex gap-3 text-slate-700 leading-relaxed">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brass" aria-hidden="true" />
                  {r}
                </li>
              ))}
            </ul>
            <p className="mt-8 text-lg text-slate-700 leading-relaxed">
              Then get more than one quote, including from insurers who specialise in horseboxes. GOV.UK suggests you may want to
              use a broker; the <a href={SRC.BIBA} className={ext} rel="noopener">British Insurance Brokers&apos; Association</a> can
              find one.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-16 md:py-20 bg-white" aria-labelledby="faq-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="faq-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">Horsebox insurance: common questions</h2>
            <div className="mt-10">
              <RangeFaq items={faqs} />
            </div>
            <p className="mt-8 text-sm text-slate-500 leading-relaxed">
              The rules here are from GOV.UK and the British Horse Society, checked {CHECKED}. We build horseboxes; we don&apos;t
              sell insurance. This is a guide, not advice on any policy: your insurer&apos;s terms are what count.
            </p>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-blue-900 py-16 md:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-display text-3xl md:text-4xl text-white leading-[1.1]">Still choosing a horsebox?</h2>
            <p className="mt-6 text-lg text-blue-100 leading-relaxed">
              Our payload calculator shows which weight of horsebox carries your horses, and each model page lists the safety
              equipment fitted as standard.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link href="/models" className="btn-on-dark">See our horseboxes</Link>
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

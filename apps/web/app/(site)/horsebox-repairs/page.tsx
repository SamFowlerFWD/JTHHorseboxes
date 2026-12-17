import Link from 'next/link'
import type { Metadata } from 'next'
import { Phone, MapPin, Clock } from 'lucide-react'
import Schema, { generateBreadcrumbSchema, generateFAQSchema, localBusinessSchema } from '@/components/Schema'
import RangeFaq, { type FaqItem } from '@/components/range/RangeFaq'
import { SOURCES } from '@/lib/range'
import { WORKSHOP, WORKSHOP_HOURS, WORKSHOP_CLOSED_DAY, WORKSHOP_DIRECTIONS_URL } from '@/lib/workshop'

/*
 * Horsebox repairs. Searches are local: "horsebox repairs near me" 140 a
 * month, "horsebox repairs" 50, "horsebox repair" 50, "horsebox servicing"
 * 70, then county names (Google Ads via DataForSEO, UK, 15 Dec 2026). On
 * 15 Dec 2026 the results were a map pack and small local repairers, so
 * this page is written to be found from Norfolk and round about, and leans
 * on the workshop's address and hours.
 *
 * What JTH repairs is Sam's answer of 15 Dec 2026, and nothing more: floors
 * and ramps, bodywork and accident damage, servicing and MOT preparation,
 * partitions and living areas; any make of horsebox, and horse trailers;
 * at the workshop only, no mobile repairs. Uprating is on the Google
 * profile and the range pages already.
 *
 * The checks section is the British Horse Society's "Checks before you
 * travel" and GOV.UK's guidance for horsebox owners, read 15 Dec 2026.
 */

const PAGE_URL = 'https://jthltd.co.uk/horsebox-repairs'
const ext = 'text-blue-700 underline underline-offset-4 hover:text-blue-800'

const SRC = {
  BHS_CHECKS: SOURCES.BHS_WEIGHING,
  HORSEBOX: SOURCES.HORSEBOX_GUIDANCE,
} as const

export const metadata: Metadata = {
  title: { absolute: 'Horsebox Repairs in Norfolk: Any Make, Trailers Too | JTH' },
  description:
    'Horsebox and horse trailer repairs at our workshop in Great Dunham, Norfolk: floors, ramps, bodywork, accident damage, servicing, MOT preparation and interiors.',
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: 'Horsebox repairs in Norfolk',
    description: 'Floors, ramps, bodywork, servicing and interiors, on any make of horsebox, and on horse trailers.',
    url: PAGE_URL,
    type: 'website',
    images: ['/models/professional-35/01.webp'],
  },
}

export default function HorseboxRepairsPage() {
  const faqs: FaqItem[] = [
    {
      question: "Do you repair horseboxes you didn't build?",
      answerText: 'Yes. We repair horseboxes from any builder, as well as our own, and horse trailers too.',
      answer: <p>Yes. We repair horseboxes from any builder, as well as our own, and horse trailers too.</p>,
    },
    {
      question: 'Can you come out to repair my horsebox?',
      answerText: `No. We don't offer mobile repairs: the work is done at our workshop in ${WORKSHOP.village}, ${WORKSHOP.county}.`,
      answer: (
        <p>
          No. We don&apos;t offer mobile repairs: the work is done at our workshop in {WORKSHOP.village}, {WORKSHOP.county}.
        </p>
      ),
    },
    {
      question: 'How often should a horsebox be serviced?',
      answerText:
        "The British Horse Society recommends a professional service at least once a year, and says not to take it for granted that the floor will be looked at: check it will be. Between services, check the horsebox before you travel.",
      answer: (
        <p>
          The <a href={SRC.BHS_CHECKS} className={ext} rel="noopener">British Horse Society</a> recommends a professional
          service at least once a year, and says not to take it for granted that the floor will be looked at: check it will be.
          Between services, check the horsebox before you travel.
        </p>
      ),
    },
    {
      question: 'How do I check my horsebox floor?',
      answerText:
        'Lift the rubber matting and look for rot, corrosion or damage, and look from underneath too. The British Horse Society says any sign of damage should be looked at by a professional before you travel your horse.',
      answer: (
        <p>
          Lift the rubber matting and look for rot, corrosion or damage, and look from underneath too. The{' '}
          <a href={SRC.BHS_CHECKS} className={ext} rel="noopener">British Horse Society</a> says any sign of damage should be
          looked at by a professional before you travel your horse.
        </p>
      ),
    },
    {
      question: 'Do horseboxes need an MOT?',
      answerText:
        "Yes. GOV.UK's guidance for horsebox owners says the type depends on the weight: a horsebox of 3,500kg or less takes the standard MOT, and a heavier one takes the annual test for lorries. We can prepare your horsebox for either.",
      answer: (
        <p>
          Yes. GOV.UK&apos;s <a href={SRC.HORSEBOX} className={ext} rel="noopener">guidance for horsebox owners</a> says the type
          depends on the weight: a horsebox of 3,500kg or less takes the standard MOT, and a heavier one takes the annual test
          for lorries. We can prepare your horsebox for either.
        </p>
      ),
    },
    {
      question: 'How much does a horsebox repair cost?',
      answerText:
        'It depends on the work, so we quote each job. Call 01603 552109, or tell us what needs doing through our contact page.',
      answer: (
        <p>
          It depends on the work, so we quote each job. Call <a href="tel:01603552109" className={ext}>01603 552109</a>, or tell
          us what needs doing through our <Link href="/contact" className={ext}>contact page</Link>.
        </p>
      ),
    },
  ]

  const breadcrumbs = [
    { name: 'Home', url: 'https://jthltd.co.uk' },
    { name: 'Horsebox Repairs', url: PAGE_URL },
  ]

  // The workshop's own LocalBusiness record, as the provider. Its @context
  // is dropped because it sits inside another object here.
  const { ['@context']: _ctx, ...workshop } = localBusinessSchema
  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Horsebox and horse trailer repairs',
    serviceType: 'Horsebox repair',
    description:
      'Repairs to horseboxes of any make, and to horse trailers: floors and ramps, bodywork and accident damage, servicing and MOT preparation, partitions and living areas. At our workshop only.',
    url: PAGE_URL,
    provider: workshop,
  }

  const work = [
    {
      t: 'Floors and ramps',
      b: (
        <>
          The floor carries your horse on every journey. We repair and replace horsebox floors and ramps. The{' '}
          <a href={SRC.BHS_CHECKS} className={ext} rel="noopener">British Horse Society</a> says any damage to the floor should
          be looked at by a professional before you travel your horse.
        </>
      ),
    },
    {
      t: 'Bodywork and accident damage',
      b: <>Damaged bodywork, and repairs after an accident.</>,
    },
    {
      t: 'Servicing and MOT preparation',
      b: (
        <>
          A service, and getting your horsebox ready for its MOT, or for the annual lorry test if it is over 3,500kg. The
          British Horse Society recommends a professional service at least once a year.
        </>
      ),
    },
    {
      t: 'Partitions and living',
      b: (
        <>
          Partitions, the living area and its fittings. See also{' '}
          <Link href="/horsebox-partitions" className={ext}>horsebox partitions</Link>.
        </>
      ),
    },
  ]

  const checks = [
    'Lift the matting and look at the floor, from above and from underneath, for rot, corrosion or damage.',
    'Look over the body inside and out for rust, damp patches and rot, and round the seals for water damage.',
    'Park on level ground. If the horsebox leans to one side, get professional advice.',
    'Check the partition pins are in place, and that there are no sharp edges or rips.',
    'Oil the ramp hinges and springs often, to keep rust off.',
    'Check the lights work, and that the cables show no wear.',
  ]

  return (
    <>
      <Schema
        schema={[
          generateBreadcrumbSchema(breadcrumbs),
          serviceSchema,
          generateFAQSchema(faqs.map(({ question, answerText }) => ({ question, answer: answerText }))),
        ]}
      />
      <main>
        <section className="bg-paper pt-12 pb-12 md:pt-16 md:pb-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-600">
              <Link href="/" className="hover:text-ink">Home</Link>
              <span className="mx-2" aria-hidden="true">/</span>
              <span aria-current="page">Horsebox repairs</span>
            </nav>
            <h1 className="font-display text-4xl md:text-5xl text-ink leading-[1.06]">Horsebox Repairs in Norfolk</h1>
            <p className="mt-5 text-lg md:text-xl text-slate-700 leading-relaxed">
              We repair horseboxes of any make, and horse trailers, at our workshop in {WORKSHOP.village}, {WORKSHOP.county}:
              floors and ramps, bodywork and accident damage, servicing and MOT preparation, partitions and living areas.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a href="tel:01603552109" className="btn-dark w-full sm:w-auto">
                <Phone className="mr-2 h-5 w-5" aria-hidden="true" />
                Call 01603 552109
              </a>
              <Link href="/contact" className="btn-premium-outline w-full sm:w-auto">Ask for a quote</Link>
            </div>
          </div>
        </section>

        {/* What we repair */}
        <section className="py-16 md:py-20 bg-white" aria-labelledby="work-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="work-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">What we repair</h2>
            <dl className="mt-8 grid gap-8 md:grid-cols-2">
              {work.map((w) => (
                <div key={w.t} className="border-t border-ink/15 pt-5">
                  <dt className="text-lg font-medium text-ink">{w.t}</dt>
                  <dd className="mt-2 text-slate-700 leading-relaxed">{w.b}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-10 text-lg text-slate-700 leading-relaxed">
              <strong className="font-medium text-ink">Not one of ours?</strong> We repair horseboxes from any builder, and horse
              trailers too. <strong className="font-medium text-ink">Short of payload?</strong> We also uprate 3.5 tonne
              horseboxes to 4.5 tonnes on a suitable chassis; see our{' '}
              <Link href="/4-5-tonne-horseboxes" className={ext}>4.5 tonne horseboxes</Link>.
            </p>
          </div>
        </section>

        {/* Workshop */}
        <section className="py-16 md:py-20 bg-paper" aria-labelledby="workshop-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="workshop-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
              Bring it to our workshop
            </h2>
            <p className="mt-6 text-lg text-slate-700 leading-relaxed">
              We don&apos;t do mobile repairs: the work is done here, where we build our own horseboxes. Call first to book it in.
            </p>
            <div className="mt-8 grid gap-8 md:grid-cols-2">
              <div className="flex gap-4">
                <MapPin className="mt-1 h-6 w-6 shrink-0 text-brass" aria-hidden="true" />
                <address className="not-italic text-slate-700 leading-relaxed">
                  <span className="block font-medium text-ink">{WORKSHOP.name}</span>
                  {WORKSHOP.street}
                  <br />
                  {WORKSHOP.village}, {WORKSHOP.postTown}
                  <br />
                  {WORKSHOP.county} {WORKSHOP.postcode}
                  <br />
                  <a href={WORKSHOP_DIRECTIONS_URL} className={ext} rel="noopener">Directions</a>
                </address>
              </div>
              <div className="flex gap-4">
                <Clock className="mt-1 h-6 w-6 shrink-0 text-brass" aria-hidden="true" />
                <div className="text-slate-700 leading-relaxed">
                  <span className="block font-medium text-ink">Opening hours</span>
                  {WORKSHOP_HOURS.map((h) => (
                    <span key={h.days} className="block">
                      {h.days}: {h.times}
                    </span>
                  ))}
                  <span className="block">{WORKSHOP_CLOSED_DAY}: closed</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Checks */}
        <section className="py-16 md:py-20 bg-white" aria-labelledby="checks-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="checks-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
              Signs your horsebox needs looking at
            </h2>
            <p className="mt-6 text-lg text-slate-700 leading-relaxed">
              From the British Horse Society&apos;s{' '}
              <a href={SRC.BHS_CHECKS} className={ext} rel="noopener">checks before you travel</a>. GOV.UK&apos;s{' '}
              <a href={SRC.HORSEBOX} className={ext} rel="noopener">guidance for horsebox owners</a> also says to inspect the floor
              under the matting.
            </p>
            <ul className="mt-8 space-y-4">
              {checks.map((c) => (
                <li key={c} className="flex gap-3 text-slate-700 leading-relaxed">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brass" aria-hidden="true" />
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-16 md:py-20 bg-paper" aria-labelledby="faq-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="faq-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">Horsebox repairs: common questions</h2>
            <div className="mt-10">
              <RangeFaq items={faqs} />
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-blue-900 py-16 md:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-display text-3xl md:text-4xl text-white leading-[1.1]">Book your horsebox in</h2>
            <p className="mt-6 text-lg text-blue-100 leading-relaxed">Tell us what needs doing and we&apos;ll quote.</p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <a href="tel:01603552109" className="btn-on-dark">
                <Phone className="mr-2 h-5 w-5" aria-hidden="true" />
                Call 01603 552109
              </a>
              <Link href="/contact" className="btn-on-dark-outline">Ask for a quote</Link>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}

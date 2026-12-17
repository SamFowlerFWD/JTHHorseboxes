import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { Phone } from 'lucide-react'
import Schema, { generateBreadcrumbSchema, generateFAQSchema } from '@/components/Schema'
import RangeFaq, { type FaqItem } from '@/components/range/RangeFaq'
import { SOURCES } from '@/lib/range'
import { WORKSHOP } from '@/lib/workshop'

/*
 * Horsebox partitions. "horsebox partitions" is about 110 searches a month
 * (Google Ads via DataForSEO, UK, 15 Dec 2026). On 17 Dec 2026 page one was
 * almost all parts shops (poles, fittings, eBay), plus a Horse & Hound forum
 * thread asking what the kinds of partition are. JTH does not sell parts, so
 * this page answers the second question from JTH's own horseboxes, and
 * offers partition repairs.
 *
 * Where each fact comes from, and nothing beyond it:
 *  - Which partition each model has: the model pages (lib/model-content.ts).
 *    The Principle 35's "stallion stall as standard" is an open question in
 *    the master spec sheet (Wording, item 27), so this page does not repeat
 *    it, and asks readers to check the other 3.5s with us.
 *  - Kevin Parker's points: his articles in lib/blog/posts.json, credited
 *    to him. His "always stainless steel" is about KPH's builds and some JTH
 *    horseboxes have aluminium partitions, so it is left out.
 *  - The checks: the British Horse Society's "Checks before you travel",
 *    the same source as /horsebox-repairs.
 *  - Repairs: Sam's answer of 15 Dec 2026 ("partitions and living areas",
 *    any make, horse trailers, workshop only). Do not list repair types.
 */

const PAGE_URL = 'https://jthltd.co.uk/horsebox-partitions'
const ext = 'text-blue-700 underline underline-offset-4 hover:text-blue-800'
const BHS_CHECKS = SOURCES.BHS_WEIGHING

export const metadata: Metadata = {
  title: { absolute: 'Horsebox Partitions: Types, Checks and Repairs | JTH' },
  description:
    'Sliding and stallion partitions in our horseboxes, what a partition has to withstand, what to check before you travel, and partition repairs on any make at our Norfolk workshop.',
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: 'Horsebox partitions',
    description: 'Sliding and stallion partitions, what to check, and partition repairs on any make of horsebox.',
    url: PAGE_URL,
    type: 'website',
    images: ['/models/helios-75/10.webp'],
  },
}

export default function HorseboxPartitionsPage() {
  const faqs: FaqItem[] = [
    {
      question: "Do you repair partitions on horseboxes you didn't build?",
      answerText: `Yes. We repair partitions on horseboxes from any builder, and on horse trailers, at our workshop in ${WORKSHOP.village}, ${WORKSHOP.county}. We don't do mobile repairs. Call 01603 552109 to book it in.`,
      answer: (
        <p>
          Yes. We repair partitions on horseboxes from any builder, and on horse trailers, at our workshop in{' '}
          {WORKSHOP.village}, {WORKSHOP.county}. We don&apos;t do mobile repairs. Call{' '}
          <a href="tel:01603552109" className={ext}>01603 552109</a> to book it in.
        </p>
      ),
    },
    {
      question: 'What is the difference between a sliding partition and a stallion partition?',
      answerText:
        'On our Aeos 4.5 tonne horseboxes, the Edge 45 has a sliding partition with padding and a skirt, and the Edge ST 45 has a fixed stallion stall partition with padding. Otherwise they are the same horsebox: both are stalled for two large horses, rear facing.',
      answer: (
        <p>
          On our Aeos 4.5 tonne horseboxes, the <Link href="/models/aeos-edge-45" className={ext}>Edge 45</Link> has a
          sliding partition with padding and a skirt, and the{' '}
          <Link href="/models/aeos-edge-st-45" className={ext}>Edge ST 45</Link> has a fixed stallion stall partition with
          padding. Otherwise they are the same horsebox: both are stalled for two large horses, rear facing.
        </p>
      ),
    },
    {
      question: 'Can I have a stallion partition in a 3.5 tonne horsebox?',
      answerText:
        'On the Professional 35, yes: a stallion partition is available. Ask us about the other 3.5 tonne models on 01603 552109.',
      answer: (
        <p>
          On the <Link href="/models/professional-35" className={ext}>Professional 35</Link>, yes: a stallion partition is
          available. Ask us about the other <Link href="/3-5-tonne-horseboxes" className={ext}>3.5 tonne models</Link> on{' '}
          <a href="tel:01603552109" className={ext}>01603 552109</a>.
        </p>
      ),
    },
    {
      question: 'Do partitions count against payload?',
      answerText:
        "Yes. A partition is part of the horsebox's weight, like everything else fitted, so it comes off the payload. Kevin Parker warns that some sellers take partitions out before weighing, to show a higher payload. Ask for the weighbridge weight with the partitions in.",
      answer: (
        <p>
          Yes. A partition is part of the horsebox&apos;s weight, like everything else fitted, so it comes off the payload.
          Kevin Parker <Link href="/blog/horsebox-payloads" className={ext}>warns</Link> that some sellers take partitions out
          before weighing, to show a higher payload. Ask for the weighbridge weight with the partitions in.
        </p>
      ),
    },
    {
      question: 'What should I check on my partitions before I travel?',
      answerText:
        'The British Horse Society says to check that the partition pins are in place, and that there are no sharp edges or rips.',
      answer: (
        <p>
          The <a href={BHS_CHECKS} className={ext} rel="noopener">British Horse Society</a> says to check that the partition
          pins are in place, and that there are no sharp edges or rips.
        </p>
      ),
    },
  ]

  const breadcrumbs = [
    { name: 'Home', url: 'https://jthltd.co.uk' },
    { name: 'Horsebox Partitions', url: PAGE_URL },
  ]

  const models = [
    {
      t: 'Sliding partition, padded, with a skirt',
      b: (
        <>
          The <Link href="/models/aeos-edge-45" className={ext}>Aeos Edge 45</Link>,{' '}
          <Link href="/models/aeos-freedom-45" className={ext}>Freedom 45</Link> and{' '}
          <Link href="/models/aeos-discovery-45" className={ext}>Discovery 45</Link>, and the 7.2 tonne{' '}
          <Link href="/models/aeos-discovery-72" className={ext}>Aeos Discovery 72</Link>. The skirt runs along the bottom
          of the partition and closes the gap underneath.
        </>
      ),
    },
    {
      t: 'Fixed stallion stall partition, padded',
      b: (
        <>
          The <Link href="/models/aeos-edge-st-45" className={ext}>Aeos Edge ST 45</Link>: the Edge 45 built around a fixed
          stallion partition. Both are stalled for two large horses, rear facing.
        </>
      ),
    },
    {
      t: 'Padded partition, stallion partition available',
      b: (
        <>
          The <Link href="/models/professional-35" className={ext}>Professional 35</Link>. Its horse area is padded at the
          head, on the partition and on the top doors. Ask us what the other 3.5 tonne models can take.
        </>
      ),
    },
    {
      t: 'Stainless steel safety cage on the centre partition',
      b: (
        <>
          The <Link href="/models/helios-75" className={ext}>Helios 75</Link>, a 7.5 tonne horsebox with three stalls.
        </>
      ),
    },
  ]

  const kevin = [
    {
      t: 'Strength and fixing points',
      b: (
        <>
          Even in a fairly slow accident, a horse can hit the bulkhead or partitions with a force possibly many times its
          body weight. Kevin lists partitions and their fixing points among the critical areas for strength.{' '}
          <Link href="/blog/horsebox-strength" className={ext}>Horsebox strength</Link>
        </>
      ),
    },
    {
      t: 'Edges',
      b: (
        <>
          Before you buy, look at how strong the partitions and gates are, and at the edges on cappings and metalwork.{' '}
          <Link href="/blog/before-you-buy-a-horsebox" className={ext}>Before you buy a horsebox</Link>
        </>
      ),
    },
    {
      t: 'Noise and vibration',
      b: (
        <>
          Partitions and gates often rattle (<Link href="/blog/horses-and-vibration" className={ext}>Horses and
          vibration</Link>). Noise or vibration from worn parts, partitions or doors can add to a horse&apos;s stress on the
          road (<Link href="/blog/horsebox-safety-checks" className={ext}>Horsebox safety checks</Link>).
        </>
      ),
    },
  ]

  return (
    <>
      <Schema
        schema={[
          generateBreadcrumbSchema(breadcrumbs),
          generateFAQSchema(faqs.map(({ question, answerText }) => ({ question, answer: answerText }))),
        ]}
      />
      <main>
        <section className="bg-paper pt-12 pb-12 md:pt-16 md:pb-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-600">
              <Link href="/" className="hover:text-ink">Home</Link>
              <span className="mx-2" aria-hidden="true">/</span>
              <span aria-current="page">Horsebox partitions</span>
            </nav>
            <h1 className="font-display text-4xl md:text-5xl text-ink leading-[1.06]">Horsebox Partitions</h1>
            <p className="mt-5 text-lg md:text-xl text-slate-700 leading-relaxed">
              The partition keeps horses apart on the road, and in an accident it has to hold a horse thrown against it. Here
              is which partition each of our horseboxes has, what to check on yours, and where to get one repaired.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a href="tel:01603552109" className="btn-dark w-full sm:w-auto">
                <Phone className="mr-2 h-5 w-5" aria-hidden="true" />
                Call 01603 552109
              </a>
              <Link href="/horsebox-repairs" className="btn-premium-outline w-full sm:w-auto">Partition repairs</Link>
            </div>
          </div>
        </section>

        {/* Which partition, by model */}
        <section className="py-16 md:py-20 bg-white" aria-labelledby="models-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="models-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
              The partitions in our horseboxes
            </h2>
            <p className="mt-6 text-lg text-slate-700 leading-relaxed">
              Each new horsebox is built to order, and the partition is part of the build. This is what each model page
              lists.
            </p>
            <dl className="mt-8 grid gap-8 md:grid-cols-2">
              {models.map((m) => (
                <div key={m.t} className="border-t border-ink/15 pt-5">
                  <dt className="text-lg font-medium text-ink">{m.t}</dt>
                  <dd className="mt-2 text-slate-700 leading-relaxed">{m.b}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-12 grid gap-6 sm:grid-cols-2">
              <figure>
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-paper">
                  <Image
                    src="/models/helios-75/10.webp"
                    alt="Helios 75 horse area close-up, stainless steel partition with a padded grey lower panel against white walls"
                    fill
                    sizes="(min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-2 text-sm text-slate-600">Helios 75: stainless steel partition, padded below.</figcaption>
              </figure>
              <figure>
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-paper">
                  <Image
                    src="/home/safety-first.webp"
                    alt="Lit horse area inside a JTH horsebox, with aluminium partition and padded breast bar"
                    fill
                    sizes="(min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-2 text-sm text-slate-600">An aluminium partition and padded breast bar.</figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* Kevin's design points */}
        <section className="py-16 md:py-20 bg-paper" aria-labelledby="design-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="design-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
              What a partition has to do
            </h2>
            <p className="mt-6 text-lg text-slate-700 leading-relaxed">
              From Kevin Parker, who designed the Aeos and Helios horseboxes we build.
            </p>
            <dl className="mt-8 grid gap-8 md:grid-cols-3">
              {kevin.map((k) => (
                <div key={k.t} className="border-t border-ink/15 pt-5">
                  <dt className="text-lg font-medium text-ink">{k.t}</dt>
                  <dd className="mt-2 text-slate-700 leading-relaxed">{k.b}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Payload */}
        <section className="py-16 md:py-20 bg-white" aria-labelledby="payload-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="payload-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
              Partitions and payload
            </h2>
            <p className="mt-6 text-lg text-slate-700 leading-relaxed">
              A partition is part of the horsebox&apos;s weight, so it comes off the payload, and a second partition comes off
              it too. Kevin Parker <Link href="/blog/horsebox-payloads" className={ext}>warns</Link> that some sellers take
              partitions out before weighing, to show a higher payload. Ask for the weighbridge weight with the partitions in,
              then check your load with our <Link href="/horsebox-payload-calculator" className={ext}>payload calculator</Link>.
            </p>
          </div>
        </section>

        {/* Repairs */}
        <section className="py-16 md:py-20 bg-paper" aria-labelledby="repairs-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="repairs-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
              Partition repairs
            </h2>
            <p className="mt-6 text-lg text-slate-700 leading-relaxed">
              We repair partitions on horseboxes of any make, and on horse trailers, at our workshop in {WORKSHOP.village},{' '}
              {WORKSHOP.county}. We don&apos;t do mobile repairs. Call first to book it in. Before every journey, the{' '}
              <a href={BHS_CHECKS} className={ext} rel="noopener">British Horse Society</a> says to check that the partition
              pins are in place, and that there are no sharp edges or rips.
            </p>
            <p className="mt-4 text-lg text-slate-700 leading-relaxed">
              We also repair floors, ramps, bodywork and living areas: see{' '}
              <Link href="/horsebox-repairs" className={ext}>horsebox repairs</Link>.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-16 md:py-20 bg-white" aria-labelledby="faq-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="faq-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
              Horsebox partitions: common questions
            </h2>
            <div className="mt-10">
              <RangeFaq items={faqs} />
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-blue-900 py-16 md:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-display text-3xl md:text-4xl text-white leading-[1.1]">A partition that needs work?</h2>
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

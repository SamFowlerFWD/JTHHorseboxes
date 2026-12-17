import Link from 'next/link'
import type { Metadata } from 'next'
import { Phone } from 'lucide-react'
import Schema, { generateBreadcrumbSchema, generateFAQSchema } from '@/components/Schema'
import HorseWeightCalculator from '@/components/tools/HorseWeightCalculator'
import RangeFaq, { type FaqItem } from '@/components/range/RangeFaq'
import { loadRange, payloadRangeText, formatKg } from '@/lib/range'
import { WEIGHT_SOURCES, estimateWeightKg } from '@/lib/horse-weight'
import { SHARE_IMAGE } from '@/lib/share-image'

/*
 * The page for "how much does a horse weigh" and its neighbours: about 3,150
 * searches a month in the UK in December 2026 ("how much does a horse weigh"
 * 1,600, "average horse weight" 720, "how heavy is a horse" 480, "horse
 * weight tape" 260, "horse weight calculator" 90; DataForSEO, Google Ads).
 *
 * The people searching are horse owners, the people JTH sells to. The page
 * answers the question with a calculator, then turns it into the horsebox
 * question: two larger horses weigh more than a 3.5 tonne box carries.
 *
 * Weights are not given by breed or height: no source good enough was found
 * for a table. Every figure here is the British Horse Society's, the Ontario
 * Ministry of Agriculture's worked examples, or the formula's own output.
 */

const PAGE_URL = 'https://jthltd.co.uk/how-much-does-a-horse-weigh'
const ext = 'text-blue-700 underline underline-offset-4 hover:text-blue-800'

export const metadata: Metadata = {
  title: { absolute: 'How Much Does a Horse Weigh? Weight Calculator | JTH' },
  description:
    "Work out your horse's weight from two tape measurements with the Carroll and Huntington formula, then check whether your horsebox will carry it.",
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: 'How much does a horse weigh? Work out yours',
    description: 'Two tape measurements and a formula, and then the question that matters for a horsebox: will it carry them?',
    url: PAGE_URL,
    type: 'website',
    // This block replaces the layout's, so it names the picture itself.
    images: [SHARE_IMAGE],
  },
}

export default function HorseWeightPage() {
  const span35 = payloadRangeText(loadRange('35'))
  const span45 = payloadRangeText(loadRange('45'))
  // Worked examples from the formula itself, so the page cannot drift from it.
  const example = estimateWeightKg(180, 175) ?? 475
  const bigger = estimateWeightKg(200, 190) ?? 640

  const faqs: FaqItem[] = [
    {
      question: 'How much does a horse weigh?',
      answerText: `It varies more than most owners expect. The British Horse Society uses 500kg as the example horse in its feeding guidance, but a pony can be under 400kg and a big horse over 600kg. On the Carroll and Huntington formula, a horse with a 180cm girth and a 175cm body length works out at about ${formatKg(example)}, and one with a 200cm girth and 190cm length at about ${formatKg(bigger)}. Measure yours, or weigh it.`,
      answer: (
        <p>
          It varies more than most owners expect. The British Horse Society uses 500kg as the example horse in its feeding
          guidance, but a pony can be under 400kg and a big horse over 600kg. On the Carroll and Huntington formula, a
          horse with a 180cm girth and a 175cm body length works out at about {formatKg(example)}, and one with a 200cm girth and
          190cm length at about {formatKg(bigger)}. <a href="#calculator" className={ext}>Measure yours</a>, or weigh it.
        </p>
      ),
    },
    {
      question: 'How much does a pony weigh?',
      answerText:
        "Less than a horse, but often more than people think. The Ontario Ministry of Agriculture's worked example is a 14-hand pony in moderate condition at about 375kg. The calculator works for ponies as well as horses, though not for foals.",
      answer: (
        <p>
          Less than a horse, but often more than people think. The{' '}
          <a href={WEIGHT_SOURCES.OMAFRA} className={ext} rel="noopener">Ontario Ministry of Agriculture</a>&apos;s worked example
          is a 14-hand pony in moderate condition at about 375kg. The calculator works for ponies as well as horses, though not
          for foals.
        </p>
      ),
    },
    {
      question: 'How accurate is a weigh tape?',
      answerText:
        "Good enough to track whether your horse is gaining or losing, but not exact: the British Horse Society says weigh tapes may not be 100% accurate. Measuring girth and length and using the formula may be slightly more accurate than a tape. A weighbridge gives the true figure.",
      answer: (
        <p>
          Good enough to track whether your horse is gaining or losing, but not exact: the{' '}
          <a href={WEIGHT_SOURCES.BHS_WEIGHT} className={ext} rel="noopener">British Horse Society</a> says weigh tapes may not
          be 100% accurate. Measuring girth and length and using the formula may be slightly more accurate than a tape. A
          weighbridge gives the true figure.
        </p>
      ),
    },
    {
      question: 'Where can I weigh my horse?',
      answerText:
        'On a weighbridge. The British Horse Society brings one to yards through its horse health days, and your vet practice or local feed company may offer weighing too.',
      answer: (
        <p>
          On a weighbridge. The <a href={WEIGHT_SOURCES.BHS_WEIGHT} className={ext} rel="noopener">British Horse Society</a>{' '}
          brings one to yards through its horse health days, and your vet practice or local feed company may offer weighing too.
        </p>
      ),
    },
    {
      question: 'How many horses can a 3.5 tonne horsebox carry?',
      answerText: `Usually one horse, or two ponies. Our 3.5 tonne horseboxes carry ${span35 ?? 'about a tonne at best'}, and two 550kg horses weigh 1,100kg before anyone gets in. For two larger horses, or to stay away with living, you need a 4.5 tonne horsebox: ours carry ${span45 ?? 'more'}.`,
      answer: (
        <p>
          Usually one horse, or two ponies. Our 3.5 tonne horseboxes carry {span35 ?? 'about a tonne at best'}, and two 550kg
          horses weigh 1,100kg before anyone gets in. For two larger horses, or to stay away with living, you need a{' '}
          <Link href="/4-5-tonne-horseboxes" className={ext}>4.5 tonne horsebox</Link>: ours carry {span45 ?? 'more'}.
        </p>
      ),
    },
  ]

  const breadcrumbs = [
    { name: 'Home', url: 'https://jthltd.co.uk' },
    { name: 'How Much Does a Horse Weigh?', url: PAGE_URL },
  ]

  return (
    <>
      <Schema schema={[generateBreadcrumbSchema(breadcrumbs), generateFAQSchema(faqs.map(({ question, answerText }) => ({ question, answer: answerText })))]} />
      <main>
        <section className="bg-paper pt-12 pb-10 md:pt-16 md:pb-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-600">
              <Link href="/" className="hover:text-ink">Home</Link>
              <span className="mx-2" aria-hidden="true">/</span>
              <span aria-current="page">How much does a horse weigh?</span>
            </nav>
            <h1 className="font-display text-4xl md:text-5xl text-ink leading-[1.06]">How Much Does a Horse Weigh?</h1>
            <p className="mt-5 max-w-3xl text-lg md:text-xl text-slate-700 leading-relaxed">
              More than most owners guess. Work out yours from two tape measurements, then see whether your horsebox will carry it.
            </p>
          </div>
        </section>

        <section id="calculator" className="scroll-mt-24 bg-paper pb-16 md:pb-20" aria-labelledby="calc-heading">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <h2 id="calc-heading" className="sr-only">Horse weight calculator</h2>
            <HorseWeightCalculator linkToPayload />
          </div>
        </section>

        {/* The short answer */}
        <section className="py-16 md:py-20 bg-white" aria-labelledby="answer-heading">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 id="answer-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">The short answer</h2>
            <p className="mt-6 text-lg text-slate-700 leading-relaxed">
              The British Horse Society uses 500kg as the example horse in its feeding guidance. Real horses spread well either
              side of that: the Ontario Ministry of Agriculture&apos;s worked example of a 14-hand pony comes to about 375kg, and
              on the same formula as the calculator a horse with a 200cm girth and 190cm length comes to about{' '}
              {formatKg(bigger)}.
            </p>
            <p className="mt-5 text-lg text-slate-700 leading-relaxed">
              Height alone is a rough guide. In Carroll and Huntington&apos;s study, girth and length together predicted weight
              far better than height did, which is why the calculator asks for them.
            </p>
          </div>
        </section>

        {/* How to measure */}
        <section className="py-16 md:py-20 bg-paper" aria-labelledby="measure-heading">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 id="measure-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">How to measure your horse</h2>
            <ol className="mt-8 space-y-6">
              {[
                { t: 'Stand the horse square', b: 'On firm, level ground, relaxed, with its head in a normal position.' },
                { t: 'Measure the girth', b: 'Run a soft tape round the body just behind the elbow, over the back at the base of the withers. Read it when the horse has breathed out.' },
                { t: 'Measure the length', b: 'From the point of the shoulder to the point of the buttock, in a straight line.' },
                { t: 'Put both into the calculator', b: 'It works out weight in kilograms as girth × girth × length ÷ 11,900, with the measurements in centimetres. Inches are converted for you.' },
              ].map((s, i) => (
                <li key={s.t} className="flex gap-5">
                  <span className="font-display text-2xl text-brass tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="text-lg font-medium text-ink">{s.t}</h3>
                    <p className="mt-1 text-slate-700 leading-relaxed">{s.b}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-10 text-sm text-slate-500 leading-relaxed">
              The formula is Carroll and Huntington&apos;s (
              <a href={WEIGHT_SOURCES.CARROLL_HUNTINGTON} className="underline underline-offset-4" rel="noopener">Equine Veterinary Journal, 1988</a>
              ), as the{' '}
              <a href={WEIGHT_SOURCES.OMAFRA} className="underline underline-offset-4" rel="noopener">Ontario Ministry of Agriculture</a>{' '}
              gives it for adult horses. It is an estimate; a weighbridge gives the true figure.
            </p>
          </div>
        </section>

        {/* Why it matters for a horsebox */}
        <section className="py-16 md:py-24 bg-ink" aria-labelledby="box-heading">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 id="box-heading" className="font-display text-3xl md:text-4xl text-white leading-[1.1]">
              Why it matters when you buy a horsebox
            </h2>
            <p className="mt-6 text-lg text-white/80 leading-relaxed">
              Your horse comes out of the horsebox&apos;s payload, along with everyone on board, the water and the kit. Two 550kg
              horses weigh 1,100kg. Our 3.5 tonne horseboxes carry {span35 ?? 'about a tonne at best'}, so two larger horses are
              over before the driver gets in.
            </p>
            <p className="mt-5 text-lg text-white/80 leading-relaxed">
              That is why more than one larger horse, or living to stay away in, means a 4.5 tonne horsebox. Ours carry{' '}
              {span45 ?? 'more'}. And if you wonder what the horsebox itself weighs,{' '}
              <Link href="/how-much-does-a-horsebox-weigh" className="text-white underline underline-offset-4 hover:text-white/80">
                here are the empty weights
              </Link>
              .
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/horsebox-payload-calculator" className="btn-on-dark">Check your load</Link>
              <Link href="/4-5-tonne-horseboxes" className="btn-on-dark-outline">See our 4.5 tonne horseboxes</Link>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-16 md:py-24 bg-white" aria-labelledby="faq-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="faq-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">Horse weight: common questions</h2>
            <div className="mt-10">
              <RangeFaq items={faqs} />
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-blue-900 py-16 md:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-display text-3xl md:text-4xl text-white leading-[1.1]">Choosing a horsebox?</h2>
            <p className="mt-6 text-lg text-blue-100 leading-relaxed">
              Tell us your horses and how you travel, and we&apos;ll tell you straight which weight suits.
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

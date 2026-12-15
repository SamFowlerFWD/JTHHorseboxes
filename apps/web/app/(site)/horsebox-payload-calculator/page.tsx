import Link from 'next/link'
import type { Metadata } from 'next'
import { Phone } from 'lucide-react'
import Schema, { generateBreadcrumbSchema, generateFAQSchema } from '@/components/Schema'
import PayloadCalculator, { type CalcBox, type CalcClass } from '@/components/tools/PayloadCalculator'
import RangeFaq, { overweightFaq, type FaqItem } from '@/components/range/RangeFaq'
import { loadRange, payloadRangeText, formatKg, SOURCES, type RangeModel } from '@/lib/range'
import { WEIGHT_SOURCES } from '@/lib/horse-weight'

/*
 * The standalone payload calculator. It sets one load against each weight
 * JTH builds at once, so the answer to "3.5 or 4.5?" is on the screen
 * rather than in the copy. Sam's steer (15 Dec 2026): the lean is that more
 * than one larger horse, or living, means a 4.5 tonne horsebox. The tool
 * opens on two 550kg horses and two people, and the arithmetic makes the
 * case; nothing here says more than the payloads do.
 *
 * "Horsebox payload calculator" itself is searched about 10 times a month;
 * the page is here to be linked to and to carry people from the horse
 * weight guide (/how-much-does-a-horse-weigh) to a horsebox.
 *
 * Every payload is read from lib/range.ts, as on the range pages.
 */

const PAGE_URL = 'https://jthltd.co.uk/horsebox-payload-calculator'
const ext = 'text-blue-700 underline underline-offset-4 hover:text-blue-800'

export const metadata: Metadata = {
  title: { absolute: 'Horsebox Payload Calculator: 3.5t or 4.5t? | JTH' },
  description:
    'Add your horses, passengers, water and kit, and see at once whether a 3.5 tonne horsebox carries them or you need a 4.5. Measure your horse with a tape if you need to.',
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: 'Horsebox payload calculator: 3.5 tonne or 4.5 tonne?',
    description: 'One load against every weight of horsebox, side by side. Works out your horse’s weight from a tape measure too.',
    url: PAGE_URL,
    type: 'website',
    images: ['/models/aeos-freedom-45/07.webp'],
  },
}

const toBox = (m: RangeModel): CalcBox => ({ slug: m.slug, name: m.name, payloadKg: m.payloadKg as number, upTo: m.payloadUpTo })
const stated = (ms: RangeModel[]) => ms.filter((m) => m.payloadKg != null)
// A model whose page gives advice instead of a figure (the Progeny 35: minimal
// payload) is not "ask us": its own page says what it carries.
const unstated = (ms: RangeModel[]) => ms.filter((m) => m.payloadKg == null && !m.advice).map((m) => m.name)

export default function PayloadCalculatorPage() {
  const r35 = loadRange('35')
  const r45 = loadRange('45')
  const r75 = [...loadRange('72'), ...loadRange('75')]

  const classes: CalcClass[] = [
    { title: '3.5 tonne', plateText: '3,500kg', licence: 'Car licence (category B)', href: '/3-5-tonne-horseboxes', models: stated(r35).map(toBox), unstated: unstated(r35) },
    { title: '4.5 tonne', plateText: '4,500kg', licence: 'C1 licence', href: '/4-5-tonne-horseboxes', models: stated(r45).map(toBox), unstated: unstated(r45) },
    { title: '7.2 or 7.5 tonne', plateText: '7,200kg or 7,500kg', licence: 'C1 licence', href: '/7-5-tonne-horseboxes', models: stated(r75).map(toBox), unstated: unstated(r75) },
  ]
  const boxes = [...stated(r35), ...stated(r45), ...stated(r75)].map(toBox)

  const span35 = payloadRangeText(r35)
  const span45 = payloadRangeText(r45)
  const twoHorses = 1100

  const faqs: FaqItem[] = [
    {
      question: 'Do I need a 4.5 tonne horsebox for two horses?',
      answerText: `For two full-size horses, almost always. Two 550kg horses weigh ${formatKg(twoHorses)} before anyone gets in, and our 3.5 tonne horseboxes carry ${span35 ?? 'about a tonne at best'}. Our 4.5 tonne horseboxes carry ${span45 ?? 'more'}, which leaves room for the people, water and kit as well. Two small ponies can fit in a 3.5 tonne box; put your own weights into the calculator to check.`,
      answer: (
        <p>
          For two full-size horses, almost always. Two 550kg horses weigh {formatKg(twoHorses)} before anyone gets in, and our
          3.5 tonne horseboxes carry {span35 ?? 'about a tonne at best'}. Our{' '}
          <Link href="/4-5-tonne-horseboxes" className={ext}>4.5 tonne horseboxes</Link> carry {span45 ?? 'more'}, which leaves
          room for the people, water and kit as well. Two small ponies can fit in a 3.5 tonne box; put your own weights into the
          calculator to check.
        </p>
      ),
    },
    {
      question: 'Can I live in a 3.5 tonne horsebox?',
      answerText:
        'A bed, a kitchen, a toilet and a full water tank all come out of the same payload as your horse, and at 3.5 tonnes there is very little to spare. If you want to stay away with your horse, look at a 4.5 tonne horsebox with living.',
      answer: (
        <p>
          A bed, a kitchen, a toilet and a full water tank all come out of the same payload as your horse, and at 3.5 tonnes
          there is very little to spare. If you want to stay away with your horse, look at a{' '}
          <Link href="/3-5-tonne-horsebox-with-living" className={ext}>4.5 tonne horsebox with living</Link>.
        </p>
      ),
    },
    {
      question: 'How do I work out a horsebox’s payload?',
      answerText:
        "Take the empty weight from the plated weight. The plated weight is on the vehicle's plate and its V5C. For the empty weight, weigh the box on a weighbridge with fuel and your usual water on board, as the British Horse Society suggests. A brochure figure for a bare box is not the same thing: everything added to the build comes off the payload. Our guide to horsebox weights shows what our own horseboxes weigh empty.",
      answer: (
        <p>
          Take the empty weight from the plated weight. The plated weight is on the vehicle&apos;s plate and its V5C. For the
          empty weight, weigh the box on a weighbridge with fuel and your usual water on board, as the{' '}
          <a href={SOURCES.BHS_WEIGHING} className={ext} rel="noopener">British Horse Society</a> suggests. A brochure figure for
          a bare box is not the same thing: everything added to the build comes off the payload. Our guide to{' '}
          <Link href="/how-much-does-a-horsebox-weigh" className={ext}>horsebox weights</Link> shows what our own horseboxes
          weigh empty.
        </p>
      ),
    },
    {
      question: 'What licence do I need for each weight?',
      answerText:
        'Up to 3,500kg, a standard car licence (category B). From 3,500kg to 7,500kg, a C1 licence, which you will usually have if you passed your car test before 1 January 1997. Above 7,500kg, a category C licence. Our C1 licence guide explains how to get C1 and what it costs.',
      answer: (
        <p>
          Up to 3,500kg, a standard car licence (category B). From 3,500kg to 7,500kg, a C1 licence, which you will usually have
          if you passed your car test before 1 January 1997. Above 7,500kg, a category C licence.{' '}
          <a href={SOURCES.LICENCE_CATEGORIES} className={ext} rel="noopener">GOV.UK lists the categories</a>. Our{' '}
          <Link href="/c1-licence" className={ext}>C1 licence guide</Link> explains how to get C1 and what it costs.
        </p>
      ),
    },
    {
      question: 'How do I find out what my horse weighs?',
      answerText:
        'A weighbridge gives the true figure. Otherwise measure the girth and the body length and use the formula in our horse weight calculator, or a weigh tape. Most owners guess light.',
      answer: (
        <p>
          A weighbridge gives the true figure. Otherwise measure the girth and the body length and use our{' '}
          <Link href="/how-much-does-a-horse-weigh" className={ext}>horse weight calculator</Link>, or a weigh tape. Most owners
          guess light.
        </p>
      ),
    },
    overweightFaq(3500, { dvsa: SOURCES.DVSA_SANCTIONS, payloadsArticle: '/blog/horsebox-payloads' }),
  ]

  const breadcrumbs = [
    { name: 'Home', url: 'https://jthltd.co.uk' },
    { name: 'Horsebox Payload Calculator', url: PAGE_URL },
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
              <span aria-current="page">Payload calculator</span>
            </nav>
            <h1 className="font-display text-4xl md:text-5xl text-ink leading-[1.06]">Horsebox Payload Calculator</h1>
            <p className="mt-5 max-w-3xl text-lg md:text-xl text-slate-700 leading-relaxed">
              Add your horses, the people who come with you, the water and the kit. See at once whether a 3.5 tonne horsebox
              carries them, or whether you need a 4.5.
            </p>
          </div>
        </section>

        <section className="bg-paper pb-16 md:pb-24" aria-label="Calculator">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <PayloadCalculator classes={classes} boxes={boxes} />
          </div>
        </section>

        {/* The lean, in numbers */}
        <section className="py-16 md:py-24 bg-white" aria-labelledby="why-heading">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 id="why-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
              Two larger horses, or living, means 4.5 tonnes
            </h2>
            <p className="mt-6 text-lg text-slate-700 leading-relaxed">
              Two 550kg horses weigh {formatKg(twoHorses)}. Our 3.5 tonne horseboxes carry{' '}
              <strong className="font-semibold text-ink">{span35 ?? 'about a tonne at best'}</strong>, so two larger horses are
              over before the driver gets in. That holds for almost any 3.5 tonne horsebox, whoever builds it: the plate is
              3,500kg and the box itself takes most of it.
            </p>
            <p className="mt-5 text-lg text-slate-700 leading-relaxed">
              Living makes it worse. A bed, a kitchen, a toilet and a full water tank all come out of the same payload. So the
              horseboxes people stay away in, with more than one horse, are 4.5 tonnes and up. Ours carry{' '}
              <strong className="font-semibold text-ink">{span45 ?? 'more'}</strong> at 4.5 tonnes, on a C1 licence.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/4-5-tonne-horseboxes" className="inline-flex items-center justify-center bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800">
                See our 4.5 tonne horseboxes
              </Link>
              <Link href="/3-5-tonne-horsebox-with-living" className="inline-flex items-center justify-center px-6 py-3 font-semibold text-blue-700 ring-1 ring-inset ring-blue-800/35 hover:bg-blue-50">
                Can a 3.5 tonne have living?
              </Link>
            </div>
            <p className="mt-10 text-sm text-slate-500 leading-relaxed">
              Horse weights are your own figures; 550kg is only where the calculator starts. Measuring your horse uses the
              Carroll and Huntington formula, from the{' '}
              <a href={WEIGHT_SOURCES.OMAFRA} className="underline underline-offset-4" rel="noopener">Ontario Ministry of Agriculture</a>.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-16 md:py-24 bg-paper" aria-labelledby="faq-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="faq-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">Payload: common questions</h2>
            <div className="mt-10">
              <RangeFaq items={faqs} />
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-blue-900 py-16 md:py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-display text-3xl md:text-4xl text-white leading-[1.1]">Not sure which weight?</h2>
            <p className="mt-6 text-lg text-blue-100 leading-relaxed">
              Tell us your horses and how you travel, and we&apos;ll tell you straight.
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

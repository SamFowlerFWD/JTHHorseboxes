import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { Phone } from 'lucide-react'
import Hero from '@/components/Hero'
import Schema, { generateBreadcrumbSchema, generateFAQSchema } from '@/components/Schema'
import PayloadChecker from '@/components/range/PayloadChecker'
import RangeModelCards from '@/components/range/RangeModelCards'
import RangeFaq, { overweightFaq, uprateFaq, type FaqItem } from '@/components/range/RangeFaq'
import { loadRange, payloadRangeText, formatKg, formatGBP, SOURCES } from '@/lib/range'
import { modelContent } from '@/lib/model-content'
import { modelImageAlt } from '@/lib/model-images'

/*
 * The page for "3.5t horsebox with living" and its spellings: about 3,100
 * searches a month in the UK in December 2026 (DataForSEO), with Owens and
 * Bloomfields in the top five and this site around 30th.
 *
 * JTH does not build a 3.5 tonne horsebox with a bed or a kitchen. Its 3.5s
 * have a groom's area with seats, and the crew-cab Progeny 35 has day living
 * with minimal payload. So the page answers the question the searcher is
 * really asking, can a 3.5 have living, plainly: it can, every kilo of it
 * comes out of a payload of up to a tonne, and the horseboxes with living
 * that JTH builds start at 4.5 tonnes. That is the same argument as the 3.5
 * tonne page, applied to living.
 *
 * Every model figure and every description of a model's living is read
 * from data/pricing.json and lib/model-content.ts.
 */

const PAGE_URL = 'https://jthltd.co.uk/3-5-tonne-horsebox-with-living'
const ext = 'text-blue-700 underline underline-offset-4 hover:text-blue-800'

/** The 4.5 tonne models whose own pages describe living with a bed. */
const LIVING_45 = ['aeos-freedom-45', 'aeos-discovery-45']

export const metadata: Metadata = {
  title: {
    absolute: '3.5 Tonne Horsebox with Living: What the Payload Allows | JTH',
  },
  description:
    'Can a 3.5 tonne horsebox have living? It can, but every kilo comes out of a payload of up to a tonne. What fits, and our horseboxes with living from 4.5 tonnes.',
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: '3.5 tonne horsebox with living: what the payload allows',
    description:
      'Living, water and people all come out of the same payload as your horse. What fits at 3.5 tonnes, and when to go to 4.5.',
    url: PAGE_URL,
    type: 'website',
    images: ['/models/aeos-freedom-45/07.webp'],
  },
}

export default function ThreePointFiveWithLivingPage() {
  const threeFive = loadRange('35')
  const fourFive = loadRange('45')
  const living = fourFive.filter((m) => LIVING_45.includes(m.slug))
  const progeny35 = threeFive.find((m) => m.slug === 'progeny-35')
  const groomAreaNames = threeFive.filter((m) => m.slug !== 'progeny-35').map((m) => m.name).join(' and ')

  // "up to 1,000kg, depending on extras"
  const lightText = payloadRangeText(threeFive)
  const lightMax = Math.max(...threeFive.map((m) => m.payloadKg ?? 0))
  const livingSpan = payloadRangeText(fourFive.filter((m) => LIVING_45.includes(m.slug)))

  // Each living model's own words for its living, from its model page.
  const livingDetail = living.map((m) => {
    const content = modelContent[m.slug]
    const answer = content?.faqs?.[0]?.answer ?? content?.description ?? ''
    return { ...m, livingText: answer.replace(/^Yes\.\s*/, '') }
  })

  const checkerBoxes = [...threeFive, ...fourFive]
    .filter((m) => m.payloadKg != null)
    .map((m) => ({ slug: m.slug, name: m.name, payloadKg: m.payloadKg as number, upTo: m.payloadUpTo }))
  const initialSlug = threeFive.find((m) => m.payloadKg != null)?.slug

  const pricedLiving = livingDetail.filter((m) => m.priceGBP)
  const unpricedLiving = livingDetail.filter((m) => !m.priceGBP).map((m) => m.name)
  const unpricedText = unpricedLiving.length
    ? `The ${unpricedLiving.join(' and ')} ${unpricedLiving.length > 1 ? 'are' : 'is'} priced on application.`
    : ''

  const faqs: FaqItem[] = [
    {
      question: 'Can you get a 3.5 tonne horsebox with living?',
      answerText: `Yes, but the living comes out of the same payload as your horse, and at 3.5 tonnes that payload is ${lightText ?? 'about a tonne at best'}. A bed, a hob and sink, a toilet, a leisure battery and a full water tank all take their share. Our 3.5 tonne horseboxes have a groom's area rather than living${progeny35 ? ' (the crew-cab Progeny 35 has day living, with minimal payload)' : ''}, and our horseboxes with living start at 4.5 tonnes.`,
      answer: (
        <p>
          Yes, but the living comes out of the same payload as your horse, and at 3.5 tonnes that payload is{' '}
          {lightText ?? 'about a tonne at best'}. A bed, a hob and sink, a toilet, a leisure battery and a full water tank all
          take their share. Our 3.5 tonne horseboxes have a groom&apos;s area rather than living
          {progeny35 ? <> (the crew-cab Progeny 35 has day living, with minimal payload)</> : null}, and our horseboxes with
          living start at <Link href="/4-5-tonne-horseboxes" className={ext}>4.5 tonnes</Link>.
        </p>
      ),
    },
    {
      question: 'How much payload does living take?',
      answerText:
        "It depends on what is fitted, so ask for the weighbridge weight of the box as built, with the living in and the water tank full, and take it from the plated weight. Water is the easy one to forget: a litre weighs a kilo, so a 95 litre tank adds 95kg when it is full.",
      answer: (
        <p>
          It depends on what is fitted, so ask for the weighbridge weight of the box as built, with the living in and the water
          tank full, and take it from the plated weight. Water is the easy one to forget: a litre weighs a kilo, so a 95 litre
          tank adds 95kg when it is full. The{' '}
          <a href={SOURCES.BHS_WEIGHING} className={ext} rel="noopener">British Horse Society</a> explains how to weigh a box.
        </p>
      ),
    },
    {
      question: 'What licence do I need for a 4.5 tonne horsebox with living?',
      answerText:
        'A 4.5 tonne horsebox needs a C1 licence, which covers vehicles from 3,500kg to 7,500kg. If you passed your car test before 1 January 1997, your licence will usually include C1 already. A 3.5 tonne horsebox can be driven on a standard car licence, whenever you passed your test.',
      answer: (
        <p>
          A 4.5 tonne horsebox needs a C1 licence, which covers vehicles from 3,500kg to 7,500kg. If you passed your car test
          before 1 January 1997, your licence will usually include C1 already. A 3.5 tonne horsebox can be driven on a standard
          car licence, whenever you passed your test. Check{' '}
          <a href={SOURCES.LICENCE_CATEGORIES} className={ext} rel="noopener">the categories on your licence</a>.
        </p>
      ),
    },
    uprateFaq('/contact', SOURCES.HORSEBOX_GUIDANCE),
    overweightFaq(3500, { dvsa: SOURCES.DVSA_SANCTIONS, payloadsArticle: '/blog/horsebox-payloads' }),
    {
      question: 'How much does a 4.5 tonne horsebox with living cost?',
      answerText: [
        ...pricedLiving.map((m) => `The ${m.name} starts at ${formatGBP(m.priceGBP as number)} for the body build, excluding VAT.`),
        unpricedText,
        'Contact us for a quotation built around your specification.',
      ]
        .filter(Boolean)
        .join(' '),
      answer: (
        <p>
          {pricedLiving.map((m) => (
            <span key={m.slug}>The {m.name} starts at {formatGBP(m.priceGBP as number)} for the body build, excluding VAT. </span>
          ))}
          {unpricedText ? <>{unpricedText} </> : null}
          <Link href="/contact" className={ext}>Contact us</Link> for a quotation built around your specification.
        </p>
      ),
    },
  ]

  const breadcrumbs = [
    { name: 'Home', url: 'https://jthltd.co.uk' },
    { name: '3.5 Tonne Horseboxes', url: 'https://jthltd.co.uk/3-5-tonne-horseboxes' },
    { name: '3.5 Tonne Horsebox with Living', url: PAGE_URL },
  ]

  return (
    <>
      <Schema schema={[generateBreadcrumbSchema(breadcrumbs), generateFAQSchema(faqs.map(({ question, answerText }) => ({ question, answer: answerText })))]} />
      <main>
        <Hero primarySrc="/models/aeos-freedom-45/07.webp" fallbackSrc="/models/aeos-freedom-45/01.webp" height="md" overlay="gradient">
          <div className="w-full self-end pb-14 md:pb-20">
            <div className="max-w-3xl">
              <nav aria-label="Breadcrumb" className="mb-6 text-sm text-white/75">
                <Link href="/" className="hover:text-white">Home</Link>
                <span className="mx-2" aria-hidden="true">/</span>
                <Link href="/3-5-tonne-horseboxes" className="hover:text-white">3.5 Tonne Horseboxes</Link>
                <span className="mx-2" aria-hidden="true">/</span>
                <span aria-current="page">With Living</span>
              </nav>
              <h1 className="font-display text-4xl md:text-6xl text-white leading-[1.06]">3.5 Tonne Horsebox with Living</h1>
              <p className="mt-6 text-lg md:text-xl text-white/90 leading-relaxed">
                It can be done, but every kilo of the living comes out of the payload you need for your horse. What fits, and
                when to go to 4.5 tonnes.
              </p>
            </div>
          </div>
        </Hero>

        {/* The short answer */}
        <section className="bg-paper py-16 md:py-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">The short answer</h2>
            <p className="mt-6 text-lg text-slate-700 leading-relaxed">
              A 3.5 tonne horsebox, or 3.5 tonne horse lorry, can weigh no more than 3,500kg loaded. Once the body is built on the
              chassis, what is left for everything you carry is the payload
              {lightText ? <>, and on our 3.5 tonne horseboxes that is <strong className="font-semibold text-ink">{lightText}</strong></> : null}.
            </p>
            <p className="mt-5 text-lg text-slate-700 leading-relaxed">
              Your horse comes out of that figure, and so does everyone on board, the tack, the hay and the water. Living comes out
              of it too: a bed, a hob and sink, a toilet, a leisure battery and a full tank. Add them to a 3.5 tonne box and the
              horse is what gets squeezed.
            </p>
            <p className="mt-5 text-lg text-slate-700 leading-relaxed">
              So our {groomAreaNames} have a groom&apos;s area rather than living: seating, with room for the tack.
              {progeny35 ? (
                <>
                  {' '}The crew-cab <Link href="/models/progeny-35" className={ext}>Progeny 35</Link> has day living as standard, but
                  its crew cab leaves minimal payload at 3.5 tonnes, and for horses and a full crew we recommend the{' '}
                  <Link href="/models/jth-progeny-45" className={ext}>Progeny 45</Link>.
                </>
              ) : null}{' '}
              If you want to stay overnight, our horseboxes with living start at 4.5 tonnes.
            </p>
          </div>
        </section>

        {/* Living at 4.5 tonnes */}
        <section className="py-16 md:py-24 bg-white" aria-labelledby="living-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <h2 id="living-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
                Living with room for the horses: 4.5 tonnes
              </h2>
              <p className="mt-5 text-lg text-slate-600 leading-relaxed">
                {livingSpan ? <>Our 4.5 tonne horseboxes with living still carry {livingSpan} with the living fitted: </> : <>At 4.5 tonnes there is </>}
                room for a horse and the people with it, with room to spare, and for two horses if you weigh them and check the
                sums. A 4.5 tonne horsebox needs a C1 licence, which you will usually have already if you passed your car test
                before 1 January 1997.
              </p>
            </div>
            <ul className="mt-10 grid gap-6 md:grid-cols-2">
              {livingDetail.map((m) => (
                <li key={m.slug} className="border-l-2 border-brass pl-5">
                  <h3 className="font-display text-2xl text-ink">
                    <Link href={`/models/${m.slug}`} className="hover:text-blue-700">{m.name}</Link>
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Payload {m.payloadText ? m.payloadText.replace(/^Approx\.\s*/i, 'about ') : 'on request'}
                    {m.payloadKg && lightMax ? <>, {formatKg(m.payloadKg - lightMax)} more than the most our 3.5 tonne boxes carry</> : null}
                  </p>
                  <p className="mt-3 text-slate-700 leading-relaxed">{m.livingText}</p>
                </li>
              ))}
            </ul>
            <div className="mt-12">
              <RangeModelCards models={living} />
            </div>
            <p className="mt-10 text-slate-700">
              Staying away for longer, or taking three horses? See our{' '}
              <Link href="/7-5-tonne-horseboxes" className={ext}>7.2 and 7.5 tonne horseboxes</Link>, with a double bed, a shower and
              a kitchen. Or compare every{' '}
              <Link href="/4-5-tonne-horseboxes" className={ext}>4.5 tonne horsebox</Link> we build.
            </p>
          </div>
        </section>

        {/* Payload checker */}
        <section id="payload" className="py-16 md:py-24 bg-paper" aria-labelledby="payload-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
              <div>
                <h2 id="payload-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
                  Will your horse and the living fit?
                </h2>
                <p className="mt-6 text-slate-700 leading-relaxed">
                  The checker starts on one of our 3.5 tonne horseboxes with one horse. Put in your own horse, the people who come
                  with you and the water you carry, then add the living as kit. Switch to a 4.5 tonne box to see the difference.
                  Nothing is sent anywhere.
                </p>
                <p className="mt-4 text-slate-700 leading-relaxed">
                  For the box you buy, ask for a weighbridge figure taken as built, with the living fitted, not a brochure figure
                  for a bare box.
                </p>
              </div>
              <PayloadChecker
                boxes={checkerBoxes}
                initialSlug={initialSlug}
                initialHorses={[550]}
                heavierRange={{ label: 'See our 4.5 tonne horseboxes', href: '/4-5-tonne-horseboxes' }}
              />
            </div>
          </div>
        </section>

        {/* The groom's area at 3.5 tonnes */}
        <section className="py-16 md:py-24 bg-white" aria-labelledby="threefive-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
              <div className="relative aspect-[4/3] overflow-hidden bg-paper">
                <Image
                  src="/models/principle-35/01.webp"
                  alt={modelImageAlt('principle-35', '01.webp', 'Principle 35')}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div>
                <h2 id="threefive-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
                  Staying at 3.5 tonnes?
                </h2>
                <p className="mt-6 text-lg text-slate-700 leading-relaxed">
                  If a car licence matters more than a bed, our 3.5 tonne horseboxes keep the payload for your horse.
                  {threeFive.some((m) => m.priceGBP) ? (
                    <> They start at {formatGBP(Math.min(...threeFive.map((m) => m.priceGBP ?? Infinity)))} + VAT for the body build.</>
                  ) : null}
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <Link href="/3-5-tonne-horseboxes" className="inline-flex items-center justify-center bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800">
                    See our 3.5 tonne horseboxes
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-16 md:py-24 bg-paper" aria-labelledby="faq-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="faq-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">Living in a horsebox: common questions</h2>
            <div className="mt-10">
              <RangeFaq items={faqs} />
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-blue-900 py-16 md:py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-display text-3xl md:text-4xl text-white leading-[1.1]">Tell us how you travel</h2>
            <p className="mt-6 text-lg text-blue-100 leading-relaxed">
              Your horse, who comes with you and how long you stay. We&apos;ll tell you straight which weight suits.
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

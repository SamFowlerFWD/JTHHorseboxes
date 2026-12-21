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
 * The page built to rank for "3.5 tonne horsebox(es)" and for horsebox
 * builders on quality and safety. It replaces the legacy
 * /aeos-3-5-tonne-horseboxes category page, which now 301s here.
 *
 * Its argument is the one buyers arrive at on their own: a 3.5 tonne box is
 * licence-friendly but carries less than people expect. Saying so plainly,
 * with the arithmetic and our own payloads beside it, is what earns trust
 * and what the ranking pages in this market mostly avoid.
 *
 * Every model figure on this page is read from lib/range.ts (pricing.json +
 * lib/model-content.ts). Nothing model-specific is typed here.
 *
 * Reworked for buyers on 15 Dec 2026. Search Console showed that for "3.5
 * tonne horsebox" searches Google mostly offered the Professional 35 model
 * page (about 14th) and seldom this one (about 26th), and that "3.5t
 * horsebox for sale" searches found the site at 50th to 80th. People
 * searching these terms want to buy, so the page now opens with new builds,
 * the three models and their prices, and the payload argument follows.
 * Prices are for the body build: say so wherever one is printed.
 */

const PAGE_URL = 'https://jthltd.co.uk/3-5-tonne-horseboxes'

// The cheapest 3.5 tonne body build, for the description. Read from
// data/pricing.json like every other figure here.
const RANGE_FROM = Math.min(...loadRange('35').map((m) => m.priceGBP ?? Infinity))
const FROM_TEXT = Number.isFinite(RANGE_FROM) ? `from ${formatGBP(RANGE_FROM)} + VAT for the body build` : 'priced on application'

export const metadata: Metadata = {
  title: {
    absolute: 'New 3.5 Tonne Horseboxes for Sale, Built to Order | JTH',
  },
  description: `New 3.5 tonne horseboxes and horse lorries from Norfolk, ${FROM_TEXT}. Driven on a car licence, payload published for every model.`,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: 'New 3.5 tonne horseboxes, built to order in Norfolk',
    description: `Three models, ${FROM_TEXT}. Driven on a car licence, with payload and safety equipment published for each.`,
    url: PAGE_URL,
    type: 'website',
    images: ['/models/professional-35/02.webp'],
  },
}

export default function ThreePointFiveTonnePage() {
  const models = loadRange('35')
  const heavier = loadRange('45')
  const span = payloadSpan(models)
  const heavierSpan = payloadSpan(heavier)
  const fromPrice = Math.min(...models.map((m) => m.priceGBP ?? Infinity))

  // "up to 1,000kg, depending on extras": at 3.5 tonnes the figure is a
  // ceiling, and every place it is printed has to say so.
  const spanText = payloadRangeText(models)
  const spanIsCeiling = models.filter((m) => m.payloadKg != null).every((m) => m.payloadUpTo)
  const spanStat = span ? (spanIsCeiling ? `Up to ${formatKg(span.max)}` : spanText) : null
  // Models whose page gives advice instead of a payload figure (the crew-cab
  // Progeny 35). The span above leaves them out, so the copy says so.
  const minimal = models.filter((m) => m.payloadKg == null)
  const minimalNames = minimal.map((m) => m.name).join(' and ')
  const progeny35 = models.find((m) => m.slug === 'progeny-35' && m.payloadKg == null)
  const heavierSpanText = heavierSpan ? `${formatKg(heavierSpan.min)} to ${formatKg(heavierSpan.max)}` : null
  const priced = [...models].filter((m) => m.priceGBP != null).sort((a, b) => (a.priceGBP as number) - (b.priceGBP as number))
  const pricedParts = priced.map((m) => `${formatGBP(m.priceGBP as number)} for the ${m.name}`)
  const pricedText =
    pricedParts.length > 1 ? `${pricedParts.slice(0, -1).join(', ')} and ${pricedParts[pricedParts.length - 1]}` : pricedParts[0] ?? null
  const modelCount = models.length
  const countWord = ['no', 'one', 'two', 'three', 'four', 'five'][modelCount] ?? String(modelCount)

  const checkerBoxes = [...models, ...heavier]
    .filter((m) => m.payloadKg != null)
    .map((m) => ({ slug: m.slug, name: m.name, payloadKg: m.payloadKg as number, upTo: m.payloadUpTo }))

  const faqs: FaqItem[] = [
    {
      question: 'How much does a new 3.5 tonne horsebox cost?',
      answerText: `${pricedText ? `Our 3.5 tonne horseboxes start at ${pricedText}, for the body build, excluding VAT.` : 'Each model is priced on application.'} The base vehicle is sourced separately to your requirements, so the final figure depends on the chassis and the options you choose.`,
      answer: (
        <p>
          {pricedText ? <>Our 3.5 tonne horseboxes start at {pricedText}, for the body build, excluding VAT.</> : <>Each model is priced on application.</>}{' '}
          The base vehicle is sourced separately to your requirements, so the final figure depends on the chassis and the
          options you choose. <Link href="/contact" className="text-blue-700 underline underline-offset-4">Ask us for a quote</Link>.
        </p>
      ),
    },
    {
      question: 'Can I drive a 3.5 tonne horsebox on a car licence?',
      answerText:
        'Yes. In the UK a 3.5 tonne horsebox can be driven on a standard car licence (category B), whenever you passed your test. The 3,500kg limit is for the loaded box: the vehicle, the horses and everything else on board.',
      answer: (
        <p>
          Yes. In the UK a 3.5 tonne horsebox can be driven on a standard car licence (category B), whenever you passed your
          test. The 3,500kg limit is for the loaded box: the vehicle, the horses and everything else on board.
        </p>
      ),
    },
    {
      question: 'How many horses can a 3.5 tonne horsebox carry?',
      answerText:
        'Payload decides it, not floor space. With a tonne at best to spend, most 3.5 tonne horseboxes carry one horse with its kit, or two ponies. Two full-size horses rarely fit inside a 3.5 tonne payload once people, water and tack are counted. If you need to travel two horses, look at a 4.5 tonne horsebox.',
      answer: (
        <p>
          Payload decides it, not floor space. With a tonne at best to spend, most 3.5 tonne horseboxes carry one horse with its
          kit, or two ponies. Two full-size horses rarely fit inside a 3.5 tonne payload once people, water and tack are counted.
          If you need to travel two horses, look at a{' '}
          <Link href="/4-5-tonne-horseboxes" className="text-blue-700 underline underline-offset-4">4.5 tonne horsebox</Link>.
        </p>
      ),
    },
    {
      question: 'What payload should a 3.5 tonne horsebox have?',
      answerText: `Enough for your horse, everyone on board, water, tack and feed, with some to spare. ${spanText ? `Our 3.5 tonne horseboxes carry ${spanText}${minimalNames ? `, and minimal on the ${minimalNames}` : ''}, as stated on each model page. ` : ''}Whoever you buy from, ask for the weighbridge weight of a box built to your specification, not a brochure figure for a bare one: living, partitions, lockers and water all come off payload.`,
      answer: (
        <p>
          Enough for your horse, everyone on board, water, tack and feed, with some to spare.
          {spanText ? <> Our 3.5 tonne horseboxes carry {spanText}{minimalNames ? <>, and minimal on the {minimalNames}</> : null}, as stated on each model page.</> : null} Whoever you buy
          from, ask for the weighbridge weight of a box built to your specification, not a brochure figure for a bare one:
          living, partitions, lockers and water all come off payload.
        </p>
      ),
    },
    overweightFaq(3500, { dvsa: SOURCES.DVSA_SANCTIONS, payloadsArticle: '/blog/horsebox-payloads' }),
    {
      question: 'Should I buy a 3.5 tonne or a 4.5 tonne horsebox?',
      answerText:
        'Buy a 3.5 tonne horsebox if you travel one horse, or two ponies, and want to drive on a car licence. Choose 4.5 tonnes if you travel two horses, want living, or carry more people and water. A 4.5 tonne horsebox needs a C1 licence; if you passed your car test before 1 January 1997, your licence will usually include C1 already.',
      answer: (
        <p>
          Buy a 3.5 tonne horsebox if you travel one horse, or two ponies, and want to drive on a car licence. Choose 4.5 tonnes
          if you travel two horses,{' '}
          <Link href="/3-5-tonne-horsebox-with-living" className="text-blue-700 underline underline-offset-4">want living</Link>, or
          carry more people and water. A 4.5 tonne horsebox needs a{' '}
          <Link href="/c1-licence" className="text-blue-700 underline underline-offset-4">C1 licence</Link>; if
          you passed your car test before 1 January 1997, your licence will usually include C1 already.{' '}
          <Link href="/4-5-tonne-horseboxes" className="text-blue-700 underline underline-offset-4">Compare our 4.5 tonne horseboxes</Link>.
        </p>
      ),
    },
    uprateFaq('/contact', SOURCES.HORSEBOX_GUIDANCE),
    {
      question: 'Can I see a 3.5 tonne horsebox being built?',
      answerText:
        'Yes. We build our own horseboxes in Norfolk, and you are welcome to visit the workshop and see a build in progress. Pick a day on our Book a visit page, or call 01603 552109.',
      answer: (
        <p>
          Yes. We build our own horseboxes in Norfolk, and you are welcome to visit the workshop and see a build in progress.
          Pick a day on our <Link href="/book-a-visit" className="text-blue-700 underline underline-offset-4">Book a visit</Link> page,
          or call <a href="tel:01603552109" className="text-blue-700 underline underline-offset-4">01603 552109</a>.
        </p>
      ),
    },
  ]

  const breadcrumbs = [
    { name: 'Home', url: 'https://jthltd.co.uk' },
    { name: '3.5 Tonne Horseboxes', url: PAGE_URL },
  ]

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: '3.5 tonne horseboxes by J Taylor Horseboxes',
    itemListElement: models.map((m, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: m.name,
      url: `https://jthltd.co.uk/models/${m.slug}`,
    })),
  }

  const checks = [
    {
      title: 'A bulkhead fixed to the chassis',
      body: 'The wall at the horse’s head takes its weight in an emergency stop. It should be reinforced and tied into the chassis, not only into the body panels.',
      read: { href: '/blog/horsebox-strength', label: 'Horsebox strength' },
    },
    {
      title: 'A floor that stays dry',
      body: 'Ask what the floor is made of and how it is sealed where it meets the walls and the ramp. Water getting into a floor is what shortens a horsebox’s life, unseen, under the matting, which is why government guidance tells owners to check under it.',
      read: { href: '/blog/horsebox-ramp-grip', label: 'Ramp and floor grip' },
    },
    {
      title: 'A ramp without a gap or a step',
      body: 'A gapless ramp with real grip, at a gentle angle, is what gets a reluctant horse on board without a fight. A low load height also keeps the centre of gravity down on the road.',
      read: { href: '/blog/horsebox-load-height', label: 'Load height' },
    },
    {
      title: 'A way out for you',
      body: 'An escape door from the horse area means nobody has to squeeze past a frightened horse to get out.',
      read: null,
    },
    {
      title: 'Headroom and moving air',
      body: 'Heat rises, so a taller horse area is cooler where the horse breathes. Window sizes should be set so air is drawn across the horses on the move, not trapped under the roof.',
      read: { href: '/blog/horsebox-ventilation', label: 'Horsebox ventilation' },
    },
    {
      title: 'A known weight',
      body: 'A weighbridge figure for the box as built, so your payload is a number rather than a hope.',
      read: { href: '/blog/horsebox-payloads', label: 'Horsebox payloads' },
    },
  ]

  return (
    <>
      <Schema schema={[generateBreadcrumbSchema(breadcrumbs), itemList, generateFAQSchema(faqs.map(({ question, answerText }) => ({ question, answer: answerText })))]} />
      <main>
        <Hero primarySrc="/models/professional-35/02.webp" fallbackSrc="/models/professional-35/01.webp" height="lg" overlay="gradient">
          <div className="w-full self-end pb-16 md:pb-24">
            <div className="max-w-3xl">
              <nav aria-label="Breadcrumb" className="mb-6 text-sm text-white/75">
                <Link href="/" className="hover:text-white">Home</Link>
                <span className="mx-2" aria-hidden="true">/</span>
                <span aria-current="page">3.5 Tonne Horseboxes</span>
              </nav>
              <h1 className="font-display text-4xl md:text-6xl text-white leading-[1.06]">New 3.5 Tonne Horseboxes</h1>
              <p className="mt-6 text-lg md:text-xl text-white/90 leading-relaxed">
                {countWord.charAt(0).toUpperCase() + countWord.slice(1)} models, built to order in Great Dunham, Norfolk
                {Number.isFinite(fromPrice) ? <>, from {formatGBP(fromPrice)} + VAT for the body build</> : null}. Driven on a
                standard car licence, whenever you passed your test.
              </p>
              <div className="mt-10 flex flex-wrap gap-4">
                <a href="#models" className="btn-on-dark">See the {countWord} models</a>
                <Link href="/contact" className="btn-on-dark-outline">Get a quote</Link>
              </div>
            </div>
          </div>
        </Hero>

        {/* The models, first: people searching "3.5 tonne horsebox" are buying */}
        <section id="models" className="scroll-mt-24 py-16 md:py-24 bg-white" aria-labelledby="models-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <h2 id="models-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
                Our 3.5 tonne horseboxes for sale
              </h2>
              <p className="mt-5 text-lg text-slate-600 leading-relaxed">
                {countWord.charAt(0).toUpperCase() + countWord.slice(1)} models, each built new to your order in our workshop.
                Prices are for the body we build, excluding VAT. The base vehicle is sourced separately to your requirements,
                so <Link href="/contact" className="text-blue-700 underline underline-offset-4 hover:text-blue-800">ask us for a quote</Link>{' '}
                for the whole horsebox.
              </p>
              <p className="mt-4 text-lg text-slate-600 leading-relaxed">
                Payload and safety equipment are as each model&apos;s own page states them.
                {progeny35 && (
                  <>
                    {' '}The crew-cab Progeny 35 leaves minimal payload at 3.5 tonnes; for horses and a full crew we recommend
                    the <Link href="/models/jth-progeny-45" className="text-blue-700 underline underline-offset-4 hover:text-blue-800">Progeny 45</Link>.
                  </>
                )}{' '}
                Want one sooner than a build allows? <a href="tel:01603552109" className="text-blue-700 underline underline-offset-4 hover:text-blue-800">Call us</a> and
                ask what we have ready.
              </p>
            </div>
            <div className="mt-12">
              {/* Cheapest first, so the first card matches the "from" price above. */}
              <RangeModelCards models={[...models].sort((a, b) => (a.priceGBP ?? Infinity) - (b.priceGBP ?? Infinity))} />
            </div>
          </div>
        </section>

        {/* The short answer: the paragraph Google lifts for "what is a 3.5 tonne horsebox". */}
        <section className="bg-paper py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
              <div>
                <h2 className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">What a 3.5 tonne horsebox is, and what it isn&apos;t</h2>
                <p className="mt-6 text-lg text-slate-700 leading-relaxed">
                  A 3.5 tonne horsebox, or 3.5 tonne horse lorry, is one whose maximum authorised mass, the box with the horses
                  and everything else in it, is 3,500kg. In the UK it can be driven on a standard car licence (category B), whenever you passed your test.
                </p>
                <p className="mt-5 text-lg text-slate-700 leading-relaxed">
                  The limit is the catch. Once a body is built on the chassis, what is left for horses, people, water and kit
                  is the payload{spanText ? <>, and on our 3.5 tonne horseboxes that is <strong className="font-semibold text-ink">{spanText}</strong>{minimalNames ? <>, with minimal left on the {minimalNames}</> : null}</> : null}.
                  That carries one horse and a day&apos;s kit, or two ponies. It does not carry two full-size horses,{' '}
                  <Link href="/3-5-tonne-horsebox-with-living" className="text-blue-700 underline underline-offset-4 hover:text-blue-800">living</Link>{' '}
                  and a family, whoever built the box.
                </p>
                <p className="mt-5 text-lg text-slate-700 leading-relaxed">
                  So we publish the payload and the safety equipment of every model above, and the arithmetic to check them
                  against your own horse. If the sums don&apos;t work,{' '}
                  <Link href="/4-5-tonne-horseboxes" className="text-blue-700 underline underline-offset-4 hover:text-blue-800">a 4.5 tonne horsebox</Link>{' '}
                  {heavierSpanText ? <>carries {heavierSpanText}</> : <>carries more</>}.
                </p>
              </div>
              <dl className="self-start border border-line bg-white">
                <div className="border-b border-line p-6">
                  <dt className="text-sm text-slate-600">Maximum authorised mass</dt>
                  <dd className="mt-1 font-display text-3xl text-ink tabular-nums">3,500kg</dd>
                </div>
                <div className="border-b border-line p-6">
                  <dt className="text-sm text-slate-600">Licence</dt>
                  <dd className="mt-1 font-display text-3xl text-ink">Category B</dd>
                  <dd className="mt-1 text-sm text-slate-600">A standard car licence, whenever you passed</dd>
                </div>
                {spanStat && (
                  <div className="border-b border-line p-6">
                    <dt className="text-sm text-slate-600">Payload, our 3.5 tonne range</dt>
                    <dd className="mt-1 font-display text-3xl text-ink tabular-nums">{spanStat}</dd>
                    {spanIsCeiling && <dd className="mt-1 text-sm text-slate-600">Depending on the extras you choose</dd>}
                    {minimalNames && <dd className="mt-1 text-sm text-slate-600">Minimal on the {minimalNames}</dd>}
                  </div>
                )}
                {Number.isFinite(fromPrice) && (
                  <div className="p-6">
                    <dt className="text-sm text-slate-600">From</dt>
                    <dd className="mt-1 font-display text-3xl text-ink tabular-nums">{formatGBP(fromPrice)}</dd>
                    <dd className="mt-1 text-sm text-slate-600">body build only · exc. VAT</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </section>

        {/* Payload, with the checker */}
        <section id="payload" className="py-16 md:py-24 bg-paper" aria-labelledby="payload-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
              <div>
                <h2 id="payload-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
                  Will a 3.5 tonne horsebox carry your horse?
                </h2>
                <p className="mt-6 text-slate-700 leading-relaxed">
                  Payload is the plated weight less the weight of the empty box. It has to cover everything you load: the
                  horse, every person on board, water, tack, feed, hay and gas.
                </p>
                <p className="mt-4 text-slate-700 leading-relaxed">
                  Brochure payloads are often for a bare box. Living, a second partition, an extra locker and a bigger water
                  tank all come off it. Ask for the weighbridge weight of a box built to your specification, and weigh your
                  horse rather than guessing. The{' '}
                  <a href={SOURCES.BHS_WEIGHING} className="text-blue-700 underline underline-offset-4" rel="noopener">British Horse Society</a>{' '}
                  suggests weighing the empty box with your usual fuel and water on board, then taking that from the
                  plated weight.
                </p>
                <p className="mt-4 text-slate-700 leading-relaxed">
                  Gross weight is not the only limit. Each axle is plated too, and a box can be under its 3,500kg while the
                  rear axle is over, if the load sits behind it. DVSA checks both.
                </p>
                <p className="mt-4 text-slate-700 leading-relaxed">
                  Try your own day out here. Change any figure; nothing is sent anywhere.
                </p>
              </div>
              <PayloadChecker
                boxes={checkerBoxes}
                initialSlug={models[0]?.slug}
                initialHorses={[550]}
                heavierRange={{ label: 'See what a 4.5 tonne horsebox carries', href: '/4-5-tonne-horseboxes' }}
              />
            </div>
          </div>
        </section>

        {/* Safety: what to check on any 3.5t box */}
        <section className="py-16 md:py-24 bg-ink" aria-labelledby="safety-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
              <div>
                <h2 id="safety-heading" className="font-display text-3xl md:text-4xl text-white leading-[1.1]">
                  What makes a 3.5 tonne horsebox safe
                </h2>
                <p className="mt-6 text-white/75 leading-relaxed">
                  Lightness is the whole game at 3.5 tonnes, and it is where builders are tempted to save weight in the wrong
                  places. These are the six things to look at on any box you are offered, ours included. Each of our models
                  lists its own safety equipment above.
                </p>
                <div className="relative mt-10 aspect-[4/3] overflow-hidden">
                  <Image
                    src="/home/safety-first.webp"
                    alt="Lit horse area inside a JTH horsebox, with aluminium partition and padded breast bar"
                    fill
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    className="object-cover"
                  />
                </div>
              </div>
              <ol className="grid gap-px bg-white/10 sm:grid-cols-2">
                {checks.map((c, i) => (
                  <li key={c.title} className="bg-ink p-6 sm:p-8">
                    <p className="font-display text-brass-light text-lg tabular-nums">{String(i + 1).padStart(2, '0')}</p>
                    <h3 className="mt-2 text-lg font-medium text-white">{c.title}</h3>
                    <p className="mt-3 text-white/70 leading-relaxed">{c.body}</p>
                    {c.read && (
                      <p className="mt-4 text-sm">
                        <Link href={c.read.href} className="text-brass-light underline underline-offset-4 decoration-brass/50 hover:text-white">
                          Read: {c.read.label}
                        </Link>
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Builder, not dealer */}
        <section className="py-16 md:py-24 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
              <div className="relative aspect-[4/3] overflow-hidden bg-paper">
                <Image
                  src="/models/principle-35/cover.webp"
                  alt="JTH Principle 35 horsebox"
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div>
                <h2 className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">Bought from the people who build it</h2>
                <p className="mt-6 text-lg text-slate-700 leading-relaxed">
                  Every JTH horsebox is built by our own team in Norfolk. Come and visit the workshop and see the quality of
                  our builds for yourself, as each horsebox takes shape: the bulkhead, the floor and the joints that a finished
                  box hides.
                </p>
                <p className="mt-5 text-lg text-slate-700 leading-relaxed">
                  <Link href="/authors/kevin-parker" className="text-blue-700 underline underline-offset-4 hover:text-blue-800">Kevin Parker</Link>, who owned this business when it was KPH, has written at length on horsebox strength, ventilation
                  and ramp grip. Those articles are on this site to read before you talk to anyone, us included.
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <Link href="/book-a-visit" className="inline-flex items-center justify-center bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800">
                    Book a workshop visit
                  </Link>
                  <a href="tel:01603552109" className="inline-flex items-center justify-center px-6 py-3 font-semibold text-blue-700 ring-1 ring-inset ring-blue-800/35 hover:bg-blue-50">
                    <Phone className="mr-2 h-4 w-4" aria-hidden="true" />
                    01603 552109
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <TrustIndicators />

        {/* FAQ */}
        <section className="py-16 md:py-24 bg-white" aria-labelledby="faq-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="faq-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">3.5 tonne horseboxes: common questions</h2>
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
                { href: '/blog/horsebox-payloads', title: 'Horsebox payloads', line: 'MAM, unladen weight and payload, explained.' },
                { href: '/blog/before-you-buy-a-horsebox', title: 'Before you buy a horsebox', line: 'Licence, size and what to ask a builder.' },
                { href: '/blog/horsebox-safety-checks', title: 'Horsebox safety checks', line: 'What to check before every journey.' },
                { href: '/4-5-tonne-horseboxes', title: '4.5 tonne horseboxes', line: 'More payload, on a C1 licence.' },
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
              Tell us what you carry and we&apos;ll tell you straight whether a 3.5 tonne box will do it.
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

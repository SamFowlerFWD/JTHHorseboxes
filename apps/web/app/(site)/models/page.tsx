import Link from 'next/link'
import Image from 'next/image'
import Hero from '@/components/Hero'
import { loadPricingConfig } from '@/lib/pricing'
import { Check, Phone, Mail, MapPin, Users } from 'lucide-react'
import TrustIndicators from '@/components/TrustIndicators'
import type { Metadata } from 'next'
import Schema, { generateBreadcrumbSchema } from '@/components/Schema'
import { modelContent } from '@/lib/model-content'
import { weightBadge, modelCardImage } from '@/lib/models'
import { modelImageAlt } from '@/lib/model-images'
import { loadRange, payloadRangeText, formatGBP, type RangeModel } from '@/lib/range'

/*
 * Every price, payload and horse count on this page comes from
 * data/pricing.json and lib/model-content.ts, the same as the model and
 * range pages, so the three cannot disagree. The page used to carry its own
 * copies, which drifted: the Professional 35 at £22,950 after it went to
 * £22,000, "2-4 horses" for the 7.2 and 7.5 tonne boxes, and a "Best for"
 * column ("Olympic level") that nobody had checked.
 */

const byPrice = (a: RangeModel, b: RangeModel) => (a.priceGBP ?? Infinity) - (b.priceGBP ?? Infinity)
const RANGE_35 = loadRange('35').sort(byPrice)
const RANGE_45 = loadRange('45').sort(byPrice)
const RANGE_HEAVY = [...loadRange('72'), ...loadRange('75')].sort(byPrice)
const ALL = [...RANGE_35, ...RANGE_45, ...RANGE_HEAVY]
const BY_SLUG = new Map(ALL.map((m) => [m.slug, m]))

const prices = ALL.map((m) => m.priceGBP).filter((p): p is number => p != null)
const LOWEST = Math.min(...prices)
const FROM_TEXT = formatGBP(LOWEST)
const TO_TEXT = formatGBP(Math.max(...prices))
const CHEAPEST = ALL.find((m) => m.priceGBP === LOWEST)

const horsesOf = (slug: string) =>
  modelContent[slug]?.specifications.weights['Horse Capacity']?.replace(/Horses\b/, 'horses') ?? null
const licenceOf = (slug: string) => (slug.endsWith('35') ? 'Car licence (category B)' : 'C1')
const priceOf = (m: RangeModel) => (m.priceGBP != null ? formatGBP(m.priceGBP) : 'Price on application')

export const metadata: Metadata = {
  // The layout template appends "| JTH Horseboxes"; the old title carried the
  // brand as well, so it rendered twice.
  title: 'Horsebox Models: 3.5t, 4.5t, 7.2t & 7.5t Range',
  description: `Every 3.5, 4.5, 7.2 and 7.5 tonne horsebox we build, with payload, horses and price side by side. From ${FROM_TEXT} + VAT, body build only.`,
  keywords: '3.5t horsebox models, 4.5t horsebox range, 7.2t horsebox, 7.5t horsebox, JTH Professional 35, JTH Principle 35, Aeos Edge 45, Aeos Freedom 45, Aeos Discovery 45, Aeos Discovery 72, Helios 75, horsebox comparison, horsebox specifications, British horsebox models',
  openGraph: {
    title: 'JTH Horsebox Models: 3.5t, 4.5t, 7.2t & 7.5t',
    description: `British-built horseboxes from 3.5 to 7.5 tonnes, built to order in Norfolk. From ${FROM_TEXT} + VAT, body build only.`,
    images: ['/models/professional-35/01.webp'],
    type: 'website',
  },
  alternates: {
    canonical: 'https://jthltd.co.uk/models',
  },
}

const linkClass = 'text-blue-700 underline underline-offset-4 hover:text-blue-800'

function ClassList({ models }: { models: RangeModel[] }) {
  return (
    <ul className="space-y-2 text-sm">
      {models.map((m) => {
        const horses = horsesOf(m.slug)
        return (
          <li key={m.slug} className="flex items-start">
            <Check className="w-4 h-4 text-brass mr-2 flex-shrink-0 mt-0.5" />
            <span>
              <Link href={`/models/${m.slug}`} className="font-semibold text-ink hover:underline underline-offset-4">{m.name}</Link>
              : {priceOf(m)}
              {horses ? <span className="text-slate-500"> · {horses}</span> : null}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

export default async function ModelsPage() {
  const cfg = await loadPricingConfig()
  const active = cfg.models.filter(m => m.active)
  const span35 = payloadRangeText(RANGE_35)
  const span45 = payloadRangeText(RANGE_45)

  const breadcrumbs = [
    { name: 'Home', url: 'https://jthltd.co.uk' },
    { name: 'Models', url: 'https://jthltd.co.uk/models' }
  ]

  // A list of the model pages, not a Product for each. The page used to mark
  // up only the models that have a price, which Google's guidance for a page
  // listing several products rules out (all or none), and it described each
  // as "Premium ... horsebox" with an image address that does not exist for
  // three of them. Each model's own page carries its Product markup.
  const withPage = active.filter((m) => modelContent[m.slug])
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Horseboxes by J Taylor Horseboxes',
    itemListElement: withPage.map((model, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: model.name,
      url: `https://jthltd.co.uk/models/${model.slug}`,
    })),
  }

  return (
    <>
      <Schema schema={[generateBreadcrumbSchema(breadcrumbs), itemList]} />
      <main>
      {/* Hero Section */}
      <Hero
        primarySrc="/models/professional-35/01.webp"
        fallbackSrc="/models/professional-35/01.webp"
        height="md"
        overlay="gradient"
      >
        <div className="w-full self-end pb-16 md:pb-24">
          <div className="max-w-3xl">
            <h1 className="font-display text-4xl md:text-6xl text-white leading-[1.06]">
              3.5t, 4.5t, 7.2t &amp; 7.5t Horsebox Models
            </h1>
            <p className="mt-6 text-lg md:text-xl text-white/90 leading-relaxed">
              Compare our complete range of British-built horseboxes, from the {CHEAPEST?.name ?? 'Principle 35'} at{' '}
              {FROM_TEXT} + VAT (body build only) to the Helios 75.
            </p>
            {/* Coachline: the painted stripe down the flank of a coachbuilt body. */}
            <div className="mt-10 flex flex-col gap-[4px]">
              <span className="block h-[2px] w-32 bg-brass-light" />
              <span className="block h-px w-20 bg-brass-light/60" />
            </div>
          </div>
        </div>
      </Hero>

      {/* Models Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="grid gap-8 md:grid-cols-3">
          {active.map((model) => {
            const content = modelContent[model.slug]
            const range = BY_SLUG.get(model.slug)
            const horses = horsesOf(model.slug)
            const facts = [
              range?.payloadText ? `Payload: ${range.payloadText}` : null,
              horses ? `Horses: ${horses}` : null,
              `Licence: ${licenceOf(model.slug)}`,
            ].filter((f): f is string => f != null)
            return (
            <div key={model.id} className="group bg-white overflow-hidden border border-line shadow-sm hover:shadow-md transition-all duration-500">
              <div className="relative h-64 bg-paper">
                {modelCardImage(model.slug) ? (
                  <Image
                    src={modelCardImage(model.slug) as string}
                    alt={modelImageAlt(model.slug, modelCardImage(model.slug) as string, model.name)}
                    fill
                    sizes="(min-width: 1024px) 33vw, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center border-b border-line">
                    <span className="text-sm text-slate-500">Photography in preparation</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(13,31,45,0.35),transparent_45%)] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute top-4 right-4 z-10">
                  <span className="inline-flex items-center bg-blue-700 px-3 py-1 text-sm font-semibold text-white">
                    {weightBadge(model.slug)}
                  </span>
                </div>
              </div>

              <div className="p-6 bg-paper">
                <div className="flex items-baseline justify-between gap-4 mb-4">
                  <h2 className="font-display text-2xl text-ink leading-tight">{model.name}</h2>
                  {/* Without a price the slot held "Contact for pricing" at
                      heading size, which collided with the model name. A
                      bespoke build has a price on application; say so quietly. */}
                  {model.basePricePence ? (
                    <span className="shrink-0 text-right text-2xl font-normal tabular-nums text-ink">
                      <span className="mr-1 text-sm text-slate-500">From</span>
                      £{(model.basePricePence/100).toLocaleString()}
                    </span>
                  ) : (
                    <span className="shrink-0 text-right text-sm text-slate-500">Price on application</span>
                  )}
                </div>
                {model.basePricePence ? (
                  <p className="-mt-3 mb-4 text-right text-xs text-slate-500">body build only · exc. VAT</p>
                ) : null}

                <div className="w-full h-px bg-line mb-4"></div>

                {/* The model page's own headline, so the two say the same. */}
                {content ? <p className="text-slate-600 mb-6">{content.headline}.</p> : null}

                {range ? (
                  <ul className="space-y-3 mb-6">
                    {facts.map((f) => (
                      <li key={f} className="flex items-start text-sm text-slate-600">
                        <Check className="w-4 h-4 text-brass mr-2 mt-0.5 flex-shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                ) : null}

                <div className="flex gap-3">
                  <Link
                    href={`/models/${model.slug}`}
                    className="group/btn flex-1 inline-flex items-center justify-center bg-blue-700 px-4 py-3 text-white font-semibold hover:bg-blue-800 transition-all duration-300"
                  >
                    View Details
                  </Link>
                  <Link
                    href="/contact"
                    className="flex-1 inline-flex items-center justify-center ring-1 ring-inset ring-blue-800/35 px-4 py-3 text-blue-700 font-semibold hover:bg-blue-50 transition-colors"
                  >
                    Get a Quote
                  </Link>
                </div>
              </div>
            </div>
            )
          })}
        </div>
      </section>

      {/* Trust Indicators */}
      <TrustIndicators variant="alt" />

      {/* Choosing a weight */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl md:text-4xl text-ink mb-6 leading-[1.1]">
            Choosing a 3.5, 4.5, 7.2 or 7.5 Tonne Horsebox
          </h2>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
            The weight decides two things: the licence you need, and how much the horsebox can carry.
          </p>
        </div>

        <div className="mb-16">
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="bg-white p-6 border-2 border-blue-100">
              <h3 className="text-xl font-semibold text-blue-700 mb-4">
                <Link href="/3-5-tonne-horseboxes" className="hover:underline underline-offset-4">3.5 Tonne Horseboxes</Link>
              </h3>
              <p className="text-slate-600 mb-4">
                Driven on a car licence, whenever you passed your test. Payload is the limit
                {span35 ? ` (${span35})` : ''}: enough for one horse, or two ponies. For two horses, or living, look at 4.5
                tonnes.
              </p>
              <ClassList models={RANGE_35} />
            </div>

            <div className="bg-white p-6 border-2 border-blue-100">
              <h3 className="text-xl font-semibold text-blue-700 mb-4">
                <Link href="/4-5-tonne-horseboxes" className="hover:underline underline-offset-4">4.5 Tonne Horseboxes</Link>
              </h3>
              <p className="text-slate-600 mb-4">
                The horsebox for two larger horses, or for living{span45 ? `, with ${span45} of payload` : ''}. It needs a C1
                licence, which drivers who passed their car test before 1997 usually hold already.{' '}
                <Link href="/c1-licence" className={linkClass}>How to get C1</Link>.
              </p>
              <ClassList models={RANGE_45} />
            </div>

            <div className="bg-white p-6 border-2 border-blue-100">
              <h3 className="text-xl font-semibold text-blue-700 mb-4">
                <Link href="/7-5-tonne-horseboxes" className="hover:underline underline-offset-4">7.2 &amp; 7.5 Tonne Horseboxes</Link>
              </h3>
              <p className="text-slate-600 mb-4">
                Full living: both have a double bed, a shower and toilet, and a kitchen. Both are still driven on a C1
                licence; 7,500kg is the most it covers.
              </p>
              <ClassList models={RANGE_HEAVY} />
            </div>
          </div>

          {/* Comparison Table */}
          <h3 className="text-2xl font-semibold text-slate-900 mb-6">Every model side by side</h3>
          <div className="overflow-x-auto mb-4">
            <table className="w-full min-w-[640px] border-collapse bg-white">
              <caption className="sr-only">Weight, horses, payload and price of every JTH horsebox</caption>
              <thead>
                <tr className="bg-slate-100">
                  <th scope="col" className="text-left p-4 font-semibold text-slate-900">Model</th>
                  <th scope="col" className="text-center p-4 font-semibold text-slate-900">Weight</th>
                  <th scope="col" className="text-center p-4 font-semibold text-slate-900">Horses</th>
                  <th scope="col" className="text-center p-4 font-semibold text-slate-900">Payload</th>
                  <th scope="col" className="text-center p-4 font-semibold text-slate-900">Price from</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {ALL.map((m, i) => (
                  <tr key={m.slug} className={i % 2 ? 'bg-slate-50' : undefined}>
                    <th scope="row" className="p-4 text-left font-medium">
                      <Link href={`/models/${m.slug}`} className="text-blue-700 hover:underline underline-offset-4">{m.name}</Link>
                    </th>
                    <td className="p-4 text-center">{weightBadge(m.slug)}</td>
                    <td className="p-4 text-center">{horsesOf(m.slug) ?? 'Ask us'}</td>
                    <td className="p-4 text-center">{m.payloadText || 'Ask us'}</td>
                    <td className="p-4 text-center font-semibold tabular-nums">{m.priceGBP != null ? formatGBP(m.priceGBP) : 'On application'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mb-12 text-sm text-slate-500">
            Prices are for the body build only, exc. VAT. Payload is everything the horsebox may carry on top of its own
            weight: horses, people, water and kit. Check your own load with the{' '}
            <Link href="/horsebox-payload-calculator" className={linkClass}>payload calculator</Link>.
          </p>

          {/* Buying Guide */}
          <h3 className="text-2xl font-semibold text-slate-900 mb-6">How to choose</h3>
          <div className="bg-blue-50 p-8 mb-12">
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h4 className="font-semibold text-slate-900 mb-4">Questions to answer first</h4>
                <ol className="space-y-3 text-slate-700">
                  <li className="flex items-start">
                    <span className="font-semibold mr-2">1.</span>
                    <span>
                      <strong>Licence:</strong> a car licence covers 3.5 tonnes. From 4.5 to 7.5 tonnes you need{' '}
                      <Link href="/c1-licence" className={linkClass}>C1</Link>.
                    </span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-semibold mr-2">2.</span>
                    <span>
                      <strong>Horses:</strong> how many, and{' '}
                      <Link href="/how-much-does-a-horse-weigh" className={linkClass}>how much they weigh</Link>.
                    </span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-semibold mr-2">3.</span>
                    <span><strong>Living:</strong> day trips only, or nights away?</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-semibold mr-2">4.</span>
                    <span><strong>People:</strong> who travels with the horses, and what they bring.</span>
                  </li>
                </ol>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 mb-4">Cost</h4>
                <ul className="space-y-3 text-slate-700">
                  <li className="flex items-start">
                    <span className="font-semibold mr-2">•</span>
                    <span>
                      <strong>Price:</strong> from {FROM_TEXT} to {TO_TEXT} + VAT for the body build, where a model has a
                      published price. The rest are priced on application.
                    </span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-semibold mr-2">•</span>
                    <span><strong>Finance:</strong> we can refer you to finance providers on request.</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-semibold mr-2">•</span>
                    <span><strong>Part exchange:</strong> we accept trade-ins.</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-semibold mr-2">•</span>
                    <span>
                      <strong>Insurance:</strong>{' '}
                      <Link href="/horsebox-insurance" className={linkClass}>what to check before you buy a policy</Link>.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Additional Info Section */}
      <section className="bg-paper py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl md:text-5xl text-ink leading-[1.1]">
              Why Choose JTH Horseboxes?
            </h2>
            <p className="mt-6 text-lg text-slate-600 leading-relaxed">
              A family-run builder in Great Dunham, Norfolk, that puts the figures in writing.
            </p>
          </div>

          {/* Three claims of equal weight. A rule over each says that
              without three decorative glyphs saying it instead. */}
          <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-12">
            <div className="border-t border-ink/15 pt-6">
              <h3 className="text-lg font-medium text-ink">Built to order</h3>
              <p className="mt-3 text-slate-600 leading-relaxed">
                Each horsebox is built for its buyer at our workshop in Great Dunham, Norfolk.
              </p>
            </div>

            <div className="border-t border-ink/15 pt-6">
              <h3 className="text-lg font-medium text-ink">Payload in writing</h3>
              <p className="mt-3 text-slate-600 leading-relaxed">
                We publish what each model can carry, so you can check your horses fit before you buy.
              </p>
            </div>

            <div className="border-t border-ink/15 pt-6">
              <h3 className="text-lg font-medium text-ink">Safety equipment listed</h3>
              <p className="mt-3 text-slate-600 leading-relaxed">
                Every model page lists the safety equipment fitted as standard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section with Contact Info */}
      <section className="bg-blue-900 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl text-white mb-6 leading-[1.1]">
              Ready to Find Your Horsebox?
            </h2>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto mb-8">
              Ask us for a quote on any 3.5, 4.5, 7.2 or 7.5 tonne horsebox, or visit our Norfolk workshop to see them being built.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link href="/contact" className="btn-on-dark">
                Get a Quote
              </Link>
              <a href="tel:01603552109" className="btn-on-dark-outline">
                <Phone className="mr-2 w-5 h-5" />
                Call 01603 552109
              </a>
            </div>
          </div>

          <div className="grid md:grid-cols-4 gap-8 pt-12 border-t border-blue-500">
            <div className="text-center">
              <MapPin className="w-8 h-8 text-white mx-auto mb-3" />
              <h3 className="text-white font-semibold mb-2">Norfolk Workshop</h3>
              <p className="text-blue-100 text-sm">Great Dunham<br />Norfolk</p>
            </div>
            <div className="text-center">
              <Phone className="w-8 h-8 text-white mx-auto mb-3" />
              <h3 className="text-white font-semibold mb-2">Call Us</h3>
              <p className="text-blue-100 text-sm">01603 552109<br />Mon-Sat</p>
            </div>
            <div className="text-center">
              <Mail className="w-8 h-8 text-white mx-auto mb-3" />
              <h3 className="text-white font-semibold mb-2">Email</h3>
              <p className="text-blue-100 text-sm">sales@jthltd.co.uk<br />Quick response</p>
            </div>
            <div className="text-center">
              <Users className="w-8 h-8 text-white mx-auto mb-3" />
              <h3 className="text-white font-semibold mb-2">Family Run</h3>
              <p className="text-blue-100 text-sm">Personal service<br />Built to your spec</p>
            </div>
          </div>
        </div>
      </section>
    </main>
    </>
  )
}

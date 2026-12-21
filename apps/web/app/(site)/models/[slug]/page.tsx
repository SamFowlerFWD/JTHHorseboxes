import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { Check, Phone, Mail, MapPin, Clock } from 'lucide-react'
import pricingData from '@/data/pricing.json'
import type { PricingConfig } from '@/lib/pricing'
import Hero from '@/components/Hero'
import LightboxGallery from '@/components/Lightbox'
import TrustIndicators from '@/components/TrustIndicators'
import Schema, { generateProductSchema, generateBreadcrumbSchema, generateFAQSchema } from '@/components/Schema'
import { weightLabel } from '@/lib/models'
import { modelContent, type ModelContent } from '@/lib/model-content'
import { buildModelFaqs, type FaqModel } from '@/lib/model-faqs'
import { modelImageAlt } from '@/lib/model-images'
import { formatGBP, grossWeightToKg, payloadIsUpTo, payloadToKg, relatedModels } from '@/lib/range'
import { regionAlternates } from '@/lib/regions'
import { WORKSHOP_CLOSED_DAY, WORKSHOP_HOURS } from '@/lib/workshop'

export const runtime = 'edge'

const SITE = 'https://jthltd.co.uk'

type Priced = { name: string; price: number | null }

/**
 * A model's display name and starting price (body build, exc. VAT), from
 * data/pricing.json. A null price means "price on application": it is shown
 * as that, and no price is ever published to search engines in its place.
 */
function pricingFor(slug: string, content: ModelContent): Priced {
  const model = (pricingData as PricingConfig).models.find((m) => m.slug === slug)
  return {
    name: model?.name ?? content.name,
    price: model?.basePricePence != null ? model.basePricePence / 100 : null,
  }
}

/** "3.5 tonne crew cab horsebox": the line over the model name in the <h1>. */
function kindOf(slug: string, content: ModelContent): string {
  const weight = (weightLabel(slug) || '3.5 Tonne').toLowerCase()
  return `${weight}${content.kind ? ` ${content.kind}` : ''} horsebox`
}

function rangePageFor(slug: string): { name: string; path: string } | null {
  if (slug.endsWith('35')) return { name: '3.5 Tonne Horseboxes', path: '/3-5-tonne-horseboxes' }
  if (slug.endsWith('45')) return { name: '4.5 Tonne Horseboxes', path: '/4-5-tonne-horseboxes' }
  if (slug.endsWith('72') || slug.endsWith('75')) return { name: '7.2 and 7.5 Tonne Horseboxes', path: '/7-5-tonne-horseboxes' }
  return null
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const content = modelContent[params.slug]
  // A hidden or mistyped model address is a 404, with the 404 page's own
  // title. It used to answer "200 OK" titled "Model Not Found"; see
  // app/not-found.tsx for what made the status wrong.
  if (!content) notFound()

  const { price } = pricingFor(params.slug, content)
  const url = `${SITE}/models/${params.slug}`
  // The price is appended here, not typed into each description, so it
  // cannot drift from data/pricing.json.
  const description = price
    ? `${content.metaDescription} From ${formatGBP(price)} + VAT, body build only.`
    : content.metaDescription
  const socialTitle = content.metaTitle.replace(/ \| JTH$/, '')

  return {
    title: { absolute: content.metaTitle },
    description,
    openGraph: {
      title: socialTitle,
      description,
      url,
      type: 'website',
      locale: 'en_GB',
      siteName: 'J Taylor Horseboxes',
      images: [content.heroImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [content.heroImage],
    },
    alternates: {
      canonical: url,
      // Models also sold in Ireland are paired with their jthltd.ie page.
      languages: regionAlternates({ model: params.slug }),
    },
  }
}

export default async function ModelDetailPage({ params }: { params: { slug: string } }) {
  const { slug } = params
  const content = modelContent[slug]
  if (!content) return notFound()

  const { name: modelName, price } = pricingFor(slug, content)
  const kind = kindOf(slug, content)
  const rangePage = rangePageFor(slug)
  const url = `${SITE}/models/${slug}`
  const { weights, dimensions, safety } = content.specifications

  const warrantyMonths = content.warrantyMonths ?? 24
  const warrantyShort = warrantyMonths === 24 ? '2 Year' : `${warrantyMonths} Month`

  // One list of questions, shown on the page and sent as structured data.
  // The pair question needs both 3.5 tonne models, so every model is priced.
  const faqModels: Record<string, FaqModel> = Object.fromEntries(
    Object.entries(modelContent).map(([s, c]) => {
      const p = pricingFor(s, c)
      return [s, { slug: s, name: p.name, content: c, price: p.price ? formatGBP(p.price) : null }]
    })
  )
  const faqs = buildModelFaqs(faqModels[slug], faqModels)

  const related = relatedModels(slug)

  // The breadcrumb names the weight's range page, which is the page built to
  // rank for "3.5 tonne horsebox" / "4.5 tonne horsebox" / "7.5 tonne
  // horsebox", and the same trail
  // is shown at the top of the page.
  const breadcrumbs = [
    { name: 'Home', url: SITE, path: '/' },
    rangePage
      ? { name: rangePage.name, url: `${SITE}${rangePage.path}`, path: rangePage.path }
      : { name: 'Models', url: `${SITE}/models`, path: '/models' },
    { name: modelName, url, path: `/models/${slug}` },
  ]

  const galleryImages = content.gallery.map((file) => ({
    src: `/models/${slug}/${file}`,
    alt: modelImageAlt(slug, file, modelName),
  }))

  // Payload is read as a number only where it plainly is one, and never when
  // it parses to most of the plated weight (see lib/range.ts).
  const grossKg = grossWeightToKg(weights['Gross Weight'])
  const parsedPayload = payloadToKg(weights['Payload'])
  const payloadKg = parsedPayload != null && grossKg != null && parsedPayload < grossKg * 0.6 ? parsedPayload : null

  const productSchema = generateProductSchema({
    name: modelName,
    description: content.description,
    image: [content.heroImage, ...galleryImages.map((g) => g.src)]
      .filter((src, i, all) => all.indexOf(src) === i)
      .map((src) => `${SITE}${src}`),
    price,
    sku: slug.toUpperCase(),
    category: `${weightLabel(slug) || '3.5 Tonne'} Horsebox`,
    url,
    warrantyMonths,
    grossWeightKg: grossKg,
    payloadKg,
    payloadIsMax: payloadIsUpTo(weights['Payload']),
  })

  const introImage = content.gallery[1] ?? null

  return (
    <>
      <Schema
        schema={[
          generateBreadcrumbSchema(breadcrumbs),
          // Null for a model sold on application: see generateProductSchema.
          ...(productSchema ? [productSchema] : []),
          generateFAQSchema(faqs.map(({ question, answer }) => ({ question, answer }))),
        ]}
      />
      <main className="bg-white">
        <Hero
          primarySrc={content.heroImage}
          fallbackSrc="/models/professional-35/01.webp"
          alt={modelImageAlt(slug, content.heroImage, modelName)}
          height="xl"
          overlay="gradient"
        >
          <div className="w-full self-end pb-16 md:pb-24">
            <div className="max-w-2xl">
              <nav aria-label="Breadcrumb" className="mb-6 text-sm text-white/75 animate-slideUp">
                {breadcrumbs.slice(0, -1).map((crumb) => (
                  <span key={crumb.path}>
                    <Link href={crumb.path} className="hover:text-white">{crumb.name}</Link>
                    <span className="mx-2" aria-hidden="true">/</span>
                  </span>
                ))}
                <span aria-current="page">{modelName}</span>
              </nav>
              {/* The weight and type sit inside the <h1>: "Principle 35" alone
                  told a search engine nothing about what the page is for. */}
              <h1 className="animate-slideUp">
                <span className="block text-base md:text-lg tracking-wide text-brass-light">
                  {kind.charAt(0).toUpperCase() + kind.slice(1)}
                </span>
                <span className="mt-2 block font-display text-5xl md:text-7xl text-white leading-[1.04]">
                  {modelName}
                </span>
              </h1>
              <p className="mt-6 text-lg md:text-xl text-white/90 leading-relaxed animate-slideUp animation-delay-200">
                {content.description}
              </p>
              {/* A coachline: the fine painted stripe down the flank of a
                  coachbuilt body, doubled as it is on the vehicles themselves. */}
              <div className="mt-10 flex flex-col gap-[4px] animate-slideUp animation-delay-200">
                <span className="block h-[2px] w-32 bg-brass-light" />
                <span className="block h-px w-20 bg-brass-light/60" />
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-4 animate-slideUp animation-delay-400">
                <Link href="/contact" className="btn-on-dark">
                  Get a Quote
                </Link>
                <Link href={`/book-a-visit?model=${slug}`} className="btn-on-dark-outline">
                  Book a Visit
                </Link>
              </div>
            </div>
          </div>
        </Hero>

        {/* Key facts */}
        <section className="bg-slate-900 py-8 border-b border-slate-800" aria-label={`${modelName} at a glance`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <dl className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div className="flex flex-col-reverse text-center">
                <dt className="text-sm text-slate-400 tracking-wide">
                  {price ? 'From · body build · exc. VAT' : 'Body build'}
                </dt>
                <dd className="text-2xl font-bold text-white">{price ? formatGBP(price) : 'Price on application'}</dd>
              </div>
              <div className="flex flex-col-reverse text-center">
                <dt className="text-sm text-slate-400 tracking-wide">Gross Weight</dt>
                <dd className="text-2xl font-bold text-white">{weights['Gross Weight']}</dd>
              </div>
              <div className="flex flex-col-reverse text-center">
                <dt className="text-sm text-slate-400 tracking-wide">Capacity</dt>
                <dd className="text-2xl font-bold text-white">{weights['Horse Capacity']}</dd>
              </div>
              <div className="flex flex-col-reverse text-center">
                <dt className="text-sm text-slate-400 tracking-wide">Warranty</dt>
                <dd className="text-2xl font-bold text-white">{warrantyShort}</dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Introduction */}
        <section className="py-20 md:py-32 bg-paper">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 gap-16 items-center">
              <div className="fade-in-up">
                <h2 className="font-display text-4xl md:text-5xl text-slate-900 leading-tight mb-8">
                  {content.headline}
                </h2>
                <div className="mb-10 flex flex-col gap-[3px]">
                  <span className="block h-px w-28 bg-brass" />
                  <span className="block h-px w-16 bg-brass/50" />
                </div>
                {content.longDescription.map((paragraph, index) => (
                  <p key={index} className="text-lg text-slate-600 mb-6 leading-relaxed">
                    {paragraph}
                  </p>
                ))}
                <ul className="space-y-4 mt-8">
                  {(content.highlights ?? content.features.slice(0, 4)).map((feature) => (
                    <li key={feature} className="flex items-center">
                      <Check className="w-6 h-6 text-blue-600 mr-3 flex-shrink-0" aria-hidden="true" />
                      <span className="text-slate-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="relative group">
                <div className="relative image-premium">
                  <Image
                    src={introImage ? `/models/${slug}/${introImage}` : content.heroImage}
                    alt={modelImageAlt(slug, introImage ?? content.heroImage, modelName)}
                    width={600}
                    height={400}
                    // One of two columns from md up, the full width below,
                    // so a phone takes the 960 copy rather than the 1280.
                    sizes="(min-width: 768px) 600px, 100vw"
                    className="shadow-2xl"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Specification */}
        {/* The build plate: the riveted panel a coachbuilder fixes inside the
            body, carrying the numbers that actually govern what the vehicle
            can do. One object with a brass edge, not three floating cards. */}
        <section id="specifications" className="py-20 md:py-32 bg-ink scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-4xl md:text-5xl text-white leading-[1.1]">
                {modelName} specification
              </h2>
              <p className="mt-6 text-lg text-white/70 leading-relaxed">
                Dimensions, weights and safety equipment for the {modelName}, a {kind} built to order in Norfolk.
              </p>
            </div>

            <div className="mt-14 border border-brass/35">
              <div className="grid md:grid-cols-3">
                <div className="p-8 border-b border-brass/20 md:border-b-0 md:border-r">
                  <h3 className="text-sm font-medium tracking-wide text-brass-light">Dimensions</h3>
                  <dl className="mt-6">
                    {Object.entries(dimensions).map(([key, value]) => (
                      <div key={key} className="flex items-baseline justify-between gap-6 border-t border-white/10 py-3 first:border-t-0 first:pt-0">
                        <dt className="text-white/60">{key}</dt>
                        <dd className="text-right tabular-nums text-white">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="p-8 border-b border-brass/20 md:border-b-0 md:border-r">
                  <h3 className="text-sm font-medium tracking-wide text-brass-light">Weights &amp; Capacity</h3>
                  <dl className="mt-6">
                    {Object.entries(weights).map(([key, value]) => (
                      <div key={key} className="flex items-baseline justify-between gap-6 border-t border-white/10 py-3 first:border-t-0 first:pt-0">
                        <dt className="text-white/60">{key}</dt>
                        <dd className="text-right tabular-nums text-white">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="p-8">
                  <h3 className="text-sm font-medium tracking-wide text-brass-light">Safety equipment</h3>
                  <ul className="mt-6">
                    {safety.map((feature) => (
                      <li key={feature} className="flex items-start gap-3 border-t border-white/10 py-3 first:border-t-0 first:pt-0">
                        <Check className="mt-1 w-4 h-4 shrink-0 text-brass-light" strokeWidth={1.5} aria-hidden="true" />
                        <span className="text-white">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {rangePage && (
              <p className="mt-8 text-white/70">
                <Link href={rangePage.path} className="text-brass-light underline underline-offset-4 decoration-brass/50 hover:text-white">
                  Compare the payload and safety equipment of every {rangePage.name.toLowerCase().replace(' horseboxes', ' horsebox')} we build
                </Link>
              </p>
            )}
          </div>
        </section>

        {/* Standard specification */}
        <section className="py-20 md:py-32 bg-paper">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="font-display text-4xl md:text-5xl text-ink mb-6 leading-[1.1]">
                What is fitted to the {modelName}
              </h2>
              <p className="text-xl text-slate-600 max-w-3xl mx-auto">
                Every {modelName} comes with its standard specification, and a list of options you can add to it.
              </p>
            </div>

            <ul className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {content.features.map((feature) => (
                <li key={feature} className="flex items-start p-4 bg-white border border-slate-200">
                  <Check className="w-5 h-5 text-blue-600 mr-3 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="text-slate-700">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Gallery */}
        <section className="py-20 md:py-32 bg-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="font-display text-4xl md:text-5xl text-ink leading-[1.1]">
                {modelName} gallery
              </h2>
            </div>
            <LightboxGallery images={galleryImages} />
          </div>
        </section>

        {/* Questions. The same list is sent as FAQPage structured data. */}
        <section className="py-20 md:py-32 bg-white" aria-labelledby="faq-heading">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-14">
              <h2 id="faq-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
                {modelName}: common questions
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-x-8 gap-y-6">
              {faqs.map((faq) => (
                <div key={faq.question} className="bg-slate-50 p-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-3">{faq.question}</h3>
                  <p className="text-slate-600 leading-relaxed">{faq.answer}</p>
                  {faq.link && (
                    <p className="mt-3">
                      <Link href={faq.link.href} className="font-medium text-blue-700 underline underline-offset-4 hover:text-blue-800">
                        {faq.link.label}
                      </Link>
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Other models of the same weight, and the reading behind the claims */}
        <section className="py-20 md:py-28 bg-paper" aria-labelledby="related-heading">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {related.length > 0 && (
              <>
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <h2 id="related-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
                    {rangePage ? `Other ${rangePage.name.toLowerCase()}` : 'Other horseboxes at this size'}
                  </h2>
                  <Link
                    href={rangePage?.path ?? '/models'}
                    className="font-medium text-blue-700 underline underline-offset-4 hover:text-blue-800"
                  >
                    {rangePage ? `All ${rangePage.name.toLowerCase()}` : 'All models'}
                  </Link>
                </div>
                {/* Bordered cards, not the hairline grid used below: a class
                    with two siblings would leave a third, empty cell showing. */}
                <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {related.map((m) => (
                    <li key={m.slug}>
                      <Link href={`/models/${m.slug}`} className="block h-full border border-line bg-white p-6 hover:border-ink/40 transition-colors">
                        <span className="block font-display text-2xl text-ink">{m.name}</span>
                        <span className="mt-3 block text-slate-600">
                          Payload: <span className="tabular-nums text-ink">{m.payloadText || 'see model page'}</span>
                        </span>
                        <span className="mt-1 block text-slate-600">
                          {m.priceGBP ? (
                            <>From <span className="tabular-nums text-ink">{formatGBP(m.priceGBP)}</span> body build · exc. VAT</>
                          ) : (
                            'Price on application'
                          )}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <h2 className={`font-display text-2xl md:text-3xl text-ink leading-[1.1] ${related.length > 0 ? 'mt-20' : ''}`}>
              Before you buy
            </h2>
            <ul className="mt-8 grid gap-px bg-line sm:grid-cols-3">
              {[
                { href: '/blog/horsebox-payloads', title: 'Horsebox payloads', line: 'MAM, unladen weight and payload, explained.' },
                { href: '/blog/horsebox-strength', title: 'Horsebox strength', line: 'What a bulkhead and partition have to withstand.' },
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

        <TrustIndicators variant="alt" />

        {/* CTA */}
        <section className="py-20 md:py-32 bg-blue-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-display text-4xl md:text-5xl text-white mb-8 leading-[1.1]">
              Talk to us about the {modelName}
            </h2>
            <p className="text-xl text-blue-100 mb-12 max-w-3xl mx-auto">
              Tell us what you carry and how you travel, and we will specify it with you.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-6">
              <Link href="/contact" className="btn-on-dark">
                Get a Quote
              </Link>
              <Link href={`/book-a-visit?model=${slug}`} className="btn-on-dark-outline">
                Book a Visit
              </Link>
              <a href="tel:01603552109" className="btn-on-dark-outline">
                <Phone className="mr-2 w-5 h-5" aria-hidden="true" />
                Call 01603 552109
              </a>
            </div>

            <div className="mt-16 pt-16 border-t border-blue-500">
              <div className="grid md:grid-cols-3 gap-8 text-left">
                <div>
                  <h3 className="text-white font-semibold mb-4">Visit Our Workshop</h3>
                  <p className="text-blue-100">
                    <MapPin className="inline w-4 h-4 mr-2" aria-hidden="true" />
                    J Taylor Horseboxes<br />
                    Norfolk<br />
                    United Kingdom
                  </p>
                </div>
                <div>
                  <h3 className="text-white font-semibold mb-4">Contact Us</h3>
                  <p className="text-blue-100">
                    <Phone className="inline w-4 h-4 mr-2" aria-hidden="true" />
                    01603 552109<br />
                    <Mail className="inline w-4 h-4 mr-2" aria-hidden="true" />
                    sales@jthltd.co.uk
                  </p>
                </div>
                <div>
                  <h3 className="text-white font-semibold mb-4">Opening Hours</h3>
                  <p className="text-blue-100">
                    <Clock className="inline w-4 h-4 mr-2" aria-hidden="true" />
                    {WORKSHOP_HOURS.map((h) => (
                      <span key={h.days}>
                        {h.days}: {h.times}
                        <br />
                      </span>
                    ))}
                    {WORKSHOP_CLOSED_DAY}: Closed
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}

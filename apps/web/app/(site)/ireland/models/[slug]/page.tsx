import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { Check, Shield, Award, Truck, Phone, Mail, MapPin } from 'lucide-react'
import pricingData from '@/data/pricing.json'
import type { PricingConfig } from '@/lib/pricing'
import Hero from '@/components/Hero'
import LightboxGallery from '@/components/Lightbox'
import TrustIndicators from '@/components/TrustIndicators'
import Schema, { generateProductSchema, generateBreadcrumbSchema, generateFAQSchema } from '@/components/Schema'
import { formatPrice } from '@/lib/configurator/calculations'
import { getRegionConfig } from '@/lib/configurator/region'
import { modelContent as sharedModelContent, type ModelContent } from '@/lib/model-content'
import { buildModelFaqs, type FaqModel } from '@/lib/model-faqs'
import { grossWeightToKg, payloadIsUpTo, payloadToKg } from '@/lib/range'
import { IE_HOME, IE_ORIGIN, IRELAND_MODEL_SLUGS, regionAlternates } from '@/lib/regions'
import { WORKSHOP } from '@/lib/workshop'

export const runtime = 'edge'

const ieConfig = getRegionConfig('IE')
const toEur = (gbp: number) => Math.round(gbp * ieConfig.markup * ieConfig.exchangeRate)

/**
 * What differs for Ireland: the photographs (Irish deliveries), the search
 * wording and the line under the model name.
 *
 * Specification, features, warranty and the descriptive copy come from
 * lib/model-content.ts, the same data the UK model pages use. This page used
 * to carry its own copy of all of it, and the two had drifted: the
 * Professional 35's payload read "Minimum 1 tonne" on one site and "Approx.
 * 1.0 tonne" on the other (both now "Up to 1 tonne, depending on extras"), and its description here still promised solid
 * worktops, CCTV and solar power that its own feature list does not include.
 */
const irelandContent: Record<string, {
  /** The whole <title>. */
  metaTitle: string
  /** Meta description, without the price; "From €X exc. VAT." is appended. */
  metaDescription: string
  /** Shown under the model name in the hero. */
  description: string
  gallery: string[]
  galleryAlts: string[]
  heroImage: string
}> = {
  'professional-35': {
    metaTitle: 'Professional 35: 3.5 Tonne Horsebox Delivered to Ireland | JTH',
    metaDescription: 'The Professional 35 is our full-specification 3.5 tonne horsebox, built in Norfolk and delivered direct to Ireland.',
    description: 'The full specification at 3.5 tonnes, for the rider who is out most weekends. Driven on a full car licence, and delivered direct to Ireland.',
    gallery: [
      '/ireland/jth-professional-35-horsebox-navy-gold-front-ireland.webp',
      '/ireland/jth-professional-35-horsebox-rear-quarter-ireland.webp',
      '/ireland/jth-professional-35-horsebox-rear-view-ireland.webp',
      '/ireland/jth-professional-35-horsebox-side-ramp-loading-ireland.webp',
      '/ireland/jth-professional-35-horsebox-interior-padded-stalls-ireland.webp',
      '/ireland/jth-professional-35-horsebox-interior-led-lighting-ireland.webp',
      '/ireland/jth-professional-35-horsebox-interior-tack-storage-ireland.webp',
      '/ireland/jth-professional-35-horsebox-low-angle-rear-ireland.webp',
      '/ireland/jth-professional-35-horsebox-ferry-delivery-front-ireland.webp',
    ],
    galleryAlts: [
      'JTH Professional 35 horsebox in navy blue with gold trim — front three-quarter view, delivered to Ireland',
      'JTH Professional 35 3.5t horsebox rear three-quarter view showing aerodynamic bodywork in Ireland',
      'JTH Professional 35 horsebox rear view with HORSES signage — Irish registered 3.5 tonne horsebox',
      'JTH Professional 35 horsebox with side ramp open for easy horse loading — delivered to Ireland',
      'JTH Professional 35 horsebox interior — stall partitions, rubber matting and roof ventilation',
      'JTH Professional 35 horsebox interior with LED lighting, head protectors and aluminium partitions',
      'JTH Professional 35 horsebox tack storage area with aluminium shelving and secure fittings',
      'JTH Professional 35 horsebox dramatic low angle rear view — premium 3.5t horsebox in Ireland',
      'JTH Professional 35 horsebox boarding ferry for direct delivery to Ireland',
    ],
    heroImage: '/ireland/jth-professional-35-horsebox-navy-gold-front-ireland.webp',
  },
  'principle-35': {
    metaTitle: 'Principle 35: 3.5 Tonne Horsebox Delivered to Ireland | JTH',
    metaDescription: 'The Principle 35 keeps its specification short to save weight. Built in Norfolk and delivered direct to Ireland.',
    description: 'The Principle 35 is specified for everyday work: a short list of fittings, so more of the payload goes to the horse. Driven on a full car licence, and delivered direct to Ireland.',
    gallery: [
      '/ireland/jth-principle-35-horsebox-green-rear-quarter-ireland.webp',
      '/ireland/jth-principle-35-horsebox-green-side-profile-ireland.webp',
      '/ireland/jth-principle-35-horsebox-horse-loaded-side-ireland.webp',
      '/ireland/jth-principle-35-horsebox-green-rear-view-ireland.webp',
      '/ireland/jth-principle-35-horsebox-green-rear-close-ireland.webp',
    ],
    galleryAlts: [
      'JTH Principle 35 horsebox in British racing green — rear three-quarter view, delivered to Irish customer',
      'JTH Principle 35 3.5t horsebox side profile in racing green — compact design for easy driving in Ireland',
      'JTH Principle 35 horsebox with horse loaded — side hatches open for ventilation at Irish event',
      'JTH Principle 35 horsebox rear view in racing green with HORSES signage — Dublin registered',
      'JTH Principle 35 horsebox rear detail — premium finish and J Taylor Horseboxes badge',
    ],
    heroImage: '/ireland/jth-principle-35-horsebox-green-rear-quarter-ireland.webp',
  },
}

type IrelandModel = {
  name: string
  /** Shared specification and copy, with the Irish wording applied. */
  content: ModelContent
  ie: (typeof irelandContent)[string]
  /** Starting price in sterling, from data/pricing.json. */
  gbp: number | null
}

/**
 * The copy is written for the UK. Two sentences in it are wrong for Ireland:
 * the UK licence rule ("whenever you passed your test" is about the UK's
 * 1997 change), and the pointer to the Professional 45, which is not sold
 * here. A closing line about delivery is added.
 */
function forIreland(name: string, paragraphs: string[]): string[] {
  return [
    ...paragraphs
      .map((p) =>
        p
          .replace('a standard car licence (category B), whenever you passed your test', 'a full category B (car) licence')
          .replace(' If you travel two horses, look at the Professional 45.', '')
          .trim()
      )
      .filter(Boolean),
    `Every ${name} for Ireland is built in our Norfolk workshop and delivered direct to your door, with a walkthrough and training session included.`,
  ]
}

function irelandModel(slug: string): IrelandModel | null {
  const shared = sharedModelContent[slug]
  const ie = irelandContent[slug]
  if (!shared || !ie || !(IRELAND_MODEL_SLUGS as readonly string[]).includes(slug)) return null

  const priced = (pricingData as PricingConfig).models.find((m) => m.slug === slug)
  const name = priced?.name ?? shared.name

  return {
    name,
    ie,
    gbp: priced?.basePricePence != null ? priced.basePricePence / 100 : null,
    content: {
      ...shared,
      description: ie.description,
      longDescription: forIreland(name, shared.longDescription),
      // Model-specific questions point at UK pages; Ireland has its own set.
      faqs: undefined,
    },
  }
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const model = irelandModel(params.slug)
  // A model not sold in Ireland is a 404; see app/not-found.tsx.
  if (!model) notFound()

  const url = `${IE_ORIGIN}/ireland/models/${params.slug}`
  const description = model.gbp
    ? `${model.ie.metaDescription} From ${formatPrice(model.gbp, 'IE')} exc. VAT.`
    : model.ie.metaDescription
  const socialTitle = model.ie.metaTitle.replace(/ \| JTH$/, '')

  return {
    title: { absolute: model.ie.metaTitle },
    description,
    openGraph: {
      title: socialTitle,
      description,
      url,
      type: 'website',
      images: [model.ie.heroImage],
      locale: 'en_IE',
      siteName: 'J Taylor Horseboxes',
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [model.ie.heroImage],
    },
    alternates: {
      canonical: url,
      languages: regionAlternates({ model: params.slug }),
    },
  }
}

export default async function IrelandModelDetailPage({ params }: { params: { slug: string } }) {
  const model = irelandModel(params.slug)
  if (!model) return notFound()

  const { name: modelName, content, ie } = model
  const eurPrice = model.gbp ? formatPrice(model.gbp, 'IE') : null
  const eurNumeric = model.gbp ? toEur(model.gbp) : null
  const url = `${IE_ORIGIN}/ireland/models/${params.slug}`
  const warrantyMonths = content.warrantyMonths ?? 24
  const warrantyShort = warrantyMonths === 24 ? '2 Year' : `${warrantyMonths} Month`

  // One list of questions, shown on the page and sent as structured data.
  const faqModels: Record<string, FaqModel> = {}
  for (const slug of IRELAND_MODEL_SLUGS) {
    const m = irelandModel(slug)
    if (m) faqModels[slug] = { slug, name: m.name, content: m.content, price: m.gbp ? formatPrice(m.gbp, 'IE') : null }
  }
  const faqs = buildModelFaqs(faqModels[params.slug], faqModels, 'IE')

  const breadcrumbs = [
    { name: 'Home', url: IE_HOME },
    { name: modelName, url },
  ]

  const { weights } = content.specifications
  const grossKg = grossWeightToKg(weights['Gross Weight'])
  const parsedPayload = payloadToKg(weights['Payload'])

  const productSchema = generateProductSchema({
    name: `JTH ${modelName}`,
    description: content.description,
    image: ie.gallery.map((src) => `${IE_ORIGIN}${src}`),
    price: eurNumeric,
    sku: `${params.slug.toUpperCase()}-IE`,
    category: '3.5 Tonne Horsebox',
    priceCurrency: 'EUR',
    url,
    warrantyMonths,
    grossWeightKg: grossKg,
    payloadKg: parsedPayload != null && grossKg != null && parsedPayload < grossKg * 0.6 ? parsedPayload : null,
    payloadIsMax: payloadIsUpTo(weights['Payload']),
  })

  return (
    <>
      <Schema
        schema={[
          generateBreadcrumbSchema(breadcrumbs),
          ...(productSchema ? [productSchema] : []),
          generateFAQSchema(faqs.map(({ question, answer }) => ({ question, answer }))),
        ]}
      />
      <main className="bg-white">
      {/* Hero Section */}
      <Hero
        primarySrc={ie.heroImage}
        fallbackSrc="/models/professional-35/01.webp"
        alt={ie.galleryAlts[0] ?? `${modelName} horsebox`}
        height="xl"
        overlay="gradient"
      >
        <div className="w-full self-end pb-16 md:pb-24">
          <div className="max-w-2xl">
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-white/75 animate-slideUp">
              <Link href="/ireland" className="hover:text-white">Home</Link>
              <span className="mx-2" aria-hidden="true">/</span>
              <span aria-current="page">{modelName}</span>
            </nav>
            <h1 className="animate-slideUp">
              <span className="block text-base md:text-lg tracking-wide text-brass-light">3.5 tonne horsebox, delivered to Ireland</span>
              <span className="mt-2 block font-display text-5xl md:text-7xl text-white leading-[1.04]">{modelName}</span>
            </h1>
          <p className="mt-6 text-lg md:text-xl text-white/90 leading-relaxed animate-slideUp animation-delay-200">
            {content.description}
          </p>
          <div className="mt-10 flex flex-col gap-[4px] animate-slideUp animation-delay-200">
                <span className="block h-[2px] w-32 bg-brass-light" />
                <span className="block h-px w-20 bg-brass-light/60" />
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-4 animate-slideUp animation-delay-400">
            <Link href="/contact" className="btn-on-dark">
              Get a Quote
            </Link>
            <Link href="#specifications" className="btn-on-dark-outline">
              View Specifications
            </Link>
            </div>
          </div>
        </div>
      </Hero>

      {/* Key Features Bar */}
      <section className="bg-slate-900 py-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">{eurPrice ?? 'Price on application'}</div>
              <div className="text-sm text-slate-400 tracking-wide">Body Build · exc. VAT</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white">{content.specifications.weights['Gross Weight']}</div>
              <div className="text-sm text-slate-400 tracking-wide">Gross Weight</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white">{content.specifications.weights['Horse Capacity']}</div>
              <div className="text-sm text-slate-400 tracking-wide">Capacity</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white">{warrantyShort}</div>
              <div className="text-sm text-slate-400 tracking-wide">Warranty</div>
            </div>
          </div>
        </div>
      </section>

      {/* Introduction Section */}
      <section className="py-20 md:py-32 bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div className="fade-in-up">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-100 text-blue-700 text-sm font-semibold mb-6">
                British Excellence — Delivered to Ireland
              </div>
              <h2 className="font-display text-4xl md:text-5xl text-ink mb-8 leading-[1.1]">
                {content.headline}
              </h2>
              <div className="w-24 h-1 bg-blue-800 mb-8"></div>
              {content.longDescription.map((paragraph, index) => (
                <p key={index} className="text-lg text-slate-600 mb-6 leading-relaxed">
                  {paragraph}
                </p>
              ))}
              <div className="space-y-4 mt-8">
                {(content.highlights ?? content.features.slice(0, 4)).map((feature, index) => (
                  <div key={index} className="flex items-center">
                    <Check className="w-6 h-6 text-blue-600 mr-3 flex-shrink-0" />
                    <span className="text-slate-700">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative group">
              <div className="relative image-premium">
                <Image
                  src={ie.gallery[1] || ie.heroImage}
                  alt={ie.galleryAlts[1] ?? `${modelName} horsebox`}
                  width={600}
                  height={400}
                  className="shadow-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specifications Section */}
      <section id="specifications" className="py-20 md:py-32 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="badge-gold mx-auto mb-6">
              Full Specifications
            </div>
            <h2 className="font-display text-4xl md:text-5xl text-white mb-6 leading-[1.1]">
              {modelName} specification
            </h2>
            <p className="text-xl text-slate-300 max-w-3xl mx-auto">
              Dimensions, weights and safety equipment for the {modelName}, a 3.5 tonne horsebox built to order in Norfolk.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Dimensions Card */}
            <div className="card-dark p-8">
              <div className="flex mb-5">
                <Truck className="w-7 h-7 text-brass" strokeWidth={1.25} />
              </div>
              <h3 className="text-2xl font-light text-white mb-6">Dimensions</h3>
              <div className="space-y-4">
                {Object.entries(content.specifications.dimensions).map(([key, value]) => (
                  <div key={key} className="flex justify-between py-3 border-b border-slate-800">
                    <span className="text-slate-400">{key}</span>
                    <span className="text-white font-semibold">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Weights & Capacity Card */}
            <div className="card-dark p-8">
              <div className="flex mb-5">
                <Shield className="w-7 h-7 text-brass" strokeWidth={1.25} />
              </div>
              <h3 className="text-2xl font-light text-white mb-6">Weights & Capacity</h3>
              <div className="space-y-4">
                {Object.entries(content.specifications.weights).map(([key, value]) => (
                  <div key={key} className="flex justify-between py-3 border-b border-slate-800">
                    <span className="text-slate-400">{key}</span>
                    <span className="text-white font-semibold">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Safety Features Card */}
            <div className="card-dark p-8">
              <div className="flex mb-5">
                <Award className="w-7 h-7 text-brass" strokeWidth={1.25} />
              </div>
              <h3 className="text-2xl font-light text-white mb-6">Safety Features</h3>
              <div className="space-y-4">
                {content.specifications.safety.map((feature, index) => (
                  <div key={index} className="flex items-center py-3 border-b border-slate-800">
                    <Check className="w-5 h-5 text-blue-400 mr-3" />
                    <span className="text-white">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 md:py-32 bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl text-ink mb-6 leading-[1.1]">
              What is fitted to the {modelName}
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              {content.specIntro ?? `Every ${modelName} comes with its standard specification, and a list of options you can add to it.`}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {content.features.map((feature, index) => (
              <div key={index} className="flex items-start p-4 bg-white border border-slate-200 hover:border-blue-400 transition-colors">
                <Check className="w-5 h-5 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="py-20 md:py-32 bg-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl text-ink leading-[1.1]">
              {modelName} gallery
            </h2>
          </div>

          <LightboxGallery
            images={ie.gallery.map((image, index) => ({
              src: image,
              alt: ie.galleryAlts[index] ?? `${modelName} horsebox`,
            }))}
          />
        </div>
      </section>

      {/* Questions. The same list is sent as FAQPage structured data. */}
      <section className="py-20 md:py-32 bg-white" aria-labelledby="faq-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <h2 id="faq-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
              {modelName} in Ireland: common questions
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

      <TrustIndicators variant="alt" />

      {/* CTA Section */}
      <section className="py-20 md:py-32 bg-blue-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-4xl md:text-5xl text-white mb-8 leading-[1.1]">
            Talk to us about the {modelName}
          </h2>
          <p className="text-xl text-blue-100 mb-12 max-w-3xl mx-auto">
            Tell us what you carry and how you travel, and we will specify it with you.
            We deliver direct to Ireland with full handover training included.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <Link href="/contact" className="btn-on-dark">
              Get a Quote
            </Link>
            <a href="tel:+353872557015" className="btn-on-dark-outline">
              <Phone className="mr-2 w-5 h-5" />
              Call +353 87 255 7015
            </a>
          </div>

          <div className="mt-16 pt-16 border-t border-blue-500">
            <div className="grid md:grid-cols-3 gap-8 text-left">
              <div>
                <h3 className="text-white font-semibold mb-4">Norfolk Workshop</h3>
                <p className="text-blue-100">
                  <MapPin className="inline w-4 h-4 mr-2" />
                  {WORKSHOP.name}<br />
                  {WORKSHOP.street}<br />
                  {WORKSHOP.village}, {WORKSHOP.county} {WORKSHOP.postcode}<br />
                  United Kingdom
                </p>
              </div>
              <div>
                <h3 className="text-white font-semibold mb-4">Contact Us</h3>
                <p className="text-blue-100">
                  <Phone className="inline w-4 h-4 mr-2" />
                  +353 87 255 7015<br />
                  <Mail className="inline w-4 h-4 mr-2" />
                  paul@jthltd.ie
                </p>
              </div>
              <div>
                <h3 className="text-white font-semibold mb-4">Ireland Delivery</h3>
                <p className="text-blue-100">
                  <Truck className="inline w-4 h-4 mr-2" />
                  Direct to your door<br />
                  Full handover training included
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

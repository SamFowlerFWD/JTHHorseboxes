import { notFound } from 'next/navigation'
import { loadPricingConfig } from '@/lib/pricing'
import Link from 'next/link'
import Image from 'next/image'
import Hero from '@/components/Hero'
import LightboxGallery from '@/components/Lightbox'

export const runtime = 'edge'
import { Check, Shield, Award, Star, Truck, ChevronRight, Phone, Mail, MapPin, Users, Clock } from 'lucide-react'
import type { Metadata } from 'next'

// Import Schema component at the top
import Schema, { generateProductSchema, generateBreadcrumbSchema, generateFAQSchema } from '@/components/Schema'
import { weightLabel } from '@/lib/models'
import { modelContent } from '@/lib/model-content'
import { regionAlternates } from '@/lib/regions'

/** Stand-in used where a model has no confirmed price; shown as 'Contact for
 *  pricing' and never published to structured data. */
const PRICE_ON_APPLICATION = 12345


export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const content = modelContent[params.slug]
  // A hidden or mistyped model address is a 404, with the 404 page's own
  // title. It used to answer "200 OK" titled "Model Not Found"; see
  // app/not-found.tsx for what made the status wrong.
  if (!content) notFound()

  return {
    title: content.title,
    description: content.description,
    keywords: content.seoKeywords,
    openGraph: {
      title: content.title,
      description: content.description,
      images: [content.heroImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: content.title,
      description: content.description,
      images: [content.heroImage],
    },
    alternates: {
      canonical: `https://jthltd.co.uk/models/${params.slug}`,
      // Models also sold in Ireland are paired with their jthltd.ie page.
      languages: regionAlternates({ model: params.slug }),
    },
  }
}

export default async function ModelDetailPage({ params }: { params: { slug: string } }) {
  const content = modelContent[params.slug]
  
  // If no content exists for this model, show 404
  if (!content) {
    return notFound()
  }

  // Try to load pricing config, but don't fail if model isn't in it
  let model: any = null
  let basePrice: number | null = null
  
  try {
    const cfg = await loadPricingConfig()
    model = cfg.models.find(m => m.slug === params.slug)
    if (model && model.basePricePence != null) {
      basePrice = model.basePricePence / 100
    }
  } catch (error) {
    // Pricing config not available or model not in config
    console.log(`Model ${params.slug} not in pricing config, using default pricing`)
  }
  
  // Use default prices if not in pricing config
  if (!basePrice) {
    const defaultPrices: Record<string, number> = {
      'principle-35': 19500,
      'professional-35': 22000,
      'progeny-35': 25500,
      'aeos-qv-45': 28950,
      'aeos-edge-45': PRICE_ON_APPLICATION,
      'aeos-freedom-45': PRICE_ON_APPLICATION,
      'aeos-discovery-45': PRICE_ON_APPLICATION,
      'aeos-freedom-st-45': 38500,
      'aeos-edge-st-45': 33500,
      'aeos-qv-st-45': 30950,
      'aeos-discovery-72': 74600,
      'helios-75': PRICE_ON_APPLICATION,
      'jth-principle-45': 28950,
      'jth-professional-45': 31500,
      'jth-progeny-45': 36500,
    }
    basePrice = defaultPrices[params.slug] || 0
  }
  
  // Use content title as model name if not in pricing config
  const modelName = model?.name || content.title.split(' - ')[0]

  // Determine model category
  const is45t = params.slug.includes('45')
  const is72t = params.slug.includes('72')
  const isStallion = params.slug.includes('-st-')
  
  const modelCategory = weightLabel(params.slug) || '3.5 Tonne'

  const warrantyMonths = content.warrantyMonths ?? 24
  const warrantyShort = warrantyMonths === 24 ? '2 Year' : `${warrantyMonths} Month`
  const warrantyPhrase = warrantyMonths === 24 ? '2-year' : `${warrantyMonths}-month`
  const payload = content.specifications.weights['Payload']

  // Generate FAQ data for this model (now that basePrice is available)
  const modelFAQs = [
    {
      question: `How much does the ${content.title.split(' - ')[0]} cost?`,
      answer: basePrice === PRICE_ON_APPLICATION 
        ? `The ${content.title.split(' - ')[0]} is built to order with pricing based on your exact specifications. Please contact us for a detailed quotation. We offer competitive finance packages and accept part exchange.`
        : `All prices shown are for the body build only, excluding VAT. The base vehicle (van/chassis) is sourced separately to your requirements. Final pricing depends on your chosen options and customisations. Contact us to discuss your complete build.`
    },
    {
      question: `What licence do I need to drive this horsebox?`,
      answer: params.slug.includes('35') 
        ? 'The 3.5 tonne models can be driven on a standard car licence (category B), whenever you passed your test.'
        : params.slug.includes('45')
        ? 'The 4.5 tonne models need a C1 licence, which covers vehicles from 3,500kg to 7,500kg. If you passed your car test before 1 January 1997, your licence will usually include C1 already. If not, we can recommend training providers.'
        : 'The 7.2 and 7.5 tonne models need a C1 licence, which covers vehicles up to 7,500kg. If you passed your car test before 1 January 1997, your licence will usually include C1 already.'
    },
    {
      question: `What warranty comes with this model?`,
      answer: `Every ${content.title.split(' - ')[0]} comes with our comprehensive ${warrantyPhrase} structural warranty covering all manufacturing defects and structural elements.`
    },
    {
      question: `Can I customise this horsebox?`,
      answer: `Yes, the ${content.title.split(' - ')[0]} can be fully customised to your requirements including paint colours, interior layout, and equipment specifications.`
    }
  ]

  // 3.5t and 4.5t models sit under their weight's range page, which is the
  // page built to rank for "3.5 tonne horsebox" / "4.5 tonne horsebox". The
  // breadcrumb tells Google that, and the link under the spec plate tells
  // the visitor.
  const rangePage = params.slug.endsWith('35')
    ? { name: '3.5 Tonne Horseboxes', path: '/3-5-tonne-horseboxes' }
    : params.slug.endsWith('45')
    ? { name: '4.5 Tonne Horseboxes', path: '/4-5-tonne-horseboxes' }
    : null

  // Generate schema markup
  const breadcrumbs = [
    { name: 'Home', url: 'https://jthltd.co.uk' },
    rangePage
      ? { name: rangePage.name, url: `https://jthltd.co.uk${rangePage.path}` }
      : { name: 'Models', url: 'https://jthltd.co.uk/models' },
    { name: modelName, url: `https://jthltd.co.uk/models/${params.slug}` }
  ]

  const productSchema = generateProductSchema({
    name: modelName,
    description: content.description,
    image: `https://jthltd.co.uk${content.heroImage}`,
    price: basePrice === PRICE_ON_APPLICATION ? null : basePrice,
    sku: params.slug.toUpperCase(),
    category: `${modelCategory} Horsebox`
  })

  return (
    <>
      <Schema schema={[generateBreadcrumbSchema(breadcrumbs), productSchema, generateFAQSchema(modelFAQs)]} />
      <main className="bg-white">
      {/* Hero Section */}
      <Hero 
        primarySrc={content.heroImage}
        fallbackSrc="/models/professional-35/01.webp"
        height="xl"
        overlay="gradient"
      >
        <div className="w-full self-end pb-16 md:pb-24">
          <div className="max-w-2xl">
            <h1 className="font-display text-5xl md:text-7xl text-white leading-[1.04] animate-slideUp">
              {modelName}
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
              <Link
                href="/contact"
                className="btn-on-dark"
              >
                Get a Quote
              </Link>
              <Link
                href="#specifications"
                className="btn-on-dark-outline"
              >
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
              <div className="text-2xl font-bold text-white">
                {basePrice === PRICE_ON_APPLICATION ? 'Contact for pricing' : `£${basePrice.toLocaleString()}`}
              </div>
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
              <h2 className="font-display text-4xl md:text-5xl text-slate-900 leading-tight mb-8">
                {is72t ? 'Ultimate capacity and luxury, built without compromise' : is45t ? 'Enhanced space and capability, built without compromise' : 'Perfect balance and performance, built without compromise'}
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
                  src={content.gallery[1] ? `/models/${params.slug}/${content.gallery[1]}` : content.heroImage}
                  // Was "interior view", which this template cannot promise:
                  // gallery[1] is whatever the model's second frame happens to
                  // be, and for the Discovery 72 it is now an exterior.
                  alt={modelName}
                  width={600}
                  height={400}
                  className="shadow-2xl"
                  unoptimized
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specifications Section */}
      {/* The build plate: the riveted panel a coachbuilder fixes inside the
          body, carrying the numbers that actually govern what the vehicle
          can do. One object with a brass edge, not three floating cards —
          and three arbitrary glyphs removed, since "Dimensions" needs no
          lorry icon to explain it. */}
      <section id="specifications" className="py-20 md:py-32 bg-ink">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-4xl md:text-5xl text-white leading-[1.1]">
              {modelName} Technical Details
            </h2>
            <p className="mt-6 text-lg text-white/70 leading-relaxed">
              Every {modelName} is built to the highest standards with premium components throughout.
            </p>
          </div>

          <div className="mt-14 border border-brass/35">
            <div className="grid md:grid-cols-3">
              <div className="p-8 border-b border-brass/20 md:border-b-0 md:border-r">
                <h3 className="text-sm font-medium tracking-wide text-brass-light">Dimensions</h3>
                <dl className="mt-6">
                  {Object.entries(content.specifications.dimensions).map(([key, value]) => (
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
                  {Object.entries(content.specifications.weights).map(([key, value]) => (
                    <div key={key} className="flex items-baseline justify-between gap-6 border-t border-white/10 py-3 first:border-t-0 first:pt-0">
                      <dt className="text-white/60">{key}</dt>
                      <dd className="text-right tabular-nums text-white">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="p-8">
                <h3 className="text-sm font-medium tracking-wide text-brass-light">Safety Features</h3>
                <ul className="mt-6">
                  {content.specifications.safety.map((feature, index) => (
                    <li key={index} className="flex items-start gap-3 border-t border-white/10 py-3 first:border-t-0 first:pt-0">
                      <Check className="mt-1 w-4 h-4 shrink-0 text-brass-light" strokeWidth={1.5} />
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

      {/* Features Grid */}
      <section className="py-20 md:py-32 bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl text-ink mb-6 leading-[1.1]">
              Key Features & Options
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Every {modelName} comes with its standard specification, and a list of options you can add to it.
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
            <h2 className="font-display text-4xl md:text-5xl text-ink mb-6 leading-[1.1]">
              Gallery
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Explore the {modelName} in detail
            </p>
          </div>

          <LightboxGallery
            images={content.gallery.map((image, index) => ({
              src: `/models/${params.slug}/${image}`,
              alt: `${modelName} view ${index + 1}`,
            }))}
          />
        </div>
      </section>

      {/* Testimonial Section */}
      {content.testimonial && (
        <section className="py-20 md:py-32 bg-ink">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="flex justify-center mb-8">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-6 h-6 text-yellow-400 fill-current" />
              ))}
            </div>
            <blockquote className="font-display text-2xl md:text-3xl text-white mb-8 italic leading-[1.1]">
              "{content.testimonial.quote}"
            </blockquote>
            <div>
              <p className="text-xl text-white font-semibold">{content.testimonial.name}</p>
              <p className="text-blue-400">{content.testimonial.role}</p>
            </div>
          </div>
        </section>
      )}

      {/* Comprehensive FAQ Section */}
      <section className="py-20 md:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl text-ink mb-6 leading-[1.1]">
              Everything You Need to Know About the {modelName}
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Common questions about specifications, pricing, and customisation options
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-16">
            <div className="space-y-6">
              <div className="bg-slate-50 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-3">
                  What makes the {modelName} different from other {modelCategory.toLowerCase()} horseboxes?
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  {content.longDescription[0]}
                </p>
              </div>
              
              <div className="bg-slate-50 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-3">
                  How many horses can the {modelName} carry?
                </h3>
                {content.payloadAdvice ? (
                  <p className="text-slate-600 leading-relaxed">
                    {content.payloadAdvice}{' '}
                    {params.slug === 'progeny-35' && (
                      <Link href="/models/jth-progeny-45" className="text-blue-700 underline underline-offset-4">See the Progeny 45</Link>
                    )}
                  </p>
                ) : (
                  <p className="text-slate-600 leading-relaxed">
                    The {modelName} can safely transport {content.specifications.weights['Horse Capacity']}.{' '}
                    The horse area is {content.specifications.dimensions['Horse Area'] || content.specifications.dimensions['Horse Area Length'] || content.specifications.dimensions['Stallion Area'] || 'spacious'},
                    with a gross weight of {content.specifications.weights['Gross Weight']}
                    {payload && ` and a payload of ${payload.charAt(0).toLowerCase()}${payload.slice(1)}`}.
                  </p>
                )}
              </div>
              
              <div className="bg-slate-50 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-3">
                  What&apos;s included as standard in the {modelName}?
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  Standard features include: {content.features.filter((f) => !/^optional\b/i.test(f)).slice(0, 5).join(', ')}.{' '}
                  The {modelName} comes with our {warrantyPhrase} warranty and comprehensive handover training.
                </p>
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="bg-slate-50 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-3">
                  Can I view the {modelName} before purchasing?
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  You&apos;re welcome to visit our Norfolk workshop. We can&apos;t guarantee to have a {modelName} in
                  when you visit, but there will always be horseboxes to view. We&apos;re open Monday to Friday, 9am-5pm,
                  and weekends by appointment only. Call 01603 552109 to arrange your visit.
                </p>
              </div>
              
              <div className="bg-slate-50 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-3">
                  What finance options are available?
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  We work with excellent finance providers and can provide referrals on request.
                </p>
              </div>
              
              <div className="bg-slate-50 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-3">
                  How long does delivery take?
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  Build time for the {modelName} is typically 8-12 weeks from order confirmation, depending on 
                  specification and customisation requirements. We deliver throughout the UK and Ireland with 
                  full handover training included.
                </p>
              </div>
            </div>
          </div>

          {/* Additional buying guide content */}
          <div className="bg-paper p-8 md:p-12">
            <h3 className="text-2xl font-semibold text-slate-900 mb-6 text-center">
              Why Choose JTH for Your {modelCategory} Horsebox?
            </h3>
            <div className="grid md:grid-cols-3 gap-8">
              <div>
                <h4 className="font-semibold text-slate-900 mb-3">British Manufacturing Excellence</h4>
                <p className="text-slate-600">
                  Every {modelName} is built in our Norfolk workshop by skilled craftsmen with decades of experience. 
                  We use only premium materials and components, ensuring your horsebox will provide years of reliable service.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 mb-3">Comprehensive Support</h4>
                <p className="text-slate-600">
                  From initial consultation through to aftercare, we&apos;re with you every step of the way.{' '}
                  {`The ${modelName} comes with a ${warrantyPhrase} warranty, and our service team is always available to help.`}
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 mb-3">Proven Track Record</h4>
                <p className="text-slate-600">
                  Incorporating the heritage of KPH Horseboxes and built in our Norfolk workshop,
                  JTH is a name you can trust for quality, reliability, and durability.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-32 bg-blue-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-4xl md:text-5xl text-white mb-8 leading-[1.1]">
            Ready to Experience the {modelName}?
          </h2>
          <p className="text-xl text-blue-100 mb-12 max-w-3xl mx-auto">
            Contact our team for a personalised quote and consultation
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <Link href="/contact" className="btn-on-dark">
              Get a Quote
            </Link>
            <a href="tel:01603552109" className="btn-on-dark-outline">
              <Phone className="mr-2 w-5 h-5" />
              Call 01603 552109
            </a>
          </div>

          <div className="mt-16 pt-16 border-t border-blue-500">
            <div className="grid md:grid-cols-3 gap-8 text-left">
              <div>
                <h3 className="text-white font-semibold mb-4">Visit Our Workshop</h3>
                <p className="text-blue-100">
                  <MapPin className="inline w-4 h-4 mr-2" />
                  J Taylor Horseboxes<br />
                  Norfolk<br />
                  United Kingdom
                </p>
              </div>
              <div>
                <h3 className="text-white font-semibold mb-4">Contact Us</h3>
                <p className="text-blue-100">
                  <Phone className="inline w-4 h-4 mr-2" />
                  01603 552109<br />
                  <Mail className="inline w-4 h-4 mr-2" />
                  sales@jthltd.co.uk
                </p>
              </div>
              <div>
                <h3 className="text-white font-semibold mb-4">Opening Hours</h3>
                <p className="text-blue-100">
                  <Clock className="inline w-4 h-4 mr-2" />
                  Monday - Friday: 9am - 5pm<br />
                  Saturday & Sunday: By appointment only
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
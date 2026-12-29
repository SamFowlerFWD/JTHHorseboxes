import Link from 'next/link'
import Image from 'next/image'
import { Check, Phone, MapPin, Truck } from 'lucide-react'
import type { Metadata } from 'next'
import Schema, { generateProductSchema, generateBreadcrumbSchema } from '@/components/Schema'
import { formatPrice } from '@/lib/configurator/calculations'
import { getRegionConfig } from '@/lib/configurator/region'
import IrelandHero from './IrelandHero'
import IrelandGallery from '@/components/IrelandGallery'
import { IE_HOME, regionAlternates } from '@/lib/regions'
import { bodyPriceGBP } from '@/lib/body-prices'

// Compute EUR prices at module scope (pure functions, safe for server components)
const ieConfig = getRegionConfig('IE')
const toEur = (gbp: number) => Math.round(gbp * ieConfig.markup * ieConfig.exchangeRate)

const eurPrinciple = formatPrice(bodyPriceGBP('principle-35'), 'IE')
const eurProfessional = formatPrice(bodyPriceGBP('professional-35'), 'IE')

export const metadata: Metadata = {
  // `absolute` skips the layout's "| JTH Horseboxes" suffix, which this title
  // already ends with in spirit: it rendered "... | JTH | JTH Horseboxes".
  title: { absolute: '3.5t Horseboxes Delivered to Ireland | JTH Horseboxes Ireland' },
  // Was 215 characters, so search results cut it off before the licence.
  description: `3.5 tonne horseboxes built in Norfolk and delivered direct to Ireland. Principle 35 from ${eurPrinciple}, Professional 35 from ${eurProfessional}, driven on a full car licence.`,
  keywords: 'horsebox Ireland, 3.5t horsebox Ireland, horsebox delivery Ireland, British horsebox Ireland, buy horsebox Ireland, JTH Ireland, horse transport Ireland, Principle 35, Professional 35',
  openGraph: {
    title: 'JTH Horseboxes Ireland - Premium 3.5t Range Delivered Direct',
    description: `Premium British-built 3.5t horseboxes delivered to Ireland. From ${eurPrinciple} body build only · exc. VAT. Drive on a standard car licence.`,
    images: ['/ireland/jth-professional-35-horsebox-navy-gold-front-ireland.webp'],
    type: 'website',
    locale: 'en_IE',
    siteName: 'J Taylor Horseboxes',
    url: IE_HOME,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'JTH Horseboxes Ireland - Premium 3.5t Range Delivered Direct',
    description: `Premium British-built 3.5t horseboxes delivered to Ireland. From ${eurPrinciple} body build only · exc. VAT. Drive on a standard car licence.`,
    images: ['/ireland/jth-professional-35-horsebox-navy-gold-front-ireland.webp'],
  },
  // The page's real address. This named the bare domain, which redirects
  // here, so the canonical pointed at a redirect back to itself.
  alternates: {
    canonical: IE_HOME,
    languages: regionAlternates('home'),
  },
}

const models = [
  {
    slug: 'principle-35',
    name: 'Principle 35',
    subtitle: 'For everyday work',
    price: eurPrinciple,
    gbpBase: bodyPriceGBP('principle-35'),
    description: 'Specified for everyday work: a short list of fittings, so more of the payload goes to the horse. Built by hand in Norfolk.',
    image: '/ireland/jth-principle-35-horsebox-green-rear-quarter-ireland.webp',
    features: [
      'Reinforced steel bulkhead',
      'EVA wall matting & roof vent',
      'Secondary aluminium bulkhead with twin escape doors',
      'Saddle racks & bridle hooks',
    ],
  },
  {
    slug: 'professional-35',
    name: 'Professional 35',
    subtitle: 'For the competition season',
    price: eurProfessional,
    gbpBase: bodyPriceGBP('professional-35'),
    description: 'The full specification, included as standard. Built for riders who are out competing regularly.',
    image: '/ireland/jth-professional-35-horsebox-navy-gold-front-ireland.webp',
    features: [
      'Head, partition & door padding',
      'Electric fan with temperature sensor',
      'Reversing camera as standard',
      'EVA wall matting up to 5 feet',
    ],
  },
]

export default function IrelandPage() {
  const breadcrumbs = [
    { name: 'Home', url: 'https://jthltd.ie/ireland' },
    { name: 'Ireland', url: 'https://jthltd.ie/ireland' },
  ]

  const productSchemas = models.flatMap((model) => {
    const schema = generateProductSchema({
      name: `JTH ${model.name}`,
      description: `JTH ${model.name} - Premium 3.5 tonne horsebox delivered to Ireland. ${model.description}`,
      image: `https://jthltd.co.uk${model.image}`,
      price: toEur(model.gbpBase),
      sku: model.slug.toUpperCase(),
      category: '3.5 Tonne Horsebox',
      priceCurrency: 'EUR',
    })
    return schema ? [schema] : []
  })

  return (
    <>
      <Schema schema={[generateBreadcrumbSchema(breadcrumbs), ...productSchemas]} />
      <main>
        {/* Hero Section */}
        <IrelandHero />

        {/* 3.5t Model Cards */}
        <section id="models" className="py-20 bg-paper">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-800 text-sm font-medium mb-6">
                All driven on a standard car licence
              </div>
              <h2 className="font-display text-3xl md:text-5xl text-ink mb-6 leading-[1.1]">
                Our 3.5 Tonne Range for Ireland
              </h2>
              <p className="text-xl text-slate-600 max-w-3xl mx-auto">
                Two premium models available for delivery to Ireland. Built in Great Britain, delivered direct to your door.
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2 max-w-4xl mx-auto">
              {models.map((model) => (
                <div
                  key={model.slug}
                  className="group bg-white overflow-hidden border border-line shadow-sm hover:shadow-md transition-all duration-500"
                >
                  <div className="relative h-64">
                    <Image
                      src={model.image}
                      alt={`JTH ${model.name} horsebox for Ireland`}
                      fill
                      sizes="(min-width: 1024px) 33vw, 100vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(13,31,45,0.35),transparent_45%)] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="absolute top-4 right-4 z-10">
                      <span className="inline-flex items-center bg-blue-700 px-3 py-1 text-sm font-semibold text-white">
                        3.5T
                      </span>
                    </div>
                  </div>

                  <div className="p-6 bg-paper">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-2xl font-semibold text-slate-900">{model.name}</h3>
                        <p className="text-sm text-blue-700 font-medium">{model.subtitle}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-2xl font-bold text-slate-900">{model.price}</span>
                        <p className="text-xs text-slate-500">body build only · exc. VAT</p>
                      </div>
                    </div>

                    <div className="w-full h-px bg-line mb-4" />

                    <p className="text-slate-600 mb-6 text-sm">{model.description}</p>

                    <div className="space-y-3 mb-6">
                      {model.features.map((feature) => (
                        <div key={feature} className="flex items-center text-sm text-slate-600">
                          <Check className="w-4 h-4 text-brass mr-2 flex-shrink-0" />
                          {feature}
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-3">
                      <Link
                        href={`/ireland/models/${model.slug}`}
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
              ))}
            </div>
          </div>
        </section>

        {/* Ireland Gallery - Customer Horseboxes */}
        <section id="gallery" className="py-20 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="font-display text-3xl md:text-5xl text-ink mb-6 leading-[1.1]">
                JTH in Ireland
              </h2>
              <p className="text-xl text-slate-600 max-w-3xl mx-auto">
                Real horseboxes delivered to Irish customers. From ferry crossing to first ride — see the quality for yourself.
              </p>
            </div>

            <IrelandGallery
              images={[
                { src: '/ireland/jth-professional-35-horsebox-navy-gold-front-ireland.webp', alt: 'JTH Professional 35 horsebox in navy blue with gold trim — front three-quarter view, delivered to Ireland', span: 'md:col-span-2 md:row-span-2' },
                { src: '/ireland/jth-professional-35-horsebox-rear-quarter-ireland.webp', alt: 'JTH Professional 35 3.5t horsebox — rear three-quarter view showing aerodynamic bodywork in Ireland' },
                { src: '/ireland/jth-professional-35-horsebox-rear-view-ireland.webp', alt: 'JTH Professional 35 horsebox rear view with HORSES signage — Irish registered 3.5 tonne horsebox' },
                { src: '/ireland/jth-professional-35-horsebox-side-ramp-loading-ireland.webp', alt: 'JTH Professional 35 horsebox with side ramp open for easy horse loading — delivered to Ireland' },
                { src: '/ireland/jth-professional-35-horsebox-interior-padded-stalls-ireland.webp', alt: 'JTH Professional 35 horsebox interior — stall partitions, rubber matting and roof ventilation for horse comfort' },
                { src: '/ireland/jth-professional-35-horsebox-interior-led-lighting-ireland.webp', alt: 'JTH Professional 35 horsebox interior with LED lighting, head protectors and aluminium stall partitions' },
                { src: '/ireland/jth-professional-35-horsebox-interior-tack-storage-ireland.webp', alt: 'JTH Professional 35 horsebox tack storage area with aluminium shelving and secure fittings' },
                { src: '/ireland/jth-principle-35-horsebox-green-rear-quarter-ireland.webp', alt: 'JTH Principle 35 horsebox in British racing green — rear three-quarter view, Irish customer delivery', span: 'md:col-span-2 md:row-span-2' },
                { src: '/ireland/jth-principle-35-horsebox-green-rear-view-ireland.webp', alt: 'JTH Principle 35 horsebox rear view in racing green with HORSES signage — Dublin registered' },
                { src: '/ireland/jth-principle-35-horsebox-green-side-profile-ireland.webp', alt: 'JTH Principle 35 3.5t horsebox side profile in racing green — compact design for easy driving in Ireland' },
                { src: '/ireland/jth-principle-35-horsebox-horse-loaded-side-ireland.webp', alt: 'JTH Principle 35 horsebox with horse loaded — side hatches open for ventilation at Irish equestrian event' },
                { src: '/ireland/jth-principle-35-horsebox-green-rear-close-ireland.webp', alt: 'JTH Principle 35 horsebox rear detail — premium finish and J Taylor Horseboxes badge' },
                { src: '/ireland/jth-35t-horsebox-green-front-petrol-station-ireland.webp', alt: 'JTH 3.5 tonne horsebox with JTH branding — front view at Irish petrol station' },
                { src: '/ireland/jth-professional-35-horsebox-ferry-delivery-front-ireland.webp', alt: 'JTH Professional 35 horsebox boarding ferry for delivery to Ireland — direct UK to Ireland shipping' },
                { src: '/ireland/jth-professional-35-horsebox-ferry-delivery-rear-ireland.webp', alt: 'JTH Professional 35 horsebox on ferry deck — direct delivery service from Norfolk to Ireland' },
                { src: '/ireland/jth-35t-horsebox-ferry-crossing-side-ireland.webp', alt: 'JTH 3.5t horsebox on ferry crossing to Ireland — side view showing compact dimensions for easy travel' },
                { src: '/ireland/jth-35t-horsebox-ferry-crossing-front-ireland.webp', alt: 'JTH horsebox front view on ferry — direct delivery from UK factory to Irish customers' },
                { src: '/ireland/jth-horseboxes-fleet-ferry-delivery-ireland.webp', alt: 'Multiple JTH horseboxes on ferry deck — fleet delivery to Ireland showing range of models available' },
                { src: '/ireland/jth-horseboxes-fleet-green-blue-night-ireland.webp', alt: 'Two JTH horseboxes in green and blue livery — customer deliveries arriving in Ireland at night' },
                { src: '/ireland/jth-professional-35-horsebox-low-angle-rear-ireland.webp', alt: 'JTH Professional 35 horsebox dramatic low angle rear view — premium 3.5t horsebox available in Ireland' },
              ]}
            />
          </div>
        </section>

        {/* Your Representative in Ireland */}
        <section className="py-20 bg-paper">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="bg-ink rounded-2xl p-8 md:p-12 text-center">
              <h2 className="font-display text-3xl md:text-4xl text-white mb-6 leading-[1.1]">
                Your Representative in Ireland
              </h2>
              <p className="text-lg text-slate-300 max-w-2xl mx-auto mb-4">
                Paul Morton is your dedicated JTH representative in Ireland, based in Dublin.
                Contact Paul directly for sales enquiries, viewings and delivery arrangements.
              </p>
              <p className="text-sm text-slate-400 mb-8">
                Taylors Lane, Ballyboden, Rathfarnham, Dublin, D16 CV91
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <a
                  href="tel:+353872557015"
                  className="inline-flex items-center px-8 py-4 bg-white text-slate-900 font-semibold hover:bg-slate-50 transition-all rounded-lg"
                >
                  <Phone className="mr-2 w-5 h-5" />
                  Call +353 87 255 7015
                </a>
                <Link
                  href="/contact"
                  className="inline-flex items-center px-8 py-4 ring-1 ring-inset ring-white/45 text-white font-semibold hover:bg-white hover:text-slate-900 transition-all rounded-lg"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-blue-900 py-16 relative overflow-hidden">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center relative z-10">
            <h2 className="font-display text-3xl md:text-4xl text-white mb-6 leading-[1.1]">
              Ready to Find Your Horsebox?
            </h2>
            <p className="text-lg text-blue-100 max-w-3xl mx-auto mb-10">
              Contact us to discuss your perfect 3.5 tonne horsebox.
              We deliver direct to Ireland with full handover training included.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/contact"
                className="btn-on-dark"
              >
                Get a Quote
              </Link>
              <a
                href="tel:+353872557015"
                className="btn-on-dark-outline"
              >
                <Phone className="mr-2 w-5 h-5" />
                Call +353 87 255 7015
              </a>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}

"use client"

import HeroAdvanced from '@/components/HeroAdvanced'
import DissolveGallery from '@/components/DissolveGallery'
import ProductShowcase from '@/components/ProductShowcase'
import { motion } from 'framer-motion'
import Schema, { organizationSchema, localBusinessSchema, websiteSchema } from '@/components/Schema'
import { Phone, Check, ArrowRight } from 'lucide-react'
import TrustIndicators from '@/components/TrustIndicators'
import Link from 'next/link'
import Image from 'next/image'
import { modelImageAlt } from '@/lib/model-images'
import { WORKSHOP_ADDRESS_LINE, WORKSHOP_HOURS } from '@/lib/workshop'
import { bodyPriceGBP, gbp, FROM_PRICE } from '@/lib/body-prices'

// What is true of which model is on the Wording sheet of the master spec
// sheet (rows 27 and 28). Until JTH signs those off, the two lines that
// were stated of every horsebox ("Stallion stall as standard", "Aluminium
// frame ramp: no gap, no step") name the models whose own pages say so.
const safetyFeatures = [
  'Triple reinforced primary bulkhead',
  'Secondary aluminium bulkhead',
  'Stallion stall, standard on the Principle 35',
  'Aluminium side wall channel',
  'Carbon fibre floor', // on every horsebox (Sam, 29 Dec 2026)
  'Gapless, stepless ramp on the Principle 35 and Professional 35',
]

// Where the homepage sends someone who wants to judge a builder, in the
// order they tend to ask: what will it carry, do I need the bigger one,
// what should I check.
const builderLinks = [
  {
    href: '/3-5-tonne-horseboxes',
    label: '3.5 tonne horseboxes',
    line: 'Driven on a car licence. What up to a tonne of payload carries, model by model.',
  },
  {
    href: '/4-5-tonne-horseboxes',
    label: '4.5 tonne horseboxes',
    line: 'The payload for two horses, and the C1 licence explained.',
  },
  {
    href: '/7-5-tonne-horseboxes',
    label: '7.2 and 7.5 tonne horseboxes',
    line: 'Two large horses or three, with living, on the same C1 licence.',
  },
  {
    href: '/blog/before-you-buy-a-horsebox',
    label: 'Before you buy a horsebox',
    line: 'Kevin Parker’s checklist for judging any builder, us included.',
  },
]

// Rendered by page.tsx, which is a server component so that it can export
// the homepage's metadata. A client component cannot.
export default function HomeClient() {

  // Gallery images - mixture from optimised JTH images.
  //
  // Each alt says what is in the photograph; they used to describe a
  // different picture ("Interior Horse Area" over a photo of the crew cab
  // seats, "Side Profile" over a living area). Each caption is something the
  // model's own page states.
  //
  // Any image can carry `hotspots: [{ x, y, label, description }]`. x/y are
  // percentages of the gallery frame (not the photo), so set them against a
  // landscape image or the letterboxing will push them off the subject.
  // Desktop shows every label beside its dot; a phone reveals one on tap.
  const galleryImages = [
    {
      src: '/gallery/principle-01.webp',
      thumb: '/gallery/thumbs/principle-01.webp',
      alt: 'JTH Principle horsebox in blue, front three-quarter view on a country lane',
      title: 'Principle',
      description: 'The box that goes out every weekend of the season'
    },
    {
      src: '/gallery/progeny-01.webp',
      thumb: '/gallery/thumbs/progeny-01.webp',
      alt: 'Black quilted crew cab seats embroidered with the JTH Progeny name',
      title: 'Progeny',
      description: 'Crew cab seating for up to seven'
    },
    {
      src: '/gallery/freedom-01.webp',
      thumb: '/gallery/thumbs/freedom-01.webp',
      alt: 'Aeos Freedom 45 horsebox in silver and black, side view beside a field',
      title: 'Aeos Freedom 45',
      description: 'The weekender, with a family-friendly layout'
    },
    {
      src: '/gallery/discovery45-01.webp',
      thumb: '/gallery/thumbs/discovery45-01.webp',
      alt: 'Aeos Discovery 45 horsebox in blue, front three-quarter view',
      title: 'Aeos Discovery 45',
      description: 'Apartment-style living for longer stays away'
    },
    {
      src: '/gallery/discovery72-01.webp',
      thumb: '/gallery/thumbs/discovery72-01.webp',
      alt: 'Aeos Discovery 72 horsebox in pale green with the side ramp lowered',
      title: 'Aeos Discovery 72',
      description: '7.2 tonnes, with living'
    },
    {
      src: '/gallery/professional-02.webp',
      thumb: '/gallery/thumbs/professional-02.webp',
      alt: 'JTH Professional horsebox in dark green, front view',
      title: 'Professional',
      description: 'The full specification at 3.5 tonnes'
    },
    {
      src: '/gallery/principle-02.webp',
      thumb: '/gallery/thumbs/principle-02.webp',
      alt: 'JTH Principle horsebox in red, front three-quarter view in a yard',
      title: 'Principle',
      description: 'A short list of fittings, so more of the payload goes to the horse'
    },
    {
      src: '/gallery/progeny-02.webp',
      thumb: '/gallery/thumbs/progeny-02.webp',
      alt: 'Inside a JTH Progeny, looking past a quilted seat to the side windows',
      title: 'Progeny',
      description: 'Inside the Progeny'
    },
    {
      src: '/gallery/discovery45-02.webp',
      thumb: '/gallery/thumbs/discovery45-02.webp',
      alt: 'Living area of an Aeos Discovery 45, with a wood-effect floor, overhead lockers and green seating',
      title: 'Aeos Discovery 45',
      description: 'The living area'
    }
  ]

  // Aeos — the flagship range. Only the three models with a full set of
  // photography appear here; Edge 45, Edge ST 45 and Helios 75 carry a hero
  // shot only (see docs/JTH_master_spec_sheet_2026-11-07.xlsx, Model status).
  //
  // No prices: /models already shows "Price on application" for this range,
  // and the guide prices on that page disagree with the cards. Keeping the
  // flagship off price is both the safer reading of the data and the usual
  // convention at this end of the market.
  const aeosModels = [
    {
      slug: 'aeos-freedom-45',
      name: 'Aeos Freedom 45',
      line: 'The weekender, with a family-friendly layout.',
      image: '/models/aeos-freedom-45/07.webp',
      alt: 'Aeos Freedom 45 horsebox in silver, side view',
    },
    {
      slug: 'aeos-discovery-45',
      name: 'Aeos Discovery 45',
      line: 'Apartment-style living, for longer stays away.',
      image: '/models/aeos-discovery-45/05.webp',
      alt: 'Aeos Discovery 45 horsebox in blue, front three-quarter view',
    },
    {
      slug: 'aeos-discovery-72',
      name: 'Aeos Discovery 72',
      line: '7.2 tonnes, with apartment-quality living quarters.',
      // Not hero.jpg: that is a 4.5t, confirmed by JTH on 8 Nov 2026. This
      // one is badged "Discovery 72" on the body, so it is self-evidencing.
      image: '/models/aeos-discovery-72/08.webp',
      alt: 'Aeos Discovery 72 horsebox in pale green, rear three-quarter view',
    },
  ]

  // The 3.5 tonne cards. Every horsebox is built to order, so the cards no
  // longer say "In Stock", "Pre-Order" or "Limited", and the three different
  // delivery times they quoted are the one the model pages give. Warranty is
  // as each model page states it.
  const BUILD_TIME = 'Built to order · typically 8-12 weeks'
  const products = [
    {
      id: 'professional-35',
      title: 'Professional 35',
      subtitle: '3.5 Tonne · For the competition season',
      description: 'The full specification, for the rider who is out most weekends.',
      price: gbp(bodyPriceGBP('professional-35')),
      priceNote: 'body build only · exc. VAT',
      images: ['/models/professional-35/02.webp', '/models/professional-35/03.webp', '/models/professional-35/01.webp'],
      features: [
        { label: 'Payload', value: 'Up to 1 tonne, depending on extras' },
        { label: 'Horse Capacity', value: '1 horse or 2 ponies' },
        { label: "Groom's area", value: 'Two bench seats with storage' },
        { label: 'Warranty', value: '2 years' }
      ],
      deliveryTime: BUILD_TIME,
      warranty: '2 Year Build Warranty'
    },
    {
      id: 'principle-35',
      title: 'Principle 35',
      subtitle: '3.5 Tonne · For everyday work',
      description: 'A short list of fittings, so more of the payload goes to the horse.',
      price: gbp(bodyPriceGBP('principle-35')),
      priceNote: 'body build only · exc. VAT',
      images: ['/models/principle-35/cover.webp', '/models/principle-35/02.webp', '/models/principle-35/03.webp', '/models/principle-35/01.webp'],
      features: [
        { label: 'Payload', value: 'Up to 1 tonne, depending on extras' },
        { label: 'Horse Capacity', value: '1 horse or 2 ponies' },
        { label: "Groom's area", value: 'Long seat, saddle racks and bridle cups' },
        { label: 'Warranty', value: '12 months' }
      ],
      deliveryTime: BUILD_TIME,
      warranty: '12 Month Build Warranty'
    },
    {
      id: 'progeny-35',
      title: 'Progeny 35',
      subtitle: '3.5 Tonne Crew Cab · Best built at 4.5 tonnes',
      // Was "2 horses" and, on the model page, 1,200kg. Both wrong (Sam,
      // 17 Nov 2026): at 3.5t the crew cab leaves minimal payload.
      description: 'Up to 7 seats. At 3.5 tonnes the crew cab leaves minimal payload, so for horses and a full crew we recommend the Progeny 45.',
      price: gbp(bodyPriceGBP('progeny-35')),
      priceNote: 'body build only · exc. VAT',
      images: ['/models/progeny-35/02.webp', '/models/progeny-35/03.webp', '/models/progeny-35/01.webp'],
      features: [
        { label: 'Seating', value: 'Up to 7 seats' },
        { label: 'Crew Cab', value: '2-3 front + up to 4 rear' },
        { label: 'Payload', value: 'Minimal at 3.5t' },
        { label: 'Warranty', value: '2 years' }
      ],
      deliveryTime: BUILD_TIME,
      warranty: '2 Year Build Warranty'
    }
  ]

  return (
    <main>
      <Schema schema={[websiteSchema, organizationSchema, localBusinessSchema]} />

      <HeroAdvanced
        // The page's only <h1>. "Horsebox builders" is the trade people search
        // for before they know a maker's name.
        title="British Horsebox Builders"
        subtitle="J Taylor Horseboxes, formerly KPH. Built to order in Great Dunham, Norfolk."
        description={`3.5, 4.5, 7.2 and 7.5 tonne horseboxes, built in our own workshop. From ${FROM_PRICE} + VAT for the body build.`}
        primaryCTA={{
          text: "See the horseboxes",
          href: "/models"
        }}
        // The workshop is the one thing an importer or reseller cannot
        // offer, so it gets the second button. "Get a Quote" is in the
        // header on every page.
        secondaryCTA={{
          text: "Visit the workshop",
          href: "#workshop"
        }}
        media={[
          { type: 'image', src: '/models/professional-35/02.webp', alt: modelImageAlt('professional-35', '02.webp', 'Professional 35') },
          { type: 'image', src: '/models/principle-35/01.webp', alt: modelImageAlt('principle-35', '01.webp', 'Principle 35') },
          { type: 'image', src: '/models/progeny-35/02.webp', alt: modelImageAlt('progeny-35', '02.webp', 'Progeny 35') }
        ]}
        overlay="gradient"
        height="full"
        parallax
      />

      {/* Trust Indicators */}
      <TrustIndicators />

      {/* How a JTH is built */}
      <section className="py-20 bg-paper" aria-labelledby="build-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 id="build-heading" className="text-fluid-4xl font-light text-slate-900 mb-4">
              How we build a horsebox
            </h2>
            <p className="text-fluid-lg text-slate-700 max-w-3xl mx-auto">
              Safety equipment, materials and layout are decided in our own workshop, and listed for every model.
            </p>
          </motion.div>

          <div className="bento-grid">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="bento-item-large rounded-2xl text-white relative overflow-hidden shadow-lg"
            >
              <Image
                src="/home/safety-first.webp"
                alt="Lit horse area inside a JTH horsebox, with aluminium partition and padded breast bar"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/70 to-slate-900/30" />
              <div className="relative z-10 p-8">
                <h3 className="text-2xl font-semibold mb-4">Safety first</h3>
                <ul className="space-y-2 text-white/90">
                  {safetyFeatures.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check className="w-5 h-5 mt-0.5 flex-shrink-0 text-amber-400" aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-sm text-white/85">
                  Equipment varies by model. See it listed, model by model, on our{' '}
                  <Link href="/3-5-tonne-horseboxes" className="underline underline-offset-4 hover:text-white">3.5 tonne</Link>
                  ,{' '}
                  <Link href="/4-5-tonne-horseboxes" className="underline underline-offset-4 hover:text-white">4.5 tonne</Link>
                  {' '}and{' '}
                  <Link href="/7-5-tonne-horseboxes" className="underline underline-offset-4 hover:text-white">7.2 and 7.5 tonne</Link>
                  {' '}pages.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="rounded-2xl text-white relative overflow-hidden min-h-[200px]"
            >
              <Image
                src="/home/premium-materials.webp"
                alt="Aluminium-framed partition doors with JTH-branded tie ring plates"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/60 to-slate-900/20" />
              <div className="relative z-10 p-8 h-full flex flex-col justify-end">
                {/* Was "Advanced GRP construction with aerospace-grade
                    materials": Wording sheet row 42, never evidenced. */}
                <h3 className="text-xl font-semibold mb-2">Built to last</h3>
                <p className="text-sm text-white/90">GRP bodywork on carbon fibre floors, with a build warranty of up to 24 months</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl text-white relative overflow-hidden min-h-[200px]"
            >
              <Image
                src="/home/customisable.webp"
                alt="Bespoke groom's area with wood-effect cabinets and a quilted pink and brown bench seat"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/40 to-transparent" />
              <div className="relative z-10 p-8 h-full flex flex-col justify-end">
                <h3 className="text-xl font-semibold mb-2">Built to order</h3>
                <p className="text-sm text-white/90">Every horsebox is built to your specification</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="bento-item-wide rounded-2xl text-white relative overflow-hidden min-h-[200px]"
            >
              <Image
                src="/kph-heritage.webp"
                alt="Aeos Freedom 45 horsebox in silver with the side ramp lowered and the lockers open"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/40 to-transparent" />
              <div className="relative z-10 p-8 h-full flex flex-col justify-end">
                <h3 className="text-xl font-semibold mb-2">Formerly KPH</h3>
                <p className="text-sm text-white/90">Kevin Parker&apos;s designs, built by the business he owned, now run by James Taylor</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Dissolve Gallery Showcase */}
      <section id="gallery" className="py-20 bg-white" aria-labelledby="gallery-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 id="gallery-heading" className="text-fluid-4xl font-light text-slate-900 mb-4">
              Built in Norfolk
            </h2>
            <p className="text-fluid-lg text-slate-700 max-w-3xl mx-auto">
              Every JTH horsebox is built by hand at our Norfolk workshop. See the quality and attention to detail that goes into each build.
            </p>
          </motion.div>

          <DissolveGallery
            images={galleryImages}
            autoPlay={true}
            autoPlayInterval={5000}
            showThumbnails={true}
            enableZoom={true}
            enableFullscreen={true}
            enableHotspots={true}
            transitionType="dissolve"
            className="shadow-2xl rounded-2xl overflow-hidden"
          />
        </div>
      </section>

      {/* Aeos — the flagship range, set above the 3.5t range that follows */}
      <section className="bg-ink py-20 md:py-28" aria-labelledby="aeos-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <p className="text-sm uppercase tracking-[0.2em] text-brass">
              The flagship range
            </p>
            <h2 id="aeos-heading" className="font-display text-4xl md:text-5xl text-white mt-3 leading-[1.1]">
              Aeos
            </h2>
            <div className="w-24 h-px bg-brass/50 mx-auto my-7"></div>
            <p className="text-lg text-slate-300 max-w-2xl mx-auto font-light leading-relaxed">
              Kevin Parker&apos;s designs from KPH, the business that became JTH in 2025. Horseboxes at
              4.5 and 7.2 tonnes, for riders who are away for nights at a time.
            </p>
          </motion.div>

          <div className="grid gap-8 md:grid-cols-3">
            {aeosModels.map((model, index) => (
              <motion.div
                key={model.slug}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Link href={`/models/${model.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                    <Image
                      src={model.image}
                      alt={model.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
                  </div>
                  <h3 className="font-display text-2xl text-white mt-5 group-hover:text-brass transition-colors">
                    {model.name}
                  </h3>
                  <p className="mt-2 text-slate-300 leading-relaxed">{model.line}</p>
                  <p className="mt-3 text-sm text-slate-400">Price on application</p>
                </Link>
              </motion.div>
            ))}
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-center">
            <Link href="/models" className="btn-on-dark-outline">
              Explore the Aeos range
            </Link>
            <Link href="/4-5-tonne-horseboxes" className="font-medium text-white underline underline-offset-4 hover:text-brass-light">
              Compare every 4.5 tonne horsebox
            </Link>
          </div>
        </div>
      </section>

      {/* Product Showcase */}
      <section className="py-20 bg-paper" aria-labelledby="range35-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
              The 3.5 tonne range
            </p>
            <h2 id="range35-heading" className="font-display text-4xl md:text-5xl text-ink mt-3 leading-[1.1]">
              Professional, Principle and Progeny
            </h2>
            <div className="w-24 h-px bg-line mx-auto my-7"></div>
            <p className="text-fluid-lg text-slate-700 max-w-2xl mx-auto font-light">
              Driven on a standard car licence, whenever you passed your test.
            </p>
          </motion.div>

          <ProductShowcase
            products={products}
            layout="featured"
            showFilters={false}
          />

          <p className="mt-12 text-center text-slate-700">
            Not sure 3.5 tonnes will carry what you need?{' '}
            <Link href="/3-5-tonne-horseboxes" className="font-medium text-blue-700 underline underline-offset-4 hover:text-blue-800">
              How much a 3.5 tonne horsebox really carries
            </Link>
            {' '}and{' '}
            <Link href="/4-5-tonne-horseboxes" className="font-medium text-blue-700 underline underline-offset-4 hover:text-blue-800">
              when a 4.5 tonne horsebox is the safer choice
            </Link>
            .
          </p>
        </div>
      </section>

      {/* Who we are. One short statement in place of two blocks of prose
          ("Welcome to J Taylor Horseboxes", "Why Choose JTH 3.5t
          Horseboxes") that were written for a crawler and read like it. The
          brand document asks for exactly this cut, and for dropping the
          "we lead through innovation" claim. */}
      <section className="bg-ink py-20 md:py-28" aria-labelledby="builders-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
            <div>
              <p className="mb-5 flex items-center gap-3 text-sm text-slate-400">
                <span className="block h-px w-8 bg-brass" />
                Great Dunham, Norfolk
              </p>
              <h2 id="builders-heading" className="font-display text-3xl md:text-5xl text-white leading-[1.1]">
                Horsebox builders, in one Norfolk workshop
              </h2>
              <p className="mt-8 text-lg text-slate-300 leading-relaxed">
                J Taylor Horseboxes builds 3.5, 4.5, 7.2 and 7.5 tonne horseboxes to order. Every one is built by
                our own team, in our own workshop in Great Dunham.
              </p>
              <p className="mt-5 text-lg text-slate-300 leading-relaxed">
                The business was Kevin Parker Horseboxes (KPH) until 2025, when James Taylor took it over and gave
                it his name. Kevin&apos;s designs are still built here, beside our own.
              </p>
              <p className="mt-5 text-lg text-slate-300 leading-relaxed">
                We&apos;re a family-run team, and several of us compete and keep horses ourselves.
              </p>
              <Link href="/about" className="mt-8 inline-flex items-center font-medium text-white underline underline-offset-4 hover:text-brass-light">
                Meet the team
              </Link>
            </div>

            <ul className="grid gap-4 self-center">
              {builderLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="group block glass-dark rounded-2xl p-6 transition-colors hover:bg-white/10">
                    <span className="flex items-center justify-between gap-4">
                      <span className="text-lg font-semibold text-white">{link.label}</span>
                      <ArrowRight className="h-5 w-5 flex-shrink-0 text-brass-light transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                    <span className="mt-2 block text-slate-300 leading-relaxed">{link.line}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* The workshop */}
      <section id="workshop" className="bg-paper py-20 scroll-mt-24" aria-labelledby="workshop-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
            <div>
              <h2 id="workshop-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
                Come and see one being built
              </h2>
              <p className="mt-6 text-lg text-slate-700 leading-relaxed">
                Every JTH horsebox is built by our own team, here in Norfolk. Come and visit the workshop and see
                the quality of our builds for yourself, as each horsebox takes shape.
              </p>
              <Link href="/contact" className="mt-8 inline-flex items-center justify-center bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800">
                Arrange a visit
              </Link>
            </div>
            <dl className="self-start border border-line bg-white">
              <div className="border-b border-line p-6">
                <dt className="text-sm text-slate-600">Where</dt>
                <dd className="mt-1 text-lg text-ink">
                  <address className="not-italic">{WORKSHOP_ADDRESS_LINE}</address>
                </dd>
              </div>
              <div className="border-b border-line p-6">
                <dt className="text-sm text-slate-600">Open</dt>
                {WORKSHOP_HOURS.map((h) => (
                  <dd key={h.days} className="mt-1 text-lg text-ink">
                    {h.days}, {h.times}
                  </dd>
                ))}
              </div>
              <div className="border-b border-line p-6">
                <dt className="text-sm text-slate-600">Call</dt>
                <dd className="mt-1 text-lg">
                  <a href="tel:01603552109" className="font-semibold text-blue-700 hover:text-blue-800">
                    <Phone className="inline w-4 h-4 mr-1" aria-hidden="true" />01603 552109
                  </a>
                </dd>
              </div>
              <div className="p-6">
                <dt className="text-sm text-slate-600">Delivery</dt>
                <dd className="mt-1 text-slate-700 leading-relaxed">
                  Throughout the UK and Ireland, with a full handover and demonstration.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="gradient-premium py-20 md:py-32 relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="font-display text-3xl md:text-4xl text-white mb-8 tracking-wide leading-[1.1]">
            Talk to the people who build them
          </h2>
          <div className="w-24 h-px bg-brass-light mx-auto mb-10"></div>
          <p className="text-lg text-white/90 mb-12 max-w-3xl mx-auto font-light leading-relaxed">
            Tell us what you carry and we&apos;ll tell you which horsebox will do it.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <Link href="/contact" className="btn-on-dark">
              Get a Quote
            </Link>
            <Link href="/models" className="btn-on-dark-outline">
              Browse All Models
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}

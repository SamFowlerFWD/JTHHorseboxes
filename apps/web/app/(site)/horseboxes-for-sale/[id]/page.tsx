export const runtime = 'edge'

import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, Check, Mail, Phone, Truck } from 'lucide-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getStockById } from '@/lib/stock/kv'
import { regionOf, vatNote } from '@/lib/stock/types'
import { conditionLabel, formatMileage, formatStockPrice } from '@/lib/stock/format'
import { UK_ORIGIN } from '@/lib/regions'
import Schema, { generateBreadcrumbSchema } from '@/components/Schema'

type Props = {
  params: Promise<{ id: string }>
}

/** A UK listing, or null: Irish stock lives at /ireland/in-stock. */
async function getUkListing(id: string) {
  const listing = await getStockById(id)
  return listing && regionOf(listing) === 'GB' ? listing : null
}

/** "Used Professional 35 2021", or without the condition on older listings. */
function listingName(listing: { condition?: 'new' | 'used'; model: string; year: number }) {
  const condition = conditionLabel(listing)
  return `${condition ? `${condition} ` : ''}${listing.model} ${listing.year}`
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const listing = await getUkListing(id)

  // A listing that has sold and been removed is a 404; see app/not-found.tsx.
  if (!listing) notFound()

  // A listing saved with no price leaves the price out of the title.
  const price = listing.price > 0 ? ` - ${formatStockPrice(listing)}` : ''
  const url = `${UK_ORIGIN}/horseboxes-for-sale/${id}`
  const mileage = listing.mileage > 0 ? ` ${formatMileage(listing)}.` : ''

  return {
    title: { absolute: `${listingName(listing)} For Sale${price} | JTH Horseboxes` },
    description: `${listingName(listing)} in ${listing.color}.${mileage} ${listing.description}`,
    openGraph: {
      title: `${listingName(listing)} For Sale${price} | JTH`,
      description: listing.description,
      images: listing.images.length > 0 ? [listing.images[listing.primaryImage || 0] || listing.images[0]] : [],
      type: 'website',
      locale: 'en_GB',
      siteName: 'J Taylor Horseboxes',
      url,
    },
    alternates: {
      canonical: url,
    },
  }
}

export default async function HorseboxForSaleDetailPage({ params }: Props) {
  const { id } = await params
  const listing = await getUkListing(id)

  if (!listing) {
    notFound()
  }

  const url = `${UK_ORIGIN}/horseboxes-for-sale/${id}`
  const name = listingName(listing)
  const condition = conditionLabel(listing)
  const hasImages = listing.images && listing.images.length > 0
  const primaryIdx = listing.images[listing.primaryImage || 0] ? listing.primaryImage || 0 : 0
  const otherImages = listing.images.filter((_, i) => i !== primaryIdx)

  const breadcrumbs = [
    { name: 'Home', url: UK_ORIGIN },
    { name: 'Horseboxes For Sale', url: `${UK_ORIGIN}/horseboxes-for-sale` },
    { name, url },
  ]

  // No price, no product data: a Product needs an offer, and an offer needs
  // a real price.
  const productSchema = listing.price > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description: listing.description,
    ...(hasImages && { image: listing.images.map((img) => new URL(img, UK_ORIGIN).toString()) }),
    offers: {
      '@type': 'Offer',
      price: listing.price,
      priceCurrency: 'GBP',
      availability: listing.status === 'available'
        ? 'https://schema.org/InStock'
        : 'https://schema.org/SoldOut',
      ...(listing.condition && {
        itemCondition: listing.condition === 'new'
          ? 'https://schema.org/NewCondition'
          : 'https://schema.org/UsedCondition',
      }),
      url,
    },
  } : null

  const specs: { label: string; value: string }[] = [
    { label: 'Model', value: listing.model },
    ...(condition ? [{ label: 'Condition', value: condition }] : []),
    { label: 'Year', value: String(listing.year) },
    { label: 'Colour', value: listing.color },
    { label: 'Mileage', value: formatMileage(listing) },
  ]

  return (
    <>
    <Schema schema={[generateBreadcrumbSchema(breadcrumbs), ...(productSchema ? [productSchema] : [])]} />
    <main>
      <div className="bg-slate-50 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <Link
            href="/horseboxes-for-sale"
            className="inline-flex items-center text-sm text-slate-600 hover:text-blue-700 transition-colors font-medium"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            All horseboxes for sale
          </Link>
        </div>
      </div>

      <section className="py-12 bg-paper">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2">
            {/* Photos */}
            <div>
              {hasImages ? (
                <div className="space-y-4">
                  <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                    <Image
                      src={listing.images[primaryIdx]}
                      alt={`${name} horsebox in ${listing.color}`}
                      fill
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className="object-cover"
                      priority
                      unoptimized
                    />
                    {(condition || listing.status === 'reserved') && (
                      <div className="absolute top-4 left-4 flex gap-2">
                        {condition && (
                          <span
                            className={`inline-flex items-center px-3 py-1 text-sm font-semibold ${
                              listing.condition === 'new' ? 'bg-blue-700 text-white' : 'bg-slate-900 text-white'
                            }`}
                          >
                            {condition}
                          </span>
                        )}
                        {listing.status === 'reserved' && (
                          <span className="inline-flex items-center px-3 py-1 text-sm font-semibold bg-amber-500 text-white">
                            Reserved
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Four across on phones too. globals.css drops every
                      grid-cols-N grid to one column under 640px, which made
                      each thumbnail full width. */}
                  {otherImages.length > 0 && (
                    <div className="grid [grid-template-columns:repeat(4,minmax(0,1fr))] gap-2">
                      {otherImages.map((img, i) => (
                        <a
                          key={img}
                          href={img}
                          target="_blank"
                          rel="noopener"
                          className="relative aspect-square overflow-hidden bg-slate-100 block"
                        >
                          <Image
                            src={img}
                            alt={`${name} - photo ${i + 2}`}
                            fill
                            sizes="(min-width: 1024px) 12vw, 25vw"
                            className="object-cover hover:scale-105 transition-transform duration-300"
                            unoptimized
                          />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="aspect-[4/3] bg-slate-200 flex items-center justify-center">
                  <Truck className="w-24 h-24 text-slate-400" />
                </div>
              )}
            </div>

            {/* Details */}
            <div>
              <div className="mb-6">
                <h1 className="font-display text-3xl md:text-4xl text-ink mb-2 leading-[1.1]">
                  {condition ? `${condition} ` : ''}{listing.model}
                </h1>
                <p className="text-lg text-slate-500">
                  {listing.color} &middot; {listing.year}
                  {listing.mileage > 0 && <> &middot; {formatMileage(listing)}</>}
                </p>
              </div>

              <div className="w-full h-px bg-line mb-6" />

              <div className="mb-8">
                <span className="font-display text-4xl text-ink leading-[1.1] tabular-nums">
                  {formatStockPrice(listing)}
                </span>
                {listing.price > 0 && (
                  <p className="text-sm text-slate-500 mt-1">{vatNote(listing)}</p>
                )}
              </div>

              <div className="mb-8">
                <h2 className="text-lg font-semibold text-slate-900 mb-3">Description</h2>
                <p className="text-slate-600 leading-relaxed whitespace-pre-line">{listing.description}</p>
              </div>

              <div className="mb-8">
                <h2 className="text-lg font-semibold text-slate-900 mb-3">Details</h2>
                <dl className="grid [grid-template-columns:repeat(2,minmax(0,1fr))] gap-3 sm:gap-4">
                  {specs.map((s) => (
                    <div key={s.label} className="bg-slate-50 p-4">
                      <dt className="text-sm text-slate-500">{s.label}</dt>
                      <dd className="text-slate-900 font-medium">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {listing.features && listing.features.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-lg font-semibold text-slate-900 mb-3">Features</h2>
                  <ul className="space-y-3">
                    {listing.features.map((feature) => (
                      <li key={feature} className="flex items-center text-sm text-slate-600">
                        <Check className="w-4 h-4 text-blue-700 mr-3 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href="tel:+441603552109"
                  className="flex-1 inline-flex items-center justify-center bg-blue-700 px-6 py-4 text-white font-semibold hover:bg-blue-800 transition-all duration-300"
                >
                  <Phone className="mr-2 w-5 h-5" />
                  Call 01603 552109
                </a>
                <a
                  href={`mailto:sales@jthltd.co.uk?subject=${encodeURIComponent(`${name} (${listing.color}) for sale`)}`}
                  className="flex-1 inline-flex items-center justify-center ring-1 ring-inset ring-blue-800/35 px-6 py-4 text-blue-700 font-semibold hover:bg-blue-50 transition-colors"
                >
                  <Mail className="mr-2 w-5 h-5" />
                  Email about this one
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-blue-900 py-16 relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="font-display text-3xl md:text-4xl text-white mb-6 leading-[1.1]">
            Interested in This Horsebox?
          </h2>
          <p className="text-lg text-blue-100 max-w-3xl mx-auto mb-10">
            Call us to ask about it or arrange a viewing at our workshop in Great Dunham, Norfolk.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/book-a-visit" className="btn-on-dark">
              Book a viewing
            </Link>
            <Link href="/horseboxes-for-sale" className="btn-on-dark-outline">
              See all stock
            </Link>
          </div>
        </div>
      </section>
    </main>
    </>
  )
}

import Link from 'next/link'
import Image from 'next/image'
import { Phone, Truck } from 'lucide-react'
import type { Metadata } from 'next'
import { getAllStock } from '@/lib/stock/kv'
import { vatNote, type StockListing } from '@/lib/stock/types'
import { conditionLabel, formatMileage, formatStockPrice } from '@/lib/stock/format'
import { UK_ORIGIN } from '@/lib/regions'
import HeroAdvanced from '@/components/HeroAdvanced'
import Schema, { generateBreadcrumbSchema } from '@/components/Schema'

export const runtime = 'edge'

/**
 * UK stock: new and used horseboxes JTH has ready to sell, priced in pounds.
 * Listings are added in /admin/stock with the site set to "UK". The Irish
 * equivalent is /ireland/in-stock; neither shows the other's listings.
 */

const PAGE_URL = `${UK_ORIGIN}/horseboxes-for-sale`
const TITLE = 'Horseboxes For Sale: New and Used | JTH Horseboxes'
const DESCRIPTION =
  'New and used horseboxes for sale now from JTH, horsebox builders in Great Dunham, Norfolk. Photos, mileage and prices in pounds for every horsebox we have ready to sell.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: PAGE_URL,
    images: ['/gallery/principle-01.webp'],
    type: 'website',
    locale: 'en_GB',
    siteName: 'J Taylor Horseboxes',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/gallery/principle-01.webp'],
  },
  // Stated outright, and the same for the ?condition= filters, so the
  // filtered views are not indexed as pages of their own.
  alternates: {
    canonical: PAGE_URL,
  },
}

type Filter = 'all' | 'new' | 'used'

type Props = {
  searchParams: Promise<{ condition?: string }>
}

function StockCard({ listing }: { listing: StockListing }) {
  const hasImage = listing.images && listing.images.length > 0
  const condition = conditionLabel(listing)

  return (
    <Link
      href={`/horseboxes-for-sale/${listing.id}`}
      className="group bg-white overflow-hidden border border-line shadow-sm hover:shadow-md transition-all duration-500"
    >
      <div className="relative h-64">
        {hasImage ? (
          <Image
            src={listing.images[listing.primaryImage || 0] || listing.images[0]}
            alt={`${condition ? `${condition} ` : ''}${listing.model} horsebox in ${listing.color}`}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            unoptimized
          />
        ) : (
          <div className="absolute inset-0 bg-slate-200 flex items-center justify-center">
            <Truck className="w-16 h-16 text-slate-400" />
          </div>
        )}
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(13,31,45,0.35),transparent_45%)] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        {condition && (
          <div className="absolute top-4 left-4 z-10">
            <span
              className={`inline-flex items-center px-3 py-1 text-sm font-semibold ${
                listing.condition === 'new' ? 'bg-blue-700 text-white' : 'bg-slate-900 text-white'
              }`}
            >
              {condition}
            </span>
          </div>
        )}
      </div>

      <div className="p-6 bg-paper">
        <div className="flex justify-between items-start gap-4 mb-4">
          <div>
            <h3 className="text-xl font-semibold text-slate-900">{listing.model}</h3>
            <p className="text-sm text-slate-500">
              {listing.color} &middot; {listing.year}
            </p>
          </div>
          <div className="text-right">
            <span
              className={`font-bold text-slate-900 tabular-nums ${listing.price > 0 ? 'text-2xl' : 'text-sm whitespace-nowrap'}`}
            >
              {formatStockPrice(listing)}
            </span>
            {listing.price > 0 && <p className="text-xs text-slate-500">{vatNote(listing)}</p>}
          </div>
        </div>

        <div className="w-full h-px bg-line mb-4" />

        <div className="flex items-center justify-between text-sm text-slate-600">
          <span>{listing.mileage > 0 ? formatMileage(listing) : ''}</span>
          <span className="inline-flex items-center text-blue-700 font-medium group-hover:translate-x-1 transition-transform">
            View details
          </span>
        </div>
      </div>
    </Link>
  )
}

export default async function HorseboxesForSalePage({ searchParams }: Props) {
  const { condition } = await searchParams
  const filter: Filter = condition === 'new' || condition === 'used' ? condition : 'all'

  const allListings = await getAllStock('available', 'GB')
  const counts = {
    all: allListings.length,
    new: allListings.filter((l) => l.condition === 'new').length,
    used: allListings.filter((l) => l.condition === 'used').length,
  }
  const listings = filter === 'all' ? allListings : allListings.filter((l) => l.condition === filter)
  // Only worth offering a choice when there is one to make.
  const showFilters = counts.new > 0 && counts.used > 0

  const breadcrumbs = [
    { name: 'Home', url: UK_ORIGIN },
    { name: 'Horseboxes For Sale', url: PAGE_URL },
  ]

  // Always describes the whole stock list, whichever filter is showing.
  const itemListSchema = allListings.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Horseboxes For Sale - JTH',
    numberOfItems: allListings.length,
    itemListElement: allListings.map((listing, i) => {
      const url = `${PAGE_URL}/${listing.id}`
      const name = `${conditionLabel(listing) ? `${conditionLabel(listing)} ` : ''}${listing.model} - ${listing.year}`
      return {
        '@type': 'ListItem',
        position: i + 1,
        // A listing with no price is named and linked, and nothing more: a
        // Product needs an offer, and an offer needs a real price.
        ...(listing.price > 0
          ? {
              item: {
                '@type': 'Product',
                name,
                description: listing.description,
                offers: {
                  '@type': 'Offer',
                  price: listing.price,
                  priceCurrency: 'GBP',
                  // These are real horseboxes in stock, unlike the models,
                  // which are built to order and say BackOrder.
                  availability: 'https://schema.org/InStock',
                  ...(listing.condition && {
                    itemCondition: listing.condition === 'new'
                      ? 'https://schema.org/NewCondition'
                      : 'https://schema.org/UsedCondition',
                  }),
                },
                url,
              },
            }
          : { name, url }),
      }
    }),
  } : null

  const filterLinks: { key: Filter; label: string; href: string }[] = [
    { key: 'all', label: `All (${counts.all})`, href: '/horseboxes-for-sale#stock' },
    { key: 'new', label: `New (${counts.new})`, href: '/horseboxes-for-sale?condition=new#stock' },
    { key: 'used', label: `Used (${counts.used})`, href: '/horseboxes-for-sale?condition=used#stock' },
  ]

  return (
    <>
    <Schema schema={[generateBreadcrumbSchema(breadcrumbs), ...(itemListSchema ? [itemListSchema] : [])]} />
    <main>
      <HeroAdvanced
        title="Horseboxes For Sale"
        subtitle="New and used, ready now"
        description="Every horsebox we have ready to sell today. If the right one isn't here, we can build it in our Norfolk workshop."
        primaryCTA={{
          text: 'See what we have',
          href: '#stock',
        }}
        secondaryCTA={{
          text: 'Get a Quote',
          href: '/contact',
        }}
        media={[
          {
            type: 'image',
            src: '/gallery/principle-01.webp',
            alt: 'JTH Principle 35 horsebox',
          },
        ]}
        overlay="gradient"
        height="medium"
        parallax
      />

      <section id="stock" className="py-20 bg-paper scroll-mt-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-5xl text-ink mb-6 leading-[1.1]">
              Current Stock
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              New and used horseboxes for sale now. Prices in pounds. Call us to arrange a viewing.
            </p>
          </div>

          {showFilters && (
            <nav aria-label="Filter by condition" className="flex flex-wrap justify-center gap-2 mb-10">
              {filterLinks.map((f) => (
                <Link
                  key={f.key}
                  href={f.href}
                  aria-current={filter === f.key ? 'page' : undefined}
                  className={`px-4 py-2 text-sm font-medium border transition-colors ${
                    filter === f.key
                      ? 'bg-blue-700 border-blue-700 text-white'
                      : 'bg-white border-line text-slate-700 hover:border-blue-700 hover:text-blue-700'
                  }`}
                >
                  {f.label}
                </Link>
              ))}
            </nav>
          )}

          {listings.length > 0 ? (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {listings.map((listing) => (
                <StockCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 px-6 bg-white shadow-lg">
              <Truck className="w-16 h-16 text-slate-300 mx-auto mb-6" />
              <h3 className="text-2xl font-semibold text-slate-900 mb-4">
                {filter === 'all'
                  ? 'Nothing for sale right now'
                  : `No ${filter} horseboxes for sale right now`}
              </h3>
              <p className="text-lg text-slate-600 max-w-xl mx-auto mb-8">
                Stock changes often, so call us to hear what&apos;s coming in. Or have one built to
                your own specification.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/models"
                  className="inline-flex items-center px-8 py-4 bg-blue-700 text-white font-semibold hover:bg-blue-800 transition-all duration-300"
                >
                  See our models
                </Link>
                <a
                  href="tel:+441603552109"
                  className="inline-flex items-center px-8 py-4 ring-1 ring-inset ring-blue-800/35 text-blue-700 font-semibold hover:bg-blue-50 transition-colors"
                >
                  <Phone className="mr-2 w-5 h-5" />
                  01603 552109
                </a>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="bg-blue-900 py-16 relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="font-display text-3xl md:text-4xl text-white mb-6 leading-[1.1]">
            Want One Built For You?
          </h2>
          <p className="text-lg text-blue-100 max-w-3xl mx-auto mb-10">
            We build every horsebox to order in our own workshop. See our{' '}
            <Link href="/3-5-tonne-horseboxes" className="underline underline-offset-4 hover:text-white">
              3.5 tonne
            </Link>{' '}
            and{' '}
            <Link href="/4-5-tonne-horseboxes" className="underline underline-offset-4 hover:text-white">
              4.5 tonne
            </Link>{' '}
            horseboxes, or tell us what you need.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/contact" className="btn-on-dark">
              Get a Quote
            </Link>
            <a href="tel:+441603552109" className="btn-on-dark-outline">
              <Phone className="mr-2 w-5 h-5" />
              Call 01603 552109
            </a>
          </div>
        </div>
      </section>
    </main>
    </>
  )
}

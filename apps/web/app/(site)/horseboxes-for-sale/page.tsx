import Link from 'next/link'
import Image from 'next/image'
import { Phone, Truck } from 'lucide-react'
import type { Metadata } from 'next'
import { getAllStock } from '@/lib/stock/kv'
import { vatNote, type StockListing } from '@/lib/stock/types'
import { conditionLabel, formatMileage, formatStockPrice } from '@/lib/stock/format'
import { UK_ORIGIN } from '@/lib/regions'
import { loadRange, formatGBP, type RangeModel, type WeightClass } from '@/lib/range'
import HeroAdvanced from '@/components/HeroAdvanced'
import Schema, { generateBreadcrumbSchema } from '@/components/Schema'

export const runtime = 'edge'

/**
 * The UK "for sale" page. Most horsebox searches say "for sale" (DataForSEO,
 * 15 Dec 2026), and they go to sites that list something to buy. So the
 * page has two parts:
 *
 *  1. Stock: horseboxes JTH has ready to sell, added in /admin/stock with
 *     the site set to "UK". Shown first, and only when there is some. The
 *     Irish equivalent is /ireland/in-stock; neither shows the other's.
 *  2. Every model that can be ordered, by weight, with its from-price, from
 *     the same data as the range and model pages (lib/range.ts). These are
 *     built to order: no InStock here, and no Product markup, which the
 *     model pages already carry.
 *
 * So the page is never empty, and never claims stock that isn't there.
 */

const PAGE_URL = `${UK_ORIGIN}/horseboxes-for-sale`
const SHARE_IMAGE = '/gallery/principle-01.webp'

const CLASSES: { weights: WeightClass[]; heading: string; href: string; linkText: string }[] = [
  { weights: ['35'], heading: '3.5 tonne horseboxes', href: '/3-5-tonne-horseboxes', linkText: 'More on our 3.5 tonne horseboxes' },
  { weights: ['45'], heading: '4.5 tonne horseboxes', href: '/4-5-tonne-horseboxes', linkText: 'More on our 4.5 tonne horseboxes' },
  { weights: ['72', '75'], heading: '7.2 and 7.5 tonne horse lorries', href: '/7-5-tonne-horseboxes', linkText: 'More on our 7.2 and 7.5 tonne horse lorries' },
]

/** Cheapest first; models sold on application last. */
function byPrice(a: RangeModel, b: RangeModel) {
  return (a.priceGBP ?? Infinity) - (b.priceGBP ?? Infinity)
}

function lowestPrice(): number | null {
  const prices = CLASSES.flatMap((c) => c.weights.flatMap(loadRange))
    .map((m) => m.priceGBP)
    .filter((p): p is number => p != null && p > 0)
  return prices.length > 0 ? Math.min(...prices) : null
}

export async function generateMetadata(): Promise<Metadata> {
  const stock = await getAllStock('available', 'GB')
  const hasUsed = stock.some((l) => l.condition === 'used')
  const from = lowestPrice()
  // "Used" only while there is a used horsebox to sell.
  const title = hasUsed
    ? 'Horseboxes For Sale: New and Used | JTH'
    : 'New Horseboxes For Sale | 3.5t, 4.5t and 7.5t | JTH'
  const description =
    `New horseboxes and horse lorries for sale, built to order in Norfolk, 3.5 to 7.5 tonnes` +
    (from ? `, from ${formatGBP(from)} + VAT for the body build.` : '.') +
    (stock.length > 0 ? ' Plus any ready to sell now.' : '')

  return {
    title: { absolute: title },
    description,
    openGraph: {
      title,
      description,
      url: PAGE_URL,
      images: [SHARE_IMAGE],
      type: 'website',
      locale: 'en_GB',
      siteName: 'J Taylor Horseboxes',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [SHARE_IMAGE],
    },
    // Stated outright, and the same for the ?condition= filters, so the
    // filtered views are not indexed as pages of their own.
    alternates: {
      canonical: PAGE_URL,
    },
  }
}

/** A model to order: photo, from-price, payload and licence, and a link. */
function ModelCard({ model }: { model: RangeModel }) {
  return (
    <Link
      href={`/models/${model.slug}`}
      className="group flex flex-col border border-line bg-white shadow-sm transition-shadow duration-300 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-paper">
        {model.image ? (
          <Image
            src={model.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-sm text-slate-500">Photography in preparation</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-baseline justify-between gap-4">
          <h4 className="font-display text-2xl leading-tight text-ink group-hover:text-blue-700">{model.name}</h4>
          <p className="shrink-0 text-right">
            {model.priceGBP ? (
              <>
                <span className="mr-1 text-sm text-slate-600">From</span>
                <span className="text-xl tabular-nums text-ink">{formatGBP(model.priceGBP)}</span>
              </>
            ) : (
              <span className="text-sm text-slate-600">Price on application</span>
            )}
          </p>
        </div>
        {model.priceGBP ? <p className="mt-1 text-right text-xs text-slate-600">body build only · exc. VAT</p> : null}
        <dl className="mt-4 border-t border-line text-sm">
          <div className="flex items-baseline justify-between gap-6 border-b border-line py-2">
            <dt className="text-slate-600">Payload</dt>
            <dd className="text-right font-medium text-ink">{model.payloadText || 'See model page'}</dd>
          </div>
          {model.licence && (
            <div className="flex items-baseline justify-between gap-6 border-b border-line py-2">
              <dt className="text-slate-600">Licence</dt>
              <dd className="text-right text-ink">{model.licence}</dd>
            </div>
          )}
        </dl>
        <span className="mt-auto pt-5 font-medium text-blue-700 group-hover:underline">
          Specification and photos
        </span>
      </div>
    </Link>
  )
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

  const hasStock = allListings.length > 0
  const classes = CLASSES.map((c) => ({ ...c, models: c.weights.flatMap(loadRange).sort(byPrice) })).filter(
    (c) => c.models.length > 0
  )

  return (
    <>
    <Schema schema={[generateBreadcrumbSchema(breadcrumbs), ...(itemListSchema ? [itemListSchema] : [])]} />
    <main>
      <HeroAdvanced
        title="Horseboxes For Sale"
        subtitle={hasStock ? 'Ready now, or built to order' : 'Built to order in Norfolk'}
        description={
          hasStock
            ? 'Horseboxes we have ready to sell, and every model we build to order in our own workshop in Great Dunham, Norfolk.'
            : 'New horseboxes from 3.5 to 7.5 tonnes, built to order in our own workshop in Great Dunham, Norfolk.'
        }
        primaryCTA={{
          text: hasStock ? 'See what we have' : 'See the horseboxes',
          href: hasStock ? '#stock' : '#built-to-order',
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

      {hasStock && (
      <section id="stock" className="py-20 bg-paper scroll-mt-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-5xl text-ink mb-6 leading-[1.1]">
              Ready to sell now
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Horseboxes we have in stock. Call us to arrange a viewing at our Norfolk workshop.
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
            // Only reachable by a ?condition= link when that kind has sold.
            <p className="text-center text-lg text-slate-600">
              No {filter} horseboxes for sale right now.{' '}
              <Link href="/horseboxes-for-sale#stock" className="text-blue-700 underline underline-offset-4">
                See all our stock
              </Link>
            </p>
          )}
        </div>
      </section>
      )}

      <section id="built-to-order" className="py-20 bg-white scroll-mt-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl md:text-5xl text-ink mb-6 leading-[1.1]">
              New horseboxes, built to order
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Every model we build, from 3.5 to 7.5 tonnes. Each one is built for you by our own team in
              Great Dunham, Norfolk. Prices are for the body build and exclude VAT.
            </p>
            {/* Asks rather than says "none": JTH may have stock not yet listed. */}
            {!hasStock && (
              <p className="mt-4 text-slate-600 max-w-3xl mx-auto">
                Looking for one ready to drive away? Call{' '}
                <a href="tel:+441603552109" className="text-blue-700 underline underline-offset-4">
                  01603 552109
                </a>{' '}
                to hear what&apos;s available now or coming in.
              </p>
            )}
          </div>

          <div className="space-y-16">
            {classes.map((c) => (
              <div key={c.heading}>
                <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-line pb-4">
                  <h3 className="font-display text-2xl md:text-3xl text-ink">{c.heading}</h3>
                  <Link href={c.href} className="font-medium text-blue-700 hover:underline">
                    {c.linkText}
                  </Link>
                </div>
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {c.models.map((m) => (
                    <ModelCard key={m.slug} model={m} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-blue-900 py-16 relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="font-display text-3xl md:text-4xl text-white mb-6 leading-[1.1]">
            Come and see one being built
          </h2>
          <p className="text-lg text-blue-100 max-w-3xl mx-auto mb-10">
            Visit the workshop in Great Dunham to see the build quality for yourself, or call us to talk
            through what you need.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/book-a-visit" className="btn-on-dark">
              Book a visit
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

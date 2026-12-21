import pricingData from '@/data/pricing.json'
import type { PricingConfig } from '@/lib/pricing'
import { getLocalBlogPosts } from '@/lib/blog/posts'
import { modelContent } from '@/lib/model-content'
import { getAllStock } from '@/lib/stock/kv'
import { IE_ORIGIN, IRELAND_MODEL_SLUGS, UK_ORIGIN, siteForHost } from '@/lib/regions'

export const runtime = 'edge'

/**
 * sitemap.xml, answered per hostname: jthltd.co.uk lists only its own
 * addresses and jthltd.ie only its own. The single static sitemap this
 * replaced (app/sitemap.ts) listed both domains' URLs on both, and search
 * engines ignore entries for a host other than the one serving the file.
 *
 * Model pages are derived from data/pricing.json (active models that have a
 * page), so hiding a model there removes it here too.
 *
 * <lastmod> is given only where a real date exists (articles, stock). The
 * old sitemap stamped every URL with the time of the request; a date that
 * is always "now" teaches a crawler to ignore the field. changefreq and
 * priority are left out: Google ignores both.
 *
 * Model pages and articles list their photographs (<image:image>), so the
 * photos can be found through Google Images, where buyers browse horseboxes
 * by eye. Only <image:loc> is given: Google stopped reading the caption,
 * title and licence tags in 2022, and the alt text on the page does that job.
 */

type Entry = { loc: string; lastmod?: string; images?: string[] }

function isoDate(value: string | undefined | null): string | undefined {
  if (!value) return undefined
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10)
}

/**
 * One site's stock listings. Stock comes from KV. A sitemap that fails
 * because KV did is worse than one without the listings, so a failure here
 * just leaves them out.
 */
async function stockEntries(region: 'IE' | 'GB', base: string): Promise<Entry[]> {
  try {
    const listings = await getAllStock('available', region)
    return listings.map((listing) => ({
      loc: `${base}/${listing.id}`,
      lastmod: isoDate(listing.updatedAt ?? listing.createdAt),
    }))
  } catch {
    return []
  }
}

async function ukEntries(): Promise<Entry[]> {
  const models = (pricingData as PricingConfig).models
    .filter((m) => m.active && modelContent[m.slug])
    .map((m) => {
      // The photos the model page shows: its hero, then its gallery.
      const content = modelContent[m.slug]
      const photos = [content.heroImage, ...content.gallery.map((file) => `/models/${m.slug}/${file}`)]
      return {
        loc: `${UK_ORIGIN}/models/${m.slug}`,
        images: Array.from(new Set(photos)).map((src) => `${UK_ORIGIN}${src}`),
      }
    })

  const posts = getLocalBlogPosts().map((post) => {
    const photo = post.featuredImage?.asset?.url
    return {
      loc: `${UK_ORIGIN}/blog/${post.slug.current}`,
      lastmod: isoDate(post.updatedAt ?? post.publishedAt),
      images: photo?.startsWith('/') ? [`${UK_ORIGIN}${photo}`] : undefined,
    }
  })

  return [
    { loc: UK_ORIGIN },
    { loc: `${UK_ORIGIN}/3-5-tonne-horseboxes` },
    { loc: `${UK_ORIGIN}/3-5-tonne-horsebox-with-living` },
    { loc: `${UK_ORIGIN}/4-5-tonne-horseboxes` },
    { loc: `${UK_ORIGIN}/7-5-tonne-horseboxes` },
    { loc: `${UK_ORIGIN}/horsebox-payload-calculator` },
    { loc: `${UK_ORIGIN}/how-much-does-a-horse-weigh` },
    { loc: `${UK_ORIGIN}/how-much-does-a-horsebox-weigh` },
    { loc: `${UK_ORIGIN}/c1-licence` },
    { loc: `${UK_ORIGIN}/horsebox-insurance` },
    { loc: `${UK_ORIGIN}/horsebox-repairs` },
    { loc: `${UK_ORIGIN}/horsebox-partitions` },
    { loc: `${UK_ORIGIN}/models` },
    ...models,
    { loc: `${UK_ORIGIN}/about` },
    { loc: `${UK_ORIGIN}/horseboxes-for-sale` },
    ...(await stockEntries('GB', `${UK_ORIGIN}/horseboxes-for-sale`)),
    { loc: `${UK_ORIGIN}/coat-x` },
    { loc: `${UK_ORIGIN}/contact` },
    { loc: `${UK_ORIGIN}/book-a-visit` },
    { loc: `${UK_ORIGIN}/blog` },
    { loc: `${UK_ORIGIN}/authors/kevin-parker` },
    ...posts,
    { loc: `${UK_ORIGIN}/privacy-policy` },
    { loc: `${UK_ORIGIN}/terms-conditions` },
    { loc: `${UK_ORIGIN}/cookie-policy` },
  ]
}

async function ieEntries(): Promise<Entry[]> {
  const stock = await stockEntries('IE', `${IE_ORIGIN}/ireland/in-stock`)

  return [
    { loc: `${IE_ORIGIN}/ireland` },
    ...IRELAND_MODEL_SLUGS.map((slug) => ({ loc: `${IE_ORIGIN}/ireland/models/${slug}` })),
    { loc: `${IE_ORIGIN}/ireland/in-stock` },
    ...stock,
  ]
}

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

export async function GET(request: Request): Promise<Response> {
  const site = siteForHost(request.headers.get('host'))
  const entries = site === 'ie' ? await ieEntries() : await ukEntries()

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...entries.map(
      (e) =>
        `  <url><loc>${escapeXml(e.loc)}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ''}${(e.images ?? [])
          .map((src) => `<image:image><image:loc>${escapeXml(src)}</image:loc></image:image>`)
          .join('')}</url>`
    ),
    '</urlset>',
    '',
  ].join('\n')

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  })
}

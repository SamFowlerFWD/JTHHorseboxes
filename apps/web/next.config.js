const { setupDevPlatform } = require('@cloudflare/next-on-pages/next-dev')
const blogPosts = require('./lib/blog/posts.json')
const sizedImages = require('./lib/sized-images.json')

const localBlogSlugs = blogPosts.map((post) => post.slug.current)

/**
 * Legacy WordPress (jthltd.co.uk) -> Next.js redirect map.
 *
 * Keys are the legacy paths WITHOUT a trailing slash. Next.js compiles each
 * source to a regex with an optional trailing slash (`(?:/)?$`), so a single
 * entry matches both `/foo` and `/foo/` — no duplicate entries needed.
 *
 * NOTE: `/contact/` and `/privacy-policy/` are deliberately absent. Those paths
 * are unchanged in the new site, so an explicit rule would be a self-redirect
 * loop. Next's built-in trailing-slash normalisation (trailingSlash: false)
 * already 308s `/contact/` -> `/contact`.
 *
 * These are static config redirects (Vercel Build Output API routes), which
 * @cloudflare/next-on-pages supports natively. Do NOT move them to middleware.
 */
const legacyRedirects = {
  // --- Model pages with a direct 1:1 equivalent ---
  '/aeos-edge-45-horsebox': '/models/aeos-edge-45',
  '/aeos-edge-st-45-horsebox': '/models/aeos-edge-st-45',
  '/aeos-freedom-45-horsebox': '/models/aeos-freedom-45',
  '/aeos-discovery-45-horsebox': '/models/aeos-discovery-45',
  '/aeos-discovery-72-horsebox': '/models/aeos-discovery-72',
  '/helios-75-horsebox': '/models/helios-75',
  '/aeos-3-5-tonne-horseboxes/jth-35-principle': '/models/principle-35',
  '/aeos-3-5-tonne-horseboxes/jth-35-professional': '/models/professional-35',

  // --- Discontinued models: no content page exists, fall back to the range ---
  // aeos-qv-45 / aeos-qv-st-45 / aeos-freedom-st-45 appear in pricing.json but
  // have no entry in modelContent, so /models/<slug> would 404.
  // The discontinued 4.5t and 3.5t boxes land on their weight's range page,
  // which answers the question the visitor came with better than /models.
  '/aeos-qv-45-horsebox': '/4-5-tonne-horseboxes',
  '/aeos-qv-st-45-horsebox': '/4-5-tonne-horseboxes',
  '/aeos-freedom-st-45-horsebox': '/4-5-tonne-horseboxes',
  '/aeos-3-5-tonne-horseboxes/qv-3-5': '/3-5-tonne-horseboxes',
  '/helios-compact-75-horseboxes': '/7-5-tonne-horseboxes',

  // Helios HGV: only one Helios exists now (7.5t, driven on a C1 licence).
  '/helios-hgv': '/models/helios-75',

  // --- Category / range pages ---
  // The legacy 3.5t and 4.5t category pages were the site's best-ranked URLs
  // for those weights. Each now has a direct successor, so the equity goes
  // to a page about the same thing rather than to the mixed /models list.
  '/aeos-3-5-tonne-horseboxes': '/3-5-tonne-horseboxes',
  '/aeos-4-5-tonne-horseboxes': '/4-5-tonne-horseboxes',
  '/helios-7-5-tonne-horseboxes': '/7-5-tonne-horseboxes',

  // --- Company / informational pages ---
  '/about-jth': '/about',
  '/kph-information': '/about',
  '/kph-transition': '/about',
  '/coming-soon': '/',

  // No finance page in the new site; finance enquiries route through contact.
  '/horsebox-finance': '/contact',

  // No eco range in the new site.
  '/jth-eco': '/models',

  // --- Editorial / advice pages ---
  // The new /blog is literally titled "Horsebox Advice & Tips".
  '/horsebox-advice': '/blog',
  '/horse-safety-first': '/blog',
  // Buying-guide intent -> the range it was guiding towards.
  '/picking-the-right-horsebox': '/models',

  // --- Duplicate model addresses ---
  // Second copies of the 3.5t model pages. jth-principle-35 and
  // jth-progeny-35 rendered "Model Not Found" in the <title> with a 200, and
  // jth-professional-35 was an older page with its own, conflicting figures
  // (spec sheet, Model status rows 20-22). Retired 17 Nov 2026.
  '/models/jth-principle-35': '/models/principle-35',
  '/models/jth-professional-35': '/models/professional-35',
  '/models/jth-progeny-35': '/models/progeny-35',

  // --- Retired pages of the new site ---
  // /showcase was a design demo, never in the nav, carrying stale payloads
  // and warranties that contradicted the model pages. Retired 2026-11-07.
  '/showcase': '/models',

  // --- KPH-era addresses that other websites still link to ---
  // None was in the WordPress sitemap at cutover, so the original map missed
  // them, and each returned 404 here. Backlink data on 18 Nov 2026 showed a
  // live link from another site to each one, all pointing at kphltd.co.uk.
  // They start counting once kphltd.co.uk forwards path for path instead of
  // serving the old site; see docs/OFFSITE_SEO_PLAN.md.
  '/check-horsebox-floors': '/blog/horsebox-safety-checks',
  '/coat-x-protective-coating': '/coat-x',
  '/helios-7-5-tonne-horseboxes/helios-75': '/models/helios-75',

  // --- Addresses Search Console listed as "Not found (404)", 19 Nov 2026 ---
  // /home was the WordPress front page's own address. /horsebox-passenger-
  // is a link to the seatbelts article that somebody cut short.
  '/home': '/',
  '/horsebox-passenger-': '/blog/horsebox-passenger-seatbelts',
  '/aeos-3-5-tonne-horseboxes/aeos-qv-35': '/3-5-tonne-horseboxes',

  // --- Retired models, at this site's own /models/<slug> addresses ---
  // Search Console listed four of these as "Soft 404" on 19 Nov 2026: Google
  // read them in the days after launch, when an unknown model still answered
  // 200 with "Model Not Found". They are in data/pricing.json as inactive and
  // have no page. Each goes where its WordPress address already goes, above.
  // The two 7.2 tonne Zenos went to /models until the 7.2 and 7.5 tonne page
  // existed (15 Dec 2026).
  '/models/aeos-qv-45': '/4-5-tonne-horseboxes',
  '/models/aeos-qv-st-45': '/4-5-tonne-horseboxes',
  '/models/aeos-freedom-st-45': '/4-5-tonne-horseboxes',
  '/models/zenos-72': '/7-5-tonne-horseboxes',
  '/models/zenos-xl-72': '/7-5-tonne-horseboxes',

  // --- KPH-era addresses the old site's "Page not found" kept serving ---
  // Google Analytics on kphltd.co.uk (28 days to 16 Dec 2026) showed these
  // being asked for; each was a 404 there and here. What each page was comes
  // from its Wayback Machine title. They count once kphltd.co.uk forwards
  // path for path (docs/OFFSITE_SEO_PLAN.md, section 2.3).
  '/horsebox-payloads-explained': '/blog/horsebox-payloads',
  '/aluminium-in-horseboxes': '/blog/horsebox-aluminium',
  // "Bespoke Horseboxes: A Comprehensive Buying Guide"
  '/bespoke-horseboxes': '/blog/before-you-buy-a-horsebox',
  // No battery article in the new blog.
  '/charging-horsebox-batteries': '/blog',
  // "Find Your Perfect Horsebox for Sale"; the for-sale page is not live.
  '/kph-horseboxes-for-sale': '/models',
  '/helios-hgv-horseboxes': '/models/helios-75',
  '/helios-7-5-tonne-horseboxes/helios-7.5': '/models/helios-75',
  '/aeos-4-5-tonne-horseboxes/aeos-discovery-45': '/models/aeos-discovery-45',

  // Any other model page under an old range folder (Weekender 4.5 and ST4.5,
  // Compact 3.5 and 4.5, QV ST 3.5, and any not seen yet) goes to its
  // weight's range page, like the retired models above. These come last so
  // the exact addresses above win.
  '/aeos-3-5-tonne-horseboxes/:slug': '/3-5-tonne-horseboxes',
  '/aeos-4-5-tonne-horseboxes/:slug': '/4-5-tonne-horseboxes',
  '/helios-7-5-tonne-horseboxes/:slug': '/7-5-tonne-horseboxes',
}

/**
 * Legacy blog posts (19), now migrated into lib/blog/posts.json and served at
 * /blog/<slug> — the slugs are unchanged, so each legacy URL keeps its topic
 * instead of collapsing onto the blog index.
 *
 * Derived from the posts themselves so the two can never drift apart.
 */
const legacyBlogPosts = localBlogSlugs.map((slug) => ({
  source: `/${slug}`,
  destination: `/blog/${slug}`,
}))

/**
 * WordPress category archives. There is no per-category view in the new blog,
 * so these land on the index, which lists every post.
 *
 * The author archive is folded in here for the same reason: the legacy site had
 * a single author, so the archive was just the post list under another URL.
 */
const legacyCategories = [
  '/category/horse-safety',
  '/category/horsebox-advice',
  '/category/knowledge-trivia',
  '/author/infosam-fowler-com',
]

/**
 * WordPress gave every page, post and category its own RSS feed at
 * `<address>/feed`. Google still asks for them, and each was a 404: four in
 * Search Console's "Not found" list on 19 Nov 2026, with a dozen more feeds
 * on its books from before the move.
 *
 * An article's feed goes to the article and the rest go to the blog index,
 * each in one step. The last rule catches a feed under any other address and
 * sends it to that address, which then follows its own rule above.
 *
 * Order matters: the first match wins, so the catch-all is last.
 */
const legacyFeeds = [
  ...localBlogSlugs.map((slug) => ({ source: `/${slug}/feed`, destination: `/blog/${slug}` })),
  ...legacyCategories.map((source) => ({ source: `${source}/feed`, destination: '/blog' })),
  { source: '/feed', destination: '/blog' },
  { source: '/comments/feed', destination: '/blog' },
  { source: '/:path+/feed', destination: '/:path+' },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Cloudflare Pages doesn't run Next's image optimiser. Photos are copied
    // at these widths before the build (scripts/sized-images.mjs) and the
    // loader points srcset at the copies (lib/image-loader.ts).
    loader: 'custom',
    loaderFile: './lib/image-loader.ts',
    deviceSizes: sizedImages.deviceSizes,
    imageSizes: sizedImages.imageSizes,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
      },
    ],
  },

  async redirects() {
    return [
      // A visit booking page was live briefly on 21 Dec 2026 and then removed:
      // JTH want people to get in touch rather than book.
      { source: '/book-a-visit', destination: '/contact', statusCode: 301 },
      ...Object.entries(legacyRedirects).map(([source, destination]) => ({
        source,
        destination,
        statusCode: 301,
      })),
      ...legacyBlogPosts.map(({ source, destination }) => ({
        source,
        destination,
        statusCode: 301,
      })),
      ...legacyCategories.map((source) => ({
        source,
        destination: '/blog',
        statusCode: 301,
      })),
      ...legacyFeeds.map(({ source, destination }) => ({
        source,
        destination,
        statusCode: 301,
      })),
    ]
  },
}

// Enable Cloudflare bindings in local dev (e.g. KV, D1)
if (process.env.NODE_ENV === 'development') {
  setupDevPlatform().catch(() => {
    // Cloudflare dev platform setup is optional in local dev
  })
}

module.exports = nextConfig

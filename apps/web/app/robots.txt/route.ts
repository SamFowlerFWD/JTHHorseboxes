import { IE_ORIGIN, UK_ORIGIN, siteForHost } from '@/lib/regions'

export const runtime = 'edge'

/**
 * robots.txt, answered per hostname.
 *
 * One deployment serves jthltd.co.uk, jthltd.ie and the *.pages.dev
 * previews, so a static file cannot be right for all three: each site has
 * to name its own sitemap, and a preview must not be crawled at all.
 *
 * This replaced public/robots.txt (17 Nov 2026), which:
 *  - disallowed /_next/ for every crawler but Google and Bing. That path is
 *    the site's CSS and JavaScript, so those crawlers saw unstyled pages;
 *  - blocked Ahrefs, Semrush, Moz and Majestic outright, which only hid the
 *    site from the tools used to audit it and to see who links to it;
 *  - set Crawl-delay (ignored by Google, pointless on a site this small)
 *    and Host (a retired Yandex directive);
 *  - listed both domains' sitemaps on both domains.
 *
 * /admin and /api stay disallowed. /configurator/success is deliberately not
 * listed: it carries a noindex header (see middleware.ts), and a crawler has
 * to be allowed to fetch a page to see that.
 */
export function GET(request: Request): Response {
  const site = siteForHost(request.headers.get('host'))

  const body =
    site === 'preview'
      ? ['User-agent: *', 'Disallow: /', '']
      : [
          'User-agent: *',
          'Allow: /',
          'Disallow: /api/',
          'Disallow: /admin',
          '',
          `Sitemap: ${site === 'ie' ? IE_ORIGIN : UK_ORIGIN}/sitemap.xml`,
          '',
        ]

  return new Response(body.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  })
}

import { NextResponse, type NextRequest } from 'next/server'
import { rateLimit, getSecurityHeaders } from '@/lib/security'

// static.cloudflareinsights.com and cloudflareinsights.com are Cloudflare Web
// Analytics: the first serves the script components/VisitCounter.tsx loads,
// the second receives its report. Remove both if visit counting is removed.
//
// The Google hosts are Google Analytics (lib/analytics.ts), loaded only after
// a visitor accepts cookies: www.googletagmanager.com serves the script and
// the others receive its reports. These are the hosts Google lists for GA4.
// Images already allow any https host.
const CSP_HEADER =
  `default-src 'self'; ` +
  `script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com https://www.googletagmanager.com; ` +
  `style-src 'self' 'unsafe-inline'; ` +
  `img-src 'self' data: https: http: blob:; ` +
  `font-src 'self' data:; ` +
  `connect-src 'self' https://*.sanity.io https://cloudflareinsights.com ` +
  `https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com; ` +
  `frame-src 'self'; ` +
  `frame-ancestors 'none'; ` +
  `base-uri 'self'; ` +
  `form-action 'self';`

function applyHeaders(response: NextResponse) {
  const headers = getSecurityHeaders()
  Object.entries(headers).forEach(([key, value]) => {
    response.headers.set(key, value)
  })
  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Content-Security-Policy', CSP_HEADER)
  }
}

const UK_PREVIEW_PASSWORD = 'jth2026'

function checkBasicAuth(request: NextRequest): NextResponse | null {
  const auth = request.headers.get('authorization')
  if (auth) {
    const [scheme, encoded] = auth.split(' ')
    if (scheme === 'Basic' && encoded) {
      const decoded = atob(encoded)
      const [, password] = decoded.split(':')
      if (password === UK_PREVIEW_PASSWORD) return null
    }
  }
  return new NextResponse('Authentication required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="JTH Preview"' },
  })
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown'
  const hostname = request.headers.get('host') || ''
  const isIrishDomain = hostname.endsWith('.ie') || hostname.endsWith('.ie:3000')
  const isPreviewHost = hostname.endsWith('.pages.dev')

  // Password-protect the *.pages.dev preview hosts only. The custom domains are
  // public, and local dev is skipped so relative fetches aren't broken by
  // credentials in the URL.
  if (isPreviewHost && !pathname.startsWith('/api') && !pathname.startsWith('/admin')) {
    const denied = checkBasicAuth(request)
    if (denied) return denied
  }

  // Rate limiting for API routes
  if (pathname.startsWith('/api')) {
    if (!rateLimit(ip, 60)) {
      return NextResponse.json(
        { error: 'Too many requests' },
        {
          status: 429,
          headers: {
            'Retry-After': '60',
            ...getSecurityHeaders(),
          },
        }
      )
    }
  }

  // Region detection and cookie persistence
  const existingRegionCookie = request.cookies.get('region')?.value
  const hadCookie = !!existingRegionCookie
  let region = existingRegionCookie || 'GB'

  // Irish domain always forces IE region
  if (isIrishDomain) {
    region = 'IE'
  } else if (!hadCookie) {
    // Cloudflare provides country via CF-IPCountry header
    const country = request.headers.get('cf-ipcountry') || request.headers.get('x-vercel-ip-country')
    region = country === 'IE' ? 'IE' : 'GB'
  }

  const needsCookieUpdate = (isIrishDomain && existingRegionCookie !== 'IE') ||
    (!isIrishDomain && existingRegionCookie === 'IE')

  // Permanent redirects: one address per page.
  //
  //  - www.<domain> answered with the whole site, a second copy of every
  //    page. (www.jthltd.co.uk is already redirected at Cloudflare;
  //    www.jthltd.ie was not.)
  //  - jthltd.ie/ is the Irish homepage's front door, and the page itself
  //    lives at /ireland. This was a 307, which tells a search engine the
  //    move is temporary and to keep indexing the bare domain, while the
  //    page's own canonical said something else again. It is permanent, so
  //    it says so, and the canonical now names /ireland.
  //
  // Both are resolved together so www.jthltd.ie/ takes one hop, not two.
  const isWww = hostname.startsWith('www.')
  const isIrishRoot = isIrishDomain && pathname === '/'
  if (isWww || isIrishRoot) {
    const url = request.nextUrl.clone()
    if (isWww) url.host = hostname.slice(4)
    if (isIrishRoot) url.pathname = '/ireland'
    const permanent = NextResponse.redirect(url, 308)
    if (isIrishDomain) {
      permanent.cookies.set('region', 'IE', {
        path: '/',
        maxAge: 31536000,
        sameSite: 'lax',
      })
    }
    applyHeaders(permanent)
    return permanent
  }

  // A first-time visitor to the UK homepage from an Irish IP address is sent
  // to the Irish one. That depends on who is asking, so it stays temporary.
  if (pathname === '/' && region === 'IE' && !hadCookie) {
    const url = request.nextUrl.clone()
    url.pathname = '/ireland'
    const redirectResponse = NextResponse.redirect(url)
    redirectResponse.cookies.set('region', region, {
      path: '/',
      maxAge: 31536000,
      sameSite: 'lax',
    })
    applyHeaders(redirectResponse)
    return redirectResponse
  }

  const response = NextResponse.next({ request })

  // Keep out of search results: the previews, the admin, and the
  // configurator's thank-you page. The configurator itself is indexed on the
  // UK site since it went in the menu (29 Dec 2026), but not on the Irish
  // one: its quote emails are in pounds, and it is not in the Irish menu.
  if (
    isPreviewHost ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/configurator/success') ||
    (isIrishDomain && pathname.startsWith('/configurator'))
  ) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  }

  // Set region cookie if not already present, or update if domain forces a different region
  if (!hadCookie || needsCookieUpdate) {
    response.cookies.set('region', region, {
      path: '/',
      maxAge: 31536000,
      sameSite: 'lax',
    })
  }

  applyHeaders(response)

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}

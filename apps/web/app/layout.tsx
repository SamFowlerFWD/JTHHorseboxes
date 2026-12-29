import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import ReviewMode from '@/components/review/ReviewMode'
import VisitCounter from '@/components/VisitCounter'
import CookieBanner from '@/components/CookieBanner'
import AnalyticsJourney from '@/components/AnalyticsJourney'
import { Archivo, Libre_Caslon_Display } from 'next/font/google'
import type { Metadata } from 'next'
import { SHARE_IMAGE } from '@/lib/share-image'
import { FROM_PRICE } from '@/lib/body-prices'

export const metadata: Metadata = {
  // The JTH badge from logo.png, without the flag (too wide to read at tab
  // size). 192px suits Google, which wants a multiple of 48px.
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: '/apple-touch-icon.png',
  },
  metadataBase: new URL('https://jthltd.co.uk'),
  // Bing Webmaster Tools' proof that the site is ours (added 17 Dec 2026).
  // Google is verified by a DNS record instead. Leave this in: Bing checks
  // it again from time to time.
  verification: {
    other: { 'msvalidate.01': 'EBA007987DCA47CDFD2D401C0B00E8F3' },
  },
  title: {
    // The homepage is a client component and cannot export its own metadata,
    // so this default is the homepage title. It leads with the trade, not the
    // brand: "horsebox builders" is what people search before they know a name.
    default: 'Horsebox Builders in Norfolk | 3.5t & 4.5t Horseboxes | JTH',
    template: '%s | JTH Horseboxes'
  },
  description: `Horsebox builders in Great Dunham, Norfolk. 3.5, 4.5 and 7.2 tonne horseboxes, with payload and safety equipment published for every model. From ${FROM_PRICE} + VAT.`,
  authors: [{ name: 'J Taylor Horseboxes' }],
  creator: 'J Taylor Horseboxes',
  publisher: 'J Taylor Horseboxes',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  // What a shared link shows. No title or description here: Next fills
  // them from each page's own, so a shared model page no longer carries the
  // homepage's. This block used to give every page the homepage's wording
  // ("Leading British horsebox manufacturer. Premium...") and an image,
  // /og-image.jpg, that did not exist.
  //
  // The picture is lib/share-image.ts. A page that exports its own
  // `openGraph` replaces this whole block, so it must name an image too.
  openGraph: {
    type: 'website',
    locale: 'en_GB',
    url: './',
    siteName: 'J Taylor Horseboxes',
    images: [SHARE_IMAGE],
  },
  // Title, description and image all fall back to the Open Graph ones.
  twitter: {
    card: 'summary_large_image',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  // './' resolves against the path being rendered, so every page that does
  // not set its own canonical points at itself. This used to be the bare
  // homepage URL, which every child without its own `alternates` inherited:
  // /about, /blog and all 19 articles told Google they were copies of the
  // homepage and should not be indexed.
  //
  // The en-GB / en-IE hreflang pair that sat here went out on every page,
  // always naming the two homepages, and jthltd.ie never linked back, so
  // Google ignored it. Add hreflang per page, in both directions, if the
  // Irish site gets matching pages.
  alternates: {
    canonical: './',
  },
}

// Archivo: a grotesque with enough width and weight range to carry spec tables
// without reaching for a second family. Inter is the default everything-face.
const archivo = Archivo({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

// Caslon is the English trade face of the coachbuilding era, and the obvious
// counter to Playfair Display, which is the stock "premium serif".
const caslon = Libre_Caslon_Display({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['400'],
  display: 'swap',
})

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${caslon.variable}`}>
      <body className={`${archivo.className} min-h-screen bg-white text-slate-800 antialiased flex flex-col`}>
        {/* First in the page so keyboard and screen reader users reach it first. */}
        <CookieBanner />
        <Header />
        <div className="flex-1">
          {children}
        </div>
        <Footer />
        <ReviewMode />
        <VisitCounter />
        <AnalyticsJourney />
      </body>
    </html>
  )
}

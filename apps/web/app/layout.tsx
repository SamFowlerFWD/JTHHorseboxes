import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import ReviewMode from '@/components/review/ReviewMode'
import { Archivo, Libre_Caslon_Display } from 'next/font/google'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  icons: {
    icon: '/favicon.svg',
    apple: '/favicon.svg',
  },
  metadataBase: new URL('https://jthltd.co.uk'),
  title: {
    // The homepage is a client component and cannot export its own metadata,
    // so this default is the homepage title. It leads with the trade, not the
    // brand: "horsebox builders" is what people search before they know a name.
    default: 'Horsebox Builders in Norfolk | 3.5t & 4.5t Horseboxes | JTH',
    template: '%s | JTH Horseboxes'
  },
  description: 'Horsebox builders in Beeston, Norfolk. 3.5, 4.5 and 7.2 tonne horseboxes, with payload and safety equipment published for every model. From £19,500 + VAT.',
  keywords: '3.5t horsebox, 3.5 tonne horsebox, 4.5t horsebox, 4.5 tonne horsebox, 7.2t horsebox, 7.2 tonne horsebox, British horsebox manufacturer, luxury horsebox UK, horsebox for sale Norfolk, custom horsebox builder UK, JTH horseboxes, J Taylor Horseboxes, KPH horseboxes, horse lorry UK, equine transport, horsebox Norfolk, horsebox East Anglia',
  authors: [{ name: 'J Taylor Horseboxes' }],
  creator: 'J Taylor Horseboxes',
  publisher: 'J Taylor Horseboxes',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_GB',
    url: './',
    siteName: 'JTH Horseboxes',
    title: 'JTH Horseboxes - Premium British Horseboxes | 3.5t, 4.5t & 7.2t Models',
    description: 'Leading British horsebox manufacturer. Premium 3.5t, 4.5t & 7.2t models from £19,500 + VAT. Visit our Norfolk workshop.',
    images: [
      {
        url: 'https://jthltd.co.uk/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'JTH Horseboxes - British Built Luxury',
      }
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'JTH Horseboxes - Premium British Horseboxes',
    description: 'Leading British horsebox manufacturer. 3.5t, 4.5t & 7.2t models from £19,500 + VAT.',
    images: ['https://jthltd.co.uk/og-image.jpg'],
    creator: '@jthhorseboxes',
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
        <Header />
        <div className="flex-1">
          {children}
        </div>
        <Footer />
        <ReviewMode />
      </body>
    </html>
  )
}

import type { Metadata } from 'next'
import HomeClient from './HomeClient'
import { UK_ORIGIN, regionAlternates } from '@/lib/regions'

/*
 * The homepage's own metadata. Title, description and Open Graph come from
 * the root layout's defaults, which are written for this page; what has to
 * be stated here is the hreflang pair with the Irish homepage, because
 * `alternates` set in the root layout is inherited by every page that does
 * not set its own, and this pair is true of the homepage only.
 */
export const metadata: Metadata = {
  alternates: {
    canonical: UK_ORIGIN,
    languages: regionAlternates('home'),
  },
}

export default function HomePage() {
  return <HomeClient />
}

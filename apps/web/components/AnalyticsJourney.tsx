'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { notePage } from '@/lib/analytics'

/**
 * Notes each page change for Google Analytics, so an enquiry can say which
 * page led to it (lib/analytics.ts, notePage). Does nothing unless the
 * visitor accepted analytics cookies on jthltd.co.uk.
 */
export default function AnalyticsJourney() {
  const pathname = usePathname()
  useEffect(() => {
    if (pathname) notePage(pathname)
  }, [pathname])
  return null
}

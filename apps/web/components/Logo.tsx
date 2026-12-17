"use client"

import Image from 'next/image'
import { useCallback, useState } from 'react'

type LogoProps = {
  className?: string
  width?: number
  height?: number
  priority?: boolean
}

export default function Logo({ className, width = 160, height = 44, priority }: LogoProps) {
  // logo.webp is logo.png at 360 wide, twice the size it is shown at: 16 KB
  // against 73 KB, and it is loaded first on every page. logo.png stays for
  // search engines (the logo in the structured data) and as the fallback.
  const [src, setSrc] = useState('/logo.webp')
  const handleError = useCallback(() => setSrc('/logo.png'), [])

  return (
    <Image
      src={src}
      alt="J Taylor Horseboxes"
      width={width}
      height={height}
      className={`border-0 ${className || ''}`}
      onError={handleError}
      priority={priority}
    />
  )
}

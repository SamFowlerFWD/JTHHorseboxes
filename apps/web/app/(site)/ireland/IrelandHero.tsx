"use client"

import HeroAdvanced from '@/components/HeroAdvanced'
import { formatPrice } from '@/lib/configurator/calculations'
import { bodyPriceGBP } from '@/lib/body-prices'

// The Principle 35, the cheaper of the two models sold in Ireland
const eurStartingPrice = formatPrice(bodyPriceGBP('principle-35'), 'IE')

export default function IrelandHero() {
  return (
    <HeroAdvanced
      title="Premium British Horseboxes, Delivered to Ireland"
      subtitle={`3.5 Tonne Range From ${eurStartingPrice}`}
      description="Handcrafted in Norfolk, delivered direct to your door in Ireland. Drive on a standard car licence. Two models, built by hand in Norfolk."
      primaryCTA={{
        text: "View 3.5t Range",
        href: "#models",
      }}
      secondaryCTA={{
        text: "Get a Quote",
        href: "/contact",
      }}
      media={[
        { type: 'image', src: '/ireland/jth-professional-35-horsebox-navy-gold-front-ireland.webp' },
        { type: 'image', src: '/ireland/jth-principle-35-horsebox-green-side-profile-ireland.webp' },
        { type: 'image', src: '/ireland/jth-35t-horsebox-green-front-petrol-station-ireland.webp' },
      ]}
      overlay="gradient"
      height="full"
      parallax
    />
  )
}

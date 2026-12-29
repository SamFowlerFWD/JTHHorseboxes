/**
 * Body build prices, ex VAT, for the places that quote one in a sentence or
 * a card rather than a table: the homepage cards, the "From £..." line in
 * page descriptions, and the Irish pages' euro figures.
 *
 * These were typed by hand and had to be hunted down when the 3.5 tonne
 * prices went up (29 Dec 2026). They now read data/pricing.json, the same as
 * the model, range and configurator pages, so a price changes in one place.
 *
 * Only pricing.json is imported, so client components can use this too.
 */
import pricingData from '@/data/pricing.json'
import type { PricingConfig } from './pricing'

const models = (pricingData as PricingConfig).models

/** A model's body build price in whole pounds, ex VAT. Throws for a model
 *  with no price, so a missing one fails the build instead of showing £0. */
export function bodyPriceGBP(slug: string): number {
  const pence = models.find(m => m.slug === slug)?.basePricePence
  if (pence == null) throw new Error(`No price for ${slug} in data/pricing.json`)
  return pence / 100
}

export function gbp(pounds: number): string {
  return `£${pounds.toLocaleString('en-GB')}`
}

/** The cheapest body build on sale, in whole pounds. */
export const FROM_PRICE_GBP = Math.min(
  ...models.filter(m => m.active && m.basePricePence != null).map(m => (m.basePricePence as number) / 100)
)

/** The same, formatted: "£20,000". */
export const FROM_PRICE = gbp(FROM_PRICE_GBP)

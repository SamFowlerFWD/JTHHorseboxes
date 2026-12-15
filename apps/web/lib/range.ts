/**
 * The models in one weight class, assembled for a range page
 * (/3-5-tonne-horseboxes, /4-5-tonne-horseboxes, /7-5-tonne-horseboxes).
 *
 * Nothing here is typed by hand. Names, prices and which models are on sale
 * come from data/pricing.json; payload, length, licence and the safety list
 * come from lib/model-content.ts, the same object the model pages render. A
 * figure corrected in either place is corrected on the range page too.
 */
import pricingData from '@/data/pricing.json'
import type { PricingConfig } from './pricing'
import { modelContent } from './model-content'
import { modelCardImage } from './models'

export type WeightClass = '35' | '45' | '72' | '75'

export type RangeModel = {
  slug: string
  name: string
  /** "Aeos" for the coachbuilt range, "JTH" for the rest. */
  family: 'Aeos' | 'JTH'
  /** Body build, exc. VAT, in pounds. Null where sold on application. */
  priceGBP: number | null
  /** Payload exactly as the model page states it. */
  payloadText: string
  /** The same figure in kilograms, or null if it cannot be read. */
  payloadKg: number | null
  /** True where the figure is a ceiling ("Up to 1 tonne, depending on
   *  extras"), not what every box built will carry. */
  payloadUpTo: boolean
  length: string | null
  licence: string | null
  safety: string[]
  image: string | null
  /** Payload advice from the model content, where a figure would mislead. */
  advice: string | null
}

/**
 * Reads a payload as the model pages write it, in kilograms.
 *
 *   "Up to 1 tonne, depending on extras" -> 1000
 *   "1,200kg"                -> 1200
 *   "Approx. 1.8 tonnes"     -> 1800
 *
 * Returns null rather than guessing when the wording does not fit, so the
 * payload checker leaves that model out instead of using a wrong number.
 */
export function payloadToKg(text: string | undefined): number | null {
  if (!text) return null
  const match = text.replace(/,/g, '').match(/(\d+(?:\.\d+)?)\s*(kg|tonnes?|t\b)/i)
  if (!match) return null
  const value = parseFloat(match[1])
  const unit = match[2].toLowerCase()
  const kg = unit === 'kg' ? value : value * 1000
  return Number.isFinite(kg) && kg > 0 ? Math.round(kg) : null
}

/**
 * Whether a payload is written as a ceiling. The 3.5 tonne boxes are: a
 * tonne is the most one carries, and each extra comes off it (Sam, 18 Nov
 * 2026; they used to read "Minimum 1 tonne" and "1.1 tonnes on average").
 * Anything that prints the figure has to keep the "up to".
 */
export function payloadIsUpTo(text: string | undefined): boolean {
  return /^\s*up to\b/i.test(text ?? '')
}

export function loadRange(weight: WeightClass): RangeModel[] {
  const cfg = pricingData as PricingConfig

  return cfg.models
    .filter((m) => m.active && m.slug.endsWith(weight) && modelContent[m.slug])
    .map((m) => {
      const content = modelContent[m.slug]
      const weights = content.specifications.weights
      const payloadText = weights['Payload'] ?? ''
      // A payload cannot be most of the plated weight. Anything that parses
      // that high has picked up a weight class ("best built at 4.5t") rather
      // than a payload, so it is treated as unreadable.
      const plateKg = Number(weight) * 100
      const parsed = payloadToKg(payloadText)
      return {
        slug: m.slug,
        name: m.name,
        family: m.slug.startsWith('aeos') ? 'Aeos' : 'JTH',
        priceGBP: m.basePricePence != null ? m.basePricePence / 100 : null,
        payloadText,
        payloadKg: parsed != null && parsed < plateKg * 0.6 ? parsed : null,
        payloadUpTo: payloadIsUpTo(payloadText),
        length: content.specifications.dimensions['Overall Length'] ?? null,
        licence: weights['Licence'] ?? null,
        safety: content.specifications.safety,
        image: modelCardImage(m.slug),
        advice: content.payloadAdvice ?? null,
      }
    })
}

/** "3,500kg" -> 3500. Null when the wording does not fit. */
export function grossWeightToKg(text: string | undefined): number | null {
  const match = text?.replace(/,/g, '').match(/^(\d+)\s*kg$/i)
  return match ? Number(match[1]) : null
}

export function weightClassOf(slug: string): WeightClass | null {
  const suffix = slug.match(/(\d{2})$/)?.[1]
  return suffix === '35' || suffix === '45' || suffix === '72' || suffix === '75' ? suffix : null
}

/**
 * Up to three other models to show beside one: the rest of its weight
 * class, same family first. The 7.2 and 7.5 tonne boxes have a class to
 * themselves, so each is shown the other.
 */
export function relatedModels(slug: string, limit = 3): RangeModel[] {
  const cls = weightClassOf(slug)
  if (!cls) return []
  const family = slug.startsWith('aeos') ? 'Aeos' : 'JTH'
  const pool =
    cls === '72' || cls === '75'
      ? [...loadRange('72'), ...loadRange('75')]
      : loadRange(cls)
  return pool
    .filter((m) => m.slug !== slug)
    .sort((a, b) => Number(b.family === family) - Number(a.family === family))
    .slice(0, limit)
}

/** Lowest and highest readable payload across a range, in kilograms. */
export function payloadSpan(models: RangeModel[]): { min: number; max: number } | null {
  const kgs = models.map((m) => m.payloadKg).filter((kg): kg is number => kg != null)
  if (kgs.length === 0) return null
  return { min: Math.min(...kgs), max: Math.max(...kgs) }
}

/**
 * A range's payload for a sentence or a table cell: "1,400kg to 1,800kg",
 * or "up to 1,000kg, depending on extras" where every figure in the range
 * is a ceiling. Null when no model in the range states a figure.
 */
export function payloadRangeText(models: RangeModel[]): string | null {
  const span = payloadSpan(models)
  if (!span) return null
  const stated = models.filter((m) => m.payloadKg != null)
  if (stated.every((m) => m.payloadUpTo)) return `up to ${formatKg(span.max)}, depending on extras`
  return span.min === span.max ? formatKg(span.min) : `${formatKg(span.min)} to ${formatKg(span.max)}`
}

export function formatKg(kg: number): string {
  return `${kg.toLocaleString('en-GB')}kg`
}

export function formatGBP(pounds: number): string {
  return `£${pounds.toLocaleString('en-GB')}`
}

/**
 * Primary sources the range pages cite. Checked 17 Nov 2026.
 *
 * DVSA_SANCTIONS: Enforcement Sanctions Policy, May 2026, section 10
 *   (overloading). Up to 5% over: verbal warning. Over 5%: prohibition and
 *   £100 fixed penalty (also if over 1 tonne though under 5%). 10-15%: £200.
 *   15-30%: £300. Over 30%: prosecution. The same bands apply per axle.
 * HORSEBOX_GUIDANCE: GOV.UK, "Transporting horses in horseboxes and
 *   trailers", updated 23 Sep 2025. HGV licence over 3,500kg MAM; annual
 *   MOT; operator licence for commercial use, and prize money can count;
 *   tachographs; inspect the floor under the matting.
 * BHS_WEIGHING: British Horse Society, "Checks before you travel". Weigh the
 *   empty box with your usual fuel and water and subtract from the plate.
 */
export const SOURCES = {
  DVSA_SANCTIONS:
    'https://www.gov.uk/government/publications/dvsa-enforcement-sanctions-policy',
  HORSEBOX_GUIDANCE:
    'https://www.gov.uk/government/publications/guidance-for-horsebox-and-trailer-owners/transporting-horses-in-horseboxes-and-trailers',
  BHS_WEIGHING:
    'https://www.bhs.org.uk/go-riding-and-learn/riding-out-hacking/transporting-your-horse/checks-before-you-travel/',
  LICENCE_CATEGORIES: 'https://www.gov.uk/driving-licence-categories',
  C1_PROVISIONAL: 'https://www.gov.uk/become-lorry-bus-driver',
  RENEW_AT_70: 'https://www.gov.uk/renew-driving-licence-at-70',
} as const

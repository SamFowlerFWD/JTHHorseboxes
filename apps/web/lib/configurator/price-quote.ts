/**
 * Prices a configurator build from data/pricing.json. Used by the quote
 * emails, which must not trust figures sent from the browser, and by the
 * configurator's own side-by-side comparison of saved builds, so the two
 * always agree. The sums follow lib/configurator/store.ts.
 */
import pricingData from '@/data/pricing.json'
import type { PricingConfig } from '@/lib/pricing'
import { MODELS, PIONEER_PACKAGE, findChassisChoice, type Model } from './types'
import { offersZWall, needsRoom, hasRoom, EXTENSION_OPTION_ID } from './layout'

export type QuoteLine = { id: string; name: string; quantity: number; showQuantity: boolean; pricePence: number }

export type PricedQuote = {
  model: Model
  configurable: boolean
  colour: string
  basePence: number
  extras: QuoteLine[]
  extrasPence: number
  /** Extras that are standard on this model, listed as included */
  included: { id: string; name: string }[]
  /** Z wall layout chosen, or null if the model has no layout choice */
  zWall: boolean | null
  pioneer: { horseArea: string | null; pricePence: number } | null
  buildPence: number
  /** The customer's chassis choice, or null if none was sent */
  chassisId: string | null
  chassisLabel: string | null
  /** True when the chassis has a guide figure in the totals */
  chassisPriced: boolean
  /** True when the customer is supplying their own chassis: nothing to
   *  add for it, so the totals are the whole price */
  chassisOwn: boolean
  chassisPence: number
  totalExVatPence: number
  vatRate: number
  vatPence: number
  totalIncVatPence: number
  schedule: { deposit: number; first: number; second: number; final: number }
}

const toPence = (pounds: unknown, max: number): number => {
  const n = typeof pounds === 'number' ? pounds : Number(pounds)
  if (!Number.isFinite(n) || n <= 0) return 0
  return Math.round(Math.min(n, max) * 100)
}

/** Reprices a submitted configuration. Null if its model is not one the
 *  configurator offers. */
export function priceSubmittedQuote(submitted: unknown): PricedQuote | null {
  if (!submitted || typeof submitted !== 'object') return null
  const s = submitted as Record<string, unknown>
  const slug = typeof s.model === 'string' ? s.model : ''
  // Older saved sessions name the 4.5t models without the 'jth-' prefix
  const model = MODELS.find(m => m.slug === slug || m.slug === `jth-${slug}`)
  if (!model) return null

  const cfg = pricingData as PricingConfig
  const configurable = model.availability === 'configurable' && model.base_price !== null
  const colour = typeof s.color === 'string' ? s.color.trim().slice(0, 60) : ''

  const zWall = configurable && offersZWall(model.slug) ? s.zWall === true : null
  // The large tack locker and full-length seating need the Z wall or a rear
  // extension of 1 ft or more on some models (lib/configurator/layout.ts)
  const submittedFeet = (() => {
    if (!Array.isArray(s.selected_options)) return 0
    const ext = s.selected_options.find(
      (o: unknown) => !!o && typeof o === 'object' && (o as Record<string, unknown>).id === EXTENSION_OPTION_ID
    ) as Record<string, unknown> | undefined
    return ext ? Math.max(0, Math.floor(Number(ext.quantity) || 0)) : 0
  })()
  const roomOk = hasRoom(zWall === true, submittedFeet)

  const extras: QuoteLine[] = []
  if (configurable && Array.isArray(s.selected_options)) {
    const seen = new Set<string>()
    for (const raw of s.selected_options) {
      if (!raw || typeof raw !== 'object') continue
      const id = (raw as Record<string, unknown>).id
      const opt = cfg.options.find(o => o.id === id)
      if (!opt || seen.has(opt.id)) continue
      if (opt.appliesTo?.length && !opt.appliesTo.includes(model.slug)) continue
      // Standard on this model: included, never charged
      if (opt.includedOn?.includes(model.slug)) continue
      if (!roomOk && needsRoom(opt.id, model.slug)) continue
      seen.add(opt.id)
      // A "how many" extra counted back down to 0 stays in the list on
      // screen at no charge; it was charged as 1 here until 29 Dec 2026
      const submittedQty = Number((raw as Record<string, unknown>).quantity)
      if (opt.type !== 'boolean' && Number.isFinite(submittedQty) && submittedQty < 1) continue
      const qtyRaw = Math.floor(submittedQty || 1)
      const quantity = opt.type === 'boolean' ? 1 : Math.max(1, Math.min(qtyRaw, opt.maxQty ?? 1))
      extras.push({
        id: opt.id,
        name: opt.type === 'per_foot' ? `${opt.name} (${quantity} ft)` : opt.name,
        quantity,
        showQuantity: opt.type === 'quantity',
        pricePence: opt.pricePerUnitPence * quantity,
      })
    }
  }
  const extrasPence = extras.reduce((sum, l) => sum + l.pricePence, 0)
  const included = configurable
    ? cfg.options.filter(o => o.includedOn?.includes(model.slug)).map(o => ({ id: o.id, name: o.name }))
    : []

  const pioneer =
    configurable && model.pioneer_package_eligible && s.pioneerPackage === true
      ? {
          horseArea: s.pioneerHorseArea === '1ft' || s.pioneerHorseArea === '3ft' ? s.pioneerHorseArea : null,
          pricePence: PIONEER_PACKAGE.price * 100,
        }
      : null

  const basePence = configurable ? Math.round((model.base_price ?? 0) * 100) : 0
  const buildPence = basePence + extrasPence + (pioneer?.pricePence ?? 0)
  // The chassis figure comes from the customer's choice, not the browser.
  // A page loaded before the choices existed sends a typed figure instead.
  const choice = configurable ? findChassisChoice(s.chassisChoice) : null
  const chassisPence = !configurable
    ? 0
    : choice
      ? (choice.guidePrice ?? 0) * 100
      : toPence(s.chassisCost, 500_000)
  const chassisPriced = chassisPence > 0
  const depositPence = configurable ? toPence(s.deposit, 500_000) : 0
  const vatRate = cfg.vatRate
  const totalExVatPence = buildPence + chassisPence
  const vatPence = Math.round(totalExVatPence * vatRate)

  // As the configurator: the build balance after the deposit is paid in
  // thirds, and the chassis is paid with the first third.
  const third = Math.round((Math.round(buildPence * (1 + vatRate)) - depositPence) / 3)
  const chassisWithVat = Math.round(chassisPence * (1 + vatRate))

  return {
    model,
    configurable,
    colour,
    basePence,
    extras,
    extrasPence,
    included,
    zWall,
    pioneer,
    buildPence,
    chassisId: choice?.id ?? null,
    chassisLabel: choice?.summary ?? null,
    chassisPriced,
    chassisOwn: choice?.id === 'own',
    chassisPence,
    totalExVatPence,
    vatRate,
    vatPence,
    totalIncVatPence: totalExVatPence + vatPence,
    schedule: { deposit: depositPence, first: third + chassisWithVat, second: third, final: third },
  }
}

/** Whole pounds, as the configurator shows them on screen. */
export function gbp(pence: number): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    maximumFractionDigits: 0,
  }).format(pence / 100)
}

/**
 * The emails sent when someone submits the configurator: a readable summary
 * for the sales team, and a confirmation for the customer.
 *
 * Prices are worked out again here from data/pricing.json, not taken from
 * the browser. The customer's email goes out from JTH's address, so a figure
 * edited in the browser must not end up in it. The sums follow the
 * configurator's own (lib/configurator/store.ts), so they match the screen.
 */
import pricingData from '@/data/pricing.json'
import type { PricingConfig } from '@/lib/pricing'
import { MODELS, PIONEER_PACKAGE, findChassisChoice, type Model } from './types'

const SALES_PHONE = '01603 552109'

export type QuoteLine = { name: string; quantity: number; showQuantity: boolean; pricePence: number }

export type PricedQuote = {
  model: Model
  configurable: boolean
  colour: string
  basePence: number
  extras: QuoteLine[]
  extrasPence: number
  pioneer: { horseArea: string | null; pricePence: number } | null
  buildPence: number
  /** The customer's chassis choice, or null if none was sent */
  chassisId: string | null
  chassisLabel: string | null
  /** True when the chassis has a guide figure in the totals */
  chassisPriced: boolean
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

  const extras: QuoteLine[] = []
  if (configurable && Array.isArray(s.selected_options)) {
    const seen = new Set<string>()
    for (const raw of s.selected_options) {
      if (!raw || typeof raw !== 'object') continue
      const id = (raw as Record<string, unknown>).id
      const opt = cfg.options.find(o => o.id === id)
      if (!opt || seen.has(opt.id)) continue
      if (opt.appliesTo?.length && !opt.appliesTo.includes(model.slug)) continue
      seen.add(opt.id)
      const qtyRaw = Math.floor(Number((raw as Record<string, unknown>).quantity) || 1)
      const quantity = opt.type === 'boolean' ? 1 : Math.max(1, Math.min(qtyRaw, opt.maxQty ?? 1))
      extras.push({
        name: opt.type === 'per_foot' ? `${opt.name} (${quantity} ft)` : opt.name,
        quantity,
        showQuantity: opt.type === 'quantity',
        pricePence: opt.pricePerUnitPence * quantity,
      })
    }
  }
  const extrasPence = extras.reduce((sum, l) => sum + l.pricePence, 0)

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
    pioneer,
    buildPence,
    chassisId: choice?.id ?? null,
    chassisLabel: choice?.summary ?? null,
    chassisPriced,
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

/** The horsebox, extras and money, as plain text. Shared by both emails. */
function quoteLines(q: PricedQuote, forCustomer: boolean): string[] {
  const lines: string[] = ['HORSEBOX', `Model: ${q.model.name}`]

  if (!q.configurable) {
    lines.push(
      q.model.availability === 'pre-built'
        ? 'Pre-built package, priced on application.'
        : 'Priced on application.'
    )
    return lines
  }

  if (q.colour && !forCustomer) lines.push(`Colour: ${q.colour}`)
  lines.push(`Body build: ${gbp(q.basePence)}`, '', 'EXTRAS')
  if (q.extras.length === 0) {
    lines.push('No extras chosen')
  } else {
    for (const e of q.extras) {
      lines.push(`- ${e.name}${e.showQuantity ? ` x ${e.quantity}` : ''}: ${gbp(e.pricePence)}`)
    }
    lines.push(`Extras total: ${gbp(q.extrasPence)}`)
  }
  if (q.pioneer) {
    const area = q.pioneer.horseArea ? ` (${q.pioneer.horseArea} horse area)` : ''
    lines.push('', `Pioneer Package${area}: ${gbp(q.pioneer.pricePence)}`)
  }

  const vatPercent = Math.round(q.vatRate * 100)
  const before = q.chassisPriced ? '' : ', before the chassis'
  lines.push(
    '',
    'PRICE',
    `Build, ex VAT: ${gbp(q.buildPence)}`,
    ...(q.chassisLabel ? [`Chassis: ${q.chassisLabel}`] : []),
    q.chassisPriced
      ? `Chassis ${q.chassisLabel ? 'guide figure' : 'figure given'}, ex VAT: ${gbp(q.chassisPence)}`
      : q.chassisId === 'new'
        ? 'Chassis cost: depends on the vehicle, to be confirmed'
        : 'Chassis cost: to be confirmed',
    `Total ex VAT${before}: ${gbp(q.totalExVatPence)}`,
    `VAT at ${vatPercent}%: ${gbp(q.vatPence)}`,
    `Total inc VAT${before}: ${gbp(q.totalIncVatPence)}`,
    '',
    'PAYMENTS, INC VAT',
    `Deposit: ${gbp(q.schedule.deposit)}`,
    q.chassisPriced
      ? `First payment, on order, including the chassis: ${gbp(q.schedule.first)}`
      : `First payment, on order, plus the chassis: ${gbp(q.schedule.first)}`,
    `Second payment, when the build starts: ${gbp(q.schedule.second)}`,
    `Final payment, on completion: ${gbp(q.schedule.final)}`
  )
  return lines
}

export function salesQuoteEmail(
  q: PricedQuote,
  customer: { name: string; email: string; phone: string; agentName?: string; marketingConsent?: boolean }
): { subject: string; text: string } {
  return {
    subject: `New configurator quote: ${q.model.name} for ${customer.name}`,
    text: [
      'CUSTOMER',
      `Name: ${customer.name}`,
      `Email: ${customer.email}`,
      `Phone: ${customer.phone}`,
      ...(customer.agentName ? [`Sales agent: ${customer.agentName}`] : []),
      '',
      ...quoteLines(q, false),
      '',
      'The customer has been sent a copy of this quote by email.',
    ].join('\n'),
  }
}

/** A first name fit to greet someone with, or null. The name is typed by
 *  whoever fills in the form, so anything odd is left out of the email. */
function greetingName(name: string): string | null {
  const first = name.trim().split(/\s+/)[0] ?? ''
  return /^[\p{L}'’-]{1,30}$/u.test(first) ? first : null
}

export function customerQuoteEmail(q: PricedQuote, name: string): { subject: string; text: string } {
  const first = greetingName(name)
  return {
    subject: 'Your J Taylor Horseboxes quote',
    text: [
      first ? `Hello ${first},` : 'Hello,',
      '',
      'Thank you for building a quote on our website. Here is what you chose. Our sales team will be in touch to go through it with you.',
      '',
      ...quoteLines(q, true),
      '',
      'All prices are ex VAT, with VAT added at the end. These figures are a guide, not a formal quote, and any chassis figure is a rough guide only. All extras are subject to model suitability, payload, axle weights and approval, and your formal quote will come from our sales team.',
      '',
      `If you have any questions, call us on ${SALES_PHONE} or reply to this email.`,
      '',
      'J Taylor Horseboxes',
    ].join('\n'),
  }
}

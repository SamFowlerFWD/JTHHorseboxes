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
import { offersZWall, needsRoom, hasRoom, EXTENSION_OPTION_ID, LAYOUT_LABELS } from './layout'
import { brandedEmailHtml, brandedEmailText, type EmailContent, type EmailSection } from '@/lib/email-layout'

const SALES_PHONE = '01603 552109'

export type QuoteLine = { name: string; quantity: number; showQuantity: boolean; pricePence: number }

export type PricedQuote = {
  model: Model
  configurable: boolean
  colour: string
  basePence: number
  extras: QuoteLine[]
  extrasPence: number
  /** Extras that are standard on this model, listed as included */
  included: string[]
  /** Z wall layout chosen, or null if the model has no layout choice */
  zWall: boolean | null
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
        name: opt.type === 'per_foot' ? `${opt.name} (${quantity} ft)` : opt.name,
        quantity,
        showQuantity: opt.type === 'quantity',
        pricePence: opt.pricePerUnitPence * quantity,
      })
    }
  }
  const extrasPence = extras.reduce((sum, l) => sum + l.pricePence, 0)
  const included = configurable
    ? cfg.options.filter(o => o.includedOn?.includes(model.slug)).map(o => o.name)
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

/** A quote email, as HTML in the JTH layout with a plain-text copy. */
export type QuoteEmail = { subject: string; text: string; html: string }

const DISCLAIMER =
  'All prices are ex VAT, with VAT added at the end. These figures are a guide, not a formal quote, and any chassis figure is a rough guide only. All extras are subject to model suitability, payload, axle weights and approval, and your formal quote will come from our sales team.'

/** The horsebox, extras and money. Shared by both emails. */
function quoteSections(q: PricedQuote, forCustomer: boolean): EmailSection[] {
  const horsebox: EmailSection = {
    title: forCustomer ? 'Your horsebox' : 'Horsebox',
    rows: [
      { label: 'Model', value: q.model.name },
      ...(q.zWall === null ? [] : [{ label: 'Layout', value: q.zWall ? LAYOUT_LABELS.zWall : LAYOUT_LABELS.standard }]),
    ],
  }
  if (!q.configurable) {
    horsebox.note =
      q.model.availability === 'pre-built'
        ? 'Pre-built package, priced on application.'
        : 'Priced on application.'
    return [horsebox]
  }

  // The colour is typed in by whoever fills in the form, so only sales see it
  if (q.colour && !forCustomer) horsebox.rows.push({ label: 'Colour', value: q.colour })
  horsebox.rows.push({ label: 'Body build, ex VAT', value: gbp(q.basePence) })
  if (q.pioneer) {
    const area = q.pioneer.horseArea ? ` (${q.pioneer.horseArea} horse area)` : ''
    horsebox.rows.push({ label: `Pioneer Package${area}`, value: gbp(q.pioneer.pricePence) })
  }

  const extras: EmailSection = {
    title: 'Extras',
    rows: q.included.map(name => ({ label: name, value: 'Included', bullet: true })),
  }
  if (q.extras.length === 0) {
    extras.note = q.included.length ? 'No other extras chosen' : 'No extras chosen'
  } else {
    for (const e of q.extras) {
      extras.rows.push({
        label: `${e.name}${e.showQuantity ? ` x ${e.quantity}` : ''}`,
        value: gbp(e.pricePence),
        bullet: true,
      })
    }
    extras.rows.push({ label: 'Extras total, ex VAT', value: gbp(q.extrasPence), emphasis: 'total' })
  }

  const vatPercent = Math.round(q.vatRate * 100)
  const before = q.chassisPriced ? '' : ', before the chassis'
  const price: EmailSection = {
    title: 'Price',
    rows: [
      { label: 'Build, ex VAT', value: gbp(q.buildPence) },
      ...(q.chassisLabel ? [{ label: 'Chassis', value: q.chassisLabel }] : []),
      q.chassisPriced
        ? { label: `Chassis ${q.chassisLabel ? 'guide figure' : 'figure given'}, ex VAT`, value: gbp(q.chassisPence) }
        : {
            label: q.chassisId === 'new' ? 'Chassis cost (depends on the vehicle)' : 'Chassis cost',
            value: 'To be confirmed',
          },
      { label: `Total ex VAT${before}`, value: gbp(q.totalExVatPence), emphasis: 'total' },
      { label: `VAT at ${vatPercent}%`, value: gbp(q.vatPence) },
      { label: `Total inc VAT${before}`, value: gbp(q.totalIncVatPence), emphasis: 'grand' },
    ],
  }

  const payments: EmailSection = {
    title: 'Payments, inc VAT',
    rows: [
      { label: 'Deposit', value: gbp(q.schedule.deposit) },
      {
        label: q.chassisPriced
          ? 'First payment, on order, including the chassis'
          : 'First payment, on order, plus the chassis',
        value: gbp(q.schedule.first),
      },
      { label: 'Second payment, when the build starts', value: gbp(q.schedule.second) },
      { label: 'Final payment, on completion', value: gbp(q.schedule.final) },
    ],
  }

  return [horsebox, extras, price, payments]
}

function headline(q: PricedQuote): string {
  if (!q.configurable) return q.model.name
  return `${q.model.name}, ${gbp(q.totalIncVatPence)} inc VAT${q.chassisPriced ? '' : ' before the chassis'}`
}

export function salesQuoteEmail(
  q: PricedQuote,
  customer: { name: string; email: string; phone: string },
  copySent: boolean
): QuoteEmail {
  const content: EmailContent = {
    preheader: `${customer.name}: ${headline(q)}`,
    heading: 'New configurator quote',
    intro: [
      copySent
        ? `${customer.name} has built a quote on the website and has been sent a copy by email. Reply to this email to answer them.`
        : `${customer.name} has built a quote on the website. No copy was sent to them, because this address has already had today's limit of copies. Reply to this email to answer them.`,
    ],
    sections: [
      {
        title: 'Customer',
        rows: [
          { label: 'Name', value: customer.name },
          { label: 'Email', value: customer.email },
          { label: 'Phone', value: customer.phone },
        ],
      },
      ...quoteSections(q, false),
    ],
  }
  return {
    subject: `New configurator quote: ${q.model.name} for ${customer.name}`,
    text: brandedEmailText(content),
    html: brandedEmailHtml(content),
  }
}

/** A first name fit to greet someone with, or null. The name is typed by
 *  whoever fills in the form, so anything odd is left out of the email. */
function greetingName(name: string): string | null {
  const first = name.trim().split(/\s+/)[0] ?? ''
  return /^[\p{L}'’-]{1,30}$/u.test(first) ? first : null
}

export function customerQuoteEmail(q: PricedQuote, name: string): QuoteEmail {
  const first = greetingName(name)
  const content: EmailContent = {
    preheader: `${headline(q)}. Our sales team will be in touch.`,
    heading: 'Your horsebox quote',
    intro: [
      first ? `Hello ${first},` : 'Hello,',
      'Thank you for building a quote on our website. Here is what you chose. Our sales team will be in touch to go through it with you.',
    ],
    sections: quoteSections(q, true),
    outro: [`If you have any questions, call us on ${SALES_PHONE} or reply to this email.`],
    smallPrint: DISCLAIMER,
  }
  return {
    subject: 'Your J Taylor Horseboxes quote',
    text: brandedEmailText(content, 'J Taylor Horseboxes'),
    html: brandedEmailHtml(content),
  }
}

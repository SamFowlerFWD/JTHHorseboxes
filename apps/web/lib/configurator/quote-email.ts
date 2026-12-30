/**
 * The emails sent when someone submits the configurator: a readable summary
 * for the sales team, and a confirmation for the customer.
 *
 * Prices are worked out again here from data/pricing.json, not taken from
 * the browser. The customer's email goes out from JTH's address, so a figure
 * edited in the browser must not end up in it. The sums follow the
 * configurator's own (lib/configurator/store.ts), so they match the screen.
 */
import { LAYOUT_LABELS } from './layout'
import { gbp, type PricedQuote } from './price-quote'
import { brandedEmailHtml, brandedEmailText, type EmailContent, type EmailSection } from '@/lib/email-layout'

export { priceSubmittedQuote, gbp, type PricedQuote, type QuoteLine } from './price-quote'

const SALES_PHONE = '01603 552109'

/** A quote email, as HTML in the JTH layout with a plain-text copy. */
export type QuoteEmail = { subject: string; text: string; html: string }

const DISCLAIMER =
  'All prices are ex VAT, with VAT added at the end. These figures are a guide, not a formal quote, and any chassis figure is a rough guide only. All extras are subject to model suitability, payload, axle weights and approval, and your formal quote will come from our sales team.'

/** The horsebox, extras and money. Shared by both emails. When a customer
 *  sends several builds to compare, each section is headed with its build. */
function quoteSections(q: PricedQuote, forCustomer: boolean, build?: number): EmailSection[] {
  const head = (title: string) => (build ? `Build ${build}, ${q.model.name}: ${title.toLowerCase()}` : title)
  const horsebox: EmailSection = {
    title: build ? `Build ${build}: ${q.model.name}` : forCustomer ? 'Your horsebox' : 'Horsebox',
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
    title: head('Extras'),
    rows: q.included.map(i => ({ label: i.name, value: 'Included', bullet: true })),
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
  const before = q.chassisPriced || q.chassisOwn ? '' : ', before the chassis'
  const price: EmailSection = {
    title: head('Price'),
    rows: [
      { label: 'Build, ex VAT', value: gbp(q.buildPence) },
      ...(q.chassisLabel ? [{ label: 'Chassis', value: q.chassisLabel }] : []),
      q.chassisPriced
        ? { label: `Chassis ${q.chassisLabel ? 'guide figure' : 'figure given'}, ex VAT`, value: gbp(q.chassisPence) }
        : q.chassisOwn
          ? { label: 'Chassis cost', value: forCustomer ? 'None, you are supplying it' : 'None, the customer is supplying it' }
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
    title: head('Payments, inc VAT'),
    rows: [
      { label: 'Deposit', value: gbp(q.schedule.deposit) },
      {
        label: q.chassisPriced
          ? 'First payment, on order, including the chassis'
          : q.chassisOwn
            ? 'First payment, on order'
            : 'First payment, on order, plus the chassis',
        value: gbp(q.schedule.first),
      },
      { label: 'Second payment, when the build starts', value: gbp(q.schedule.second) },
      { label: 'Final payment, on completion', value: gbp(q.schedule.final) },
    ],
  }

  return [horsebox, extras, price, payments]
}

/** The total, inc VAT, in a few words */
function totalText(q: PricedQuote): string {
  if (!q.configurable) return 'Priced on application'
  return `${gbp(q.totalIncVatPence)} inc VAT${q.chassisPriced || q.chassisOwn ? '' : ' before the chassis'}`
}

function headline(quotes: PricedQuote[]): string {
  if (quotes.length > 1) return `${quotes.length} builds to compare: ${modelList(quotes)}`
  const q = quotes[0]
  return q.configurable ? `${q.model.name}, ${totalText(q)}` : q.model.name
}

/** "Professional 35", "Professional 35 and Principle 35", ... */
function modelList(quotes: PricedQuote[]): string {
  const names = quotes.map(q => q.model.name)
  return names.length <= 1 ? names[0] ?? '' : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

/** Every build's sections. With more than one, a short list of the builds
 *  and their totals comes first, so they can be compared at a glance. */
function buildSections(quotes: PricedQuote[], forCustomer: boolean): EmailSection[] {
  if (quotes.length === 1) return quoteSections(quotes[0], forCustomer)
  const summary: EmailSection = {
    title: forCustomer ? 'Your builds' : 'Builds to compare',
    rows: quotes.map((q, i) => ({ label: `Build ${i + 1}: ${q.model.name}`, value: totalText(q) })),
  }
  return [summary, ...quotes.flatMap((q, i) => quoteSections(q, forCustomer, i + 1))]
}

export function salesQuoteEmail(
  quotes: PricedQuote[],
  customer: { name: string; email: string; phone: string },
  copySent: boolean
): QuoteEmail {
  const several = quotes.length > 1
  const content: EmailContent = {
    preheader: `${customer.name}: ${headline(quotes)}`,
    heading: 'New configurator quote',
    intro: [
      `${customer.name} has built ${several ? `${quotes.length} quotes to compare` : 'a quote'} on the website. ${
        copySent
          ? 'They have been sent a copy by email.'
          : "No copy was sent to them, because this address has already had today's limit of copies."
      } Reply to this email to answer them.`,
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
      ...buildSections(quotes, false),
    ],
  }
  return {
    subject: `New configurator quote${several ? 's' : ''}: ${modelList(quotes)} for ${customer.name}`,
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

export function customerQuoteEmail(quotes: PricedQuote[], name: string): QuoteEmail {
  const first = greetingName(name)
  const several = quotes.length > 1
  const content: EmailContent = {
    preheader: `${headline(quotes)}. Our sales team will be in touch.`,
    heading: several ? 'Your horsebox quotes' : 'Your horsebox quote',
    intro: [
      first ? `Hello ${first},` : 'Hello,',
      several
        ? `Thank you for building quotes on our website. Here are the ${quotes.length} builds you chose to compare. Our sales team will be in touch to go through them with you.`
        : 'Thank you for building a quote on our website. Here is what you chose. Our sales team will be in touch to go through it with you.',
    ],
    sections: buildSections(quotes, true),
    outro: [`If you have any questions, call us on ${SALES_PHONE} or reply to this email.`],
    smallPrint: DISCLAIMER,
  }
  return {
    subject: several ? 'Your J Taylor Horseboxes quotes' : 'Your J Taylor Horseboxes quote',
    text: brandedEmailText(content, 'J Taylor Horseboxes'),
    html: brandedEmailHtml(content),
  }
}

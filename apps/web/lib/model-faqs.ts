/**
 * The questions on a model page.
 *
 * One list, used twice: rendered on the page, and sent to search engines as
 * FAQPage structured data. They used to be two different lists, so the
 * structured data described questions and answers a visitor could not see,
 * which Google's rules forbid, and the hidden set promised a "comprehensive
 * structural warranty covering all manufacturing defects" that the page
 * itself never claimed.
 *
 * Every answer is assembled from the model's own entry in
 * lib/model-content.ts and its price in data/pricing.json. Nothing about a
 * model is typed here, so an answer cannot disagree with the specification
 * printed above it.
 */
import type { ModelContent } from './model-content'
import { WORKSHOP_HOURS_SENTENCE } from './workshop'

export type ModelFaq = {
  question: string
  /** Plain text: shown on the page and sent as structured data, word for word. */
  answer: string
  /** A link shown after the answer. Not part of the structured data. */
  link?: { href: string; label: string }
}

export type FaqModel = {
  slug: string
  name: string
  content: ModelContent
  /** Body build, exc. VAT, formatted ("£19,500"). Null when priced on application. */
  price: string | null
}

/** The UK site, or the Irish one (euro prices, Irish licence wording, delivery). */
export type FaqRegion = 'GB' | 'IE'

export function warrantyPhrase(content: ModelContent): string {
  const months = content.warrantyMonths ?? 24
  return months === 24 ? '2-year' : `${months}-month`
}

/** "Up to 1 tonne, depending on extras" -> "up to 1 tonne, depending on extras", "Approx. 1.8 tonnes" -> "about 1.8 tonnes". */
function payloadInSentence(payload: string): string {
  return payload
    .replace(/^Up to\s+/i, 'up to ')
    .replace(/^Minimum\s+/i, 'at least ')
    .replace(/^Approx\.?\s+/i, 'about ')
}

function capacityInSentence(capacity: string): string {
  return capacity.replace(/\bHorses\b/g, 'horses').replace(/\bPonies\b/g, 'ponies')
}

function weightClass(slug: string): '35' | '45' | 'heavy' {
  if (slug.endsWith('35')) return '35'
  if (slug.endsWith('45')) return '45'
  return 'heavy'
}

/**
 * Licence wording approved on 7 Nov 2026 (master spec sheet, Wording row 37).
 * Change it there first.
 */
function licenceAnswer(name: string, slug: string, region: FaqRegion): string {
  if (weightClass(slug) === '35') {
    return region === 'IE'
      ? `The ${name} can be driven on a full category B (car) licence. Heavier horseboxes need at least a C1 licence.`
      : `The ${name} can be driven on a standard car licence (category B), whenever you passed your test.`
  }
  return `The ${name} needs a C1 licence, which covers vehicles from 3,500kg to 7,500kg. If you passed your car test before 1 January 1997, your licence will usually include C1 already.`
}

function carryFaq({ slug, name, content }: FaqModel, region: FaqRegion): ModelFaq {
  const question = `How much can the ${name} carry?`

  // Where the figures alone would mislead, the model says so in its own words.
  if (content.payloadAdvice) {
    return {
      question,
      answer: content.payloadAdvice,
      link: slug === 'progeny-35' ? { href: '/models/jth-progeny-45', label: 'See the Progeny 45' } : undefined,
    }
  }

  const { weights } = content.specifications
  const gross = weights['Gross Weight']
  const payload = weights['Payload']
  const capacity = weights['Horse Capacity']

  let answer = `The ${name} has a gross weight of ${gross}`
  answer += payload ? ` and a payload of ${payloadInSentence(payload)}.` : '.'
  if (capacity) answer += ` It carries ${capacityInSentence(capacity)}.`
  answer += ' Payload has to cover the horses, everyone on board, water and kit.'

  // The payload checker lives on the UK range pages, which list UK prices
  // and models not sold in Ireland, so the Irish pages do not link to it.
  const cls = weightClass(slug)
  const link =
    region === 'IE'
      ? undefined
      : cls === '35'
      ? { href: '/3-5-tonne-horseboxes#payload', label: 'Check your own load' }
      : cls === '45'
      ? { href: '/4-5-tonne-horseboxes#payload', label: 'Check your own load' }
      : payload
      ? { href: '/7-5-tonne-horseboxes#payload', label: 'Check your own load' }
      : undefined

  return { question, answer, link }
}

/**
 * The Principle 35 and Professional 35 are the pair buyers compare. Each
 * side's figures are read from its own data; the only fixed wording is the
 * three items the Professional 35's feature list names as standard.
 */
function pairFaq(model: FaqModel, all: Record<string, FaqModel>, region: FaqRegion): ModelFaq | null {
  if (model.slug !== 'principle-35' && model.slug !== 'professional-35') return null
  const principle = all['principle-35']
  const professional = all['professional-35']
  if (!principle || !professional) return null

  const side = (m: FaqModel) =>
    `a ${warrantyPhrase(m.content)} warranty${m.price ? `, from ${m.price}` : ''}`

  // Payload is said once where the two share a figure, which they do: at
  // 3.5 tonnes it is "up to", and what comes off it is the extras chosen.
  const payloadOf = (m: FaqModel) => m.content.specifications.weights['Payload']
  const a = payloadOf(principle)
  const b = payloadOf(professional)
  const payloadSentence =
    a && b
      ? a === b
        ? `Both have a payload of ${payloadInSentence(a)}. `
        : `The Principle 35 has a payload of ${payloadInSentence(a)}; the Professional 35, ${payloadInSentence(b)}. `
      : ''

  return {
    question: 'What is the difference between the Principle 35 and the Professional 35?',
    answer:
      `The Principle 35 has the shorter specification, with ${side(principle)}. ` +
      `The Professional 35 has the fuller one: padding, an electric fan with temperature and rain sensor and a reversing camera as standard, with ${side(professional)}. ` +
      payloadSentence +
      'Prices are for the body build, excluding VAT.',
    link:
      model.slug === 'principle-35'
        ? { href: `${region === 'IE' ? '/ireland' : ''}/models/professional-35`, label: 'See the Professional 35' }
        : { href: `${region === 'IE' ? '/ireland' : ''}/models/principle-35`, label: 'See the Principle 35' },
  }
}

export function buildModelFaqs(
  model: FaqModel,
  all: Record<string, FaqModel>,
  region: FaqRegion = 'GB'
): ModelFaq[] {
  const { name, content, price, slug } = model
  const safety = content.specifications.safety
  const ireland = region === 'IE'

  const faqs: (ModelFaq | null)[] = [
    {
      question: `How much does the ${name} cost?`,
      answer: price
        ? `The ${name} starts at ${price} for the body build, excluding VAT. The base vehicle is sourced separately to your requirements, so the final price depends on the chassis and the options you choose.`
        : `The ${name} is priced on application. It is built to order and the price depends on your specification, so contact us for a quotation.`,
      link: { href: '/contact', label: 'Ask for a quote' },
    },
    {
      question: `What licence do I need to drive the ${name}?`,
      answer: licenceAnswer(name, slug, region),
    },
    carryFaq(model, region),
    ...(content.faqs ?? []),
    pairFaq(model, all, region),
    safety.length > 0
      ? {
          question: `What safety equipment does the ${name} have?`,
          answer:
            `Safety equipment on the ${name} includes: ${safety.slice(0, 6).join('; ')}.` +
            (safety.length > 6 ? ' The full list is in the specification above.' : ''),
          link: { href: '#specifications', label: 'See the full specification' },
        }
      : null,
    {
      question: `What warranty comes with the ${name}?`,
      answer: `The ${name} comes with a ${warrantyPhrase(content)} warranty, and handover training is included.`,
    },
    {
      question: `Can the ${name} be built to my specification?`,
      answer: `Yes. Every ${name} is built to order: it comes with its standard specification, and a list of colours and options you can add to it.`,
    },
    {
      question: `How long does a ${name} take to build?`,
      answer: ireland
        ? `Build time for the ${name} is typically 8-12 weeks from order confirmation, depending on specification. We deliver directly to your door anywhere in Ireland, with handover training included.`
        : `Build time for the ${name} is typically 8-12 weeks from order confirmation, depending on specification. We deliver throughout the UK and Ireland, with handover training included.`,
    },
    ireland
      ? {
          question: `Do you deliver the ${name} to Ireland?`,
          answer: 'Yes. We deliver directly to customers throughout Ireland. Every delivery includes a walkthrough and training session at your door.',
        }
      : {
          question: `Can I see a ${name} before I order?`,
          answer: `You are welcome to visit our Norfolk workshop. We can't guarantee to have a ${name} in when you visit, but there will always be horseboxes to view. We are open ${WORKSHOP_HOURS_SENTENCE}. Call 01603 552109 to arrange a visit.`,
        },
    {
      question: 'Is finance available?',
      answer: ireland
        ? 'Finance can be arranged through a third party if required. Contact us for more details.'
        : 'We work with excellent finance providers and can provide referrals on request.',
    },
  ]

  return faqs.filter((f): f is ModelFaq => f !== null)
}

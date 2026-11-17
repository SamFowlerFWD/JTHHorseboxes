import type { ReactNode } from 'react'

export type FaqItem = {
  question: string
  /** Shown on the page. May contain links. */
  answer: ReactNode
  /** The same answer as plain text, for FAQPage structured data. Google
   *  requires the marked-up answer to match what the page shows. */
  answerText: string
}

/**
 * Questions as native <details>, so every answer is in the HTML (crawlable,
 * and readable with JavaScript off) and the first opens by default.
 */
export default function RangeFaq({ items }: { items: FaqItem[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item, i) => (
        <details key={item.question} className="group py-5" open={i === 0}>
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-lg font-medium text-ink marker:hidden [&::-webkit-details-marker]:hidden">
            <h3 className="font-medium">{item.question}</h3>
            <span className="mt-1 shrink-0 text-2xl leading-none text-brass transition-transform group-open:rotate-45" aria-hidden="true">+</span>
          </summary>
          <div className="mt-3 max-w-3xl text-slate-700 leading-relaxed">{item.answer}</div>
        </details>
      ))}
    </div>
  )
}

const ext = 'text-blue-700 underline underline-offset-4'

/**
 * "What happens if my horsebox is overweight?", with the 5% threshold worked
 * out for the weight class. Bands are DVSA's (Enforcement Sanctions Policy,
 * May 2026, section 10); see SOURCES in lib/range.ts.
 */
export function overweightFaq(plateKg: number, sources: { dvsa: string; payloadsArticle: string }): FaqItem {
  const fivePct = Math.round(plateKg * 0.05).toLocaleString('en-GB')
  const plate = plateKg.toLocaleString('en-GB')
  const text =
    `Driving over the plated weight is an offence, and each axle has its own limit too. Under DVSA's enforcement policy, up to 5% over usually earns a verbal warning. Beyond that the horsebox is prohibited from moving until the load is reduced, with a fixed penalty of £100, rising to £300 between 15% and 30% over, and prosecution beyond 30%. On a ${plate}kg horsebox, 5% is ${fivePct}kg. Overloading can also invalidate your insurance, and a heavier box takes longer to stop.`
  return {
    question: 'What happens if my horsebox is overweight?',
    answerText: text,
    answer: (
      <p>
        Driving over the plated weight is an offence, and each axle has its own limit too. Under{' '}
        <a href={sources.dvsa} className={ext} rel="noopener">DVSA&apos;s enforcement policy</a>, up to 5% over usually earns a
        verbal warning. Beyond that the horsebox is prohibited from moving until the load is reduced, with a fixed penalty of
        £100, rising to £300 between 15% and 30% over, and prosecution beyond 30%. On a {plate}kg horsebox, 5% is{' '}
        <strong className="font-semibold text-ink">{fivePct}kg</strong>. Overloading can also invalidate your insurance, and a
        heavier box takes longer to stop. Kevin Parker&apos;s{' '}
        <a href={sources.payloadsArticle} className={ext}>guide to horsebox payloads</a> explains the terms on a weight plate.
      </p>
    ),
  }
}

/**
 * "Can a 3.5 tonne horsebox be uprated to 4.5 tonnes?" JTH offer uprating
 * (confirmed by Sam, 17 Nov 2026); it depends on the chassis, so the answer
 * says to raise it before the build. Used on both range pages.
 */
export function uprateFaq(contactHref: string, guidanceHref: string): FaqItem {
  return {
    question: 'Can a 3.5 tonne horsebox be uprated to 4.5 tonnes?',
    answerText:
      "Yes. We offer uprating to 4.5 tonnes on a suitable chassis, which turns a box that has run short of payload into one with room to spare. Once uprated it is driven on a C1 licence, and the rules for vehicles over 3,500kg apply, as for any 4.5 tonne horsebox. If you might want to uprate later, tell us before we build so the chassis is chosen with it in mind.",
    answer: (
      <p>
        Yes. We offer uprating to 4.5 tonnes on a suitable chassis, which turns a box that has run short of payload into
        one with room to spare. Once uprated it is driven on a C1 licence, and the{' '}
        <a href={guidanceHref} className={ext} rel="noopener">rules for vehicles over 3,500kg</a> apply, as for any 4.5
        tonne horsebox. If you might want to uprate later, <a href={contactHref} className={ext}>tell us before we build</a>{' '}
        so the chassis is chosen with it in mind.
      </p>
    ),
  }
}

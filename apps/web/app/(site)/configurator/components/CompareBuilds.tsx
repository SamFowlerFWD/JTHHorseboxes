'use client'

/**
 * Save the build on screen and price another, then compare them side by side
 * (customer feedback passed on by Sam, 30 Dec 2026): for example the
 * Principle 35 against the Professional 35, without losing the first. Every
 * saved build is sent with the one on screen when the customer submits.
 *
 * Each build is priced by lib/configurator/price-quote.ts, the same sums as
 * the quote emails, so the table and the emails agree.
 */
import { useConfiguratorStore, MAX_SAVED_BUILDS } from '@/lib/configurator/store'
import { priceSubmittedQuote, type PricedQuote } from '@/lib/configurator/price-quote'
import { LAYOUT_LABELS } from '@/lib/configurator/layout'
import { useRegionPricing } from '@/lib/configurator/hooks'
import { formatPrice } from '@/lib/configurator/calculations'
import { Copy } from 'lucide-react'

type Column = { key: string; title: string; savedId: string | null; quote: PricedQuote }

export default function CompareBuilds() {
  const { savedBuilds, saveBuildAndStartAnother, openSavedBuild, removeSavedBuild, getBuildSnapshot } =
    useConfiguratorStore()

  const { region } = useRegionPricing()
  const fp = (pence: number) => formatPrice(pence / 100, region)

  const current = priceSubmittedQuote(getBuildSnapshot())
  const columns: Column[] = [
    ...savedBuilds.flatMap((b, i) => {
      const quote = priceSubmittedQuote(b.build)
      return quote ? [{ key: b.id, title: `Build ${i + 1}`, savedId: b.id, quote }] : []
    }),
    ...(current ? [{ key: 'current', title: 'This build', savedId: null, quote: current }] : []),
  ]
  const atLimit = savedBuilds.length >= MAX_SAVED_BUILDS

  // Every extra in any build, in the order first met
  const extraRows: { id: string; name: string }[] = []
  for (const c of columns) {
    for (const item of [...c.quote.included, ...c.quote.extras]) {
      if (!extraRows.some(r => r.id === item.id)) {
        extraRows.push({ id: item.id, name: item.name.replace(/ \(\d+ ft\)$/, '') })
      }
    }
  }
  const showLayout = columns.some(c => c.quote.zWall !== null)
  const complete = (q: PricedQuote) => q.chassisPriced || q.chassisOwn

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h2 className="text-lg font-semibold text-slate-900 mb-2 flex items-center gap-2">
        <Copy className="w-5 h-5 text-slate-600" />
        Compare another model
      </h2>
      <p className="text-sm text-slate-600 mb-4">
        Save this build, then price another model, such as the Principle 35 against the Professional
        35. Your extras come with you wherever the other model offers them. Every build you save is
        sent to us with this one.
      </p>
      <button
        onClick={saveBuildAndStartAnother}
        disabled={atLimit}
        className={`px-5 py-2.5 rounded-lg font-medium transition-all ${
          atLimit
            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
            : 'bg-white border border-blue-700 text-blue-800 hover:bg-blue-50'
        }`}
      >
        Save this build and price another
      </button>
      {atLimit && (
        <p className="mt-2 text-sm text-slate-500">You can compare up to {MAX_SAVED_BUILDS + 1} builds.</p>
      )}

      {savedBuilds.length > 0 && columns.length > 1 && (
        <div className="mt-6 overflow-x-auto">
          {/* Two builds fit a phone screen; more scroll sideways */}
          <table className={`w-full text-xs sm:text-sm ${columns.length > 2 ? 'min-w-[36rem]' : ''}`}>
            <caption className="sr-only">Your builds side by side. Prices are ex VAT unless marked.</caption>
            <thead>
              <tr className="border-b border-slate-200">
                <th scope="col" className="text-left font-medium text-slate-500 py-2 pr-3">
                  <span className="sr-only">Item</span>
                </th>
                {columns.map(c => (
                  <th key={c.key} scope="col" className="text-left align-bottom py-2 px-2 sm:px-3">
                    <span className="block text-xs font-normal text-slate-500">{c.title}</span>
                    <span className="block font-semibold text-slate-900">{c.quote.model.name}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {showLayout && (
                <Row label="Layout" cells={columns.map(c =>
                  c.quote.zWall === null ? '—' : c.quote.zWall ? LAYOUT_LABELS.zWall : LAYOUT_LABELS.standard)} />
              )}
              <Row label="Chassis" cells={columns.map(c => c.quote.chassisLabel ?? '—')} />
              <Row label="Body build" cells={columns.map(c => fp(c.quote.basePence))} />
              {extraRows.map(r => (
                <Row
                  key={r.id}
                  label={r.name}
                  muted
                  cells={columns.map(c => {
                    if (c.quote.included.some(i => i.id === r.id)) return 'Included'
                    const line = c.quote.extras.find(e => e.id === r.id)
                    if (!line) return '—'
                    const ft = line.name.match(/\((\d+) ft\)$/)
                    const qty = ft ? ` (${ft[1]} ft)` : line.showQuantity ? ` (x${line.quantity})` : ''
                    return `+${fp(line.pricePence)}${qty}`
                  })}
                />
              ))}
              <Row label="Extras" cells={columns.map(c => `+${fp(c.quote.extrasPence)}`)} />
              <Row
                label="Total, ex VAT"
                strong
                cells={columns.map(c => `${fp(c.quote.totalExVatPence)}${complete(c.quote) ? '' : ' before the chassis'}`)}
              />
              <Row
                label="Total, inc VAT"
                strong
                cells={columns.map(c => `${fp(c.quote.totalIncVatPence)}${complete(c.quote) ? '' : ' before the chassis'}`)}
              />
              <tr>
                <td />
                {columns.map(c => (
                  <td key={c.key} className="py-3 px-2 sm:px-3 align-top">
                    {c.savedId ? (
                      <div className="flex flex-col items-start gap-1">
                        <button
                          onClick={() => openSavedBuild(c.savedId!)}
                          className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-900"
                        >
                          Change this build
                        </button>
                        <button
                          onClick={() => removeSavedBuild(c.savedId!)}
                          className="text-slate-600 underline underline-offset-2 hover:text-slate-900"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <span className="text-slate-500">On screen now</span>
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
          <p className="mt-2 text-xs text-slate-500">
            &ldquo;Included&rdquo; means standard on that model, at no extra cost. A dash means not chosen.
          </p>
        </div>
      )}
    </div>
  )
}

function Row({ label, cells, strong, muted }: { label: string; cells: string[]; strong?: boolean; muted?: boolean }) {
  return (
    <tr className="border-b border-slate-100">
      <th scope="row" className={`text-left py-2 pr-2 sm:pr-3 font-normal ${muted ? 'text-slate-600 pl-2 sm:pl-3' : 'text-slate-700'} ${strong ? 'font-semibold text-slate-900' : ''}`}>
        {label}
      </th>
      {cells.map((cell, i) => (
        <td key={i} className={`py-2 px-2 sm:px-3 ${strong ? 'font-semibold text-slate-900' : 'text-slate-800'}`}>
          {cell}
        </td>
      ))}
    </tr>
  )
}

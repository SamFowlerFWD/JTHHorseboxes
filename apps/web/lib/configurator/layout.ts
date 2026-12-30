/**
 * The Z wall layout, and the extras that only fit with it or with a longer
 * body. James Taylor Roberts, 29 Dec 2026:
 *
 * - "The Z wall is an option at the start, no difference on price, no
 *   escape doors with Z wall." It is offered on the Professional 35.
 * - The large external tack locker and the full-length seating on one side
 *   go only with the Z wall or a rear chassis extension "from one foot".
 *
 * Which models and extras this covers is set in data/pricing.json
 * (zWallOption on a model, needsRoomOn on an extra). The configurator and
 * the quote emails both use these, so the screen and the emails agree.
 */
import pricingData from '@/data/pricing.json'
import type { PricingConfig } from '@/lib/pricing'

const cfg = pricingData as PricingConfig

export const EXTENSION_OPTION_ID = 'rear-chassis-extension'

/** Plain words for the two layouts, for the screen and the emails */
export const LAYOUT_LABELS = {
  standard: 'Standard, with escape doors',
  zWall: 'Z wall, without escape doors',
} as const

/** True if this model is offered the Z wall layout */
export function offersZWall(modelSlug: string | null | undefined): boolean {
  if (!modelSlug) return false
  return cfg.models.some(m => (m.slug === modelSlug || m.id === modelSlug) && m.zWallOption === true)
}

/** True if this extra needs the Z wall or a rear extension on this model */
export function needsRoom(optionId: string, modelSlug: string | null | undefined): boolean {
  if (!modelSlug) return false
  const opt = cfg.options.find(o => o.id === optionId)
  return !!opt?.needsRoomOn?.includes(modelSlug)
}

/** True if there is room for those extras */
export function hasRoom(zWall: boolean, extensionFeet: number): boolean {
  return zWall || extensionFeet >= 1
}

/** What the customer needs to choose first, in plain words */
export function roomNote(modelSlug: string | null | undefined): string {
  return offersZWall(modelSlug)
    ? 'Needs the Z wall layout (chosen at step 2) or a rear chassis extension of 1 ft or more.'
    : 'Needs a rear chassis extension of 1 ft or more.'
}

export const LARGE_LOCKER_ID = 'large-external-tack-locker'

/**
 * The extras in one section of the extras screen, in the order shown. The
 * rear chassis extension is shown just above the large tack locker, so a
 * customer picks the body length first (customer feedback passed on by Sam,
 * 30 Dec 2026). Where the large locker is not offered, the extension stays
 * in its own section. data/pricing.json keeps its price-list section.
 */
export function arrangeForDisplay<T extends { id: string; category: string }>(
  options: T[],
  categoryId: string
): T[] {
  const inSection = (o: T) => o.category.toLowerCase() === categoryId.toLowerCase()
  const extension = options.find(o => o.id === EXTENSION_OPTION_ID)
  const locker = options.find(o => o.id === LARGE_LOCKER_ID)
  if (!extension || !locker) return options.filter(inSection)
  const list = options.filter(o => inSection(o) && o.id !== EXTENSION_OPTION_ID)
  const at = list.findIndex(o => o.id === LARGE_LOCKER_ID)
  if (at !== -1) list.splice(at, 0, extension)
  return list
}

/** A line under the rear chassis extension saying what it is for */
export function extensionNote(modelSlug: string | null | undefined): string {
  const opens = cfg.options.filter(o => o.needsRoomOn?.includes(modelSlug ?? ''))
  if (!opens.length) return 'Makes the body longer, by 1 to 3 ft.'
  return `Makes the body longer, by 1 to 3 ft. 1 ft or more makes room for the ${joinNames(opens.map(o => o.name))}.`
}

/** "a", "a and b", "a, b and c", with each name in lower case after its
 *  first letter, to sit inside a sentence */
export function joinNames(names: string[]): string {
  const lower = names.map(n => n.charAt(0).toLowerCase() + n.slice(1))
  if (lower.length <= 1) return lower[0] ?? ''
  return `${lower.slice(0, -1).join(', ')} and ${lower[lower.length - 1]}`
}

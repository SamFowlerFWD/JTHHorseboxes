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

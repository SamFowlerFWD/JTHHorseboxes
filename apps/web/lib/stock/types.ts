/**
 * Which site a listing is for. Irish stock is priced in euro with mileage in
 * km and shows on jthltd.ie/ireland/in-stock; UK stock is priced in pounds
 * with mileage in miles and shows on jthltd.co.uk/horseboxes-for-sale.
 *
 * Listings saved before UK stock existed have no region; they are Irish.
 */
export type StockRegion = 'IE' | 'GB'

/**
 * How VAT applies to the price shown.
 *  - exc:  VAT is added on top (new horseboxes; the default).
 *  - inc:  the price already includes VAT.
 *  - none: no VAT is added, as with most used vehicles sold under the
 *          margin scheme.
 */
export type StockVat = 'exc' | 'inc' | 'none'

export interface StockListing {
  id: string
  model: string
  year: number
  mileage: number
  color: string
  price: number
  description: string
  features: string[]
  images: string[]
  primaryImage: number
  status: 'available' | 'sold' | 'reserved'
  /** Missing on listings saved before UK stock: read it with regionOf(). */
  region?: StockRegion
  /** New or used. Missing on older listings, which then show neither. */
  condition?: 'new' | 'used'
  /** Missing on older listings: read it with vatOf(). */
  vat?: StockVat
  createdAt: string
  updatedAt: string
}

export function regionOf(listing: Pick<StockListing, 'region'>): StockRegion {
  return listing.region === 'GB' ? 'GB' : 'IE'
}

export function vatOf(listing: Pick<StockListing, 'vat'>): StockVat {
  return listing.vat === 'inc' || listing.vat === 'none' ? listing.vat : 'exc'
}

/** The words under a price, e.g. "exc. VAT". */
export function vatNote(listing: Pick<StockListing, 'vat'>): string {
  switch (vatOf(listing)) {
    case 'inc':
      return 'inc. VAT'
    case 'none':
      return 'no VAT to add'
    default:
      return 'exc. VAT'
  }
}

export type CreateStockInput = Omit<StockListing, 'id' | 'createdAt' | 'updatedAt'>

export type UpdateStockInput = Partial<Omit<StockListing, 'id' | 'createdAt' | 'updatedAt'>>

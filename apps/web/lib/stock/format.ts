import { regionOf, type StockListing } from './types'

/**
 * Price and mileage as a listing's own site shows them: euro and km for
 * Irish stock, pounds and miles for UK stock.
 *
 * A listing saved with no price says "Price on application", never "£0" or
 * "€0": one Irish listing told Google its horsebox cost nothing on 19 Nov 2026.
 */
export function formatStockPrice(listing: Pick<StockListing, 'price' | 'region'>): string {
  if (!(listing.price > 0)) return 'Price on application'
  const uk = regionOf(listing) === 'GB'
  return new Intl.NumberFormat(uk ? 'en-GB' : 'en-IE', {
    style: 'currency',
    currency: uk ? 'GBP' : 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(listing.price)
}

export function mileageUnit(listing: Pick<StockListing, 'region'>): 'miles' | 'km' {
  return regionOf(listing) === 'GB' ? 'miles' : 'km'
}

export function formatMileage(listing: Pick<StockListing, 'mileage' | 'region'>): string {
  const uk = regionOf(listing) === 'GB'
  return `${listing.mileage.toLocaleString(uk ? 'en-GB' : 'en-IE')} ${mileageUnit(listing)}`
}

/** "New", "Used", or '' for older listings saved without one. */
export function conditionLabel(listing: Pick<StockListing, 'condition'>): string {
  if (listing.condition === 'new') return 'New'
  if (listing.condition === 'used') return 'Used'
  return ''
}

/**
 * Estimating a horse's bodyweight from two tape measurements, for the horse
 * weight calculator and the payload calculator.
 *
 * The formula is Carroll and Huntington's (1988), as the Ontario Ministry of
 * Agriculture's factsheet gives it for adult horses:
 *
 *   weight (kg) = girth (cm)² × length (cm) ÷ 11,900
 *
 * Girth is taken right behind the elbow, after the horse breathes out; length
 * from the point of the shoulder to the point of the buttock. It is an
 * estimate: a weighbridge is the accurate way (British Horse Society). It is
 * not for foals, for which the factsheet gives a different formula.
 *
 * Checked 15 Dec 2026. Worked example from the factsheet: girth 180cm and
 * length 175cm give about 475kg (the formula gives 476kg).
 */

export const WEIGHT_SOURCES = {
  /** Ontario Ministry of Agriculture, Food and Agribusiness factsheet. */
  OMAFRA: 'https://www.ontario.ca/page/estimating-body-weight-horses',
  /** Carroll CL, Huntington PJ (1988), Equine Veterinary Journal 20(1):41-45. */
  CARROLL_HUNTINGTON: 'https://pubmed.ncbi.nlm.nih.gov/3366105/',
  /** British Horse Society: weigh tapes, weighbridges and fat scoring. */
  BHS_WEIGHT: 'https://www.bhs.org.uk/horse-care-and-welfare/health-care-management/horse-health/fat-scoring-horses/',
} as const

export const CM_PER_INCH = 2.54

/** Bodyweight in kg from girth and length in centimetres, rounded to 5kg. */
export function estimateWeightKg(girthCm: number, lengthCm: number): number | null {
  if (!Number.isFinite(girthCm) || !Number.isFinite(lengthCm)) return null
  // Outside these ranges the inputs are a typing slip, not a horse.
  if (girthCm < 80 || girthCm > 280 || lengthCm < 60 || lengthCm > 260) return null
  const kg = (girthCm * girthCm * lengthCm) / 11900
  return Math.round(kg / 5) * 5
}

/**
 * The licence a plated weight needs in Great Britain (gov.uk/driving-licence-
 * categories): B up to 3,500kg, C1 from 3,500kg to 7,500kg, C above that.
 * A trailer is a separate matter and is not covered here.
 */
export function licenceForPlate(plateKg: number): 'B' | 'C1' | 'C' | null {
  if (!Number.isFinite(plateKg) || plateKg <= 0) return null
  if (plateKg <= 3500) return 'B'
  if (plateKg <= 7500) return 'C1'
  return 'C'
}

export const LICENCE_WORDS: Record<'B' | 'C1' | 'C', string> = {
  B: 'a standard car licence (category B)',
  C1: 'a C1 licence, usually already held if you passed your car test before 1 January 1997',
  C: 'a category C (HGV) licence',
}

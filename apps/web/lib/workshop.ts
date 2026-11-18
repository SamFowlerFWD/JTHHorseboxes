/**
 * The workshop's address: the one a customer drives to.
 *
 * Sam confirmed Tucks Farm on 18 Nov 2026. Six different addresses for JTH
 * were online at the time (docs/OFFSITE_SEO_PLAN.md, section 2.1), and this
 * site gave "Beeston" with a postcode from a different Beeston. Every page,
 * and the data the site gives search engines, reads the address from here,
 * so the site at least says it one way.
 *
 * "Beeston Road" comes from the property and planning records for the
 * postcode. Thomson Local, the one directory that had this address, leaves
 * the road out.
 *
 * This is not the registered office (24e Norwich Street, Dereham), which
 * belongs on the legal pages only.
 */
export const WORKSHOP = {
  name: 'J Taylor Horseboxes',
  street: 'Tucks Farm, Beeston Road',
  village: 'Great Dunham',
  postTown: "King's Lynn",
  county: 'Norfolk',
  postcode: 'PE32 2LX',
  /** Where Google Maps puts Tucks Farm, on Beeston Road (read 18 Nov 2026). */
  latitude: 52.695,
  longitude: 0.7883,
} as const

/**
 * When the workshop is open: Monday to Friday 8am to 5pm, Saturday 9am to
 * 1pm, closed on Sunday.
 *
 * These are the hours on JTH's Google Business Profile, which Sam confirmed
 * as the right ones on 18 Nov 2026. Until then this site said 9am to 5pm with
 * weekends by appointment, in six places, each typed by hand. Every page,
 * and the data the site gives search engines, now reads the hours from here.
 *
 * If the hours change, change them here and on the Google profile together.
 */
export const WORKSHOP_HOURS = [
  {
    days: 'Monday to Friday',
    schemaDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '08:00',
    closes: '17:00',
    times: '8am to 5pm',
  },
  {
    days: 'Saturday',
    schemaDays: ['Saturday'],
    opens: '09:00',
    closes: '13:00',
    times: '9am to 1pm',
  },
] as const

/** The day the workshop is shut. */
export const WORKSHOP_CLOSED_DAY = 'Sunday'

/** The hours as part of a sentence: "We are open ...". */
export const WORKSHOP_HOURS_SENTENCE = WORKSHOP_HOURS.map(
  (h) => `${h.days}, ${h.times}`
).join(', and ')

/** The whole address on one line. */
export const WORKSHOP_ADDRESS_LINE = `${WORKSHOP.street}, ${WORKSHOP.village}, ${WORKSHOP.postTown}, ${WORKSHOP.county} ${WORKSHOP.postcode}`

/** For tight spaces: no road, no post town. */
export const WORKSHOP_ADDRESS_SHORT = `Tucks Farm, ${WORKSHOP.village}, ${WORKSHOP.county} ${WORKSHOP.postcode}`

/**
 * Directions by address, not by business name. A search for the name lands
 * on the Google Business Profile, whose pin was in Beeston village, about
 * a mile and a half from the workshop, when this was written. This link was opened
 * on 18 Nov 2026 and lands on "Tucks Farm" on Beeston Road.
 */
export const WORKSHOP_DIRECTIONS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${WORKSHOP.street}, ${WORKSHOP.village}, ${WORKSHOP.postTown} ${WORKSHOP.postcode}`
)}`

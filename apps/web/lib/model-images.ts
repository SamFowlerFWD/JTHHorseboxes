/**
 * Alt text for the model photographs, keyed by model slug and filename.
 *
 * Every gallery image used to be described as "<Model> view 1", "view 2",
 * which tells a screen reader and an image search nothing. Each entry here
 * was written by looking at the photograph (17 Nov 2026), and says only
 * what is in it: the view, the colour, the setting. Add an entry when a
 * photograph is added to a model's `gallery`.
 *
 * The JTH Principle, Professional and Progeny 45 use the same photographs
 * as their 3.5 tonne counterparts, so those entries differ only in the name.
 */
export const MODEL_IMAGE_ALTS: Record<string, Record<string, string>> = {
  'professional-35': {
    '01.webp': 'Professional 35 horsebox in blue, side view with the ramp lowered and upper doors open, on a farm lane',
    '02.webp': 'Professional 35 horsebox in silver, rear three-quarter view on a country lane with the rear door closed',
    '03.webp': 'Professional 35 horsebox in dark blue, rear three-quarter view on a country lane under a grey sky',
    '04.webp': 'Professional 35 horsebox in blue with white side graphics, front three-quarter view on a gravel drive',
    '05.webp': 'Professional 35 cab with three black diamond-quilted seats and JTH Professional embroidered headrests',
  },
  'principle-35': {
    '01.webp': 'Principle 35 horsebox in blue, close view through the open side doors to the barred stall partition',
    '02.webp': 'Principle 35 horse area viewed through the open partition gates, with a centre post and black-lined lower walls',
    '03.webp': 'Principle 35 horse area looking along the stall partition towards the open side ramp and a field beyond',
    '04.webp': 'Principle 35 cab seat headrest in black with the JTH Principle logo embroidered in white',
    'cover.webp': 'Principle 35 horsebox in light grey, front three-quarter view on a concrete yard outside an open workshop',
  },
  'progeny-35': {
    '01.webp': 'Progeny 35 horse area seen through the open upper side doors, with a barred partition and padded divider',
    '02.webp': 'Progeny 35 crew cab with two front seats and a second row behind, in black diamond-quilted upholstery',
    '03.webp': 'Progeny 35 crew cab seen through the open door, front and rear seats with JTH Progeny headrests',
    '04.webp': 'Progeny 35 rear crew seats and seat belts viewed between the two front seats, in black quilted upholstery',
    '05.webp': 'Progeny 35 seat headrest close-up with the JTH Progeny logo embroidered in white on black',
  },
  'aeos-edge-45': {
    'hero.jpg': 'Aeos Edge 45 horsebox in metallic green, front three-quarter view on a country lane beside a hedge',
    'blue-front.jpg': 'Aeos Edge 45 horsebox in blue, front three-quarter view in a car park with lawns and pine trees behind',
    'layout.jpg': 'Aeos Edge 45 floor plan, with measurements',
  },
  'aeos-freedom-45': {
    '01.webp': 'Aeos Freedom 45 living area with wood-effect units, a glass-lidded worktop unit under a window and sockets',
    '02.webp': 'Aeos Freedom 45 horsebox in silver, side view with the ramp lowered and the partition closed, on an earth yard',
    '03.webp': 'Aeos Freedom 45 horsebox in silver, close side view with the ramp lowered and the partition swung open',
    '04.webp': 'Aeos Freedom 45 living area seen from above, with worktop, window, overhead locker and tile-effect floor',
    '07.webp': 'Aeos Freedom 45 horsebox in silver and black, front three-quarter view on a drive beside hedges and parkland',
  },
  'aeos-discovery-45': {
    '01.webp': 'Aeos Discovery 45 living area with a grey quilted bench seat under a window, overhead lockers and tall cupboard',
    '02.webp': 'Aeos Discovery 45 living area from above, two facing grey quilted bench seats and a table laid for a meal',
    '03.webp': 'Aeos Discovery 45 horsebox in pale blue, rear three-quarter view in a car park beside parkland',
    '04.webp': 'Aeos Discovery 45 horsebox in blue, front three-quarter view on tarmac with parkland and trees behind',
    '05.webp': 'Aeos Discovery 45 horsebox in blue, low-angle front three-quarter view against a clear blue sky',
    '06.webp': 'Aeos Discovery 45 horsebox in blue, side ramp lowered and top door raised, beside a metal-clad building',
  },
  'aeos-edge-st-45': {
    'hero.jpg': 'Aeos Edge ST 45 horsebox in metallic green, front three-quarter view on a country lane beside a hedge',
    'layout.jpg': 'Aeos Edge 45 floor plan with measurements, the layout the Edge ST 45 shares',
  },
  'aeos-discovery-72': {
    '04.webp': 'Aeos Discovery 72 horsebox in pale green, front three-quarter view with the side ramp lowered and stall gates shut',
    '05.webp': 'Aeos Discovery 72 horsebox in pale green, rear three-quarter view showing the rear door and side lockers',
    '08.webp': 'Aeos Discovery 72 horsebox in pale green, seen from the rear corner with open parkland behind',
  },
  'jth-principle-45': {
    '01.webp': 'JTH Principle 45 horsebox in blue, close view through the open side doors to the barred stall partition',
    '02.webp': 'JTH Principle 45 horse area viewed through the open partition gates, with a centre post and black-lined lower walls',
    '03.webp': 'JTH Principle 45 horse area looking along the stall partition towards the open side ramp and a field beyond',
    '04.webp': 'JTH Principle 45 cab seat headrest in black with the JTH Principle logo embroidered in white',
  },
  'jth-professional-45': {
    '01.webp': 'JTH Professional 45 horsebox in blue, side view with the ramp lowered and upper doors open, on a farm lane',
    '02.webp': 'JTH Professional 45 horsebox in silver, rear three-quarter view on a country lane with the rear door closed',
    '03.webp': 'JTH Professional 45 horsebox in dark blue, rear three-quarter view on a country lane under a grey sky',
    '04.webp': 'JTH Professional 45 horsebox in blue with white side graphics, front three-quarter view on a gravel drive',
    '05.webp': 'JTH Professional 45 cab with three black diamond-quilted seats and JTH Professional embroidered headrests',
  },
  'jth-progeny-45': {
    '01.webp': 'JTH Progeny 45 horse area seen through the open upper side doors, with a barred partition and padded divider',
    '02.webp': 'JTH Progeny 45 crew cab with two front seats and a second row behind, in black diamond-quilted upholstery',
    '03.webp': 'JTH Progeny 45 crew cab seen through the open door, front and rear seats with JTH Progeny headrests',
    '04.webp': 'JTH Progeny 45 rear crew seats and seat belts viewed between the two front seats, in black quilted upholstery',
  },
  'helios-75': {
    'hero.jpg': 'Helios 75 horsebox in metallic gold, low front three-quarter view beside an industrial building',
    '01.webp': 'Helios 75 horsebox in purple and champagne, side view of the passenger side with the living door and lockers, on a concrete yard',
    '02.webp': "Helios 75 horsebox in purple and champagne, front three-quarter view of the driver's side on a concrete yard",
    '03.webp': 'Helios 75 horsebox from the front, purple cab under a champagne luton with HORSES lettering',
    '04.webp': "Helios 75 horsebox in purple and champagne, driver's side seen from near the rear, with horse-area windows and lockers",
    '05.webp': "Helios 75 horsebox, rear three-quarter view of the driver's side, purple ramp with red edging and HORSES lettering",
    '06.webp': 'Helios 75 horsebox, rear three-quarter view of the passenger side with the ramp closed, under a cloudy sky',
    '07.webp': 'Helios 75 horsebox from the rear with the ramp closed, HORSES lettering and rows of round rear lights',
    '08.webp': 'Helios 75 with the rear ramp lowered onto a yard, two padded gates closing off the horse area',
    '09.webp': 'Helios 75 horse area seen from the rear, a stainless steel partition with a padded grey lower panel and barred windows',
    '10.webp': 'Helios 75 horse area close-up, stainless steel partition with a padded grey lower panel against white walls',
    '11.webp': 'Helios 75 living door open, showing a curved step and an inner door with a window',
    '12.webp': 'Helios 75 living area seat in cream and plum diamond-quilted leather, under two windows and overhead lockers',
    '13.webp': 'Helios 75 wood-effect overhead lockers above two windows and the quilted leather seat',
    '14.webp': 'Helios 75 kitchen with sink and hob under glass lids, oven and fridge below a wall-mounted TV, the luton bed and cab beyond',
    '15.webp': 'Helios 75 kitchen wall with switches for the fridge and mood lighting, a touch-screen control panel, a double socket and a water level gauge',
    '16.webp': 'Helios 75 living area, a mirrored door and the door through to the horse area, with labelled light switches beside them',
    '17.webp': 'Helios 75 door from the living area open onto the horse area, with switches for power, horse light, fan and rug heater',
    '18.webp': 'Helios 75 cab with cream and plum diamond-quilted leather seats, Helios embroidered on the seat and steering wheel',
    'layout.webp': 'Helios 75 floor plan: right-hand seat layout with three stalls',
  },
}

/** Alt text for `/models/<slug>/<file>`, falling back to the model's name. */
export function modelImageAlt(slug: string, file: string, modelName: string): string {
  const name = file.split('/').pop() ?? file
  return MODEL_IMAGE_ALTS[slug]?.[name] ?? `${modelName} horsebox`
}

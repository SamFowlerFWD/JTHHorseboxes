/**
 * What each article needs for search that its imported text does not carry:
 * a title and description written for it, and the pages on this site a
 * reader of that article should be sent to next.
 *
 * Before this file, no article had a title of its own (every one was
 * "<Article name> | JTH Horseboxes"), ten had descriptions too long to show
 * (two shared one 917-character description, about hearing, on an article
 * about vibration), and not one of the 19 linked to the 3.5 or 4.5 tonne
 * pages they are the evidence for.
 *
 * It sits beside posts.json, not in it, because a re-import of the articles
 * would overwrite posts.json (see lib/blog/posts.ts).
 *
 * Descriptions say what the article covers and nothing it does not. They
 * are also shown as the standfirst at the top of the article.
 */
import type { InlineLink, Repoint } from './article-html'

export type NextLink = { href: string; label: string; line: string }

export type ArticleSeo = {
  /** The whole <title>. */
  metaTitle: string
  metaDescription: string
  /** Shown under the article as "Where to go next". Two or three. */
  next: NextLink[]
  /** Plain mentions in the text to link, first occurrence only. */
  inline?: InlineLink[]
  /** Existing links to re-target, matched on their visible text. */
  repoint?: Repoint[]
}

const R35 = '/3-5-tonne-horseboxes'
const R45 = '/4-5-tonne-horseboxes'

const r35 = (line: string): NextLink => ({ href: R35, label: '3.5 tonne horseboxes', line })
const r45 = (line: string): NextLink => ({ href: R45, label: '4.5 tonne horseboxes', line })

const checker: NextLink = {
  href: `${R35}#payload`,
  label: 'Check your own load',
  line: 'Add up your horses, people, water and kit against the payload of any of our models.',
}
const checklist: NextLink = {
  href: `${R35}#safety-heading`,
  label: 'What makes a 3.5 tonne horsebox safe',
  line: 'The checks we would make on any horsebox, whoever built it.',
}

// The same three serve every article about how a horsebox is put together.
const build: NextLink[] = [
  checklist,
  r35('The safety equipment fitted to each of our 3.5 tonne models.'),
  r45('The safety equipment on every Aeos and JTH 4.5 tonne model.'),
]

// And these, every article about how a horse experiences the journey.
const horse: NextLink[] = [
  r35('Our 3.5 tonne models, with the safety equipment on each listed.'),
  r45('Our 4.5 tonne models, Aeos and JTH, with the same detail.'),
  checklist,
]

export const articleSeo: Record<string, ArticleSeo> = {
  // ── Horsebox advice ────────────────────────────────────────────────────
  'horsebox-payloads': {
    metaTitle: 'Horsebox Payloads Explained: MAM, Weight & Axles | JTH',
    metaDescription:
      'Kevin Parker explains horsebox payload: MAM and unladen weight, what a weight certificate should show, typical horse weights and axle loading.',
    next: [
      checker,
      r35('What up to a tonne of payload carries, model by model.'),
      r45('The payload for two horses, and the C1 licence explained.'),
    ],
    repoint: [
      { anchor: '4.5 tonne horsebox', href: R45 },
      { anchor: 'Aeos 3.5 tonne', href: R35 },
      { anchor: 'Aeos 4.5 tonne', href: R45 },
      { anchor: 'KPH 7.5 tonne Helios horsebox range', href: '/7-5-tonne-horseboxes' },
    ],
  },
  'before-you-buy-a-horsebox': {
    metaTitle: 'Before You Buy a Horsebox: What to Check | JTH',
    metaDescription:
      'Kevin Parker on buying a horsebox safely: payload and weighbridge certificates, what to check underneath, ramps, ventilation, and visiting the builder.',
    next: [
      r35('Payload and safety equipment for each model, driven on a car licence.'),
      r45('More payload on a C1 licence: every Aeos and JTH model listed.'),
      checker,
    ],
    inline: [
      { phrase: '3.5 tonnes', href: R35 },
      { phrase: '4.5 tonnes', href: R45 },
    ],
  },
  'horsebox-safety-checks': {
    metaTitle: 'Horsebox Safety Checks Before Every Trip | JTH',
    metaDescription:
      'A pre-trip checklist from Kevin Parker: documents, payload, tyres, floor and ramps, ventilation, water, gas and the emergency kit to carry.',
    next: [
      checker,
      r35('Payload and safety equipment for each of our 3.5 tonne models.'),
      r45('Payload and safety equipment for every 4.5 tonne model.'),
    ],
    repoint: [
      {
        anchor: 'https://www.jthltd.co.uk/horses-vision/',
        href: '/blog/horses-vision',
        text: 'our article on horses’ vision',
      },
    ],
  },
  'horsebox-passenger-seatbelts': {
    metaTitle: 'Horsebox Passenger Seatbelts: The Rules | JTH',
    metaDescription:
      'Can seatbelts be added to existing horsebox seating? Kevin Parker answers the common questions and sets out current seatbelt legislation.',
    next: [
      {
        href: '/models/jth-progeny-45',
        label: 'JTH Progeny 45',
        line: 'Our crew cab horsebox at 4.5 tonnes, where there is payload for the crew and the horses.',
      },
      r45('Every 4.5 tonne model, with payload and the C1 licence explained.'),
      r35('What a 3.5 tonne horsebox carries once the people are counted.'),
    ],
    inline: [
      { phrase: '3.5 tonne', href: R35 },
      { phrase: '4.5 tonne horsebox', href: R45 },
    ],
  },
  'horsebox-air-brakes': {
    metaTitle: 'Horsebox Air Brakes Explained | JTH',
    metaDescription:
      'Air brakes work differently from the hydraulic brakes in a car. Kevin Parker on how they operate, load sensing valves, MOT tips and the driving test.',
    next: [
      r45('What moving up from 3.5 tonnes involves: the C1 licence, and what each model carries.'),
      { href: '/models/aeos-discovery-72', label: 'Aeos Discovery 72', line: 'Our 7.2 tonne horsebox with living.' },
      { href: '/models/helios-75', label: 'Helios 75', line: 'Our 7.5 tonne horsebox for three horses, with living.' },
    ],
  },
  'horsebox-aluminium': {
    metaTitle: 'Aluminium in Horseboxes: Where It Works and Fails | JTH',
    metaDescription:
      'Kevin Parker on aluminium in horsebox building: where it works, where it fails, and the questions to ask a builder before you spend your money.',
    next: build,
  },
  'horsebox-ventilation': {
    metaTitle: 'Horsebox Ventilation: Keeping Horses Cool | JTH',
    metaDescription:
      'Windows, roof vents, fans and air conditioning: Kevin Parker on how air moves through a horsebox, moving and parked, and how to keep horses cool.',
    next: [
      {
        href: '/models/professional-35',
        label: 'Professional 35',
        line: 'Fitted with an electric fan with a temperature and rain sensor.',
      },
      r35('The safety equipment on each 3.5 tonne model, and what to check on any box.'),
      r45('The same detail for every Aeos and JTH 4.5 tonne model.'),
    ],
  },

  // ── Horse safety ───────────────────────────────────────────────────────
  'horsebox-strength': {
    metaTitle: 'Horsebox Strength: Bulkheads, Partitions & Testing | JTH',
    metaDescription:
      'How strong should a horsebox be? Kevin Parker on bulkheads, partitions and ramps, and on taking guidance from the VBRA where the law says little.',
    next: build,
  },
  'horsebox-durability': {
    metaTitle: 'Horsebox Durability: Materials That Last | JTH',
    metaDescription:
      'Kevin Parker on what makes a horsebox last: why the materials in the horse area are chosen for a lifespan of decades, ahead of cost or ease of build.',
    next: build,
  },
  'horsebox-ramp-grip': {
    metaTitle: 'Horsebox Ramp Grip: Safe Footing for Loading | JTH',
    metaDescription:
      'Grip on the ramp and in the horse area decides how safely a horse loads and travels. Kevin Parker on the research, and the surface developed from it.',
    next: build,
    repoint: [{ anchor: 'Helios horseboxes', href: '/models/helios-75' }],
  },
  'horsebox-load-height': {
    metaTitle: 'Horsebox Load Height: Why a Low Floor Rides Better | JTH',
    metaDescription:
      'Load height is the distance from the road to the horse area floor. Kevin Parker on why a lower floor and centre of gravity make a safer horsebox.',
    next: build,
    inline: [{ phrase: 'Helios horsebox range', href: '/models/helios-75' }],
  },
  'horse-heat-and-ventilation': {
    metaTitle: 'Horse Heat and Ventilation in a Horsebox | JTH',
    metaDescription:
      'Heat stress, dehydration and “lazy air”: Kevin Parker on how heat builds in a horse area, and how the design of a horsebox removes it.',
    next: [
      {
        href: '/models/professional-35',
        label: 'Professional 35',
        line: 'Fitted with an electric fan with a temperature and rain sensor.',
      },
      r35('The safety equipment on each 3.5 tonne model, and what to check on any box.'),
      r45('The same detail for every Aeos and JTH 4.5 tonne model.'),
    ],
  },
  'horse-transport-stress': {
    metaTitle: 'Horse Transport Stress: How Horsebox Design Helps | JTH',
    metaDescription:
      'Transport stress can make horses ill, and longer journeys raise it. Kevin Parker on the research, and how a horse area is designed to reduce it.',
    next: horse,
  },
  'problematic-horses': {
    metaTitle: 'Designing a Horsebox for Problematic Horses | JTH',
    metaDescription:
      'Kevin Parker on the behaviour that causes incidents in transit, how a horse area is designed to anticipate it, and the Equi Travel Safe system.',
    next: horse,
  },
  'horses-and-vibration': {
    metaTitle: 'Horses and Vibration in Transport | JTH',
    metaDescription:
      'Vibration in transit affects a horse’s health, and little research covers it. Kevin Parker on where it comes from, and how design reduces it.',
    next: [
      { href: '/models/aeos-edge-45', label: 'Aeos Edge 45', line: 'A compact 4.5 tonne horsebox with air suspension.' },
      r45('Every 4.5 tonne model, Aeos and JTH, with payload and safety equipment.'),
      r35('Our 3.5 tonne models, with the safety equipment on each listed.'),
    ],
  },
  'horses-hearing': {
    metaTitle: 'Horses’ Hearing: Designing a Quieter Horsebox | JTH',
    metaDescription:
      'Horses hear from 14 Hz to 33 kHz, well beyond us. Kevin Parker on the noises a horsebox makes, and how its design keeps them from the horse.',
    next: horse,
    inline: [{ phrase: 'Helios 75', href: '/models/helios-75' }],
  },
  'horses-vision': {
    metaTitle: 'Horses’ Vision: Light, Colour and Loading | JTH',
    metaDescription:
      'How a horse sees colour, bright light and reflections changes how it loads. Kevin Parker on designing the horse area and its lighting around that.',
    next: horse,
  },
  'horsebox-dog-gates': {
    metaTitle: 'Horsebox Dog Gates: Travelling Dogs Safely | JTH',
    metaDescription:
      'Dogs travel in horseboxes more often than most designs allow for. Kevin Parker on dog gates, and keeping dogs secure and comfortable on the road.',
    next: [
      { href: '/models/aeos-discovery-45', label: 'Aeos Discovery 45', line: 'Our 4.5 tonne Aeos with living.' },
      r45('Every 4.5 tonne model, with payload and safety equipment.'),
      r35('Our 3.5 tonne models, driven on a car licence.'),
    ],
    inline: [{ phrase: 'Aeos Discovery 45', href: '/models/aeos-discovery-45' }],
  },

  // ── Knowledge ──────────────────────────────────────────────────────────
  'the-first-horsebox-a-tale-of-guile-invention-and-ingenuity': {
    metaTitle: 'The First Horsebox: Lord George Bentinck, 1836 | JTH',
    metaDescription:
      'The story of the first horsebox: how Lord George Bentinck got his horse Elis from Goodwood to the 1836 St Leger, and what it changed in racing.',
    next: [
      r35('Today’s 3.5 tonne horseboxes, driven on a car licence.'),
      r45('Today’s 4.5 tonne horseboxes, with payload for two horses.'),
      { href: '/about', label: 'About JTH', line: 'Who builds our horseboxes, and where.' },
    ],
  },
}

/** Category headings on /blog, in the order they are shown, with their anchors. */
export const articleCategories: { name: string; anchor: string; line: string }[] = [
  {
    name: 'Horsebox Advice',
    anchor: 'horsebox-advice',
    line: 'Payload, buying, checks before a trip, and the rules that apply.',
  },
  {
    name: 'Horse Safety',
    anchor: 'horse-safety',
    line: 'How a horse experiences a journey, and how a horsebox is built around it.',
  },
  { name: 'Knowledge & Trivia', anchor: 'knowledge-trivia', line: 'Where the horsebox came from.' },
]

export function categoryAnchor(category: string | undefined): string | null {
  return articleCategories.find((c) => c.name === category)?.anchor ?? null
}

/**
 * Model content: the copy, specification and SEO fields behind every
 * /models/<slug> page.
 *
 * Moved out of app/(site)/models/[slug]/page.tsx on 17 Nov 2026 so the
 * 3.5 and 4.5 tonne range pages can read the same figures instead of
 * retyping them. Typing a figure twice is how the site came to state the
 * same payload three different ways (see the master spec sheet,
 * docs/JTH_master_spec_sheet_2026-11-07.xlsx). Change a figure here and
 * both the model page and its range page follow.
 *
 * The Irish model pages (app/(site)/ireland/models/[slug]/page.tsx) still
 * carry their own copy.
 */

export const modelContent: Record<string, {
  /** Display name. data/pricing.json's name wins where the model is listed
   *  there; this is the fallback. */
  name: string
  /** The whole <title>. The layout's "| JTH Horseboxes" suffix is not added. */
  metaTitle: string
  /** Meta description, without a price: the page appends "From £X + VAT,
   *  body build only." for a model that has one, so the figure cannot drift
   *  from data/pricing.json. Keep under about 120 characters. */
  metaDescription: string
  /** The heading over the introduction. */
  headline: string
  /** What sort of horsebox, where it is more than the weight: "crew cab",
   *  "stallion". Shown with the weight above the model name in the <h1>. */
  kind?: string
  /** Questions that apply to this model only. Added to the standard set in
   *  lib/model-faqs.ts, shown on the page and sent as structured data. */
  faqs?: { question: string; answer: string; link?: { href: string; label: string } }[]
  /** Shown under the model name in the hero, and in Product structured data. */
  description: string
  longDescription: string[]
  features: string[]
  /** Line under the standard specification heading, where it is not the
   *  whole list: the Professional 35 lists only its upgrades */
  specIntro?: string
  /** Intro checklist; falls back to the first four features */
  highlights?: string[]
  /** Warranty length; 24 months unless a model says otherwise */
  warrantyMonths?: number
  /** Plain advice on payload, where the figures alone would mislead. Shown
   *  in place of the "how many horses" answer on the model page and under
   *  the model's card on its range page. */
  payloadAdvice?: string
  specifications: {
    dimensions: Record<string, string>
    weights: Record<string, string>
    safety: string[]
  }
  gallery: string[]
  testimonial?: {
    name: string
    role: string
    quote: string
  }
  heroImage: string
}> = {
  'professional-35': {
    name: 'Professional 35',
    metaTitle: 'Professional 35: 3.5 Tonne Competition Horsebox | JTH',
    metaDescription: 'The Professional 35 is our full-specification 3.5 tonne horsebox: padded, fan-ventilated and driven on a car licence.',
    headline: 'The full specification, for the rider who is out most weekends',
    description: 'The full specification at 3.5 tonnes, for the rider who is out most weekends. Driven on a standard car licence, and built to order in Norfolk.',
    longDescription: [
      'The Professional 35 is the fuller of our two 3.5 tonne specifications, built for riders who compete through the season. It can be driven on a standard car licence (category B), whenever you passed your test.',
      'The horse area is padded at the head, on the partition and on the top doors, with EVA wall matting up to five feet and a full aluminium bulkhead at the horse\'s head. An electric roof fan with temperature and rain sensors keeps air moving, and escape doors give you a way out without passing the horse.',
      'The groom\'s area has two seats with built-in storage, a rug and storage shelf, a clothing rail and a USB charging point. A loading light and a reversing camera are fitted as standard, and the tie rings are adjustable.',
      'Payload is up to 1 tonne, depending on the extras you choose. That carries one horse or two ponies with their kit. If you travel two horses, look at the Professional 45.',
    ],
    // James Taylor Roberts's "upgraded specification", 29 Dec 2026. It is not
    // said to include all of the Principle 35's: the stallion partition is
    // standard there but an option here. His list began "Carbon fibre floor", but Sam says
    // every horsebox has one as standard, so it is not an upgrade.
    specIntro: 'The Professional 35 has our upgraded 3.5 tonne specification.',
    features: [
      'Head, partition and top-door padding',
      '5ft-high EVA wall matting',
      'Full aluminium bulkhead at the horses’ heads',
      'Electric roof fan with temperature and rain sensors',
      'Loading light',
      'Adjustable tie rings',
      'Horse area camera and reversing camera',
      'Two groom’s area seats with built-in storage',
      'Rug and storage shelf',
      'Clothing rail',
      'USB charging point',
      'Two-year build warranty',
    ],
    highlights: [
      'Head, partition and top-door padding',
      '5ft-high EVA wall matting',
      'Electric roof fan with temperature and rain sensors',
      'Horse area camera and reversing camera',
    ],
    specifications: {
      dimensions: {
        'Overall Length': '6.32m',
        'Overall Width': '2.3m',
        'Overall Height': '3.2m',
        'Internal Height': '2.3m',
      },
      weights: {
        'Gross Weight': '3,500kg',
        'Payload': 'Up to 1 tonne, depending on extras',
        'Horse Capacity': '1 horse or 2 ponies',
        'Licence': 'Category B (car licence)',
        'Warranty': '2 year build warranty',
      },
      safety: [
        'Triple reinforced bulkhead',
        'Full height gapless, stepless & lightweight ramp',
        'Carbon fibre floor',
        'Escape doors',
        'Stallion partition available',
      ]
    },
    gallery: ['01.webp', '02.webp', '03.webp', '04.webp', '05.webp'],
    heroImage: '/models/professional-35/01.webp'
  },
  'principle-35': {
    name: 'Principle 35',
    metaTitle: 'Principle 35: 3.5 Tonne Horsebox Built to Save Weight | JTH',
    metaDescription: 'The Principle 35 keeps its specification short to save weight: a 3.5 tonne horsebox driven on a car licence.',
    headline: 'A short list of fittings, so more of the payload goes to the horse',
    description: 'The Principle 35 is specified for everyday work: a short list of fittings, so more of the payload goes to the horse. Driven on a standard car licence, and built to order in Norfolk.',
    longDescription: [
      'The Principle 35 carries a shorter specification, which keeps the weight and the price down. It draws on both the KPH Aeos QV 35 and the JTH 3.5 tonne range.',
      'Payload is up to 1 tonne, depending on the extras you choose. That carries one horse or two ponies with their kit, and every extra you add comes off it.',
      'The bespoke design allows us to tailor the horse area length and breast bar height specifically for you. In the groom\'s area you\'ll find an extra wide rear groom\'s door, long seat and internal saddle racks and bridle cups.',
      'Customers can add items from a comprehensive list of colours and extras. 12 month warranty included. For the more advanced specification, see the JTH Professional 35.'
    ],
    // James Taylor Roberts's standard specification, 29 Dec 2026. He wrote
    // "Aluminium floor"; Sam says every horsebox has a carbon fibre floor.
    features: [
      'Reinforced steel bulkhead',
      'GRP body and insulated roof',
      'Carbon fibre floor with 7mm rubber matting',
      'Stallion partition with twin escape doors',
      '4ft-high EVA wall matting',
      'Three windows with protective bars',
      'Roof vent',
      'Four internal tie rings',
      'Horse area camera',
      'Blue travel lighting',
      'Lightweight reinforced ramp',
      'Wheel arch protectors',
      'Saddle racks and bridle hooks',
      '12-month build warranty',
    ],
    highlights: [
      'Reinforced steel bulkhead',
      'Stallion partition with twin escape doors',
      '4ft-high EVA wall matting',
      'Carbon fibre floor with 7mm rubber matting',
    ],
    warrantyMonths: 12,
    specifications: {
      dimensions: {
        'Overall Length': '6.32m',
        'Overall Width': '2.3m',
        'Overall Height': '3.1m',
        'Internal Height': '2.2m',
      },
      weights: {
        'Gross Weight': '3,500kg',
        'Payload': 'Up to 1 tonne, depending on extras',
        'Horse Capacity': '1 horse or 2 ponies',
        'Licence': 'Category B (car licence)',
        'Warranty': '1 year build warranty',
      },
      safety: [
        'Triple reinforced bulkhead',
        'Gapless, stepless & lightweight ramp with barn doors',
        'Carbon fibre floor',
        'Secondary aluminium bulkhead with full size twin escape doors',
        'Stallion stall built as standard',
      ]
    },
    gallery: ['01.webp', '02.webp', '03.webp', '04.webp'],
    heroImage: '/models/principle-35/01.webp'
  },
  'progeny-35': {
    name: 'Progeny 35',
    metaTitle: 'Progeny 35: 3.5 Tonne Crew Cab Horsebox, 7 Seats | JTH',
    metaDescription: 'The Progeny 35 is a crew cab horsebox seating up to 7. At 3.5 tonnes its payload is minimal; we recommend the Progeny 45.',
    headline: 'Seats for up to seven, and what that costs in payload',
    kind: 'crew cab',
    // Payload and horse capacity corrected 17 Nov 2026 (Sam): the 1,200kg and
    // "2 horses" previously stated were wrong, and the real payload is far
    // less. No figure is published until one is weighed; the advice is that
    // the Progeny is really a 4.5 tonne horsebox.
    description: 'The JTH Progeny 35 is a crew cab horsebox with up to 7 seats. At 3.5 tonnes the crew cab leaves minimal payload, so for horses and a full crew we recommend the Progeny 45.',
    longDescription: [
      'The Progeny 35 is our crew cab horsebox, with seating for up to 7: 2-3 in the front and up to 4 in the rear crew cab.',
      'It builds on the Professional 35, adding a rear crew cab that seats up to four.',
      'Be clear about payload before you choose it. The crew cab, its seats and the people in them take weight that a 3.5 tonne horsebox cannot spare, so the Progeny 35 leaves minimal payload for horses and kit. It can be built, but it is really a 4.5 tonne horsebox: if you will travel horses with a full crew, the Progeny 45 is the one we recommend.'
    ],
    payloadAdvice: 'At 3.5 tonnes the crew cab leaves minimal payload. The Progeny 35 can be built, but for horses and a full crew we recommend the Progeny 45.',
    features: [
      'Crew cab — up to 7 seats',
      '2-3 front seats, up to 4 rear crew cab seats',
      'Premium specification throughout',
      'Premium leather upholstery',
      'Day living as standard',
      'Premium paint and graphics',
      'Reversing camera and horse area camera',
      'Hydraulic ramp option'
    ],
    specifications: {
      dimensions: {
        'Overall Length': '7.0m',
        'Overall Width': '2.3m',
        'Overall Height': '3.2m',
        'Internal Height': '2.3m',
        'Horse Area': '3.8m'
      },
      weights: {
        'Gross Weight': '3,500kg',
        'Payload': 'Minimal',
        'Horse Capacity': 'Best built at 4.5t',
        'Seating': 'Up to 7 (2-3 front + up to 4 rear crew cab)'
      },
      safety: [
        'Reversing camera and horse area camera',
        'Emergency exit doors',
        'Premium anti-slip flooring',
        'LED lighting throughout',
        'Reinforced construction'
      ]
    },
    gallery: ['01.webp', '02.webp', '03.webp', '04.webp', '05.webp'],
    heroImage: '/models/progeny-35/01.webp'
  },
  'aeos-edge-45': {
    name: 'Aeos Edge 45',
    metaTitle: 'Aeos Edge 45: Compact 4.5 Tonne Horsebox for 2 Horses | JTH',
    metaDescription: 'The Aeos Edge 45 is a compact 4.5 tonne horsebox stalled for two large horses, with air suspension and about 1.8 tonnes of payload.',
    headline: 'A compact 4.5 tonne box for two large horses',
    faqs: [
      {
        question: 'Is there a stallion version of the Aeos Edge 45?',
        answer: 'Yes. The Aeos Edge ST 45 has a fixed stallion stall partition with padding, where the Edge 45 has a sliding partition with padding and a skirt. Both are stalled for two large horses, rear facing.',
        link: { href: '/models/aeos-edge-st-45', label: 'See the Aeos Edge ST 45' },
      },
    ],
    description: 'The Aeos Edge 45 is a compact 4.5 tonne horsebox with a generous payload of approximately 1.8 tonnes. Stalled for 2 large horses with adjustable air suspension. British-built in Norfolk.',
    longDescription: [
      'The Aeos Edge 45 is a compact horsebox with a generous payload. Stalled for two large horses (rear facing) with adjustable air suspension for added stability.',
      'The groom\'s area has a large leather seat and lockable wardrobe. Stallion stall version also available (Aeos Edge ST 45).',
      'Built with the same quality and attention to detail as all Aeos models, the Edge 45 offers a practical, professional horsebox solution with all essential safety features included.'
    ],
    features: [
      'Steel construction horse ramp with slip rails',
      'Horse area with drain tube',
      'Green interior running light in horse area',
      'Horse partition with padding and skirt (sliding)',
      'Internal stainless steel tie rings x 3',
      'Internal hay net rings x 2',
      'LED interior lights',
      'Opening roof vent',
      'Luton storage (open)',
      'Horse and reversing camera',
      'Adjustable and removable breast bar (1350–1450mm)',
      'Checker plate under horses head',
      'Equi Travel Safe rails',
      'Low level ventilation for each horse',
      'Large leather seat in groom\'s area',
      'Lockable wardrobe with hanging rail',
      'Leather upholstery in groom\'s area',
      'Solar charging system',
      '800mm escape door to groom\'s area',
      'New alloy wheels with Aeos logo',
      'New deep tread tyres with Puncture Safe gel',
      'Adjustable air suspension',
      'Metallic paint (one colour)',
      'Large exterior tack locker (near side)',
      'Stainless steel saddle racks x 2',
      'Stainless steel bridle cups x 2',
      'External stainless steel tie rings x 2 with protectors',
      'Vinyl HORSES front and rear',
      'Bonded horse windows with stainless steel bars x 2',
    ],
    specifications: {
      dimensions: {
        'Overall Length': '6.70m',
        'Overall Width': '2.3m',
        'Overall Height': '3.4m',
        'Internal Height': '2.4m',
      },
      weights: {
        'Gross Weight': '4,500kg',
        'Payload': 'Approx. 1.8 tonnes',
        'Horse Capacity': '2 large horses (rear facing)',
        'Licence': 'Category C or C1',
        'Warranty': 'JTH 2 year build warranty',
      },
      safety: [
        'Reinforced and double skinned box section off-side wall',
        'Reinforced and double skinned box section bulkhead wall to cab',
        '35mm kick matting on bulkhead wall to cab',
        'Adjustable air suspension',
        '800mm escape door to groom\'s area',
        'Wide 800mm rear door with gas ram',
        'Alloy rear step',
        '12 volt power certificate',
        'Weight certificate',
      ]
    },
    gallery: ['hero.jpg', 'blue-front.jpg', 'layout.jpg'],
    heroImage: '/models/aeos-edge-45/hero.jpg'
  },
  'aeos-freedom-45': {
    name: 'Aeos Freedom 45',
    metaTitle: 'Aeos Freedom 45: 4.5 Tonne Horsebox with Day Living | JTH',
    metaDescription: 'The Aeos Freedom 45 is a 4.5 tonne horsebox for two large horses with a separate day living area, single bed and about 1.6 tonnes of payload.',
    headline: 'Day living and a bed, in a compact 4.5 tonne horsebox',
    faqs: [
      {
        question: 'Can you stay overnight in the Aeos Freedom 45?',
        answer: 'Yes. The living area has a long seat that makes a single bed, a wardrobe with two large overhead lockers, a sink, a two-burner glass hob, cold water from a 95 litre tank and a portable toilet stored under the seat. Auxiliary power charges from solar and from the engine, and there is a 240 volt hook-up.',
      },
    ],
    description: 'The Aeos Freedom 45 is a new 4.5 tonne multipurpose horsebox with separate day living area, single bed, and large payload of approximately 1.6 tonnes. Stalled for 2 large horses.',
    longDescription: [
      'The latest addition to the Aeos range, evolved from the Aeos Hybrid (our best selling horsebox). The Freedom 45 works equally well across many disciplines.',
      'Designed to offer a large payload and separate day living area with bed, whilst remaining compact in overall length. Stalled for two large horses (rear facing) with adjustable air suspension.',
      'The living area has a long seat, single bed, wardrobe, sink and hob plus two large overhead lockers. All essentials for overnight stays including a portable toilet and an auxiliary battery system with solar and engine charging.'
    ],
    features: [
      'Steel construction horse ramp with slip rails',
      'Horse area with drain tube',
      'Green interior running light in horse area',
      'Horse partition with padding and skirt (sliding)',
      'Internal stainless steel tie rings x 3',
      'Internal hay net rings x 2',
      'LED interior lights',
      'Opening roof vent',
      'Luton storage (open)',
      'Horse and reversing camera',
      'Breast bar 1350–1450mm high',
      'Checker plate under horses head',
      'Equi Travel Safe rails',
      'Low level ventilation for each horse',
      'Tack area seat/bed (single bed)',
      'Portable toilet stored under seat/bed',
      'Cold water with 95L water tank',
      'Modern glass hob with 2 burner',
      'Sink and flush fitting drawer',
      'Leather seats with lumbar support',
      'Designer wood finish in living area',
      'RGBW LED strip lights and reading lights',
      'Wardrobe with two large overhead lockers',
      'Auxiliary power with solar and engine charging',
      '240 volt hook up with double sockets and mains lead',
      'USB charging points',
      'Opening roof vent with fly screen and blackout blind',
      'Offset bulkhead wall with jockey door',
      'New alloy wheels with Aeos logo',
      'New deep tread tyres with Puncture Safe gel',
      'Adjustable air suspension',
      'Metallic paint (one colour)',
      'Large exterior tack locker (near side)',
      'Stainless steel saddle racks x 2 and bridle cups x 2',
      'External stainless steel tie rings x 2 with protectors',
      'Vinyl HORSES front and rear',
      'Outside water filler',
      'Carbon monoxide CO2 and smoke detector',
      'Fire extinguisher',
    ],
    specifications: {
      dimensions: {
        'Overall Length': '6.70m',
        'Overall Width': '2.3m',
        'Overall Height': '3.4m',
        'Internal Height': '2.4m',
      },
      weights: {
        'Gross Weight': '4,500kg',
        'Payload': 'Approx. 1.6 tonnes',
        'Horse Capacity': '2 large horses (rear facing)',
        'Licence': 'Category C or C1',
        'Warranty': '2 year warranty',
      },
      safety: [
        'Reinforced and double skinned box section off-side wall',
        'Reinforced and double skinned box section bulkhead wall to cab',
        '35mm kick matting on bulkhead wall to cab',
        'Adjustable air suspension',
        'Wide 800mm rear door with gas ram',
        'Alloy rear step',
        'Carbon monoxide CO2 and smoke detector',
        'Fire extinguisher',
        '230 volt, 12 volt, gas and weight certificates',
      ]
    },
    gallery: ['01.webp', '02.webp', '03.webp', '04.webp'],
    heroImage: '/models/aeos-freedom-45/01.webp'
  },
  'aeos-discovery-45': {
    name: 'Aeos Discovery 45',
    metaTitle: 'Aeos Discovery 45: 4.5 Tonne Horsebox with Living | JTH',
    metaDescription: 'The Aeos Discovery 45 is a 4.5 tonne horsebox with full living: double bed, shower, toilet, fridge and hob, for two large horses.',
    headline: 'Apartment-style living, for longer stays away',
    faqs: [
      {
        question: 'What living does the Aeos Discovery 45 have?',
        answer: 'Seats that convert to a double bed, a shower and swivel toilet, hot and cold water from a 95 litre tank, a 60 litre fridge, a two-burner glass hob and sink, a wardrobe and a flat screen TV. Power comes from a 150Ah lithium battery with solar charging, and there is a 240 volt hook-up.',
      },
    ],
    description: 'The spectacular Aeos Discovery 45 combines the features of a motorhome with a horsebox. New design, new materials and a new level of luxury. 7.37m overall length with approx. 1.4 tonne payload.',
    longDescription: [
      'The spectacular Aeos Discovery 45 horsebox is here! New design, new materials and a new level of luxury, combining the features of a motorhome with a horsebox.',
      'Designed as a high end quality 4.5 tonne horsebox with features only normally found on larger 7.5 tonne horseboxes. The longest 4.5 tonne horsebox in the Aeos range, at 7.37 metres (24\' 2") overall length.',
      'Extra length and load allowance handled with adjustable air suspension. Fuel consumption is highly economical with significant reduction in road noise. Equipped with anti-lock brakes, alloy wheels, deep tread tyres filled with Puncture Safe and a very low centre of gravity.'
    ],
    features: [
      'Steel construction horse ramp with slip rails',
      'Green interior running light in horse area',
      'Horse partition with padding and skirt (sliding)',
      'Internal stainless steel tie rings x 3',
      'Internal hay net rings x 2',
      'LED interior lights',
      'Opening roof vent',
      'Luton storage (open)',
      'Horse and reversing camera',
      'Grooms door between living and horse area',
      'Breast bar 1350–1450mm high',
      'Checker plate under horses head',
      'Equi Travel Safe rails',
      'Low level ventilation for each horse',
      'Temperature sensor and monitoring of horse area',
      'Leather seats with lumbar support (removable to make pillows)',
      'Seats/double bed with full storage',
      'Shower and swivel toilet',
      'Bespoke vanity unit with mirror',
      'Hot/cold water with 95L water tank',
      '60 litre fridge',
      'Glass hob with 2 burner and sink',
      'Free standing table with legs',
      'Designer wood finish in living area',
      'RGBW LED strip lights',
      'Window fly screens with blackout blinds',
      'Wardrobe including shoe rack, clothes rail and table storage',
      'Flat screen TV with flush wall mount and digital aerial',
      'Auxiliary power with 150Ah lithium battery',
      'Solar charging to auxiliary battery',
      '240 volt hook up with double sockets and mains lead',
      'USB charging points',
      'Opening roof vent with fly screen and blackout blind',
      '405 watt solar panel',
      'Metallic paint (one colour)',
      'Exterior single tack locker x 2 (near and off side)',
      'Stainless steel saddle racks x 2 and bridle cups x 2',
      'Easy close steel half ramp with 3 slip rails',
      'Top opening half door with 2 gas rams and padding',
      'Top opening half door alarm and light warning',
      'External stainless steel tie rings x 2 with protectors',
      'Horse shower (cold only)',
      'Outside water filler',
      'New alloy wheels with Aeos logo',
      'New deep tread tyres with Puncture Safe gel',
      'Bonded horse windows with stainless steel bars x 2',
      'Bonded living windows x 3 (blackout blind & fly screen)',
      'Vinyl HORSES front and rear',
      'Carbon monoxide CO2 and smoke detector',
      'Fire extinguisher',
    ],
    specifications: {
      dimensions: {
        'Overall Length': '7.37m (24\' 2")',
        'Overall Width': '2.3m',
        'Overall Height': '3.5m',
        'Internal Height': '2.4m',
      },
      weights: {
        'Gross Weight': '4,500kg',
        'Payload': 'Approx. 1.4 tonnes',
        'Horse Capacity': '2 large horses (rear facing)',
        'Licence': 'Category C1',
        'Warranty': '2 year warranty',
        'Chassis': 'Sourced to your requirements',
      },
      safety: [
        'Reinforced and double skinned box section off-side wall',
        'Reinforced and double skinned box section bulkhead wall to cab',
        '35mm kick matting on bulkhead wall to cab',
        'Adjustable air suspension',
        'Anti-Lock Braking System (ABS)',
        'Advanced Emergency Braking System (AEBS)',
        'Electronic Brakeforce Distribution (EBD)',
        'Tyre pressure monitoring system',
        'Wide 800mm rear door with gas ram',
        'Carbon monoxide CO2 and smoke detector',
        'Fire extinguisher',
        '230 volt, 12 volt, gas and weight certificates',
      ]
    },
    gallery: ['01.webp', '02.webp', '03.webp', '04.webp', '05.webp', '06.webp'],
    heroImage: '/models/aeos-discovery-45/01.webp'
  },
  'aeos-edge-st-45': {
    name: 'Aeos Edge ST 45',
    metaTitle: 'Aeos Edge ST 45: 4.5 Tonne Stallion Horsebox | JTH',
    metaDescription: 'The Aeos Edge ST 45 is a compact 4.5 tonne horsebox with a fixed, padded stallion partition and air suspension.',
    headline: 'The Edge 45, built around a fixed stallion partition',
    kind: 'stallion',
    faqs: [
      {
        question: 'What is the difference between the Aeos Edge ST 45 and the Edge 45?',
        answer: 'The partition. The Edge ST 45 has a fixed stallion stall partition with padding; the Edge 45 has a sliding partition with padding and a skirt. Both are stalled for two large horses, rear facing.',
        link: { href: '/models/aeos-edge-45', label: 'See the Aeos Edge 45' },
      },
    ],
    description: 'The Aeos Edge ST 45 is a compact 4.5 tonne stallion stall horsebox with a generous payload of approximately 1.7 tonnes. Fixed stallion partition with padding.',
    longDescription: [
      'The Aeos Edge ST 45 is a compact 4.5 tonne stallion stall horsebox with a generous payload. Stalled for two large horses (rear facing) with adjustable air suspension.',
      'The groom\'s area has a large leather seat and lockable wardrobe. Standard stall version also available (Aeos Edge 45).',
      'Built with the same quality and attention to detail as all Aeos models, the Edge ST features a fixed stallion partition with padding for safe transport of stallions.'
    ],
    features: [
      'Steel construction horse ramp with slip rails',
      'Horse area with drain tube',
      'Green interior running light in horse area',
      'Stallion stall horse partition with padding (fixed)',
      'Internal stainless steel tie rings x 3',
      'Internal hay net rings x 2',
      'LED interior lights',
      'Opening roof vent',
      'Luton storage (open)',
      'Horse and reversing camera',
      'Adjustable and removable breast bar (1350–1450mm)',
      'Checker plate under horses head',
      'Equi Travel Safe rails',
      'Low level ventilation for each horse',
      'Large leather seat in groom\'s area',
      'Lockable wardrobe with hanging rail',
      'Leather upholstery in groom\'s area',
      'Solar charging system',
      '800mm escape door to groom\'s area',
      'New alloy wheels with Aeos logo',
      'New deep tread tyres with Puncture Safe gel',
      'Adjustable air suspension',
      'Metallic paint (one colour)',
      'Large exterior tack locker (near side)',
      'Stainless steel saddle racks x 2 and bridle cups x 2',
      'External stainless steel tie rings x 2 with protectors',
      'Vinyl HORSES front and rear',
      'Bonded horse windows with stainless steel bars x 2',
    ],
    specifications: {
      dimensions: {
        'Overall Length': '6.70m',
        'Overall Width': '2.3m',
        'Overall Height': '3.4m',
        'Internal Height': '2.4m',
      },
      weights: {
        'Gross Weight': '4,500kg',
        'Payload': 'Approx. 1.7 tonnes',
        'Horse Capacity': '2 large horses (rear facing)',
        'Licence': 'Category C or C1',
        'Warranty': 'JTH 2 year after sales support',
      },
      safety: [
        'Reinforced and double skinned box section off-side wall',
        'Reinforced and double skinned box section bulkhead wall to cab',
        '35mm kick matting on bulkhead wall to cab',
        'Adjustable air suspension',
        '800mm escape door to groom\'s area',
        'Wide 800mm rear door with gas ram',
        'Alloy rear step',
        '12 volt power certificate',
        'Weight certificate',
      ]
    },
    gallery: ['hero.jpg', 'layout.jpg'],
    heroImage: '/models/aeos-edge-st-45/hero.jpg'
  },
  'aeos-discovery-72': {
    name: 'Aeos Discovery 72',
    metaTitle: 'Aeos Discovery 72: 7.2 Tonne Horsebox with Living | JTH',
    metaDescription: 'The Aeos Discovery 72 is a 7.2 tonne horsebox with a 3 tonne payload and full living: double bed, shower, fridge and TV.',
    headline: '7.2 tonnes, with apartment-quality living quarters',
    faqs: [
      {
        question: 'What living does the Aeos Discovery 72 have?',
        answer: 'A double bed, a shower and swivel toilet, hot and cold water from a 95 litre tank, a 60 litre fridge, a two-burner glass hob and sink, a wardrobe and a flat screen TV. Power comes from a 150Ah lithium battery charged by a 410 watt solar panel, and there is a 240 volt hook-up.',
      },
    ],
    description: 'The flagship Aeos Discovery 72 horsebox — combining the best features of a motorhome and a horsebox with a 3 tonne payload.',
    longDescription: [
      'The flagship Aeos Discovery 72 horsebox — combining the best features of a motorhome and a horsebox with a 3 tonne payload.',
      'Designed as a high end quality 7.2 tonne horsebox with features only normally found on larger 7.5 tonne Helios horseboxes. Benefits from luxury living including designer wood finish units, leather upholstery, sink/hob, fridge, TV, large top lockers, under seat storage, spacious double bed and separate shower/toilet.',
      'Two large external tack lockers with two air vents each and insulated doors. The largest horsebox in the Aeos range: 7.37 metres (24\' 2") long and 2.5 metres wide.'
    ],
    features: [
      'Steel construction horse ramp with slip rails',
      'Green interior running light in horse area',
      'Horse partition with padding and skirt (sliding)',
      'Internal stainless steel tie rings x 3',
      'Internal hay net rings x 2',
      'LED interior lights',
      'Opening roof vent',
      'Luton storage (open)',
      'Horse and reversing camera',
      'Grooms door between living and horse area',
      'Breast bar 1350–1450mm high',
      'Checker plate under horses head',
      'Equi Travel Safe rails',
      'Low level ventilation for each horse',
      'Temperature sensor and monitoring of horse area',
      'Leather seats with lumbar support (removable to make pillows)',
      'Seats/double bed with full storage',
      'Shower and swivel toilet',
      'Bespoke vanity unit with mirror',
      'Hot/cold water with 95L water tank',
      '60 litre fridge',
      'Glass hob with 2 burner and sink',
      'Free standing table with legs',
      'Designer wood finish in living area',
      'RGBW LED strip lights',
      'Window fly screens with blackout blinds',
      'Wardrobe including shoe rack, clothes rail and table storage',
      'Flat screen TV with flush wall mount and digital aerial',
      'Auxiliary power with 150Ah lithium battery',
      'Solar charging to auxiliary battery',
      '240 volt hook up with double sockets and mains lead',
      'USB charging points',
      'Opening roof vent with fly screen and blackout blind',
      '410 watt solar panel',
      'Chassis sourced to your requirements',
      'Metallic paint (one colour)',
      'Exterior single tack locker x 2 (near and off side)',
      'Stainless steel saddle racks x 2 and bridle cups x 2',
      'Easy close steel full ramp with 3 slip rails',
      'Top opening half door with 2 gas rams and padding',
      'Top opening half door alarm and light warning',
      'External stainless steel tie rings x 2 with protectors',
      'Horse shower (cold only)',
      'Outside water filler',
      'New deep tread tyres with Puncture Safe gel',
      'Adjustable air suspension',
      'Bonded horse windows with stainless steel bars x 2',
      'Bonded living windows x 3 (blackout blind & fly screen)',
      'Vinyl HORSES front and rear',
      'Carbon monoxide CO2 and smoke detector',
      'Fire extinguisher',
      'Remote central locking',
      'Air conditioning and cruise control',
      'Rear parking sensors',
      'Alloy wheels',
      'Variable power steering',
    ],
    specifications: {
      dimensions: {
        'Overall Length': '7.37m (24\' 2")',
        'Overall Width': '2.5m',
        'Overall Height': '3.8m',
        'Internal Height': '2.5m',
      },
      weights: {
        'Gross Weight': '7,200kg',
        'Payload': '3 tonnes',
        'Horse Capacity': '2 large horses (rear facing)',
        'Licence': 'Category C1',
        'Warranty': '2 year warranty',
        'Chassis': 'Sourced to your requirements',
      },
      safety: [
        'Reinforced and double skinned box section off-side wall',
        'Reinforced and double skinned box section bulkhead wall to cab',
        '35mm kick matting on bulkhead wall to cab',
        'Adjustable air suspension',
        'Anti-Lock Braking System (ABS)',
        'Electronic Brakeforce Distribution (EBD)',
        'Anti Slip Regulator (ASR)',
        'Temperature sensor and monitoring of horse area',
        'Wide 800mm rear door with gas ram',
        'Carbon monoxide CO2 and smoke detector',
        'Fire extinguisher',
        '230 volt, 12 volt, gas and weight certificates',
      ]
    },
    // Only the three frames that carry "Discovery 72" on the body. 01, 02, 03,
    // 06 and 07 are interiors that cannot be tied to this vehicle, and hero.jpg
    // is a 4.5t (JTH, 8 Nov 2026). The interiors should come back once JTH
    // confirms which box they are of — this page sells on the living quarters,
    // so it is thinner without them.
    gallery: ['04.webp', '05.webp', '08.webp'],
    // hero.jpg in this folder is a 4.5t, not a 72 (confirmed by JTH,
    // 8 Nov 2026). 08.webp is badged "Discovery 72" on the body.
    heroImage: '/models/aeos-discovery-72/08.webp'
  },
  'jth-principle-45': {
    name: 'JTH Principle 45',
    metaTitle: 'JTH Principle 45: 4.5 Tonne Horsebox Built in Norfolk',
    metaDescription: 'The JTH Principle 45 is a 4.5 tonne horsebox with a four-piece back end and 1,800kg of payload, for everyday work.',
    headline: 'The 4.5 tonne box for everyday work, with a four-piece back end',
    description: 'The Principle at 4.5 tonnes: a four-piece back end, and the payload that comes with the heavier chassis. Driven on a C1 licence, and built to order in Norfolk.',
    longDescription: [
      'The Principle 45 takes the Principle into the 4.5 tonne category, with our four-piece back end and the increased payload that comes with the heavier chassis.',
      'It suits riders who need the extra capacity for a longer day or a bigger pair of horses. The four-piece back end keeps access and maintenance straightforward.',
      'Like every Principle, it is specified to do the work rather than to fill an options list.'
    ],
    features: [
      '4.5 tonne gross weight',
      '4-piece back end design', 
      'Increased payload vs 3.5t',
      'Quality GRP construction',
      'British-built in Norfolk',
      'C1 licence required',
      '2-year structural warranty',
      'Finance options available'
    ],
    specifications: {
      dimensions: {
        'Overall Length': '7.2m',
        'Overall Width': '2.3m',
        'Overall Height': '3.4m',
        'Internal Height': '2.3m',
        'Horse Area': '3.8m'
      },
      weights: {
        'Gross Weight': '4,500kg',
        'Payload': '1,800kg',
        'Horse Capacity': '2-3 horses',
        'Living Area': 'Standard',
        'Chassis': 'Sourced to your requirements'
      },
      safety: [
        'Emergency exit doors',
        'Anti-slip rubber flooring',
        'Internal LED lighting',
        'Padded partitions',
        'Secure door locks',
        'Fire extinguisher included',
        'First aid kit storage'
      ]
    },
    gallery: ['01.webp', '02.webp', '03.webp', '04.webp'],
    heroImage: '/models/jth-principle-45/01.webp'
  },
  'jth-professional-45': {
    name: 'JTH Professional 45',
    metaTitle: 'JTH Professional 45: 4.5 Tonne Competition Horsebox',
    metaDescription: 'The JTH Professional 45 is a 4.5 tonne horsebox with metallic paint, reversing camera and climate control fan included.',
    headline: 'The full Professional specification, at 4.5 tonnes',
    description: 'The full Professional specification at 4.5 tonnes, with metallic paint, a reversing camera and a climate control roof fan included. Built to order in Norfolk.',
    longDescription: [
      'The Professional 45 is the fuller specification at 4.5 tonnes. Metallic paint, a reversing camera and monitor, loading area lights and a climate control roof fan are included, not added as options.',
      'The horse area is padded and lit with LEDs. There is a bench seat with storage, and an overhead shelf with hanging space.',
      'The 4.5 tonne chassis gives a payload of 1,800kg. It is driven on a C1 licence.',
    ],
    features: [
      'Metallic paint included',
      'Reversing camera & monitor',
      'Loading area lights',
      'Horse area LED lights',
      'JTH premium rear end',
      'Luxury seat covers',
      'Climate control roof fan',
      'Horse area padding',
      'Bench seat with storage',
      'Overhead shelf with hanging'
    ],
    specifications: {
      dimensions: {
        'Overall Length': '7.2m',
        'Overall Width': '2.3m',
        'Overall Height': '3.4m',
        'Internal Height': '2.3m',
        'Horse Area': '3.8m'
      },
      weights: {
        'Gross Weight': '4,500kg',
        'Payload': '1,800kg',
        'Horse Capacity': '2-3 horses',
        'Living Area': 'Luxury',
        'Chassis': 'Sourced to your requirements'
      },
      safety: [
        'Reversing camera and horse area camera',
        'Emergency exit doors',
        'Premium anti-slip flooring',
        'Internal and external LED lighting',
        'Reinforced partitions',
        'Secure multi-point locks',
        'Fire extinguisher and first aid'
      ]
    },
    gallery: ['01.webp', '02.webp', '03.webp', '04.webp', '05.webp'],
    heroImage: '/models/jth-professional-45/01.webp'
  },
  'jth-progeny-45': {
    name: 'JTH Progeny 45',
    metaTitle: 'JTH Progeny 45: 4.5 Tonne Crew Cab Horsebox',
    metaDescription: 'The JTH Progeny 45 is a crew cab 4.5 tonne horsebox: seats for the team, and 1,700kg of payload for two horses.',
    headline: 'Crew cab seating, with the payload to carry horses as well',
    kind: 'crew cab',
    faqs: [
      {
        question: 'How many people does the JTH Progeny 45 seat?',
        answer: 'The Progeny 45 seats 3 to 4 people.',
      },
    ],
    description: 'A crew cab horsebox at 4.5 tonnes, where there is payload for the crew and the horses. Single front seat and side windows, with external crew cab doors as an option.',
    longDescription: [
      'The Progeny 45 is our crew cab horsebox at 4.5 tonnes, for teams and families who travel together.',
      'The crew cab has a single front seat and side windows, with external crew cab doors available as an option on either side.',
      'A crew cab and the people in it are weight. At 4.5 tonnes the Progeny has a payload of 1,700kg and is stalled for two horses, which is why we recommend it over the Progeny 35 for anyone carrying horses with a full crew. It is driven on a C1 licence.',
    ],
    features: [
      'Crew cab configuration',
      'Single front seat included',
      'Side windows for visibility',
      'Optional external crew doors (£240 each side)',
      'Team/family friendly design',
      'Enhanced passenger comfort',
      'Additional storage options',
      'Full safety features'
    ],
    specifications: {
      dimensions: {
        'Overall Length': '7.4m',
        'Overall Width': '2.3m', 
        'Overall Height': '3.4m',
        'Internal Height': '2.3m',
        'Horse Area': '3.6m'
      },
      weights: {
        'Gross Weight': '4,500kg',
        'Payload': '1,700kg',
        'Horse Capacity': '2 horses',
        'Crew Capacity': '3-4 people',
        'Chassis': 'Sourced to your requirements'
      },
      safety: [
        'Enhanced passenger safety',
        'Crew cab safety features',
        'Emergency exit doors',
        'Anti-slip flooring',
        'LED lighting throughout',
        'Padded partitions',
        'Secure door locks',
        'First aid kit included'
      ]
    },
    gallery: ['01.webp', '02.webp', '03.webp', '04.webp'],
    heroImage: '/models/jth-progeny-45/01.webp'
  },
  'helios-75': {
    name: 'Helios 75',
    metaTitle: 'Helios 75: 7.5 Tonne Horsebox for 3 Horses with Living | JTH',
    metaDescription: 'The Helios 75 is a 7.5 tonne horsebox with three stalls and full living: double bed, wet room with shower and toilet, kitchen and fridge.',
    headline: 'Three stalls, a wet room and a kitchen, at 7.5 tonnes',
    description: 'Our flagship 7.5 tonne horsebox: three stalls, with a wet room, a kitchen and a double bed in the luton.',
    longDescription: [
      'The Helios 75 is the ultimate horsebox for those who demand the very best. This flagship 7.5 tonne model combines apartment-quality living with professional horse transport capabilities, featuring a full wet room, kitchen, and generous living space.',
      'With accommodation for up to 3 horses and luxury living that includes a double bed in the luton, L-shaped seating, full shower/toilet wet room, hob, sink, fridge, and extensive storage — the Helios 75 is designed for extended stays at events and competitions.',
      'Every Helios 75 is built to the highest specification with Coat-X protection in the horse area, 150Ah lithium battery, 410 watt solar panel, and premium finishes throughout. Safety features include a stainless steel safety cage, anti-lock brakes, and comprehensive certification.'
    ],
    features: [
      '3 horse stalls with Coat-X protection',
      'Luxury living with double bed',
      'Full wet room — shower, toilet, fold-down sink',
      'Kitchen — hob, sink, 60L fridge',
      '150Ah lithium battery with solar charging',
      '410 watt solar panel',
      'Whale iVan touch screen controller',
      'Metallic paint finish'
    ],
    specifications: {
      dimensions: {
        'Headroom (Horse Area)': '2.51m (8\' 3")',
        'Living Length': 'Up to 2.5m (8\')',
        'Water Tank': '80 litres',
        'Stall Configuration': '3 stalls (right-hand seat layout)'
      },
      weights: {
        'Gross Weight': '7,500kg',
        'Horse Capacity': '3 Horses',
        'Chassis': 'Sourced to your requirements',
        'Living': 'Apartment-quality'
      },
      safety: [
        'Stainless steel safety cage on centre partition',
        'Anti-lock brakes',
        'Full width ramp — lower load height',
        'Double skinned walls — kick protection',
        '230V, 12V, 24V power certificates',
        'Gas certificate',
        'Weight and calibration certificate',
        'Smoke and CO2 detector'
      ]
    },
    gallery: [
      'hero.jpg',
      '01.webp', '02.webp', '03.webp', '04.webp', '05.webp', '06.webp', '07.webp',
      '08.webp', '09.webp', '10.webp',
      '11.webp', '12.webp', '13.webp', '14.webp', '15.webp', '16.webp', '17.webp', '18.webp',
      'layout.webp',
    ],
    heroImage: '/models/helios-75/hero.jpg'
  },
}

export type ModelContent = (typeof modelContent)[string]

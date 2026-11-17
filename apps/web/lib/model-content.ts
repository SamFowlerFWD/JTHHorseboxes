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
  title: string
  description: string
  longDescription: string[]
  features: string[]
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
  seoKeywords: string
  heroImage: string
}> = {
  'professional-35': {
    title: 'Professional 35 - Premium 3.5t Horsebox for Serious Competitors',
    description: 'The JTH Professional 35 is the ultimate 3.5 tonne horsebox for professional riders and serious competitors. Premium features, luxury finish, advanced safety systems. British-built in Norfolk from £22,000.',
    longDescription: [
      'The Professional 35 represents the pinnacle of 3.5 tonne horsebox design and engineering. Built for professional riders, serious competitors, and discerning owners who demand the very best, this model combines luxury, performance, and practicality in a package that can be driven on a standard car licence.',
      'Every Professional 35 is handcrafted at our Norfolk facility using the finest materials and components. The premium GRP construction ensures exceptional durability while keeping weight to a minimum, maximising your available payload for horses and equipment.',
      'The living area in the Professional 35 sets new standards for the 3.5 tonne category. Premium upholstery, solid surface worktops, and thoughtful storage solutions create a comfortable environment for competition days. The horse area features our advanced safety systems including reinforced partitions, premium anti-slip flooring, and comprehensive CCTV monitoring.',
      'Professional riders choose the Professional 35 because it delivers everything needed for successful competition without compromise. From the hydraulic ramp option to the solar power system, every feature has been carefully selected to enhance your equestrian lifestyle. This is more than just transport – it\'s your mobile base for achieving excellence.'
    ],
    features: [
      'Head padding, partition padding, and top door padding',
      'Electric fan with temperature and rain sensor',
      'Loading light as standard',
      'EVA wall matting up to 5 feet',
      'Full aluminium bulkhead at the horse\'s head',
      'Escape doors',
      'Two bench storage seats in the groom\'s area',
      'Reversing camera as standard',
      'Adjustable tie rings',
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
        'Payload': 'Minimum 1 tonne',
        'Horse Capacity': '1 horse or 2 ponies',
        'Licence': 'Category B (car licence)',
        'Warranty': '2 year build warranty',
      },
      safety: [
        'Triple reinforced bulkhead',
        'Full height gapless, stepless & lightweight ramp',
        'Composite floor',
        'Escape doors',
        'Stallion partition available',
      ]
    },
    gallery: ['01.webp', '02.webp', '03.webp', '04.webp', '05.webp'],
    seoKeywords: '3.5t professional horsebox, Professional 35, premium 3.5 tonne horsebox, competition horsebox, luxury horsebox, British horsebox manufacturer, best 3.5t horsebox UK, professional horse transport',
    heroImage: '/models/professional-35/01.webp'
  },
  'principle-35': {
    title: 'Principle 35 - Essential Quality 3.5t Horsebox',
    description: 'The JTH Principle 35 is specified for everyday work: a short list of fittings, and the payload to show for it. British built 3.5 tonne horsebox from £19,500 + VAT.',
    longDescription: [
      'The Principle 35 carries a shorter specification, which keeps the payload high and the price down. It draws on both the KPH Aeos QV 35 and the JTH 3.5 tonne range.',
      'The bespoke design allows us to tailor the horse area length and breast bar height specifically for you. In the groom\'s area you\'ll find an extra wide rear groom\'s door, long seat and internal saddle racks and bridle cups.',
      'Customers can add items from a comprehensive list of colours and extras. 12 month warranty included. For the more advanced specification, see the JTH Professional 35.'
    ],
    features: [
      'Reinforced steel bulkhead, welded to chassis',
      'GRP body walls',
      'Fibreglass Luton and 4-piece rear panel',
      '30mm insulated roof sheet',
      'Aluminium plank floor',
      'Stallion partition with twin doors into groom\'s area',
      '7mm one-piece rubber floor mat',
      'Horse area camera',
      '20mm EVA wall matting in horse area',
      'Minimum 3 points of ventilation, including a roof vent',
      'Three windows with built-in window bars',
      '4 internal tie rings',
      'Full size rear emergency exit',
      'Loading light and calming blue travel lighting',
      'Ultra-lightweight gapless ramp, reinforced with steel',
      'Wheel arch protectors',
      '2 saddle racks and 2 bridle hooks',
    ],
    highlights: [
      'Reinforced steel bulkhead, welded to chassis',
      'Secondary aluminium bulkhead with twin escape doors',
      '20mm EVA wall matting in horse area',
      'Aluminium plank floor',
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
        'Payload': '1.1 tonnes on average',
        'Horse Capacity': '1 horse or 2 ponies',
        'Licence': 'Category B (car licence)',
        'Warranty': '1 year build warranty',
      },
      safety: [
        'Triple reinforced bulkhead',
        'Gapless, stepless & lightweight ramp with barn doors',
        'Aluminium floor',
        'Secondary aluminium bulkhead with full size twin escape doors',
        'Stallion stall built as standard',
      ]
    },
    gallery: ['01.webp', '02.webp', '03.webp', '04.webp'],
    seoKeywords: '3.5t horsebox, value horsebox, Principle 35, affordable horsebox, British horsebox, 3.5 tonne horsebox for sale',
    heroImage: '/models/principle-35/01.webp'
  },
  'progeny-35': {
    title: 'Progeny 35 - Crew Cab 3.5t Horsebox with Up to 7 Seats',
    // Payload and horse capacity corrected 17 Nov 2026 (Sam): the 1,200kg and
    // "2 horses" previously stated were wrong, and the real payload is far
    // less. No figure is published until one is weighed; the advice is that
    // the Progeny is really a 4.5 tonne horsebox.
    description: 'The JTH Progeny 35 is a crew cab horsebox with up to 7 seats. At 3.5 tonnes the crew cab leaves minimal payload, so for horses and a full crew we recommend the Progeny 45.',
    longDescription: [
      'The Progeny 35 is our crew cab horsebox, with seating for up to 7: 2-3 in the front and up to 4 in the rear crew cab.',
      'Building on the Professional 35 platform, the Progeny adds a full crew cab with premium materials throughout, advanced technology features, and bespoke customisation options.',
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
      'CCTV monitoring system',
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
        'Advanced CCTV system',
        'Emergency exit doors',
        'Premium anti-slip flooring',
        'LED lighting throughout',
        'Reinforced construction',
        'GPS tracking system'
      ]
    },
    gallery: ['01.webp', '02.webp', '03.webp', '04.webp', '05.webp'],
    seoKeywords: '3.5t crew cab horsebox, Progeny 35, crew cab horsebox 7 seats, premium horsebox, top specification horsebox, best 3.5 tonne horsebox, team horsebox',
    heroImage: '/models/progeny-35/01.webp'
  },
  'aeos-edge-45': {
    title: 'Aeos Edge 45 - Compact 4.5t Horsebox with Generous Payload',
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
    seoKeywords: '4.5t horsebox, Aeos Edge 45, compact 4.5 tonne horsebox, generous payload horsebox, air suspension horsebox, British horsebox, Norfolk horsebox',
    heroImage: '/models/aeos-edge-45/hero.jpg'
  },
  'aeos-freedom-45': {
    title: 'Aeos Freedom 45 - Multipurpose 4.5t Horsebox with Day Living',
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
    seoKeywords: '4.5t horsebox with living, Aeos Freedom 45, multipurpose horsebox, day living horsebox, 4.5 tonne horsebox bed, weekend horsebox, Aeos horsebox UK',
    heroImage: '/models/aeos-freedom-45/01.webp'
  },
  'aeos-discovery-45': {
    title: 'Aeos Discovery 45 - Luxury Living 4.5t Horsebox',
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
    seoKeywords: '4.5t luxury horsebox, Aeos Discovery 45, luxury living horsebox, motorhome horsebox, 4.5 tonne horsebox shower toilet, premium horsebox UK, Aeos horsebox, horsebox with living area',
    heroImage: '/models/aeos-discovery-45/01.webp'
  },
  'aeos-edge-st-45': {
    title: 'Aeos Edge ST 45 - Stallion 4.5t Horsebox',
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
    seoKeywords: '4.5t stallion horsebox, Aeos Edge ST 45, stallion transport horsebox, fixed partition horsebox, stallion stall horsebox UK',
    heroImage: '/models/aeos-edge-st-45/hero.jpg'
  },
  'aeos-discovery-72': {
    title: 'Aeos Discovery 72 - Flagship Luxury Living 7.2t Horsebox',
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
    seoKeywords: '7.2t horsebox, 7.2 tonne horsebox, Aeos Discovery 72, luxury horsebox, 3 tonne payload horsebox, professional horsebox, motorhome horsebox',
    // hero.jpg in this folder is a 4.5t, not a 72 (confirmed by JTH,
    // 8 Nov 2026). 08.webp is badged "Discovery 72" on the body.
    heroImage: '/models/aeos-discovery-72/08.webp'
  },
  'jth-principle-45': {
    title: 'JTH Principle 45 - 4.5t Horsebox | Four-Piece Back End | Norfolk',
    description: 'JTH Principle 45 - 4.5 tonne horsebox with a four-piece back end, built in Norfolk from £28,950. Driven on a car licence with C1.',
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
    seoKeywords: 'Principle 45 horsebox, 4.5t basic horsebox, 4.5 tonne entry level, affordable 4.5t horsebox, JTH Principle 45, 4 piece back end, British 4.5t horsebox, Norfolk horsebox builder',
    heroImage: '/models/jth-principle-45/01.webp'
  },
  'jth-professional-45': {
    title: 'JTH Professional 45 - Premium 4.5t Horsebox | Included Extras | Norfolk',
    description: 'JTH Professional 45 - Premium 4.5 tonne horsebox with metallic paint, reversing camera, climate control, and luxury features included. From £31,500. British-built in Norfolk.',
    longDescription: [
      'The Professional 45 takes luxury to the next level with an extensive list of premium features included as standard. Metallic paint, reversing camera, climate control roof fan, and more.',
      'Designed for professional riders who demand the best. Every Professional 45 includes features that competitors charge thousands extra for.',
      'Built with meticulous attention to detail, this model combines luxury, performance, and practicality in the 4.5 tonne category.'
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
        'CCTV monitoring system',
        'Emergency exit doors',
        'Premium anti-slip flooring',
        'Internal and external LED lighting',
        'Reinforced partitions',
        'Secure multi-point locks',
        'Fire extinguisher and first aid',
        'Reversing camera system'
      ]
    },
    gallery: ['01.webp', '02.webp', '03.webp', '04.webp', '05.webp'],
    seoKeywords: 'Professional 45 horsebox, premium 4.5t horsebox, luxury 4.5 tonne, JTH Professional 45, metallic paint horsebox, reversing camera, climate control horsebox, professional competition horsebox',
    heroImage: '/models/jth-professional-45/01.webp'
  },
  'jth-progeny-45': {
    title: 'JTH Progeny 45 - Crew Cab 4.5t Horsebox | Team Transport | Norfolk',
    description: 'JTH Progeny 45 - Crew cab 4.5 tonne horsebox with single front seat and side windows. Optional external crew cab doors (£240 each). Perfect for teams from £36,500.',
    longDescription: [
      'The Progeny 45 Crew Cab is designed for teams and families. With additional seating, side windows for visibility, and optional external crew cab doors.',
      'Transport your entire team in comfort. The crew cab configuration provides extra seating while maintaining full horse transport capabilities.',
      'Perfect for riding schools, competition teams, and families who need to transport both horses and passengers safely and comfortably.'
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
    seoKeywords: 'Progeny 45 horsebox, crew cab horsebox, 4.5t team horsebox, JTH Progeny 45, crew cab horse transport, family horsebox, side windows horsebox, external doors option',
    heroImage: '/models/jth-progeny-45/01.webp'
  },
  'helios-75': {
    title: 'Helios 75 - Premium 7.5 Tonne Horsebox',
    description: 'The JTH Helios 75 is our flagship 7.5 tonne horsebox with luxury apartment-style living, 3 stalls, wet room, full kitchen, and premium specification throughout. British-built in Norfolk.',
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
    gallery: ['hero.jpg', 'layout.webp'],
    seoKeywords: '7.5t horsebox, Helios 75, luxury horsebox, 3 horse horsebox, 7.5 tonne horsebox with living, premium horsebox, horsebox with shower, horsebox with kitchen',
    heroImage: '/models/helios-75/hero.jpg'
  },
}

export type ModelContent = (typeof modelContent)[string]

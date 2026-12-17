import { WORKSHOP, WORKSHOP_HOURS } from '@/lib/workshop'

interface SchemaProps {
  schema: Record<string, any> | Record<string, any>[]
}

/**
 * JSON-LD, written straight into the server-rendered HTML.
 *
 * This was a next/script with strategy="beforeInteractive". Outside the root
 * layout that strategy does not emit a <script> tag at all: Next queues the
 * JSON on `self.__next_s` and injects it in the browser, so crawlers that do
 * not run JavaScript (and Google's first, HTML-only pass) saw no structured
 * data on any page. A plain <script> is the pattern the Next.js docs give
 * for JSON-LD. `<` is escaped so a string in the data cannot close the tag.
 */
export default function Schema({ schema }: SchemaProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
      }}
    />
  )
}

/**
 * The workshop address, laid out the way Royal Mail and Google write a
 * village address: farm, road and village on the street line, the post town
 * as the locality. One object, used by both schemas below.
 */
const workshopPostalAddress = {
  "@type": "PostalAddress",
  "streetAddress": `${WORKSHOP.street}, ${WORKSHOP.village}`,
  "addressLocality": WORKSHOP.postTown,
  "addressRegion": WORKSHOP.county,
  "postalCode": WORKSHOP.postcode,
  "addressCountry": "GB"
}

// Reusable schema generators
export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://jthltd.co.uk/#organization",
  "name": "J Taylor Horseboxes",
  // KPH is the name the business traded under until James Taylor took it
  // over and renamed it (Sam, 18 Nov 2026). People still search for it.
  "alternateName": ["JTH Horseboxes", "JTH", "J Taylor Horseboxes Ltd", "KPH Horseboxes", "Kevin Parker Horseboxes"],
  "url": "https://jthltd.co.uk",
  "logo": "https://jthltd.co.uk/logo.png",
  "image": "https://jthltd.co.uk/og-image.jpg",
  "description": "Horsebox builders in Great Dunham, Norfolk. 3.5, 4.5, 7.2 and 7.5 tonne horseboxes, built to order in our own workshop. Formerly Kevin Parker Horseboxes (KPH).",
  // No foundingDate: it said 2024, which fits neither account of how KPH
  // became JTH. Add it back when JTH confirms the date.
  // Was "Beeston, NR12": the wrong village, with a postcode from a different
  // Beeston north of Norwich. See lib/workshop.ts.
  "address": workshopPostalAddress,
  "contactPoint": {
    "@type": "ContactPoint",
    "telephone": "+44-1603-552109",
    "contactType": "sales",
    "areaServed": ["GB", "IE"],
    "availableLanguage": "English"
  },
  "sameAs": [
    "https://www.facebook.com/JTaylorHorseboxesLtd/",
    "https://www.instagram.com/jth_horseboxes/"
  ]
  // No aggregateRating until there are real, verifiable reviews to aggregate —
  // invented review markup breaches Google's structured data policy.
}

/**
 * The name Google puts above the site's results. Google reads it from this,
 * on the homepage, and from og:site_name (app/layout.tsx). Until 17 Dec 2026
 * it showed "JTH Horseboxes", the old og:site_name. No SearchAction: the
 * site has no search page, and the old WordPress one left Google crawling
 * "?s={search_term_string}".
 */
export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://jthltd.co.uk/#website",
  "name": "J Taylor Horseboxes",
  "alternateName": ["JTH Horseboxes", "JTH"],
  "url": "https://jthltd.co.uk/",
  "description": "Horsebox builders in Great Dunham, Norfolk: 3.5, 4.5, 7.2 and 7.5 tonne horseboxes, built to order",
  "inLanguage": "en-GB",
  "publisher": { "@id": "https://jthltd.co.uk/#organization" }
}

export const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": "https://jthltd.co.uk/#workshop",
  "name": "J Taylor Horseboxes",
  // Was /showroom.jpg, a file that has never existed.
  "image": "https://jthltd.co.uk/og-image.jpg",
  "address": workshopPostalAddress,
  "url": "https://jthltd.co.uk",
  "telephone": "+441603552109",
  // JTH's Google Business Profile: the claimed listing at Tucks Farm, not
  // the closed duplicate (opened 17 Dec 2026).
  "hasMap": "https://maps.google.com/?cid=11724816111890781654",
  "priceRange": "£££",
  // Sunday has no entry: a day left out is a day closed. An earlier entry
  // that tried to say "closed" gave 00:00 to 00:00, which search engines
  // read as open all day.
  "openingHoursSpecification": WORKSHOP_HOURS.map((h) => ({
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": [...h.schemaDays],
    "opens": h.opens,
    "closes": h.closes
  })),
  "areaServed": {
    "@type": "GeoCircle",
    "geoMidpoint": {
      "@type": "GeoCoordinates",
      // Tucks Farm, as Google Maps places it. Was 52.7598, 1.2152, which is
      // north of Norwich, about 18 miles from the workshop.
      "latitude": WORKSHOP.latitude,
      "longitude": WORKSHOP.longitude
    },
    "geoRadius": "300000"
  }
}

export function generateProductSchema(product: {
  name: string
  description: string
  /** One absolute image URL, or several. */
  image: string | string[]
  /** Omit, or pass null, for models sold on application — never publish a
   *  placeholder price, Google treats it as the real one. With no price the
   *  function returns null and the page sends no product data at all. */
  price?: number | null
  sku: string
  category?: string
  brand?: string
  priceCurrency?: string
  /** The page this product is described on. */
  url?: string
  /** Warranty length in months. Left out of the markup when not given: it
   *  used to be hard-coded as "2 years structural warranty" on every model,
   *  including the Principle 35, whose page says 12 months. */
  warrantyMonths?: number
  /** Plated gross weight and payload, in kilograms, where the page states them. */
  grossWeightKg?: number | null
  payloadKg?: number | null
  /** True where the page gives payload as "up to": it is then published as
   *  a maximum, not as the payload of every box built. */
  payloadIsMax?: boolean
}): Record<string, any> | null {
  // A model sold on application gets no product data. Google will not show a
  // product without a price, a review or a rating, and reports each one in
  // Search Console as an invalid item ("Either offers, review or
  // aggregateRating should be specified"): four model pages were, on
  // 19 Nov 2026. Dropping "Product" and keeping "Vehicle" does not help,
  // Google's Rich Results Test reads a Vehicle as a product too. The page
  // itself still gives the weights and the specification. Give the model a
  // price in data/pricing.json and its product data comes back.
  const hasPrice = typeof product.price === 'number' && product.price > 0
  if (!hasPrice) return null

  const kg = (value: number) => ({ "@type": "QuantitativeValue", "value": value, "unitCode": "KGM" })

  return {
    "@context": "https://schema.org",
    "@type": ["Product", "Vehicle"],
    "name": product.name,
    "description": product.description,
    "image": product.image,
    "sku": product.sku,
    ...(product.url && { "url": product.url }),
    "brand": {
      "@type": "Brand",
      "name": product.brand || "JTH Horseboxes"
    },
    "manufacturer": {
      "@type": "Organization",
      "@id": "https://jthltd.co.uk/#organization",
      "name": "J Taylor Horseboxes",
      "url": "https://jthltd.co.uk"
    },
    "category": product.category || "Horsebox",
    "bodyType": "Horsebox",
    "vehicleConfiguration": "Horsebox",
    "vehicleSpecialUsage": "Horse Transportation",
    ...(product.grossWeightKg && { "weightTotal": kg(product.grossWeightKg) }),
    ...(product.payloadKg && {
      "payload": product.payloadIsMax
        ? { "@type": "QuantitativeValue", "maxValue": product.payloadKg, "unitCode": "KGM" }
        : kg(product.payloadKg)
    }),
    // `availability` is BackOrder: not in stock, orders taken. Every
    // horsebox is built to order, and Google's list of ten availability
    // values has none for that. schema.org's own value, MadeToOrder, is not
    // on the list, and Google's Rich Results Test reports it as an invalid
    // value (tested 19 Nov 2026). Leaving the field out, as this did until
    // then, is reported in Search Console as a missing field. It must never
    // say InStock: it once did, and it was not true.
    //
    // No `priceValidUntil`: it was today's date plus a year, invented on
    // each request.
    "offers": {
      "@type": "Offer",
      "price": product.price,
      "priceCurrency": product.priceCurrency || "GBP",
      "availability": "https://schema.org/BackOrder",
      ...(product.url && { "url": product.url }),
      "priceSpecification": {
        "@type": "UnitPriceSpecification",
        "price": product.price,
        "priceCurrency": product.priceCurrency || "GBP",
        "valueAddedTaxIncluded": false
      },
      "description": "Starting price for the body build only, excluding VAT. The base vehicle is sourced separately. Built to order.",
      "seller": {
        "@type": "Organization",
        "@id": "https://jthltd.co.uk/#organization",
        "name": "J Taylor Horseboxes"
      },
      ...(product.warrantyMonths && {
        "warranty": {
          "@type": "WarrantyPromise",
          "durationOfWarranty": {
            "@type": "QuantitativeValue",
            "value": product.warrantyMonths,
            "unitCode": "MON"
          }
        }
      })
    }
    // No aggregateRating — see organizationSchema above.
  }
}

export function generateFAQSchema(faqs: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  }
}

export function generateBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": item.url
    }))
  }
}

export function generateServiceSchema(service: {
  name: string
  description: string
  provider?: string
  areaServed?: string[]
  serviceType?: string
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": service.name,
    "description": service.description,
    "provider": {
      "@type": "Organization",
      "name": service.provider || "J Taylor Horseboxes",
      "url": "https://jthltd.co.uk"
    },
    "areaServed": service.areaServed || ["GB", "IE"],
    "serviceType": service.serviceType || "Horsebox Manufacturing",
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Horsebox Models",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "3.5 Tonne Horseboxes"
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "4.5 Tonne Horseboxes"
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "7.2 Tonne Horseboxes"
          }
        }
      ]
    }
  }
}

export function generateVideoSchema(video: {
  name: string
  description: string
  thumbnailUrl: string
  uploadDate: string
  duration?: string
  embedUrl?: string
}) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "name": video.name,
    "description": video.description,
    "thumbnailUrl": video.thumbnailUrl,
    "uploadDate": video.uploadDate,
    "duration": video.duration || "PT5M",
    "embedUrl": video.embedUrl,
    "publisher": {
      "@type": "Organization",
      "name": "J Taylor Horseboxes",
      "logo": {
        "@type": "ImageObject",
        "url": "https://jthltd.co.uk/logo.png"
      }
    }
  }
}

export function generateReviewSchema(review: {
  author: string
  reviewBody: string
  reviewRating: number
  datePublished: string
  itemReviewed: string
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Review",
    "author": {
      "@type": "Person",
      "name": review.author
    },
    "reviewBody": review.reviewBody,
    "reviewRating": {
      "@type": "Rating",
      "ratingValue": review.reviewRating,
      "bestRating": 5,
      "worstRating": 1
    },
    "datePublished": review.datePublished,
    "itemReviewed": {
      "@type": "Product",
      "name": review.itemReviewed,
      "brand": {
        "@type": "Brand",
        "name": "JTH Horseboxes"
      }
    }
  }
}

export function generateEventSchema(event: {
  name: string
  description: string
  startDate: string
  endDate: string
  location: {
    name: string
    address: string
  }
  organizer?: string
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    "name": event.name,
    "description": event.description,
    "startDate": event.startDate,
    "endDate": event.endDate,
    "location": {
      "@type": "Place",
      "name": event.location.name,
      "address": {
        "@type": "PostalAddress",
        "streetAddress": event.location.address
      }
    },
    "organizer": {
      "@type": "Organization",
      "name": event.organizer || "J Taylor Horseboxes",
      "url": "https://jthltd.co.uk"
    },
    "eventStatus": "https://schema.org/EventScheduled",
    "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode"
  }
}

export function generateArticleSchema(article: {
  headline: string
  description: string
  /** The article's own address. */
  url: string
  datePublished?: string
  dateModified?: string
  /** Absolute image URL. */
  image?: string
  /** The category the article is filed under. */
  section?: string
  /** The person who wrote it. Without one, the company is the author. */
  author?: { name: string; url: string; personId: string } | null
}) {
  // This used to name the company as author of every article, although each
  // opens "Written by Kevin Parker", and gave the homepage as the page the
  // article lives on. Both told search engines the wrong thing about who is
  // speaking and where.
  const organisation = {
    "@type": "Organization",
    "@id": "https://jthltd.co.uk/#organization",
    "name": "J Taylor Horseboxes",
    "url": "https://jthltd.co.uk"
  }

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": article.headline,
    "description": article.description,
    "inLanguage": "en-GB",
    ...(article.image && { "image": [article.image] }),
    ...(article.datePublished && { "datePublished": article.datePublished }),
    ...(article.dateModified && { "dateModified": article.dateModified }),
    ...(article.section && { "articleSection": article.section }),
    "author": article.author
      ? {
          "@type": "Person",
          "@id": article.author.personId,
          "name": article.author.name,
          "url": article.author.url
        }
      : organisation,
    "publisher": {
      ...organisation,
      "logo": {
        "@type": "ImageObject",
        "url": "https://jthltd.co.uk/logo.png"
      }
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": article.url
    }
  }
}

/** An author's own page: who they are, and where else they publish. */
export function generateProfilePageSchema(author: {
  name: string
  url: string
  personId: string
  summary: string
  sameAs: string[]
  knowsAbout: string[]
}) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "url": author.url,
    "inLanguage": "en-GB",
    "mainEntity": {
      "@type": "Person",
      "@id": author.personId,
      "name": author.name,
      "url": author.url,
      "description": author.summary,
      "knowsAbout": author.knowsAbout,
      ...(author.sameAs.length > 0 && { "sameAs": author.sameAs })
    }
  }
}

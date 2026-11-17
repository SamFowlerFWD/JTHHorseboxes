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

// Reusable schema generators
export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://jthltd.co.uk/#organization",
  "name": "J Taylor Horseboxes",
  "alternateName": ["JTH Horseboxes", "JTH", "J Taylor Horseboxes Ltd"],
  "url": "https://jthltd.co.uk",
  "logo": "https://jthltd.co.uk/logo.png",
  "description": "Leading British horsebox manufacturer specialising in premium 3.5t, 4.5t & 7.2t horseboxes. Based in Beeston, Norfolk. Incorporating KPH heritage.",
  "foundingDate": "2024",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Beeston",
    "addressLocality": "Norfolk",
    "addressCountry": "GB",
    "postalCode": "NR12"
  },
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

export const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "J Taylor Horseboxes",
  "image": "https://jthltd.co.uk/showroom.jpg",
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Beeston",
    "addressRegion": "Norfolk",
    "addressCountry": "GB"
  },
  "url": "https://jthltd.co.uk",
  "telephone": "+441603552109",
  "priceRange": "£££",
  "openingHoursSpecification": [
    {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      "opens": "09:00",
      "closes": "17:00"
    },
    {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Saturday", "Sunday"],
      "opens": "00:00",
      "closes": "00:00",
      "description": "By appointment only"
    }
  ],
  "areaServed": {
    "@type": "GeoCircle",
    "geoMidpoint": {
      "@type": "GeoCoordinates",
      "latitude": 52.7598,
      "longitude": 1.2152
    },
    "geoRadius": "300000"
  }
}

export function generateProductSchema(product: {
  name: string
  description: string
  image: string
  /** Omit, or pass null, for models sold on application — never publish a
   *  placeholder price, Google treats it as the real one. */
  price?: number | null
  sku: string
  category?: string
  brand?: string
  priceCurrency?: string
}) {
  const hasPrice = typeof product.price === 'number' && product.price > 0

  return {
    "@context": "https://schema.org",
    "@type": ["Product", "Vehicle"],
    "name": product.name,
    "description": product.description,
    "image": product.image,
    "sku": product.sku,
    "brand": {
      "@type": "Brand",
      "name": product.brand || "JTH Horseboxes"
    },
    "manufacturer": {
      "@type": "Organization",
      "name": "J Taylor Horseboxes",
      "url": "https://jthltd.co.uk"
    },
    "category": product.category || "Horsebox",
    "vehicleConfiguration": "Horsebox",
    "vehicleSpecialUsage": "Horse Transportation",
    // Offers are omitted entirely where there is no confirmed price, rather
    // than published with a stand-in figure.
    ...(hasPrice && {
      "offers": {
        "@type": "Offer",
        "price": product.price,
        "priceCurrency": product.priceCurrency || "GBP",
        "priceValidUntil": new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
        "availability": "https://schema.org/InStock",
        "seller": {
          "@type": "Organization",
          "name": "J Taylor Horseboxes"
        },
        "warranty": "2 years structural warranty"
      }
    })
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
  datePublished: string
  dateModified: string
  image: string
  author: string
  publisher: string
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": article.headline,
    "description": article.description,
    "image": article.image,
    "datePublished": article.datePublished,
    "dateModified": article.dateModified,
    "author": {
      "@type": "Organization",
      "name": article.author
    },
    "publisher": {
      "@type": "Organization",
      "name": article.publisher,
      "logo": {
        "@type": "ImageObject",
        "url": "https://jthltd.co.uk/logo.png"
      }
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": "https://jthltd.co.uk"
    }
  }
}

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://jthltd.co.uk/#website",
  "url": "https://jthltd.co.uk",
  "name": "JTH Horseboxes",
  "description": "Leading British horsebox manufacturer specialising in 3.5t, 4.5t & 7.2t luxury horseboxes",
  "publisher": {
    "@id": "https://jthltd.co.uk/#organization"
  },
  "potentialAction": {
    "@type": "SearchAction",
    "target": {
      "@type": "EntryPoint",
      "urlTemplate": "https://jthltd.co.uk/search?q={search_term_string}"
    },
    "query-input": "required name=search_term_string"
  },
  "inLanguage": "en-GB"
}
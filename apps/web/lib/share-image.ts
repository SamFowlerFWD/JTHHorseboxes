/**
 * The picture a shared link shows when a page has none of its own: a
 * Principle 35 outside the workshop, 1200 x 630.
 *
 * The site named /og-image.jpg as this picture for a long time without the
 * file existing, so every shared link without its own image had none.
 *
 * A page that exports its own `openGraph` replaces the root layout's whole
 * block, image included, so such a page has to name an image itself. Next's
 * file convention (app/opengraph-image.jpg) would apply one everywhere, but
 * next-on-pages refuses the route it generates, so it is stated by hand.
 */
export const SHARE_IMAGE = {
  url: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'A JTH Principle 35 horsebox in light grey outside the workshop in Great Dunham, Norfolk',
}

/** The photograph at the head of the articles index and the author page. */
export const ARTICLES_SHARE_IMAGE = {
  url: '/images/blog/kph-helios-75-horsebox-2023-full-ramp.webp',
  width: 1024,
  height: 576,
  alt: 'A KPH horsebox parked beside a field with its side ramp down and the horse area open',
}

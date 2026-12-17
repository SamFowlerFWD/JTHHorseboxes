import sized from './sized-images.json'

/*
 * next/image loader for photos copied at fixed widths when the site is built.
 *
 * Cloudflare Pages does not run Next's image optimiser, so the site used to
 * send every photo at full size: some model photos are 5,700 pixels wide and
 * 1.4 MB, to a phone showing them 400 pixels wide. scripts/sized-images.mjs
 * now writes a WebP copy of each photo at every width in sized-images.json,
 * under public/_img/<width>/, and this loader points next/image's srcset at
 * them, so the browser fetches the smallest copy that fills the space.
 *
 * Only photos match `source`. Logos, icons and the share image are served
 * as they are, and so is anything remote. In development the originals are
 * used, so a photo added to public/ shows at once without a build.
 */
const SOURCE = new RegExp(sized.source, 'i')

export default function sizedImageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  if (process.env.NODE_ENV !== 'production' || !SOURCE.test(src)) return src
  return `/${sized.dir}/${width}${src}${/\.webp$/i.test(src) ? '' : '.webp'}`
}

// Writes a WebP copy of every photo in public/ at each width next/image asks
// for, under public/_img/<width>/<same path>. lib/image-loader.ts points the
// srcset at them. Runs before `next build` (see package.json); the copies are
// not committed (.gitignore).
//
// A copy that is newer than its photo is left alone, so a second run only does
// new or changed photos. Where a photo is narrower than the width, a WebP is
// copied as it is and a JPEG is converted at its own size, so every path the
// loader can name exists.
//
// sharp comes from Next's own dependencies; it is not a dependency of this app.

import { createRequire } from 'node:module'
import { copyFile, mkdir, readdir, stat } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const sharp = createRequire(require.resolve('next/package.json'))('sharp')
const sized = require('../lib/sized-images.json')

const publicDir = path.join(appDir, 'public')
const outDir = path.join(publicDir, sized.dir)
const widths = [...sized.imageSizes, ...sized.deviceSizes]
const source = new RegExp(sized.source, 'i')

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (full !== outDir) yield* walk(full)
    } else {
      yield full
    }
  }
}

async function mtime(file) {
  try {
    return (await stat(file)).mtimeMs
  } catch {
    return 0
  }
}

let made = 0
let kept = 0

async function sizePhoto(file) {
  const urlPath = '/' + path.relative(publicDir, file).split(path.sep).join('/')
  const isWebp = /\.webp$/i.test(file)
  const srcTime = await mtime(file)
  let width = null
  for (const w of widths) {
    const out = path.join(outDir, String(w), ...urlPath.slice(1).split('/')) + (isWebp ? '' : '.webp')
    if ((await mtime(out)) >= srcTime) {
      kept++
      continue
    }
    if (width === null) width = (await sharp(file).metadata()).width
    await mkdir(path.dirname(out), { recursive: true })
    if (isWebp && w >= width) {
      await copyFile(file, out)
    } else {
      await sharp(file)
        .rotate()
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: sized.quality, effort: 4 })
        .toFile(out)
    }
    made++
  }
}

const started = Date.now()
const photos = []
for await (const file of walk(publicDir)) {
  const urlPath = '/' + path.relative(publicDir, file).split(path.sep).join('/')
  if (source.test(urlPath)) photos.push(file)
}

// A few at a time: sharp already uses several threads per image.
const lanes = Math.max(2, Math.floor(os.cpus().length / 2))
let next = 0
await Promise.all(
  Array.from({ length: lanes }, async () => {
    while (next < photos.length) await sizePhoto(photos[next++])
  }),
)

console.log(
  `sized-images: ${photos.length} photos, ${made} copies made, ${kept} up to date, ${((Date.now() - started) / 1000).toFixed(1)}s`,
)

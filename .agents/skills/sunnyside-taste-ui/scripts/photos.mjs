#!/usr/bin/env node
/**
 * photos.mjs — Brand Photography Inventory & Provenance Credit Helper
 *
 * Usage:
 *   node scripts/photos.mjs --inventory --slug <slug> [--root .] [--json]
 *   node scripts/photos.mjs --credits <page-file> --slug <slug> [--root .]
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

const args = process.argv.slice(2)
const has = (n) => args.includes(`--${n}`)
const flag = (n, fb) => {
  const i = args.indexOf(`--${n}`)
  return i === -1 ? fb : args[i + 1]
}

if (has('help') || !args.length) {
  console.log(`
Sunnyside Taste UI Photo Inventory & Credits
Usage:
  node scripts/photos.mjs --inventory --slug <slug> [--root .] [--json]
  node scripts/photos.mjs --credits <page-file> --slug <slug> [--root .]
`)
  process.exit(0)
}

const root = resolve(flag('root', '.'))
const slug = flag('slug', '').toLowerCase()

function listPhotos(dir) {
  if (!existsSync(dir)) return []
  const out = []
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) out.push(...listPhotos(p))
    else if (/\.(jpg|jpeg|webp|png)$/i.test(e.name) && !/-brandkit\./i.test(e.name)) {
      out.push({ path: p.replace(root, ''), kb: Math.round(statSync(p).size / 1024) })
    }
  }
  return out
}

if (has('inventory')) {
  const photos = listPhotos(join(root, 'public', 'brand', slug))
  const thumb = join(root, 'public', 'brand', 'thumbs', `${slug}.webp`)
  if (existsSync(thumb)) photos.push({ path: `/public/brand/thumbs/${slug}.webp`, kb: Math.round(statSync(thumb).size / 1024) })
  const out = { slug, count: photos.length, meetsPhotoFloor: photos.length >= 4, photos }
  console.log(has('json') ? JSON.stringify(out, null, 2) : `photos.mjs (${slug}): ${photos.length} photo(s) · floor(>=4): ${out.meetsPhotoFloor}`)
} else if (has('credits')) {
  const pageFile = resolve(flag('credits', ''))
  const txt = existsSync(pageFile) ? readFileSync(pageFile, 'utf8') : ''
  const imgs = [...txt.matchAll(/(?:src=|plate:\s*['"])([^'"\s}]+?\.(?:jpg|jpeg|webp))/gi)].map((m) => m[1])
  console.log(`Photography: ${imgs.length} supplied ${slug} archive plate(s) (${[...new Set(imgs)].slice(0, 4).join(', ')}).`)
}

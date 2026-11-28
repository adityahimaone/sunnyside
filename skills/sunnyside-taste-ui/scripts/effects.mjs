#!/usr/bin/env node
/**
 * effects.mjs — Surface-Contract Effect Guard & Token-Pure Layer Emitter
 *
 * Usage:
 *   node scripts/effects.mjs --slug <slug> --kind <kind> [--root .] [--json]
 */
import { readBrandKit } from './lib/tokens.mjs'

const args = process.argv.slice(2)
const has = (n) => args.includes(`--${n}`)
const flag = (n, fb) => {
  const i = args.indexOf(`--${n}`)
  return i === -1 ? fb : args[i + 1]
}

if (has('help') || !args.length) {
  console.log(`
Sunnyside Taste UI Effect Guard
Usage:
  node scripts/effects.mjs --slug <slug> --kind software|hardware|studio|place|editorial [--root .] [--json]
`)
  process.exit(0)
}

const slug = flag('slug', '')
const kind = flag('kind', 'software')
const root = flag('root', '.')
const kit = readBrandKit(root, slug)
const surf = kit.surface.toLowerCase()

const isTech = kind === 'software' || kind === 'hardware'
const allowGlass = /glass|refract|pane/.test(surf)
const allowPrint = /paper|print|kraft|riso|vellum|linen/.test(surf)

const recipe = {
  slug: kit.slug,
  kind,
  surface: kit.surface,
  allowedLayers: [
    ...(allowGlass ? ['1px specular top rim + solid reading plates'] : []),
    ...(allowPrint ? ['1px hairline rules + subtle paper tone step'] : []),
    ...(isTech ? ['optional CSS grid/dither stage (max 4 WebGL contexts)'] : ['flat ground + real photographs (zero WebGL/shaders)']),
  ],
  bannedLayers: [
    ...(!allowGlass ? ['backdrop-filter blur'] : []),
    ...(!isTech ? ['WebGL shaders', 'ambient particle loops'] : []),
  ],
}

console.log(JSON.stringify(recipe, null, 2))

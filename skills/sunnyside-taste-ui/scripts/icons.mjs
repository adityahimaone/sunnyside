#!/usr/bin/env node
/**
 * icons.mjs — Local Brand Cast + Curated 24x24 1.75px Vector Icon Resolver
 *
 * Usage:
 *   node scripts/icons.mjs [--list] [--name <icon>] [--slug <slug>] [--root .] [--aria-label "..."]
 */
import { existsSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

const args = process.argv.slice(2)
const has = (n) => args.includes(`--${n}`)
const flag = (n, fb) => {
  const i = args.indexOf(`--${n}`)
  return i === -1 ? fb : args[i + 1]
}

const ICONS = {
  'arrow-right': '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  'arrow-up-right': '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
  check: '<path d="M5 12.5 9.5 17 19 7.5"/>',
  sliders: '<path d="M4 7h16"/><path d="M4 17h16"/><circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>',
  layers: '<path d="m12 3 9 4.5-9 4.5-9-4.5Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/>',
  terminal: '<path d="m5 7 5 5-5 5"/><path d="M12 17h7"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>',
  ruler: '<path d="M3 15 15 3l6 6L9 21Z"/><path d="m9 9 2 2M12 6l2 2M6 12l2 2"/>',
  shield: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6Z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  filter: '<path d="M4 6h16l-6 7v5l-4 2v-7Z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.2 5.2-4.8 1.8 2.2-5.2Z"/>',
  play: '<path d="m7 5 12 7-12 7Z"/>',
  pause: '<path d="M7 5h3v14H7ZM14 5h3v14h-3Z"/>',
  'book-open': '<path d="M12 6c-2-1.5-5-2-8-1v13c3-1 6-.5 8 1 2-1.5 5-2 8-1V5c-3-1-6-.5-8 1Z"/><path d="M12 6v13"/>',
}

if (has('help')) {
  console.log(`
Sunnyside Taste UI Local Icon Resolver
Usage:
  node scripts/icons.mjs --list [--slug <slug>] [--root .]
  node scripts/icons.mjs --name <icon> [--aria-label "..."]
`)
  process.exit(0)
}

const slug = flag('slug', '')
const root = resolve(flag('root', '.'))
const castDir = slug ? join(root, 'public', 'brand', slug, 'cast') : ''
const brandCast = castDir && existsSync(castDir) ? readdirSync(castDir).filter((f) => f.endsWith('.svg')).sort() : []

if (has('list') || !has('name')) {
  console.log(JSON.stringify({ uiIcons: Object.keys(ICONS), brandCast }, null, 2))
} else {
  const name = flag('name', 'arrow-right')
  const paths = ICONS[name]
  if (!paths) {
    console.error(`Unknown icon "${name}". Available: ${Object.keys(ICONS).join(', ')}`)
    process.exit(1)
  }
  const label = flag('aria-label', '')
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'
  console.log(`<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" ${a11y}>${paths}</svg>`)
}

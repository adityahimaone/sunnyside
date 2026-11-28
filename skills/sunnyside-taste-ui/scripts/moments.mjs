#!/usr/bin/env node
/**
 * moments.mjs — Motion & Choreography Moment Selector
 *
 * Usage:
 *   node scripts/moments.mjs --kind <kind> [--motion 5] [--json]
 */
import { searchRef } from './search-ref.mjs'

const args = process.argv.slice(2)
const has = (n) => args.includes(`--${n}`)
const flag = (n, fb) => {
  const i = args.indexOf(`--${n}`)
  return i === -1 ? fb : args[i + 1]
}

if (has('help') || !args.length) {
  console.log(`
Sunnyside Taste UI Moments Selector
Usage:
  node scripts/moments.mjs --kind software|hardware|studio|place|editorial [--motion <1-10>] [--json]
`)
  process.exit(0)
}

const kind = flag('kind', 'software')
const motion = Number(flag('motion', '5'))
const presets = searchRef({ domain: 'gsap', motion }).results

const picks = kind === 'software'
  ? ['act-cursor-stage', 'clip-tab-pill']
  : kind === 'hardware'
    ? ['clip-inset-reveal', 'comparison-slider']
    : ['clip-inset-reveal', 'hover-lift']

console.log(JSON.stringify({ kind, motion, recommendedMoments: picks, presets: presets.slice(0, 4) }, null, 2))

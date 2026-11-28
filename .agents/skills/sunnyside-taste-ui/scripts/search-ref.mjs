#!/usr/bin/env node
/**
 * search-ref.mjs — Curated Web Quick-Reference Search (Never Generates Systems)
 *
 * Usage:
 *   node scripts/search-ref.mjs "<query>" [--domain hero|gsap|ux|forms|nav|charts|stack] [--motion <1-10>] [--json]
 */
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const dataDir = resolve(here, '..', 'data')
const args = process.argv.slice(2)
const has = (n) => args.includes(`--${n}`)
const flag = (n, fb) => {
  const i = args.indexOf(`--${n}`)
  return i === -1 ? fb : args[i + 1]
}

const isMain = Boolean(process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname))

if (isMain && (has('help') || !args.length)) {
  console.log(`
Sunnyside Taste UI Curated Quick-Reference Search
Usage:
  node scripts/search-ref.mjs "<query>" [--domain hero|gsap|ux|forms|nav|charts|stack] [--motion <1-10>] [--json]
Searches curated hero layouts, motion presets, UX/forms/nav/charts guidelines, and stack idioms.
Never invents palettes or fonts (brand kit always wins).
`)
  process.exit(0)
}

const query = args.find((a) => !a.startsWith('--')) || ''
const domain = flag('domain', 'all').toLowerCase()
const motionDial = flag('motion', '') ? Number(flag('motion', '')) : null

const load = (f) => JSON.parse(readFileSync(join(dataDir, f), 'utf8'))

export function searchRef({ query: q = '', domain: dom = 'all', motion = null } = {}) {
  let pool = []
  if (dom === 'all' || dom === 'hero') pool.push(...load('hero-layouts.json').map((x) => ({ domain: 'hero', ...x })))
  if (dom === 'all' || dom === 'gsap' || dom === 'motion') pool.push(...load('gsap-presets.json').map((x) => ({ domain: 'gsap', ...x })))
  if (['all', 'ux', 'forms', 'nav', 'charts'].includes(dom)) {
    const ux = load('ux-guidelines.json')
    pool.push(...ux.filter((x) => dom === 'all' || dom === 'ux' || x.domain === dom))
  }
  if (dom === 'all' || dom === 'stack') {
    pool.push(...Object.entries(load('stacks.json')).map(([k, v]) => ({ domain: 'stack', id: k, ...v })))
  }

  if (motion !== null && !Number.isNaN(motion)) {
    pool = pool.filter((item) => !item.motionRange || (motion >= item.motionRange[0] && motion <= item.motionRange[1]))
  }

  const scoreTerms = (terms) =>
    pool
      .map((item) => {
        const hay = JSON.stringify(item).toLowerCase()
        const hits = terms.filter((t) => hay.includes(t)).length
        return { item, hits }
      })
      .filter((r) => r.hits > 0)
      .sort((a, b) => b.hits - a.hits)
      .map((r) => r.item)

  const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
  let matches = terms.length ? scoreTerms(terms) : pool
  let retried = false
  if (!matches.length && terms.length) {
    // Single retry with stemmed/broadened terms
    retried = true
    const broad = terms.map((t) => t.slice(0, Math.max(3, t.length - 2)))
    matches = scoreTerms(broad)
  }

  if (!matches.length) {
    return {
      status: 'fallback',
      retried,
      query: q,
      domain: dom,
      note: 'No verified match found in curated data — falling back to Floor defaults.',
      results: [],
    }
  }
  return { status: 'matched', retried, query: q, domain: dom, results: matches.slice(0, 8) }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const res = searchRef({ query, domain, motion: motionDial })
  if (has('json')) console.log(JSON.stringify(res, null, 2))
  else {
    console.log(`\n  search-ref [${res.status}] (${res.results.length} results)`)
    if (res.note) console.log(`  Note: ${res.note}`)
    for (const r of res.results) console.log(`  - [${r.domain}] ${r.id || r.name}: ${r.rule || r.structure || r.css || r.routePattern || ''}`)
    console.log()
  }
}

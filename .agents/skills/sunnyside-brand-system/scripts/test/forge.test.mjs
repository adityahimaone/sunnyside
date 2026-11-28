import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

import { put, run, tmp } from './helpers.mjs'

test('forge.mjs declarative pipeline executes single-pass in <2s from a brand.json spec', () => {
  const r = tmp()
  const specObj = {
    name: 'Tavola',
    slug: 'tavola',
    namespace: 'tv',
    polarity: 'light',
    fonts: { display: 'Fraunces', reading: 'IBM Plex Sans', mono: 'IBM Plex Mono' },
    synthesis: {
      surface: 'Paper & ink',
      essence: 'Coastal lunch',
      track: 'constructed',
    },
    primitives: [
      { name: 'ivory', value: '#FAF6EE', role: 'ground' },
      { name: 'terrace', value: '#F2ECE0', role: 'plate' },
      { name: 'espresso', value: '#221A15', role: 'ink' },
      { name: 'terracotta', value: '#D85A38', role: 'accent' },
    ],
    cast: [
      { id: 'arc', name: 'Arc', d: 'M12 44a20 20 0 0 1 40 0h-8a12 12 0 0 0-24 0h-8z' },
      { id: 'spark', name: 'Spark', d: 'M32 10l5 17 17 5-17 5-5 17-5-17-17-5 17-5 5-17z' },
      { id: 'slab', name: 'Slab', d: 'M10 40h44v8H10z' },
      { id: 'beam', name: 'Beam', d: 'M14 14l36 36-6 6L8 20z' },
      { id: 'keystone', name: 'Keystone', d: 'M32 12l18 20-18 20-18-20z' },
      { id: 'dish', name: 'Dish', d: 'M8 20h20v20H8zm28 0h20v20H36zm-14 24h20v16H22z' },
    ],
  }
  const specFile = put(r, 'brand/tavola.brand.json', specObj)
  const t0 = performance.now()
  const res = run('forge.mjs', ['--spec', specFile, '--root', r, '--board', '--gates'])
  const elapsed = performance.now() - t0
  assert.equal(res.code, 0, res.err || res.out)
  assert.ok(elapsed < 2000, `expected <2000ms, got ${elapsed.toFixed(0)}ms`)

  // Verify 10/10 SVGs + 6 cast
  for (const f of ['mark.svg', 'mark-reverse.svg', 'mark-compact.svg', 'mark-compact-reverse.svg', 'glyph.svg', 'wordmark.svg', 'wordmark-reverse.svg', 'lockup.svg', 'lockup-reverse.svg', 'lockup-stacked.svg']) {
    assert.ok(existsSync(join(r, 'public/brand/tavola', f)), `missing ${f}`)
  }
  assert.ok(existsSync(join(r, 'public/brand/tavola/cast/arc.svg')))
  assert.ok(existsSync(join(r, 'public/brand/tavola/cast/dish.svg')))
  assert.ok(existsSync(join(r, 'public/brand/tavola/tavola-brandkit.webp')))
  assert.ok(existsSync(join(r, 'public/brand/tavola/DESIGN.md')))
  const dm = readFileSync(join(r, 'public/brand/tavola/DESIGN.md'), 'utf8')
  assert.match(dm, /FAIL/i)
  assert.match(dm, /CVD Safety Gate/i)

  // Verify tokens & CSS
  assert.ok(existsSync(join(r, 'features/tavola/tokens.json')))
  assert.ok(existsSync(join(r, 'features/tavola/tavola-tokens.css')))
  const css = readFileSync(join(r, 'features/tavola/tavola-tokens.css'), 'utf8')
  assert.match(css, /--tv-ivory/)
  assert.match(css, /--tv-terracotta/)
  assert.match(css, /--tv-text-primary:\s*var\(--tv-espresso\)/)
  assert.match(css, /--tv-accent:\s*var\(--tv-terracotta\)/)
  assert.ok(!css.includes('night'))
})

test('forge.mjs rejects banned AI-default display font Inter', () => {
  const r = tmp()
  const specFile = put(r, 'brand/bad.brand.json', {
    name: 'Bad',
    slug: 'bad',
    fonts: { display: 'Inter', reading: 'IBM Plex Sans', mono: 'IBM Plex Mono' },
    primitives: [
      { name: 'ground', value: '#ffffff' },
      { name: 'plate', value: '#f5f5f5' },
      { name: 'ink', value: '#111111' },
      { name: 'accent', value: '#d85a38' },
    ],
  })
  const res = run('forge.mjs', ['--spec', specFile, '--root', r])
  assert.equal(res.code, 1)
  assert.match(res.err, /banned AI-default display font/i)
})

/**
 * mark-engine.mjs — Parametric Kuwayama-grade SVG mark, wordmark, lockup & 6-cast generator.
 * Consolidates brand-forge.mjs + cast-forge.mjs into one zero-dependency module.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const r = (n) => Math.round(n * 100) / 100
const rad = (deg) => (deg * Math.PI) / 180
const pt = (cx, cy, radius, deg) => [cx + radius * Math.cos(rad(deg)), cy + radius * Math.sin(rad(deg))]

export const CONSTRUCTED_CONCEPTS = new Set([
  'bracket', 'planes', 'louvers', 'ribbon', 'horizon', 'junction',
  'carved', 'cells', 'tear', 'portal', 'archmono',
])
export const DRAWN_CONCEPTS = new Set([
  'sunburst', 'aperture', 'orbit', 'hatch', 'stack', 'facet',
  'dotmatrix', 'lines', 'overprint', 'nodes', 'monogram', 'crest',
])
export const ALL_CONCEPTS = [...CONSTRUCTED_CONCEPTS, ...DRAWN_CONCEPTS]

export const FILLED_GLYPHS = {
  A: { w: 18, d: 'M7 0H11L18 24H13.5L12.1 19H5.9L4.5 24H0L7 0ZM7.1 15H10.9L9 7.8L7.1 15Z' },
  B: { w: 17, d: 'M0 0H10.5C14.2 0 16.5 2.1 16.5 5.8C16.5 8.4 15.1 10.3 12.8 11.2C15.6 12 17 14.2 17 17.4C17 21.6 14.4 24 10.2 24H0V0ZM4.5 4V9.6H9.8C11.3 9.6 12.2 8.7 12.2 6.8C12.2 4.9 11.3 4 9.8 4H4.5ZM4.5 13.4V20H10C11.7 20 12.6 19 12.6 16.7C12.6 14.4 11.7 13.4 10 13.4H4.5Z' },
  C: { w: 17, d: 'M17 7.5H12.4C11.9 5.1 10.5 4 8.6 4C5.9 4 4.5 6.4 4.5 12C4.5 17.6 5.9 20 8.6 20C10.5 20 11.9 18.9 12.4 16.5H17C16.3 21.3 13.3 24 8.5 24C3.1 24 0 19.6 0 12C0 4.4 3.1 0 8.5 0C13.3 0 16.3 2.7 17 7.5Z' },
  D: { w: 18, d: 'M0 0H8.8C14.6 0 18 4.2 18 12C18 19.8 14.6 24 8.8 24H0V0ZM4.5 4V20H8.5C11.8 20 13.5 17.3 13.5 12C13.5 6.7 11.8 4 8.5 4H4.5Z' },
  E: { w: 16, d: 'M0 0H15.5V4H4.5V9.8H14V13.8H4.5V20H16V24H0V0Z' },
  F: { w: 15, d: 'M0 0H15V4H4.5V10.2H13.5V14.2H4.5V24H0V0Z' },
  G: { w: 18, d: 'M17.6 7.5H13C12.4 5.1 11 4 8.9 4C6 4 4.5 6.4 4.5 12C4.5 17.6 6 20 9.1 20C11.6 20 13.3 18.5 13.5 15.2H9.2V11.4H18V24H14.6L14.1 21.1C12.7 23.1 10.7 24 8.2 24C2.9 24 0 19.6 0 12C0 4.4 3.1 0 8.8 0C13.8 0 16.9 2.7 17.6 7.5Z' },
  H: { w: 18, d: 'M0 0H4.5V9.8H13.5V0H18V24H13.5V13.8H4.5V24H0V0Z' },
  I: { w: 10, d: 'M0 0H10V4H7.25V20H10V24H0V20H2.75V4H0V0Z' },
  J: { w: 15, d: 'M10.5 0H15V16.2C15 21.3 12.2 24 7.4 24C2.7 24 0 21.5 0 16.5V15H4.4V16.4C4.4 18.8 5.4 20 7.4 20C9.5 20 10.5 18.8 10.5 16.2V0Z' },
  K: { w: 18, d: 'M0 0H4.5V10.2L13.2 0H18.4L10.3 9.4L18.8 24H13.6L7.2 12.8L4.5 15.9V24H0V0Z' },
  L: { w: 15, d: 'M0 0H4.5V20H15V24H0V0Z' },
  M: { w: 21, d: 'M0 0H5.2L10.5 14.8L15.8 0H21V24H16.6V8.2L11.9 21.2H9.1L4.4 8.2V24H0V0Z' },
  N: { w: 18, d: 'M0 0H4.8L13.5 15.8V0H18V24H13.2L4.5 8.2V24H0V0Z' },
  O: { w: 18, d: 'M9 0C14.7 0 18 4.4 18 12C18 19.6 14.7 24 9 24C3.3 24 0 19.6 0 12C0 4.4 3.3 0 9 0ZM9 4C6.1 4 4.5 6.4 4.5 12C4.5 17.6 6.1 20 9 20C11.9 20 13.5 17.6 13.5 12C13.5 6.4 11.9 4 9 4Z' },
  P: { w: 17, d: 'M0 0H10.2C14.6 0 17 2.7 17 7.6C17 12.5 14.6 15.2 10.2 15.2H4.5V24H0V0ZM4.5 4V11.2H9.6C11.5 11.2 12.5 10 12.5 7.6C12.5 5.2 11.5 4 9.6 4H4.5Z' },
  Q: { w: 19, d: 'M9 0C14.7 0 18 4.4 18 12C18 15.6 17 18.6 15.2 20.6L18.6 24H13.2L11.6 22.4C10.8 22.8 9.9 23 9 23C3.3 23 0 18.8 0 11.5C0 4.2 3.3 0 9 0ZM9 4C6.1 4 4.5 6.4 4.5 11.5C4.5 16.6 6.1 19 9 19C11.9 19 13.5 16.6 13.5 11.5C13.5 6.4 11.9 4 9 4Z' },
  R: { w: 18, d: 'M0 0H10.2C14.6 0 17 2.5 17 7.2C17 10.6 15.5 13 12.8 14L18 24H13L8.4 14.6H4.5V24H0V0ZM4.5 4V10.8H9.6C11.5 10.8 12.5 9.6 12.5 7.4C12.5 5.2 11.5 4 9.6 4H4.5Z' },
  S: { w: 17, d: 'M16.5 6.8H12C11.8 4.8 10.5 3.8 8.4 3.8C6.3 3.8 5 4.7 5 6.3C5 7.9 6.3 8.6 9.8 9.6C14.2 10.8 17 12.5 17 16.9C17 21.5 13.7 24 8.5 24C3.1 24 0 21.3 0 16.5H4.5C4.7 19 6.2 20.2 8.7 20.2C11.1 20.2 12.5 19.1 12.5 17.3C12.5 15.5 11.2 14.7 7.6 13.7C3.2 12.5 0.5 10.8 0.5 6.6C0.5 2.4 3.7 0 8.5 0C13.5 0 16.3 2.5 16.5 6.8Z' },
  T: { w: 17, d: 'M0 0H17V4H10.75V24H6.25V4H0V0Z' },
  U: { w: 18, d: 'M0 0H4.5V15.2C4.5 18.4 6.1 20 9 20C11.9 20 13.5 18.4 13.5 15.2V0H18V15.4C18 21 14.6 24 9 24C3.4 24 0 21 0 15.4V0Z' },
  V: { w: 18, d: 'M0 0H4.8L9 17.6L13.2 0H18L11.4 24H6.6L0 0Z' },
  W: { w: 23, d: 'M0 0H4.5L7.1 16.4L10.1 0H13.9L16.9 16.4L19.5 0H24L19.2 24H14.8L12 9.4L9.2 24H4.8L0 0Z' },
  X: { w: 18, d: 'M0 0H5.1L9 7.8L12.9 0H18L11.6 11.8L18.4 24H13.3L9 15.8L4.7 24H-0.4L6.4 11.8L0 0Z' },
  Y: { w: 18, d: 'M0 0H5L9 9.6L13 0H18L11.25 14.6V24H6.75V14.6L0 0Z' },
  Z: { w: 17, d: 'M0 0H17V3.8L5.4 20H17V24H0V20.2L11.6 4H0V0Z' },
  0: { w: 17, d: 'M8.5 0C13.9 0 17 4.2 17 12C17 19.8 13.9 24 8.5 24C3.1 24 0 19.8 0 12C0 4.2 3.1 0 8.5 0ZM8.5 4C5.8 4 4.4 6.5 4.4 12C4.4 17.5 5.8 20 8.5 20C11.2 20 12.6 17.5 12.6 12C12.6 6.5 11.2 4 8.5 4Z' },
  1: { w: 12, d: 'M0 4.2L5.2 0H9.5V20H12.5V24H0.5V20H5V5.2L0 8.8V4.2Z' },
  2: { w: 16, d: 'M0.4 7.6C0.6 2.8 3.6 0 8.3 0C13 0 16 2.6 16 6.8C16 10.1 14.3 12.4 10.2 15.6L5.6 19.8H16V24H0V20.2L7.6 13.2C10.5 10.5 11.5 9 11.5 6.9C11.5 4.9 10.2 3.8 8.2 3.8C6 3.8 4.7 5.1 4.6 7.6H0.4Z' },
  3: { w: 16, d: 'M0.5 6.4C0.9 2.4 3.8 0 8.3 0C12.9 0 15.8 2.4 15.8 6.3C15.8 9.1 14.3 10.9 11.8 11.6C14.7 12.3 16.4 14.3 16.4 17.4C16.4 21.6 13.2 24 8.3 24C3.4 24 0.3 21.4 0 17.2H4.4C4.6 19.2 6 20.2 8.3 20.2C10.6 20.2 12 19 12 17C12 14.9 10.5 13.8 7.6 13.8H5.8V10.1H7.6C10.2 10.1 11.4 9 11.4 6.9C11.4 4.9 10.2 3.8 8.2 3.8C6.1 3.8 4.8 4.8 4.6 6.4H0.5Z' },
  4: { w: 17, d: 'M9.8 0H14.2V15H17V18.8H14.2V24H9.8V18.8H0V15.2L9.8 0ZM9.8 6.2L4.2 15H9.8V6.2Z' },
  5: { w: 16, d: 'M1.2 0H15.2V4H5L4.5 9.6C5.6 8.6 7.2 8 9.2 8C13.6 8 16.4 10.9 16.4 15.8C16.4 21 13.1 24 8.1 24C3.3 24 0.3 21.3 0 17H4.4C4.6 19.1 6 20.2 8.2 20.2C10.6 20.2 12 18.6 12 15.8C12 13.1 10.6 11.6 8.2 11.6C6.4 11.6 5.1 12.3 4.5 13.6L0.4 12.8L1.2 0Z' },
  6: { w: 17, d: 'M16.2 6.2H11.8C11.4 4.5 10.3 3.8 8.7 3.8C5.9 3.8 4.4 6.4 4.4 11.2C5.6 9.6 7.4 8.8 9.6 8.8C14 8.8 17 11.7 17 16.3C17 21.1 13.7 24 8.7 24C3.2 24 0 19.9 0 12.4C0 4.3 3.3 0 8.8 0C13.2 0 15.8 2.3 16.2 6.2ZM8.6 12.4C6.2 12.4 4.7 13.9 4.7 16.3C4.7 18.8 6.2 20.3 8.6 20.3C11 20.3 12.5 18.8 12.5 16.3C12.5 13.9 11 12.4 8.6 12.4Z' },
  7: { w: 16, d: 'M0 0H16V3.8L7.4 24H2.6L11.2 4H0V0Z' },
  8: { w: 17, d: 'M8.5 0C13.2 0 16.2 2.4 16.2 6.2C16.2 8.8 14.8 10.7 12.4 11.5C15.2 12.4 16.8 14.5 16.8 17.5C16.8 21.6 13.5 24 8.5 24C3.5 24 0.2 21.6 0.2 17.5C0.2 14.5 1.8 12.4 4.6 11.5C2.2 10.7 0.8 8.8 0.8 6.2C0.8 2.4 3.8 0 8.5 0ZM8.5 3.6C6.4 3.6 5.1 4.7 5.1 6.6C5.1 8.5 6.4 9.7 8.5 9.7C10.6 9.7 11.9 8.5 11.9 6.6C11.9 4.7 10.6 3.6 8.5 3.6ZM8.5 13.4C6.1 13.4 4.6 14.8 4.6 17.1C4.6 19.3 6.1 20.4 8.5 20.4C10.9 20.4 12.4 19.3 12.4 17.1C12.4 14.8 10.9 13.4 8.5 13.4Z' },
  9: { w: 17, d: 'M0.8 17.8H5.2C5.6 19.5 6.7 20.2 8.3 20.2C11.1 20.2 12.6 17.6 12.6 12.8C11.4 14.4 9.6 15.2 7.4 15.2C3 15.2 0 12.3 0 7.7C0 2.9 3.3 0 8.3 0C13.8 0 17 4.1 17 11.6C17 19.7 13.7 24 8.2 24C3.8 24 1.2 21.7 0.8 17.8ZM8.4 3.7C6 3.7 4.5 5.2 4.5 7.7C4.5 10.1 6 11.6 8.4 11.6C10.8 11.6 12.3 10.1 12.3 7.7C12.3 5.2 10.8 3.7 8.4 3.7Z' },
  '-': { w: 10, d: 'M0 10H10V14H0V10Z' },
  '.': { w: 6, d: 'M0.5 18.5H5.5V24H0.5V18.5Z' },
  '&': { w: 19, d: 'M14.2 24L12.3 21.8C10.7 23.3 8.7 24 6.4 24C2.4 24 0 21.5 0 17.6C0 14.5 1.8 12.4 4.8 11C3.3 9.1 2.6 7.5 2.6 5.6C2.6 2.2 5.2 0 9.1 0C12.9 0 15.4 2.2 15.4 5.5C15.4 8.4 13.5 10.4 10.1 11.9L13.2 15.6C13.9 14.2 14.3 12.5 14.5 10.6H18.4C18.1 13.9 17.2 16.6 15.7 18.7L19.4 24H14.2ZM6.8 14C4.9 14.9 4.1 16 4.1 17.5C4.1 19.3 5.2 20.4 7 20.4C8.4 20.4 9.6 19.8 10.6 18.7L6.8 14ZM9.1 3.4C7.5 3.4 6.5 4.3 6.5 5.7C6.5 7 7.2 8.1 8.5 9.5C10.5 8.5 11.5 7.3 11.5 5.7C11.5 4.3 10.5 3.4 9.1 3.4Z' },
}

export function buildOutlinedWordmarkBody(text, fill = 'currentColor') {
  const clean = String(text || 'BRAND').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const tracking = 2.8
  let x = 0
  const paths = []
  for (const ch of clean) {
    if (ch === ' ') {
      x += 8
      continue
    }
    const g = FILLED_GLYPHS[ch]
    if (!g) continue
    paths.push(`<path transform="translate(${r(x)} 0)" d="${g.d}"/>`)
    x += g.w + tracking
  }
  const totalW = Math.max(24, r(x - tracking))
  const totalH = 24
  // Ownable geometric keystone cut bar at baseline right
  const cut = `<rect x="${r(totalW + 4)}" y="19" width="5" height="5" fill="${fill}"/>`
  const w = r(totalW + 9)
  return { w, h: totalH, inner: `<g fill="${fill}" fill-rule="evenodd">${paths.join('')}${cut}</g>` }
}

export function buildOutlinedWordmarkSvg(text, fill = '#191a2e', label = text) {
  const { w, h, inner } = buildOutlinedWordmarkBody(text, fill)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${Math.round(w * 2)}" height="${Math.round(h * 2)}" fill="none" role="img" aria-label="${label} wordmark">\n  ${inner}\n</svg>\n`
}

export function buildConceptPaths(concept, { ink, plate, accent, slug = 'brand', name = 'Brand', letter }, compact = false) {
  const c = { lead: ink, ink, paper: plate, core: accent, spark: accent, field: accent }
  const ch = String(letter || name[0] || 'A').toUpperCase()
  const concepts = {
    bracket: () => {
      const v = compact
        ? { l: 'M6 6H22V24H28V40H22V58H6Z', r: 'M58 6H42V24H36V40H42V58H58Z', k: 'M32 18L40 32L32 46L24 32Z' }
        : { l: 'M8 8H20V28H30V36H20V56H8Z', r: 'M56 8H44V28H34V36H44V56H56Z', k: 'M32 22L38 32L32 42L26 32Z' }
      return `<path d="${v.l}" fill="${c.lead}"/><path d="${v.r}" fill="${c.lead}"/><path d="${v.k}" fill="${c.spark}"/>`
    },
    planes: () => {
      const v = compact ? { a: 'M20 8H50L34 56H6Z', b: 'M30 4H58L42 52H14Z' } : { a: 'M24 10H52L36 54H8Z', b: 'M34 4H62L46 48H18Z' }
      return `<path d="${v.a}" fill="${c.lead}"/><path d="${v.b}" fill="${c.spark}" opacity="0.88"/>`
    },
    louvers: () => {
      const v = compact
        ? { bars: 'M4 58V36L16 44V58Z M22 58V22L36 30V58Z M42 58V12L58 20V58Z', apex: 'M50 2L60 12L50 22L40 12Z' }
        : { bars: 'M2 56V36L10 42V56Z M15.3 56V26L25.3 32V56Z M30.6 56V16L42.6 22V56Z M47.9 56V8L61.9 14V56Z', apex: 'M54.9 2L61.9 8L54.9 14L47.9 8Z' }
      return `<path d="${v.bars}" fill="${c.lead}"/><path d="${v.apex}" fill="${c.spark}"/>`
    },
    ribbon: () => {
      const v = compact
        ? { beams: 'M6 10H28L44 26H58V40H38L22 24H6Z M6 32H22L38 48H58V56H32L16 40H6Z', lock: 'M46 10H58V22L46 10Z' }
        : { beams: 'M8 12H28L44 28H56V40H38L22 24H8Z M8 32H24L40 48H56V56H34L18 40H8Z', lock: 'M44 12H56V24L44 12Z' }
      return `<path d="${v.beams}" fill="${c.lead}"/><path d="${v.lock}" fill="${c.spark}"/>`
    },
    horizon: () => {
      const v = compact
        ? { bar: 'M6 40H24L32 48L40 40H58V56H6Z', key: 'M32 8L46 24L32 40L18 24Z' }
        : { bar: 'M8 40H25L32 47L39 40H56V54H8Z', key: 'M32 8L44 23L32 38L20 23Z' }
      return `<path d="${v.bar}" fill="${c.lead}"/><path d="${v.key}" fill="${c.spark}"/>`
    },
    junction: () => {
      const v = compact
        ? { turn: 'M8 8H26V28L36 38H56V56H28L8 36V8Z', stop: 'M36 8H56V28H36Z' }
        : { turn: 'M8 8H24V28L36 40H56V56H28L8 36V8Z', stop: 'M38 8H56V26H38Z' }
      return `<path d="${v.turn}" fill="${c.lead}"/><path d="${v.stop}" fill="${c.spark}"/>`
    },
    carved: () => {
      const v = compact ? { block: 'M6 6H58V28H28V58H6Z', inner: 'M36 36H58V58H36Z' } : { block: 'M8 8H56V30H30V56H8Z', inner: 'M36 36H56V56H36Z' }
      return `<path d="${v.block}" fill="${c.lead}"/><path d="${v.inner}" fill="${c.spark}"/>`
    },
    cells: () => {
      const v = compact
        ? { grid: 'M8 12H26V30H8Z M8 36H26V54H8Z M32 36H50V54H32Z', escape: 'M38 6H58V26H38Z' }
        : { grid: 'M8 10H21V23H8Z M25 10H38V23H25Z M8 27H21V40H8Z M25 27H38V40H25Z M8 44H21V57H8Z M25 44H38V57H25Z M42 27H55V40H42Z M42 44H55V57H42Z', escape: 'M45 4H59V18H45Z' }
      return `<path d="${v.grid}" fill="${c.lead}"/><path d="${v.escape}" fill="${c.spark}"/>`
    },
    tear: () => {
      const v = compact
        ? { sheet: 'M8 6H56V36L44 44L32 34L18 46L8 38Z', drum: 'M12 44L22 52L34 42L46 52L56 44V58H12Z', pin: 'M32 14L39 21L32 28L25 21Z' }
        : { sheet: 'M8 6H56V34L48 42L38 33L28 43L18 35L8 42Z', drum: 'M11 45L20 39L30 47L40 37L50 46L56 40V58H11Z', pin: 'M32 14L38 20L32 26L26 20Z' }
      return `<path d="${v.drum}" fill="${c.spark}"/><path d="${v.sheet} ${v.pin}" fill="${c.lead}" fill-rule="evenodd"/>`
    },
    portal: () => {
      const v = compact
        ? { monolith: 'M8 6H56V50H42V22H22V50H8Z', threshold: 'M8 54H56V60H8Z' }
        : { monolith: 'M8 6H56V48H42V24L32 16L22 24V48H8Z', threshold: 'M8 52H56V58H8Z' }
      return `<path d="${v.monolith}" fill="${c.lead}"/><path d="${v.threshold}" fill="${c.spark}"/>`
    },
    archmono: () => {
      const g = FILLED_GLYPHS[ch] || FILLED_GLYPHS.A
      const scale = compact ? 1.95 : 1.85
      const tx = r((64 - g.w * scale) / 2 - 2)
      const ty = r((64 - 24 * scale) / 2)
      return `<g transform="translate(${tx} ${ty}) scale(${scale})" fill="${c.lead}" fill-rule="evenodd"><path d="${g.d}"/></g><path d="M48 8H58V18H48Z" fill="${c.spark}"/>`
    },
    crest: () => {
      const sw = compact ? 3 : 2.4
      const sunR = compact ? 9 : 8
      return `<circle cx="32" cy="22" r="${sunR}" fill="${c.core}" stroke="${c.ink}" stroke-width="${sw}"/><path d="M6 48L20 30L32 42L44 28L58 48V56H6Z" fill="${c.spark}" stroke="${c.ink}" stroke-width="${sw}" stroke-linejoin="round"/>`
    },
    sunburst: () => {
      const n = compact ? 8 : 12
      const sun = compact ? 19 : 16
      const rays = []
      for (let i = 0; i < n; i++) {
        const a = (360 / n) * i - 90
        const [x1, y1] = pt(32, 32, sun + 3, a)
        const [x2, y2] = pt(32, 32, 29, a)
        rays.push(`M${r(x1)} ${r(y1)}L${r(x2)} ${r(y2)}`)
      }
      return `<path d="${rays.join('')}" fill="none" stroke="${c.ink}" stroke-width="${compact ? 3.4 : 2.2}" stroke-linecap="round"/><circle cx="32" cy="32" r="${sun}" fill="${c.core}" stroke="${c.ink}" stroke-width="${compact ? 3 : 2.4}"/>`
    },
    aperture: () => {
      const n = compact ? 5 : 6
      const rOut = compact ? 24 : 22
      const rIn = compact ? 8 : 6
      const blades = []
      for (let i = 0; i < n; i++) {
        const a = (360 / n) * i - 90
        const [x1, y1] = pt(32, 32, rOut, a)
        const [x2, y2] = pt(32, 32, rOut, a + 360 / n - 6)
        const [x3, y3] = pt(32, 32, rIn, a + 360 / n + 40)
        blades.push(`<path d="M${r(x1)} ${r(y1)}A${rOut} ${rOut} 0 0 1 ${r(x2)} ${r(y2)}L${r(x3)} ${r(y3)}Z" fill="${i % 2 ? c.core : c.lead}" stroke="${c.ink}" stroke-width="${compact ? 2.4 : 1.8}" stroke-linejoin="round"/>`)
      }
      return blades.join('')
    },
    stack: () => {
      const plates = compact ? 2 : 3
      const size = compact ? 28 : 25
      const step = compact ? 9 : 7.5
      const fills = [c.spark, c.lead, c.paper]
      let out = ''
      for (let i = 0; i < plates; i++) {
        const x = 32 - size / 2 - ((plates - 1) * step) / 2 + i * step
        const y = 32 - size / 2 + ((plates - 1) * step) / 2 - i * step
        out += `<rect x="${r(x)}" y="${r(y)}" width="${size}" height="${size}" rx="${compact ? 5 : 4}" fill="${fills[i]}" stroke="${c.ink}" stroke-width="${compact ? 3 : 2.2}"/>`
      }
      return out
    },
  }
  const fn = concepts[concept] || concepts.horizon
  return fn()
}

export const CAST_SHAPES = {
  arc: { name: 'Arc', note: 'Horizon & welcome', d: 'M12 44a20 20 0 0 1 40 0h-8a12 12 0 0 0-24 0h-8z' },
  spark: { name: 'Spark', note: 'Energy & highlight', d: 'M32 10l5 17 17 5-17 5-5 17-5-17-17-5 17-5 5-17z' },
  slab: { name: 'Slab', note: 'Ground & pedestal', d: 'M10 40h44v8H10z' },
  beam: { name: 'Beam', note: 'Directional light', d: 'M14 14l36 36-6 6L8 20z' },
  keystone: { name: 'Keystone', note: 'Structural focal point', d: 'M32 12l18 20-18 20-18-20z' },
  terrace: { name: 'Terrace', note: 'Modular platform', d: 'M8 20h20v20H8zm28 0h20v20H36zm-14 24h20v16H22z' },
  ridge: { name: 'Ridge', note: 'Survey elevation', d: 'M6 46H58V52H6Z M8 44L22 22L34 36L46 18L56 44Z' },
  pane: { name: 'Pane', note: 'Framed aperture', d: 'M8 10H56V16H8Z M8 48H56V54H8Z M8 10H14V54H8Z M50 10H56V54H50Z M29 16H35V48H29Z' },
  caustic: { name: 'Caustic', note: 'Refracted exit', d: 'M10 46H54V52H10Z M16 40C20 24 44 24 48 40H40C37 31 27 31 24 40Z' },
  lens: { name: 'Lens', note: 'Optical register', d: 'M14 14H36V36H14Z M28 28H50V50H28Z' },
  register: { name: 'Register', note: 'Print alignment mark', d: 'M29 8H35V56H29Z M8 29H56V35H8Z M18 18H26V26H18Z M38 38H46V46H38Z' },
  buoy: { name: 'Buoy', note: 'Channel marker', d: 'M8 46H56V52H8Z M28 12H36L44 46H20Z' },
  step: { name: 'Step', note: 'Measured riser', d: 'M8 44H56V54H8Z M18 30H56V40H18Z M32 16H56V26H32Z' },
  notch: { name: 'Notch', note: 'Index cut', d: 'M10 10H54V54H10V36H26V28H10Z' },
  beacon: { name: 'Beacon', note: 'Datum point', d: 'M32 8L46 22L32 36L18 22Z M10 46H54V54H10Z' },
  prism: { name: 'Prism', note: 'Refractive wedge', d: 'M10 50L32 12L54 50H10ZM24 42H40L32 27Z' },
  monolith: { name: 'Monolith', note: 'Stone plinth', d: 'M18 10H46V46H36V26H28V46H18Z M10 50H54V56H10Z' },
  grid: { name: 'Grid', note: 'Four-cell datum', d: 'M10 10H28V28H10Z M36 10H54V28H36Z M10 36H28V54H10Z M36 36H54V54H36Z' },
}

export async function emitBrandMarks({ name, slug, ink, plate, accent, spec, outDir, dryRun = false }) {
  const concept = spec.mark?.concept || 'horizon'
  const letter = spec.mark?.letter || name[0]
  const rawD = spec.mark?.d
  const rawCompactD = spec.mark?.compactD
  const rawGlyphD = spec.mark?.glyphD

  const markBody = (color, isCompact = false) => {
    if (isCompact && rawCompactD) return `<g fill="${color}"><path d="${rawCompactD}"/></g>`
    if (!isCompact && rawD) return `<g fill="${color}"><path d="${rawD}"/></g>`
    if (isCompact && Array.isArray(spec.mark?.compactPaths)) {
      return `<g color="${color}">${spec.mark.compactPaths.join('\n    ')}</g>`
    }
    if (!isCompact && Array.isArray(spec.mark?.paths)) {
      return `<g color="${color}">${spec.mark.paths.join('\n    ')}</g>`
    }
    return buildConceptPaths(concept, { ink: color, plate, accent, slug, name, letter }, isCompact)
  }

  const wrap64 = (body, label, size = 64) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}" fill="none" role="img" aria-label="${label}">\n  ${body}\n</svg>\n`

  const markSvg = wrap64(markBody(ink, false), `${name} mark`)
  const markReverseSvg = wrap64(markBody(plate, false), `${name} mark reverse`)
  const markCompactSvg = wrap64(markBody(ink, true), `${name} compact mark 16px`, 16)
  const markCompactReverseSvg = wrap64(markBody(plate, true), `${name} compact mark reverse 16px`, 16)

  const glyphInner = rawGlyphD
    ? `<g fill="${ink}"><path d="${rawGlyphD}"/></g>`
    : `<rect width="64" height="64" rx="14" fill="${accent}"/><g transform="translate(9.6 9.6) scale(0.7)">${markBody(plate, true)}</g>`
  const glyphSvg = wrap64(glyphInner, `${name} glyph`, 32)
  const iconSvg = wrap64(`<rect width="64" height="64" rx="14" fill="${ink}"/><g transform="translate(8 8) scale(0.75)">${markBody(plate, true)}</g>`, `${name} icon`, 64)

  // Outlined wordmark (zero <text>)
  let wmView = spec.wordmark?.viewBox || null
  let wmInner = null
  let wmReverseInner = null
  let wmW = 200
  let wmH = 48
  if (spec.wordmark?.path || spec.wordmark?.d) {
    const d = spec.wordmark.path || spec.wordmark.d
    wmView = wmView || '0 0 200 48'
    const parts = wmView.split(/\s+/).map(Number)
    wmW = parts[2] || 200
    wmH = parts[3] || 48
    wmInner = `<path d="${d}" fill="${ink}"/>`
    wmReverseInner = `<path d="${d}" fill="${plate}"/>`
  } else {
    const built = buildOutlinedWordmarkBody(spec.mark?.wordmark || name, ink)
    const builtRev = buildOutlinedWordmarkBody(spec.mark?.wordmark || name, plate)
    wmW = built.w
    wmH = built.h
    wmView = `0 0 ${wmW} ${wmH}`
    wmInner = built.inner
    wmReverseInner = builtRev.inner
  }

  const wordmarkSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${wmView}" width="${Math.round(wmW * 2)}" height="${Math.round(wmH * 2)}" fill="none" role="img" aria-label="${name} wordmark">\n  ${wmInner}\n</svg>\n`
  const wordmarkReverseSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${wmView}" width="${Math.round(wmW * 2)}" height="${Math.round(wmH * 2)}" fill="none" role="img" aria-label="${name} wordmark reverse">\n  ${wmReverseInner}\n</svg>\n`

  const wmTargetH = 26
  const wmScale = wmTargetH / wmH
  const wmScaledW = r(wmW * wmScale)
  const lockW = r(68 + wmScaledW + 8)
  const wmY = r((64 - wmTargetH) / 2)

  const lockupSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lockW} 64" width="${Math.round(lockW)}" height="64" fill="none" role="img" aria-label="${name} horizontal lockup">\n  <g>${markBody(ink, false)}</g>\n  <g transform="translate(72 ${wmY}) scale(${r(wmScale)})">${wmInner}</g>\n</svg>\n`
  const lockupReverseSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lockW} 64" width="${Math.round(lockW)}" height="64" fill="none" role="img" aria-label="${name} horizontal lockup reverse">\n  <g>${markBody(plate, false)}</g>\n  <g transform="translate(72 ${wmY}) scale(${r(wmScale)})">${wmReverseInner}</g>\n</svg>\n`

  const stackW = Math.max(120, Math.round(wmScaledW + 24))
  const lockupStackedSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${stackW} 112" width="${stackW}" height="112" fill="none" role="img" aria-label="${name} stacked lockup">\n  <g transform="translate(${r((stackW - 64) / 2)} 4)">${markBody(ink, false)}</g>\n  <g transform="translate(${r((stackW - wmScaledW) / 2)} 78) scale(${r(wmScale)})">${wmInner}</g>\n</svg>\n`

  const defaultCast = ['arc', 'spark', 'slab', 'beam', 'keystone', 'terrace'].map((id) => ({ id, ...CAST_SHAPES[id] }))
  const castItems = Array.isArray(spec.cast) && spec.cast.length === 6 ? spec.cast : defaultCast

  const files = {
    'mark.svg': markSvg,
    'mark-reverse.svg': markReverseSvg,
    'mark-compact.svg': markCompactSvg,
    'mark-compact-reverse.svg': markCompactReverseSvg,
    'glyph.svg': glyphSvg,
    'icon.svg': iconSvg,
    'wordmark.svg': wordmarkSvg,
    'wordmark-reverse.svg': wordmarkReverseSvg,
    'lockup.svg': lockupSvg,
    'lockup-reverse.svg': lockupReverseSvg,
    'lockup-stacked.svg': lockupStackedSvg,
  }

  const castFiles = {}
  for (const c of castItems) {
    const id = c.id || String(c.name || 'mark').toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const d = c.d || CAST_SHAPES[id]?.d || 'M12 12h40v40H12z'
    castFiles[`${id}.svg`] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none" role="img" aria-label="${c.name || id} companion mark">\n  <path d="${d}" fill="${ink}" fill-rule="evenodd"/>\n</svg>\n`
  }

  if (!dryRun) {
    await mkdir(join(outDir, 'cast'), { recursive: true })
    for (const [f, content] of Object.entries(files)) {
      await writeFile(join(outDir, f), content, 'utf8')
    }
    for (const [f, content] of Object.entries(castFiles)) {
      await writeFile(join(outDir, 'cast', f), content, 'utf8')
    }
  }

  return { brandFiles: Object.keys(files), castFiles: Object.keys(castFiles), castItems }
}

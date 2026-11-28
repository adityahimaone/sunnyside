/**
 * fields.mjs — Procedural token-locked SVG hero backgrounds & surface CSS recipes.
 * Absorbs field-forge.mjs so forge.mjs runs in-process with zero subprocess overhead.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export const RECIPES = ['mesh', 'bands', 'grain', 'dither', 'glass', 'grid', 'riso', 'bayer', 'scrim', 'anatomy']

function hexToRgb(hex) {
  const h = String(hex || '#000000').replace('#', '')
  const f = h.length === 3 ? [...h].map((c) => c + c).join('') : h.slice(0, 6)
  return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16) || 0)
}

function mixHex(a, b, t = 0.5) {
  const [r1, g1, b1] = hexToRgb(a)
  const [r2, g2, b2] = hexToRgb(b)
  const enc = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')
  return `#${enc(r1 + (r2 - r1) * t)}${enc(g1 + (g2 - g1) * t)}${enc(b1 + (b2 - b1) * t)}`
}

export function pickFieldPalette(primitives) {
  const byRole = {}
  for (const p of primitives || []) {
    const key = String(p.name || '').replace(/^--[a-z0-9]+-/, '').toLowerCase()
    const hex = p.hex || (/^#[0-9a-f]{6}$/i.test(String(p.value || '')) ? p.value : null)
    if (hex) byRole[key] = hex
  }
  const allHex = (primitives || []).map((p) => p.hex || p.value).filter((h) => /^#[0-9a-f]{6}$/i.test(String(h)))
  const pick = (...keys) => keys.map((k) => byRole[k]).find(Boolean) || null

  const ground = pick('ground', 'paper', 'cream', 'parchment', 'chalk', 'sand', 'stone', 'canvas', 'porcelain', 'bone', 'vellum', 'oat', 'frost', 'abyss', 'void', 'night') || allHex[0] || '#f5f1e8'
  const plate = pick('plate', 'paper-hi', 'paperhi', 'white', 'ivory', 'card', 'surface', 'linen', 'alabaster', 'slate', 'haze') || allHex[1] || '#ffffff'
  const ink = pick('ink', 'charcoal', 'obsidian', 'void', 'slate', 'graphite', 'espresso', 'basalt', 'pine') || allHex[2] || '#161822'
  const wash = pick('wash', 'tint', 'mist', 'sage', 'foam', 'blush', 'periwinkle', 'ridge') || allHex[4] || ground
  const signal = pick('signal', 'accent', 'cobalt', 'vermilion', 'amber', 'gold', 'emerald', 'terracotta', 'crimson', 'rust', 'copper', 'cyan', 'lime', 'apricot') || allHex[allHex.length - 1] || '#d84b2a'
  return { ground, plate, ink, wash, signal }
}

export async function generateFields({ name, slug, ns, primitives, outDir, recipe = 'all', dryRun = false }) {
  const { ground, plate, ink, wash, signal } = pickFieldPalette(primitives)
  const selected = recipe === 'all' ? RECIPES : Array.isArray(recipe) ? recipe : [recipe]

  const generators = {
    mesh() {
      const mid = mixHex(ground, signal, 0.22)
      const deep = mixHex(ground, ink, 0.14)
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${name} mesh field">
  <defs>
    <radialGradient id="${slug}-mesh-a" cx="78%" cy="22%" r="62%"><stop offset="0%" stop-color="${signal}" stop-opacity="0.28"/><stop offset="52%" stop-color="${mid}" stop-opacity="0.14"/><stop offset="100%" stop-color="${ground}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${slug}-mesh-b" cx="18%" cy="82%" r="68%"><stop offset="0%" stop-color="${wash}" stop-opacity="0.65"/><stop offset="60%" stop-color="${deep}" stop-opacity="0.18"/><stop offset="100%" stop-color="${ground}" stop-opacity="0"/></radialGradient>
    <linearGradient id="${slug}-mesh-base" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${plate}"/><stop offset="55%" stop-color="${ground}"/><stop offset="100%" stop-color="${wash}"/></linearGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#${slug}-mesh-base)"/><rect width="1600" height="1000" fill="url(#${slug}-mesh-b)"/><rect width="1600" height="1000" fill="url(#${slug}-mesh-a)"/>
</svg>\n`
    },
    bands() {
      const stops = [mixHex(ink, ground, 0.08), mixHex(ink, signal, 0.22), mixHex(ink, signal, 0.42), signal, mixHex(signal, plate, 0.25), wash, ground]
      const bandW = 2200 / stops.length
      const rects = stops.map((col, i) => `<rect x="${Math.round(i * bandW - 300)}" y="-300" width="${Math.ceil(bandW + 2)}" height="1600" fill="${col}"/>`).join('\n    ')
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${name} stepped bands field">
  <rect width="1600" height="1000" fill="${ground}"/>
  <g transform="rotate(-22 800 500)">\n    ${rects}\n  </g>
</svg>\n`
    },
    grain() {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${name} paper grain field">
  <defs>
    <pattern id="${slug}-dots" width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="7.5" cy="7.5" r="1.25" fill="${ink}" fill-opacity="0.09"/></pattern>
    <radialGradient id="${slug}-sun-wash" cx="76%" cy="24%" r="58%"><stop offset="0%" stop-color="${signal}" stop-opacity="0.22"/><stop offset="100%" stop-color="${ground}" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1600" height="1000" fill="${ground}"/><rect width="1600" height="1000" fill="url(#${slug}-sun-wash)"/><rect width="1600" height="1000" fill="url(#${slug}-dots)"/>
</svg>\n`
    },
    dither() {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${name} ordered Bayer dither field">
  <defs>
    <pattern id="${slug}-bayer-dense" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${ground}"/><path d="M0 0h2v2H0zM4 0h2v2H4zM2 2h2v2H2zM6 2h2v2H6zM0 4h2v2H0zM4 4h2v2H4zM2 6h2v2H2zM6 6h2v2H6z" fill="${wash}"/><path d="M0 0h2v2H0zM4 4h2v2H4z" fill="${signal}" fill-opacity="0.26"/></pattern>
  </defs>
  <rect width="1600" height="1000" fill="url(#${slug}-bayer-dense)"/>
</svg>\n`
    },
    glass() {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${name} glass field">
  <defs>
    <linearGradient id="${slug}-glass-sky" x1="15%" y1="0%" x2="85%" y2="100%"><stop offset="0%" stop-color="${plate}"/><stop offset="52%" stop-color="${ground}"/><stop offset="100%" stop-color="${wash}"/></linearGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#${slug}-glass-sky)"/><circle cx="1180" cy="280" r="340" fill="${signal}" fill-opacity="0.18"/>
  <rect x="140" y="120" width="1320" height="760" rx="24" fill="${plate}" fill-opacity="0.45" stroke="${plate}" stroke-width="1.5"/>
</svg>\n`
    },
    grid() {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${name} survey grid field">
  <defs>
    <pattern id="${slug}-subgrid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="${ink}" stroke-width="0.5" stroke-opacity="0.06"/></pattern>
    <pattern id="${slug}-majgrid" width="200" height="200" patternUnits="userSpaceOnUse"><rect width="200" height="200" fill="url(#${slug}-subgrid)"/><path d="M 200 0 L 0 0 0 200" fill="none" stroke="${ink}" stroke-width="1" stroke-opacity="0.12"/><path d="M -6 0 L 6 0 M 0 -6 L 0 6" fill="none" stroke="${signal}" stroke-width="1.5" stroke-opacity="0.55"/></pattern>
  </defs>
  <rect width="1600" height="1000" fill="${ground}"/><rect width="1600" height="1000" fill="url(#${slug}-majgrid)"/>
</svg>\n`
    },
    riso() {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${name} dual-drum risograph field">
  <rect width="1600" height="1000" fill="${ground}"/>
  <g transform="translate(-2, 1.5)" opacity="0.88"><circle cx="800" cy="500" r="380" fill="${signal}" fill-opacity="0.22"/><rect x="240" y="160" width="1120" height="680" rx="12" fill="none" stroke="${signal}" stroke-width="3" stroke-dasharray="12 6"/></g>
  <g transform="translate(2, -1.5)" opacity="0.92"><circle cx="800" cy="500" r="380" fill="none" stroke="${ink}" stroke-width="3"/><rect x="240" y="160" width="1120" height="680" rx="12" fill="none" stroke="${ink}" stroke-width="3"/></g>
</svg>\n`
    },
    bayer() {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${name} Bayer matrix field">
  <defs>
    <pattern id="${slug}-bayer-4x4" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${ground}"/><rect x="0" y="0" width="2" height="2" fill="${ink}" fill-opacity="0.14"/><rect x="4" y="0" width="2" height="2" fill="${signal}" fill-opacity="0.22"/><rect x="2" y="2" width="2" height="2" fill="${ink}" fill-opacity="0.10"/><rect x="4" y="4" width="2" height="2" fill="${ink}" fill-opacity="0.14"/><rect x="2" y="6" width="2" height="2" fill="${signal}" fill-opacity="0.18"/></pattern>
  </defs>
  <rect width="1600" height="1000" fill="url(#${slug}-bayer-4x4)"/>
</svg>\n`
    },
    scrim() {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${name} directional scrim">
  <defs>
    <linearGradient id="${slug}-dir-scrim" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="${ground}" stop-opacity="0.98"/><stop offset="45%" stop-color="${ground}" stop-opacity="0.82"/><stop offset="100%" stop-color="${ground}" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="1600" height="1000" fill="${ground}"/><rect width="1600" height="1000" fill="url(#${slug}-dir-scrim)"/>
</svg>\n`
    },
    anatomy() {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${name} technical dimensional grid">
  <defs>
    <pattern id="${slug}-tech-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M 32 0 L 0 0 0 32" fill="none" stroke="${ink}" stroke-width="0.55" stroke-opacity="0.08"/><circle cx="0" cy="0" r="0.75" fill="${signal}" fill-opacity="0.45"/></pattern>
  </defs>
  <rect width="1600" height="1000" fill="${ground}"/><rect width="1600" height="1000" fill="url(#${slug}-tech-grid)"/>
</svg>\n`
    },
  }

  const written = []
  if (!dryRun) await mkdir(outDir, { recursive: true })
  for (const r of selected) {
    if (!generators[r]) continue
    const file = `field-${r}.svg`
    if (!dryRun) await writeFile(join(outDir, file), generators[r](), 'utf8')
    written.push(file)
  }

  const defaultRecipe = selected[0] || 'mesh'
  const cssContent = `/* ${name} — Field, Scrim & Duotone Surface Recipes (${ns}) */
.fieldStage { position: relative; overflow: hidden; background-color: var(${ns}surface-page, ${ground}); background-image: url('/brand/${slug}/field-${defaultRecipe}.svg'); background-size: cover; background-position: center; }
.fieldScrim { background: linear-gradient(180deg, color-mix(in oklab, var(${ns}surface-page, ${ground}) 32%, transparent) 0%, color-mix(in oklab, var(${ns}surface-page, ${ground}) 86%, transparent) 72%, var(${ns}surface-page, ${ground}) 100%); }
.heroScrimDirectional { background: linear-gradient(96deg, var(${ns}surface-page, ${ground}) 96%, color-mix(in oklab, var(${ns}surface-page, ${ground}) 90%, transparent) 45%, transparent 72%); }
.readingPlate { background: var(${ns}surface-plate, ${plate}); color: var(${ns}text-primary, ${ink}); border: 1px solid color-mix(in oklab, var(${ns}text-primary, ${ink}) 12%, transparent); }
`
  const cssFile = `${slug}-field.css`
  if (!dryRun) await writeFile(join(outDir, cssFile), cssContent, 'utf8')
  written.push(cssFile)
  return written
}

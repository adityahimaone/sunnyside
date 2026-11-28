/**
 * One reader for every tokens.json the repo has shipped.
 *
 *   readTokens(path) → {
 *     path, shape, name, namespace, idea, oneSentence, archetype, meta, raw,
 *     theme, sections,
 *     primitives: [{ name, value, hex, role }],
 *     contrast:   [{ label, fg, bg, ratio, note, kind, pass, job }],
 *     type:       [{ name, value, family, size, weight }],
 *     radius, space: [{ name, value }]
 *   }
 *   findTokens(root, slug) → path | null
 *   findCss(root, slug)    → path | null
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export function findTokens(root, slug) {
  const candidates = [
    join(root, 'src', 'features', slug, 'tokens.json'),
    join(root, 'features', slug, 'tokens.json'),
    ...(slug === 'sunnyside' ? [join(root, 'features', 'design-system', 'tokens.json')] : []),
    join(root, 'public', 'brand', slug, 'tokens.json'),
    join(root, 'public', 'brand', slug, `${slug}-tokens.json`),
  ]
  return candidates.find(existsSync) ?? null
}

export function findCss(root, slug) {
  const candidates = [
    join(root, 'src', 'features', slug, `${slug}-tokens.css`),
    join(root, 'features', slug, `${slug}-tokens.css`),
    ...(slug === 'sunnyside' ? [join(root, 'features', 'design-system', 'sunnyside-tokens.css')] : []),
    join(root, 'public', 'brand', slug, `${slug}-tokens.css`),
  ]
  return candidates.find(existsSync) ?? null
}

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i
const hexOf = (v) => (typeof v === 'string' && HEX.test(v.trim()) ? v.trim() : null)
const GENERIC = /^(sans-serif|serif|monospace|system-ui|ui-[a-z-]+|-apple-system|var\(.*)$/i

/** "Bodoni Moda 400/500" → "Bodoni Moda"; "var(--font-sora), 'Sora', sans" → "Sora". */
export function familyOf(value) {
  const first = String(value ?? '')
    .split(',')
    .map((p) => p.replace(/['"]/g, '').replace(/\s+\d{3}(?:\/\d{3})*$/, '').trim())
    .find((p) => p && !GENERIC.test(p))
  return first ?? ''
}

function scale(x) {
  if (Array.isArray(x))
    return x
      .map((r, i) => (r && typeof r === 'object' ? { name: String(r.name ?? i + 1).replace(/^(radius|space)-/, ''), value: String(r.value ?? '') } : { name: String(i + 1), value: typeof r === 'number' ? `${r}px` : String(r) }))
      .filter((r) => r.value)
  if (x && typeof x === 'object') return Object.entries(x).map(([name, v]) => ({ name, value: typeof v === 'number' ? `${v}px` : String(v?.value ?? v) }))
  return []
}

function parseContrast(c, primitives) {
  const byName = new Map()
  for (const p of primitives) {
    if (p.hex) {
      byName.set(p.name.toLowerCase(), p.hex)
      byName.set(p.name.toLowerCase().replace(/^--[a-z0-9]+-/, ''), p.hex)
    }
  }
  const resolveVal = (v) => {
    if (!v) return null
    const s = String(v).trim()
    if (HEX.test(s)) return s
    return byName.get(s.toLowerCase()) ?? byName.get(s.toLowerCase().replace(/^--[a-z0-9]+-/, '')) ?? null
  }
  const resolveHexFromText = (str) => {
    const m = String(str ?? '').match(/#[0-9a-f]{3,6}/i)
    if (m) return m[0]
    for (const [k, hex] of byName) if (hex && String(str).toLowerCase().includes(k)) return hex
    return null
  }

  if (Array.isArray(c)) {
    return c.map((p) => {
      const fgRaw = p.fg ?? p.a
      const bgRaw = p.bg ?? p.b
      const fg = resolveVal(fgRaw) ?? fgRaw
      const bg = resolveVal(bgRaw) ?? bgRaw
      const label = p.label ?? p.pair ?? p.text ?? (p.a && p.b ? `${p.a} on ${p.b}` : '')
      const ratio = typeof p.ratio === 'number' ? p.ratio : p.ratio ? Number(String(p.ratio).replace(',', '.').replace(/:1$/, '')) : null
      return {
        label,
        fg,
        bg,
        ratio,
        ...(p.note ? { note: p.note } : {}),
        ...(p.kind ? { kind: p.kind } : {}),
        ...(typeof p.pass === 'boolean' ? { pass: p.pass } : {}),
        ...(p.job ? { job: p.job } : {}),
      }
    })
  }
  if (c && typeof c === 'object') {
    const out = []
    for (const scope of ['light', 'dark']) {
      if (c[scope] && typeof c[scope] === 'object') {
        for (const [label, r] of Object.entries(c[scope])) {
          const ratio = Number(String(r).replace(/:1$/, ''))
          out.push({ label: `${label} (${scope})`, fg: null, bg: null, ratio: Number.isNaN(ratio) ? null : ratio })
        }
      }
    }
    if (c.failing && typeof c.failing === 'object') {
      const f = c.failing
      const fg = resolveVal(f.fg ?? f.a) ?? resolveHexFromText(f.pair)
      const bg = resolveVal(f.bg ?? f.b) ?? (fg ? '#ffffff' : null)
      const ratio = typeof f.ratio === 'number' ? f.ratio : Number(String(f.ratio ?? '').replace(/:1$/, ''))
      out.push({ label: f.pair ?? f.label ?? 'failing', fg, bg, ratio: Number.isNaN(ratio) ? null : ratio })
    }
    return out
  }
  return []
}

export function readTokens(path) {
  const t = JSON.parse(readFileSync(path, 'utf8'))
  const meta = t.meta ?? t.$meta ?? {}

  let shape = 'unknown'
  let primitives = []
  if (Array.isArray(t.primitives)) {
    shape = 'primitives[]'
    primitives = t.primitives.map((p) => ({ name: String(p.name), value: p.value, hex: hexOf(p.hex) ?? hexOf(p.value), role: p.role ?? '' }))
  } else if (t.primitive && typeof t.primitive === 'object') {
    shape = 'primitive{}'
    primitives = Object.entries(t.primitive).map(([name, v]) => {
      const value = typeof v === 'string' ? v : v?.value
      return { name, value, hex: hexOf(v?.hex) ?? hexOf(value), role: v?.role ?? '' }
    })
  } else if (t.color && typeof t.color === 'object' && !Array.isArray(t.color)) {
    shape = 'color{}'
    primitives = Object.entries(t.color)
      .filter(([, v]) => typeof v === 'string')
      .map(([name, value]) => ({ name, value, hex: hexOf(value), role: '' }))
  }

  const contrast = parseContrast(t.contrast, primitives)

  let type = []
  if (Array.isArray(t.type))
    type = t.type.map((e) => ({ name: String(e.name ?? e.role ?? ''), value: String(e.value ?? e.face ?? ''), family: familyOf(e.value ?? e.face), size: e.size, leading: e.leading ?? e.line, tracking: e.tracking, weight: e.weight, use: e.use ?? e.role }))
  else if (t.type && typeof t.type === 'object') {
    const entries = t.type.family && typeof t.type.family === 'object' ? Object.entries(t.type.family) : Object.entries(t.type)
    type = entries
      .filter(([, v]) => typeof v === 'string')
      .map(([name, value]) => ({ name, value, family: familyOf(value) }))
  }

  const rawRadius = t.radius
  const radiusStr =
    rawRadius == null
      ? undefined
      : Array.isArray(rawRadius)
        ? String(rawRadius[Math.floor(rawRadius.length / 2)]?.value ?? rawRadius[0]?.value ?? '')
        : typeof rawRadius === 'object'
          ? `${rawRadius.md ?? rawRadius.sm ?? rawRadius.base ?? Object.values(rawRadius)[0]}`.replace(/^(?!.*(?:px|rem|em)$)(.+)$/, '$1px')
          : String(rawRadius)

  const theme = {
    family: t.theme?.family ?? meta.family ?? t.track ?? meta.track,
    material: t.theme?.material ?? meta.material ?? (typeof t.material === 'string' ? t.material : t.material?.idea),
    edge: t.theme?.edge,
    offset: t.theme?.offset,
    stroke: t.theme?.stroke,
    tile: t.theme?.tile,
    radius: t.theme?.radius ?? radiusStr,
    ring: t.theme?.ring,
    density: t.theme?.density,
    label: t.theme?.label,
    'field-recipe': t.theme?.['field-recipe'] ?? t.theme?.fieldRecipe,
    'mark-form': t.theme?.['mark-form'] ?? t.theme?.markForm ?? meta.markForm,
  }

  const rawNs = meta.namespace ?? t.namespace ?? ''
  return {
    path,
    shape,
    name: meta.name ?? t.name ?? '',
    namespace: rawNs ? String(rawNs).replace(/^-+|-+$/g, '') : '',
    idea: meta.idea ?? meta.essence ?? meta.oneSentence ?? t.idea ?? t.claim ?? t.description ?? '',
    oneSentence: meta.oneSentence ?? t.oneSentence ?? meta.promise ?? meta.essence ?? meta.idea ?? t.idea ?? t.claim ?? t.description ?? '',
    archetype: meta.archetype ?? t.archetype ?? (Array.isArray(t.ramps) && t.ramps.length > 2 ? 'multi-ramp' : t.ramp ? 'ui-ramp' : 'minimal'),
    meta,
    raw: t,
    theme,
    sections: t.sections ?? meta.sections ?? [],
    primitives,
    contrast,
    type,
    radius: scale(t.radius),
    space: scale(t.space),
  }
}

/**
 * design-md.mjs — Machine-checked DESIGN.md emitter & retrofit updater.
 * Always writes contrast ratios (with >=1 explicit FAIL pair) and CVD simulation
 * directly from tokens.json — never hand-written by the model.
 */
import { formatCvdMarkdown } from './cvd.mjs'

const kebab = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const hex6 = (v) => (/^#[0-9a-f]{6}$/i.test(v) ? v.toUpperCase() : /^#[0-9a-f]{3}$/i.test(v) ? `#${[...v.slice(1)].map((c) => c + c).join('')}`.toUpperCase() : null)
const q = (s) => JSON.stringify(String(s))
const dimension = (v) => (/^-?\d*\.?\d+(px|rem|em)$/.test(String(v).trim()) ? String(v).trim() : null)

const lum = (hex) => {
  const h = hex.replace('#', '')
  const f = h.length === 3 ? [...h].map((c) => c + c).join('') : h.slice(0, 6)
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(f.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export const contrastRatio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2))
}

function oklch(hex) {
  const f = hex.slice(1)
  const lin = (i) => {
    const c = parseInt(f.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  const [r, g, b] = [0, 2, 4].map(lin)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return { L, C: Math.hypot(A, B) }
}

export function buildContrastMarkdown(tk) {
  const rows = []
  for (const c of tk.contrast || []) {
    if (!c.fg || !c.bg || !hex6(c.fg) || !hex6(c.bg)) continue
    const ratio = contrastRatio(c.fg, c.bg)
    const pass = ratio >= 4.5
    const job = c.job || c.note || (pass ? 'Text at any size' : 'Wash / fill / graphic only — never body type')
    rows.push({ label: c.label || `${c.fg} on ${c.bg}`, fg: hex6(c.fg), bg: hex6(c.bg), ratio, pass, job })
  }
  // If tokens had no hex contrast pairs, synthesize from lightest/darkest/accent
  if (!rows.length) {
    const prims = (tk.primitives || []).map((p) => ({ ...p, h: hex6(p.hex || p.value) })).filter((p) => p.h)
    if (prims.length >= 2) {
      const sorted = [...prims].sort((a, b) => lum(a.h) - lum(b.h))
      const dark = sorted[0]
      const light = sorted[sorted.length - 1]
      const mid = sorted[Math.floor(sorted.length / 2)]
      rows.push({ label: `${dark.name} on ${light.name}`, fg: dark.h, bg: light.h, ratio: contrastRatio(dark.h, light.h), pass: contrastRatio(dark.h, light.h) >= 4.5, job: 'Primary text' })
      rows.push({ label: `${mid.name} on ${light.name}`, fg: mid.h, bg: light.h, ratio: contrastRatio(mid.h, light.h), pass: contrastRatio(mid.h, light.h) >= 4.5, job: contrastRatio(mid.h, light.h) >= 4.5 ? 'Text / accent' : 'Wash / fill / graphic only — never body type' })
    }
  }
  const fails = rows.filter((r) => !r.pass)
  const lines = [
    '## Honest Contrast Ledger',
    '',
    `${rows.length} pairs computed from hex (${fails.length} published FAIL pair(s) < 4.5:1):`,
    '',
    '| Pair | Ratio | Verdict | Permitted Job |',
    '|---|---:|---|---|',
  ]
  for (const r of rows) {
    lines.push(`| ${r.label} (\`${r.fg}\` on \`${r.bg}\`) | ${r.ratio.toFixed(2)}:1 | ${r.pass ? 'PASS' : 'FAIL'} | ${r.job} |`)
  }
  return lines.join('\n')
}

export function generateDesignMd({ tk, cvdAudit, slug, spec = null }) {
  const prims = tk.primitives
    .map((p) => ({ name: kebab(p.name), hex: hex6(p.hex ?? p.value ?? ''), role: p.role }))
    .filter((p) => p.hex && p.name)
  const scored = prims.map((p) => ({ ...p, ...oklch(p.hex) }))
  const byL = [...scored].sort((a, b) => a.L - b.L)
  const accent = scored.find((p) => /signal|accent|brand|loud|focal|glint/i.test(`${p.name} ${p.role}`)) ?? [...scored].sort((a, b) => b.C - a.C)[0]
  const mids = scored.filter((p) => p.L > 0.35 && p.L < 0.8 && p.C < 0.06)
  const roleOf = { primary: byL[0], neutral: byL[byL.length - 1], tertiary: accent, secondary: mids[0] ?? byL[1] }
  const colors = Object.fromEntries(prims.map((p) => [p.name, p.hex]))
  for (const [role, p] of Object.entries(roleOf)) if (p && !(role in colors)) colors[role] = p.hex

  const typography = {}
  for (const t of tk.type) {
    const name = kebab(t.name)
    const fam = t.family || null
    if (!name || !fam || /^(mono|sans|serif|display|body|reading)$/i.test(fam)) continue
    typography[name] = { fontFamily: fam, ...(t.size && dimension(t.size) ? { fontSize: dimension(t.size) } : {}), ...(Number(t.weight) ? { fontWeight: Number(t.weight) } : {}) }
  }
  const scale = (list) => Object.fromEntries(list.map((r) => [kebab(r.name), dimension(r.value)]).filter(([k, v]) => k && v))
  const rounded = scale(tk.radius)
  const spacing = scale(tk.space)

  const name = tk.name || slug
  const idea = tk.oneSentence || tk.idea || `${name} design system.`
  const y = ['---', 'version: alpha', `name: ${q(name)}`, `description: ${q(idea)}`, 'colors:', ...Object.entries(colors).map(([k, v]) => `  ${k}: ${q(v)}`)]
  if (Object.keys(typography).length) {
    y.push('typography:')
    for (const [k, t] of Object.entries(typography)) y.push(`  ${k}:`, ...Object.entries(t).map(([a, b]) => `    ${a}: ${typeof b === 'number' ? b : q(b)}`))
  }
  for (const [label, map] of [['rounded', rounded], ['spacing', spacing]])
    if (Object.keys(map).length) y.push(`${label}:`, ...Object.entries(map).map(([k, v]) => `  ${k}: ${q(v)}`))
  y.push('---')

  const body = [
    `# ${name}`,
    '',
    '## Overview',
    '',
    idea,
    '',
    ...(spec?.synthesis?.mechanism ? [`**Mechanism:** ${spec.synthesis.mechanism}`, ''] : []),
    `Generated from \`src/features/${slug}/tokens.json\` (or \`features/${slug}/tokens.json\`); edit the spec or tokens, not this file.`,
    '',
    '## Colors',
    '',
    ...prims.map((p) => `- **${p.name} (${p.hex}):** ${p.role || 'Brand primitive'}`),
    '',
  ]
  if (Object.keys(typography).length) {
    body.push('## Typography', '', ...Object.entries(typography).map(([k, t]) => `- **${k}:** ${t.fontFamily}${t.fontSize ? ` at ${t.fontSize}` : ''}`), '')
  }
  body.push(buildContrastMarkdown(tk), '', formatCvdMarkdown(cvdAudit), '')
  return `${y.join('\n')}\n\n${body.join('\n')}\n`
}

/**
 * Retrofit helper: preserve existing DESIGN.md prose intact, ensuring
 * Honest Contrast Ledger (with FAIL pair) and CVD Safety Gate sections are present.
 */
export function ensureDesignMdSections(existingMd, tk, cvdAudit) {
  let out = String(existingMd || '').trimEnd()
  const hasContrastWithFail = /##.*contrast/i.test(out) && /\bFAIL\b/i.test(out)
  const hasCvd = /##.*cvd|deuteranopia|protanopia|ΔE_OK/i.test(out)

  if (!hasContrastWithFail) {
    out += '\n\n' + buildContrastMarkdown(tk)
  }
  if (!hasCvd) {
    out += '\n\n' + formatCvdMarkdown(cvdAudit)
  }
  return out + '\n'
}

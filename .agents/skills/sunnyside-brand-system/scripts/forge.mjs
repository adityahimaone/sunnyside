#!/usr/bin/env node
/**
 * forge.mjs — Unified Declarative Brand Forge (v7.0)
 *
 * Single-process, atomic, <2s generation:
 *   1. Validates <slug>.brand.json schema & anti-AI-default display font rules
 *   2. Computes WCAG 2.1 contrast ledger (with >=1 published FAIL pair) + CVD simulation
 *   3. Generates 10 brand SVGs + icon.svg + 6-mark companion cast
 *   4. Generates procedural surface recipes (fields.mjs)
 *   5. Writes canonical tokens.json, <slug>-tokens.css, and machine-checked DESIGN.md
 *   6. Renders 3000×2250 WebP 6-panel board (--board), registers index/page (--register),
 *      emits Figma HTML (--figma), and runs static gates (--gates)
 *
 * Usage:
 *   node skills/sunnyside-brand-system/scripts/forge.mjs --spec brand/<slug>.brand.json --root . --board --gates
 *   node skills/sunnyside-brand-system/scripts/forge.mjs --peek --hue 142 --slug moss --name "Moss" --root .
 *   node skills/sunnyside-brand-system/scripts/forge.mjs --retrofit [--slug <slug>] --root .
 */
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { auditCvdSafety } from './lib/cvd.mjs'
import { ensureDesignMdSections, generateDesignMd } from './lib/design-md.mjs'
import { generateFields } from './lib/fields.mjs'
import { peekHueSeed } from './lib/hue-seed.mjs'
import { emitBrandMarks } from './lib/mark-engine.mjs'
import { findCss, findTokens, readTokens } from './lib/tokens.mjs'
import { renderBrandkitBoard } from './brandkit-board.mjs'
import { generateFigmaHtml } from './figma-html.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const flag = (name, fallback = '') => {
  const i = args.indexOf(`--${name}`)
  return i === -1 ? fallback : args[i + 1]
}
const has = (name) => args.includes(`--${name}`)

const BANNED_DISPLAY_FONTS = ['inter', 'roboto', 'arial', 'orbitron']

const lum = (hex) => {
  const h = hex.replace('#', '')
  const f = h.length === 3 ? [...h].map((c) => c + c).join('') : h.slice(0, 6)
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(f.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const calcRatio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2))
}

function buildContrastFromSpec(spec, primitives) {
  const hexByName = new Map(primitives.map((p) => [p.name.toLowerCase(), p.value]))
  const resolveHex = (v) => (/^#[0-9a-f]{3,6}$/i.test(String(v || '')) ? v : hexByName.get(String(v || '').toLowerCase()))

  let contrast = []
  if (Array.isArray(spec.contrast) && spec.contrast.length) {
    contrast = spec.contrast.map((c) => {
      const fg = resolveHex(c.fg ?? c.a)
      const bg = resolveHex(c.bg ?? c.b)
      const ratio = fg && bg ? calcRatio(fg, bg) : Number(c.ratio)
      return {
        label: c.label || `${c.a || fg} on ${c.b || bg}`,
        fg,
        bg,
        ratio,
        pass: ratio >= (c.kind === 'graphic' ? 3 : 4.5),
        job: c.job || c.note || (ratio >= 4.5 ? 'Text at any size' : 'Wash / fill / graphic only — never body type'),
      }
    })
  } else if (Array.isArray(spec.contrastPairs) && spec.contrastPairs.length) {
    contrast = spec.contrastPairs.map(([a, b, note, kind]) => {
      const fg = resolveHex(a)
      const bg = resolveHex(b)
      const ratio = calcRatio(fg, bg)
      const pass = kind === 'graphic' ? ratio >= 3 : ratio >= 4.5
      return {
        label: `${a} on ${b}`,
        a,
        b,
        fg,
        bg,
        note: note || '',
        kind: kind || 'text',
        ratio,
        pass,
        job: pass ? (kind === 'graphic' ? 'Rules, fills, graphic marks' : 'Text at any size') : spec.restrictedJobs?.[`${a} on ${b}`] || 'Wash / fill / graphic only — never body type',
      }
    })
  } else {
    const ground = primitives.find((p) => /ground|paper|canvas|oat|ivory/i.test(p.name)) || primitives[0]
    const plate = primitives.find((p) => /plate|surface|card|white/i.test(p.name)) || primitives[1] || primitives[0]
    const ink = primitives.find((p) => /ink|text|charcoal|espresso|obsidian/i.test(p.name)) || primitives[2] || primitives[0]
    const accent = primitives.find((p) => /accent|signal|terracotta|cobalt|orange|apricot/i.test(p.name)) || primitives[primitives.length - 1]
    contrast = [
      { label: `${ink.name} on ${ground.name}`, fg: ink.value, bg: ground.value, ratio: calcRatio(ink.value, ground.value), pass: calcRatio(ink.value, ground.value) >= 4.5, job: 'Primary text' },
      { label: `${ink.name} on ${plate.name}`, fg: ink.value, bg: plate.value, ratio: calcRatio(ink.value, plate.value), pass: calcRatio(ink.value, plate.value) >= 4.5, job: 'Plate text' },
      { label: `${accent.name} on ${ground.name}`, fg: accent.value, bg: ground.value, ratio: calcRatio(accent.value, ground.value), pass: calcRatio(accent.value, ground.value) >= 4.5, job: calcRatio(accent.value, ground.value) >= 4.5 ? 'Accent link / UI' : 'Graphic / action fill only — never small body text' },
    ]
    const plateStep = calcRatio(plate.value, ground.value)
    if (plateStep < 4.5) {
      contrast.push({ label: `${plate.name} on ${ground.name}`, fg: plate.value, bg: ground.value, ratio: plateStep, pass: false, job: 'Surface separation only — never body text' })
    }
    const accentPlate = calcRatio(accent.value, plate.value)
    if (accentPlate < 4.5) {
      contrast.push({ label: `${accent.name} on ${plate.name}`, fg: accent.value, bg: plate.value, ratio: accentPlate, pass: false, job: 'Button fill / graphic only — never small body type' })
    }
  }
  return contrast
}

async function registerCaseInHost({ root, slug, name, spec, isDual, dryRun }) {
  const casesPath = join(root, 'src', 'data', 'cases.ts')
  const collectionsPath = join(root, 'src', 'data', 'collections.ts')
  if (!existsSync(casesPath) || dryRun) return false

  let casesTxt = await readFile(casesPath, 'utf8')
  if (!new RegExp(`slug:\\s*['"]${slug}['"]`).test(casesTxt)) {
    casesTxt = casesTxt.replace(/(\|\s*'[a-z0-9-]+')\s*\n\}/, `$1\n    | '${slug}'\n}`)
    const entry = `  {
    slug: '${slug}',
    number: '${String(spec.case || '27').padStart(2, '0')}',
    name: '${name.replaceAll("'", "\\'")}',
    href: '/design-system/${slug}',
    tagline: '${String(spec.synthesis?.essence || `${name} design system.`).replaceAll("'", "\\'")}',
    description:
      '${String(spec.synthesis?.oneSentence || `${name} design system generated by Sunnyside v7.0.`).replaceAll("'", "\\'")}',
    status: 'Shipped · 2026',
    role: 'Identity · design system · parametric mark · tokens · docs',
    material: '${String(spec.synthesis?.material || spec.synthesis?.surface || 'Paper & ink').replaceAll("'", "\\'")}',
    cover: '/brand/${slug}/${slug}-brandkit.webp',
    coverAlt: '${name.replaceAll("'", "\\'")} 6-panel brand board.',
    tags: ['${String(spec.synthesis?.surface || 'System').replaceAll("'", "\\'")}', '${isDual ? 'Dual scope' : 'Single scope'}', 'V7'],
    tone: '${slug}',
  },\n`
    casesTxt = casesTxt.replace('export const DESIGN_CASES: readonly DesignCase[] = [\n', `export const DESIGN_CASES: readonly DesignCase[] = [\n${entry}`)
    await writeFile(casesPath, casesTxt, 'utf8')
  }

  if (existsSync(collectionsPath)) {
    let colTxt = await readFile(collectionsPath, 'utf8')
    if (!colTxt.includes(`'${slug}'`)) {
      const colName = spec.collection || 'press'
      colTxt = colTxt.replace(new RegExp(`(name:\\s*'${colName}'[\\s\\S]*?cases:\\s*\\[)`), `$1'${slug}', `)
      await writeFile(collectionsPath, colTxt, 'utf8')
    }
  }

  const caseFontsPath = join(root, 'src', 'data', 'case-fonts.ts')
  if (existsSync(caseFontsPath)) {
    let cfTxt = await readFile(caseFontsPath, 'utf8')
    if (!new RegExp(`['"]?${slug}['"]?:`).test(cfTxt)) {
      const fams = [spec.fonts?.display, spec.fonts?.reading, spec.fonts?.mono]
        .filter(Boolean)
        .map((f) => `${String(f).trim().replace(/\s+/g, '+')}:wght@400;500;600;700`)
      const key = slug.includes('-') ? `'${slug}'` : slug
      cfTxt = cfTxt.replace(
        /(\n\}\n\nexport function googleFontsHrefForPath)/,
        `\n  ${key}: [${fams.map((f) => `'${f}'`).join(', ')}],$1`
      )
      await writeFile(caseFontsPath, cfTxt, 'utf8')
    }
  }

  const pagePath = join(root, 'src', 'pages', 'design-system', `${slug}.astro`)
  if (!existsSync(pagePath)) {
    const astroPage = `---
import Layout from '@/layouts/Layout.astro'
import tokens from '@/features/${slug}/tokens.json'
import '@/features/${slug}/${slug}-tokens.css'

const B = '/brand/${slug}'
const primitives = tokens.primitives || []
const contrast = tokens.contrast || []
const fails = contrast.filter((c: any) => !c.pass)
const ns = tokens.meta?.namespace || '--${slug.slice(0, 2)}-'
const disp = tokens.type?.[0]?.family || 'Sora'
const read = tokens.type?.[1]?.family || 'IBM Plex Sans'
const mono = tokens.type?.[2]?.family || 'IBM Plex Mono'
---
<Layout title="${name} — Design System" description={tokens.meta?.oneSentence || '${name} design system'} canonical="/design-system/${slug}" image={\`\${B}/${slug}-brandkit.webp\`}>
  <main style="max-width:1120px;margin:0 auto;padding:48px 24px;font-family:var(--${slug.slice(0, 2)}-font-reading, sans-serif);">
    <header style="padding-bottom:40px;border-bottom:1px solid rgba(0,0,0,0.12);">
      <img src={\`\${B}/lockup.svg\`} alt="${name}" height="40" style="height:40px;width:auto;margin-bottom:24px;" />
      <h1 style="font-family:var(--${slug.slice(0, 2)}-font-display, serif);font-size:clamp(2.4rem,5vw,4rem);line-height:1;margin:0 0 12px;">${name}</h1>
      <p style="max-width:62ch;font-size:1.1rem;line-height:1.6;margin:0 0 20px;">{tokens.meta?.oneSentence}</p>
      <div style="display:flex;gap:16px;flex-wrap:wrap;">
        <a href={\`\${B}/${slug}-figma.html\`} style="font-weight:600;text-decoration:underline;">Figma HTML sheet ↗</a>
        <a href={\`\${B}/DESIGN.md\`} style="font-weight:600;text-decoration:underline;">DESIGN.md →</a>
      </div>
    </header>
    <section id="mark" style="padding:40px 0;border-bottom:1px solid rgba(0,0,0,0.12);">
      <h2>02 / The Mark &amp; 6-Mark Cast</h2>
      <div style="display:flex;gap:24px;align-items:center;flex-wrap:wrap;margin:20px 0;">
        <img src={\`\${B}/mark.svg\`} alt="Mark" width="64" height="64" />
        <img src={\`\${B}/mark-compact.svg\`} alt="Compact" width="16" height="16" />
        <img src={\`\${B}/wordmark.svg\`} alt="Wordmark" height="32" />
      </div>
    </section>
    <section id="colour" style="padding:40px 0;border-bottom:1px solid rgba(0,0,0,0.12);">
      <h2>03 / Colour &amp; Contrast ({primitives.length} primitives · {fails.length} published fails)</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin:20px 0;">
        {primitives.map((p: any) => (
          <div style="border:1px solid rgba(0,0,0,0.12);border-radius:8px;overflow:hidden;">
            <div style={\`height:64px;background:\${p.value};\`}></div>
            <div style="padding:8px;font-size:12px;"><b>{p.name}</b><br /><code>{p.value}</code></div>
          </div>
        ))}
      </div>
    </section>
    <section id="type" style="padding:40px 0;">
      <h2>05 / Type Stack</h2>
      <p>Display: <b>{disp}</b> · Reading: <b>{read}</b> · Mono: <b>{mono}</b></p>
      <p style="font-size:12px;opacity:0.7;">Namespace: <code>{ns}</code></p>
    </section>
  </main>
</Layout>
`
    await mkdir(join(root, 'src', 'pages', 'design-system'), { recursive: true })
    await writeFile(pagePath, astroPage, 'utf8')
  }
  return true
}

/* ── Mode: --peek / --init ───────────────────────────────────────────────── */
if (has('peek')) {
  const res = await peekHueSeed({
    root: resolve(flag('root', '.')),
    slug: flag('slug', 'brand'),
    name: flag('name', 'Brand'),
    hue: Number(flag('hue', '210')),
    mode: flag('mode', 'light'),
  })
  console.log(JSON.stringify(res, null, 2))
  process.exit(0)
}

/* ── Mode: --retrofit ────────────────────────────────────────────────────── */
if (has('retrofit')) {
  const t0 = performance.now()
  const root = resolve(flag('root', '.'))
  const targetSlug = flag('slug', '')
  const brandRoot = join(root, 'public', 'brand')
  const slugs = targetSlug
    ? [targetSlug]
    : (await readdir(brandRoot, { withFileTypes: true })).filter((d) => d.isDirectory() && d.name !== 'thumbs').map((d) => d.name).sort()

  for (const s of slugs) {
    const tf = findTokens(root, s)
    if (!tf) continue
    const tk = readTokens(tf)
    const bDir = join(brandRoot, s)
    const accentHex = tk.primitives.find((p) => p.name === tk.meta?.primaryAccent)?.hex || tk.primitives.find((p) => /accent|signal/i.test(p.name))?.hex || tk.primitives[tk.primitives.length - 1]?.hex
    const inkHex = tk.primitives.find((p) => /ink|charcoal|espresso|obsidian|bark/i.test(p.name))?.hex || tk.primitives[0]?.hex
    const groundHex = tk.primitives.find((p) => /ground|paper|oat|frost|cream|ivory/i.test(p.name))?.hex || tk.primitives[0]?.hex
    const cvdPairs = []
    if (accentHex && inkHex) cvdPairs.push({ label: 'Accent vs Ink', colorA: accentHex, colorB: inkHex })
    if (accentHex && groundHex) cvdPairs.push({ label: 'Accent vs Ground', colorA: accentHex, colorB: groundHex })
    const cvdAudit = auditCvdSafety(cvdPairs)

    const dmPath = join(bDir, 'DESIGN.md')
    if (existsSync(dmPath)) {
      const existing = await readFile(dmPath, 'utf8')
      await writeFile(dmPath, ensureDesignMdSections(existing, tk, cvdAudit), 'utf8')
    } else {
      await writeFile(dmPath, generateDesignMd({ tk, cvdAudit, slug: s }), 'utf8')
    }
  }
  console.log(`  ✓ Retrofit DESIGN.md complete for ${slugs.length} case(s) in ${(performance.now() - t0).toFixed(1)} ms`)
  process.exit(0)
}

/* ── Mode: Main --spec Forge ─────────────────────────────────────────────── */
const specArg = flag('spec', '')
if (!specArg || has('help')) {
  console.log(`
Sunnyside Declarative Brand Forge (v7.0)
Usage:
  node scripts/forge.mjs --spec <path/to/brand.json> [--root .] [--board] [--register] [--figma] [--gates] [--dry-run]
  node scripts/forge.mjs --peek --hue <0-360> --slug <slug> --name "<Name>" [--root .]
  node scripts/forge.mjs --retrofit [--slug <slug>] [--root .]
`)
  process.exit(specArg ? 0 : 1)
}

const tStart = performance.now()
const root = resolve(flag('root', '.'))
const specPath = resolve(root, specArg)
if (!existsSync(specPath)) {
  console.error(`forge.mjs: spec file not found at: ${specPath}`)
  process.exit(1)
}

const spec = JSON.parse(await readFile(specPath, 'utf8'))
const name = spec.name || 'Brand'
const slug = (spec.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')).toLowerCase()
const ns = spec.namespace ? (spec.namespace.startsWith('--') ? (spec.namespace.endsWith('-') ? spec.namespace : `${spec.namespace}-`) : `--${spec.namespace}-`) : `--${slug.slice(0, 2)}-`
const polarity = (spec.polarity || 'light-dark').toLowerCase()
const isDual = polarity === 'dual' || polarity === 'light-dark' || polarity === 'light + dark'
const dryRun = has('dry-run')

// Anti-AI display font check upfront
const displayFont = spec.fonts?.display || 'Sora'
if (BANNED_DISPLAY_FONTS.some((b) => displayFont.trim().toLowerCase() === b)) {
  console.error(`forge.mjs: banned AI-default display font "${displayFont}". Choose a distinct foundry face.`)
  process.exit(1)
}

const primitives = spec.primitives || []
if (primitives.length < 4) {
  console.error('forge.mjs: spec requires at least 4 primitives in spec.primitives')
  process.exit(1)
}

const groundPrim = primitives.find((p) => /ground|paper|canvas|sand|cream|oat|ivory|frost/i.test(p.name)) || primitives[0]
const platePrim = primitives.find((p) => /plate|surface|card|white|terrace|haze/i.test(p.name)) || primitives[1] || primitives[0]
const inkPrim = primitives.find((p) => /ink|text|charcoal|espresso|obsidian|bark/i.test(p.name)) || primitives[2] || primitives[0]
const accentPrim = primitives.find((p) => /accent|signal|terracotta|cobalt|orange|apricot/i.test(p.name)) || primitives[primitives.length - 1]
const dangerPrim = primitives.find((p) => /danger|error|alert|negative|warn/i.test(p.name))
const successPrim = primitives.find((p) => /success|mint|green|positive/i.test(p.name))

const contrast = buildContrastFromSpec(spec, primitives)
const cvdPairs = [
  { label: 'Accent vs Ink', colorA: accentPrim.value, colorB: inkPrim.value },
  { label: 'Accent vs Ground', colorA: accentPrim.value, colorB: groundPrim.value },
]
if (dangerPrim) {
  cvdPairs.push({ label: `${accentPrim.name} vs ${dangerPrim.name}`, colorA: accentPrim.value, colorB: dangerPrim.value })
  if (successPrim) cvdPairs.push({ label: `${dangerPrim.name} vs ${successPrim.name}`, colorA: dangerPrim.value, colorB: successPrim.value })
}
const cvdAudit = auditCvdSafety(cvdPairs)

const hasSrcDir = existsSync(join(root, 'src'))
const featuresBase = hasSrcDir ? join(root, 'src', 'features') : join(root, 'features')
const featuresDir = join(featuresBase, slug)
const brandDir = join(root, 'public', 'brand', slug)

const tokensPayload = {
  meta: {
    name,
    slug,
    namespace: ns,
    version: spec.version || '7.0.0',
    year: new Date().getFullYear(),
    case: spec.case || undefined,
    polarity: isDual ? 'dual' : (polarity === 'dark' ? 'dark' : 'light'),
    primaryAccent: accentPrim.name,
    essence: spec.synthesis?.essence || `${name} design system`,
    oneSentence: spec.synthesis?.oneSentence || `A design system built for ${name}.`,
    track: (spec.synthesis?.track || 'constructed').toLowerCase(),
  },
  theme: {
    family: spec.synthesis?.family || 'constructed — Kuwayama parametric vector discipline',
    material: spec.synthesis?.material || spec.synthesis?.surface || 'paper & ink',
    edge: spec.synthesis?.edge || 'precision organic',
    offset: spec.synthesis?.offset || 'none',
    stroke: spec.synthesis?.track === 'drawn' ? '2.4px cut line' : 'zero line icons; pure filled vectors',
    radius: spec.radius?.md || '8px',
    density: spec.synthesis?.density || 'balanced',
    fieldRecipe: spec.synthesis?.fieldRecipe || 'paper grain + directional scrim',
  },
  primitives,
  type: [
    { name: 'font-display', value: `'${displayFont}', serif`, family: displayFont },
    { name: 'font-reading', value: `'${spec.fonts?.reading || 'IBM Plex Sans'}', sans-serif`, family: spec.fonts?.reading || 'IBM Plex Sans' },
    { name: 'font-mono', value: `'${spec.fonts?.mono || 'IBM Plex Mono'}', monospace`, family: spec.fonts?.mono || 'IBM Plex Mono' },
  ],
  contrast,
  radius: spec.radius || { xs: '4px', sm: '8px', md: '12px', lg: '20px', pill: '999px' },
  space: spec.space || [4, 8, 12, 16, 24, 32, 48, 64],
}

const cssLines = [`/* ${name} Design System Tokens (v7.0) */`, `:root {`]
for (const p of primitives) cssLines.push(`  ${ns}${p.name}: ${p.value};${p.oklch ? ` /* ${p.oklch} */` : ''}`)
cssLines.push(`  /* Semantic Day Scope */`)
cssLines.push(`  ${ns}surface-page: var(${ns}${groundPrim.name});`)
cssLines.push(`  ${ns}surface-plate: var(${ns}${platePrim.name});`)
cssLines.push(`  ${ns}text-primary: var(${ns}${inkPrim.name});`)
cssLines.push(`  ${ns}accent: var(${ns}${accentPrim.name});`)
cssLines.push(`  ${ns}font-display: ${tokensPayload.type[0].value};`)
cssLines.push(`  ${ns}font-reading: ${tokensPayload.type[1].value};`)
cssLines.push(`  ${ns}font-mono: ${tokensPayload.type[2].value};`)
cssLines.push(`}`)
if (isDual) {
  const darkCanvas = primitives.find((p) => /night|abyss|dark|black|zenith|deep/i.test(p.name))?.name || inkPrim.name
  cssLines.push(`\n[data-${slug}="night"] {`)
  cssLines.push(`  ${ns}surface-page: var(${ns}${darkCanvas});`)
  cssLines.push(`  ${ns}surface-plate: color-mix(in oklab, var(${ns}${darkCanvas}) 88%, white);`)
  cssLines.push(`  ${ns}text-primary: var(${ns}${groundPrim.name});`)
  cssLines.push(`}`)
}
const cssContent = cssLines.join('\n') + '\n'

// Atomic staging in tmp dir, then commit to final targets
const tmpRoot = join(root, `.forge-tmp-${slug}-${Date.now()}`)
try {
  const tmpBrand = join(tmpRoot, 'brand')
  const tmpFeat = join(tmpRoot, 'feat')
  if (!dryRun) {
    await mkdir(tmpBrand, { recursive: true })
    await mkdir(tmpFeat, { recursive: true })
  }

  await emitBrandMarks({ name, slug, ink: inkPrim.value, plate: platePrim.value, accent: accentPrim.value, spec, outDir: tmpBrand, dryRun })
  if (!spec.overrides?.skipGeneratedFields) {
    await generateFields({ name, slug, ns, primitives, outDir: tmpBrand, recipe: spec.fieldRecipe || 'all', dryRun })
  }

  if (!dryRun && spec.overrides) {
    if (spec.overrides.svgs && typeof spec.overrides.svgs === 'object') {
      for (const [f, content] of Object.entries(spec.overrides.svgs)) {
        await writeFile(join(tmpBrand, f), content, 'utf8')
      }
    }
    if (spec.overrides.castSvgs && typeof spec.overrides.castSvgs === 'object') {
      const castDir = join(tmpBrand, 'cast')
      if (existsSync(castDir)) await rm(castDir, { recursive: true, force: true })
      await mkdir(castDir, { recursive: true })
      for (const [f, content] of Object.entries(spec.overrides.castSvgs)) {
        await writeFile(join(castDir, f), content, 'utf8')
      }
    }
  }

  const tokStr = JSON.stringify(spec.overrides?.tokensJson ?? tokensPayload, null, 2) + '\n'
  const finalCss = spec.overrides && Object.prototype.hasOwnProperty.call(spec.overrides, 'tokensCss') ? spec.overrides.tokensCss : cssContent
  const writePublicTok = spec.overrides && Object.prototype.hasOwnProperty.call(spec.overrides, 'publicTokensCopy') ? Boolean(spec.overrides.publicTokensCopy) : true
  if (!dryRun) {
    await writeFile(join(tmpFeat, 'tokens.json'), tokStr, 'utf8')
    if (typeof finalCss === 'string') {
      await writeFile(join(tmpFeat, `${slug}-tokens.css`), finalCss, 'utf8')
    }
    if (writePublicTok) {
      await writeFile(join(tmpBrand, 'tokens.json'), tokStr, 'utf8')
    }
  }

  // Build DESIGN.md from parsed tokens shape
  const tkObj = {
    name,
    idea: tokensPayload.meta.essence,
    oneSentence: tokensPayload.meta.oneSentence,
    primitives: primitives.map((p) => ({ name: p.name, value: p.value, hex: p.value, role: p.role || '' })),
    contrast,
    type: tokensPayload.type,
    radius: Object.entries(tokensPayload.radius).map(([k, v]) => ({ name: k, value: String(v) })),
    space: tokensPayload.space.map((v, i) => ({ name: String(i + 1), value: `${v}px` })),
  }
  const designMdStr = typeof spec.overrides?.designMd === 'string' ? spec.overrides.designMd : generateDesignMd({ tk: tkObj, cvdAudit, slug, spec })
  if (!dryRun) {
    await writeFile(join(tmpBrand, 'DESIGN.md'), designMdStr, 'utf8')
    await mkdir(featuresDir, { recursive: true })
    await mkdir(brandDir, { recursive: true })
    await cp(tmpFeat, featuresDir, { recursive: true })
    await cp(tmpBrand, brandDir, { recursive: true })
  }
} finally {
  if (existsSync(tmpRoot)) await rm(tmpRoot, { recursive: true, force: true })
}

if (has('board') && !has('no-board') && !dryRun) {
  await renderBrandkitBoard({ slug, root, emitPng: has('png'), writeHtml: !spec.overrides?.skipBrandkitHtml })
}

if (!has('no-register') && !dryRun) {
  await registerCaseInHost({ root, slug, name, spec, isDual, dryRun })
}

if (has('figma') && !dryRun) {
  generateFigmaHtml({ slug, root })
}

if (has('gates') && !dryRun) {
  execFileSync(process.execPath, [join(here, 'gates.mjs'), '--slug', slug, '--root', root], { stdio: 'inherit' })
}

const elapsedMs = Math.round(performance.now() - tStart)
console.log(`\n  ⚡ Forge v7.0 complete · ${name} (${slug}) · ${elapsedMs} ms\n`)

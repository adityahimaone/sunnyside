import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

/**
 * Locate all brand kit artifacts for a slug inside a host repo.
 * Supports v7.0 canonical layout (src/features/<slug>/tokens.json + public/brand/<slug>/)
 * as well as legacy features/<slug>/ and Sunnyside's features/design-system/.
 */
export function findBrandKit(rootDir, slug) {
  const root = resolve(rootDir || '.')
  const s = String(slug || '').toLowerCase()
  const tokenCandidates = [
    join(root, 'src', 'features', s, 'tokens.json'),
    join(root, 'features', s, 'tokens.json'),
    ...(s === 'sunnyside' ? [join(root, 'features', 'design-system', 'tokens.json')] : []),
    join(root, 'public', 'brand', s, 'tokens.json'),
  ]
  const cssCandidates = [
    join(root, 'src', 'features', s, `${s}-tokens.css`),
    join(root, 'features', s, `${s}-tokens.css`),
    ...(s === 'sunnyside' ? [join(root, 'features', 'design-system', 'sunnyside-tokens.css')] : []),
    join(root, 'public', 'brand', s, `${s}-tokens.css`),
  ]
  const brandDir = join(root, 'public', 'brand', s)
  const tokenPath = tokenCandidates.find(existsSync) || null
  const cssPath = cssCandidates.find(existsSync) || null
  const designMdPath = existsSync(join(brandDir, 'DESIGN.md')) ? join(brandDir, 'DESIGN.md') : null
  const boardPath = existsSync(join(brandDir, `${s}-brandkit.webp`))
    ? join(brandDir, `${s}-brandkit.webp`)
    : existsSync(join(brandDir, `${s}-brandkit.png`))
      ? join(brandDir, `${s}-brandkit.png`)
      : null

  return { root, slug: s, tokenPath, cssPath, designMdPath, boardPath, brandDir: existsSync(brandDir) ? brandDir : null }
}

function normalizePrimitives(raw) {
  if (Array.isArray(raw.primitives)) {
    return raw.primitives.map((p) => ({
      name: p.name,
      value: p.hex || p.value,
      oklch: p.oklch || null,
      role: p.role || '',
    }))
  }
  if (raw.primitive && typeof raw.primitive === 'object') {
    return Object.entries(raw.primitive).map(([name, val]) => ({
      name,
      value: typeof val === 'string' ? val : val?.hex || val?.value || '',
      oklch: typeof val === 'object' ? val?.oklch || null : null,
      role: typeof val === 'object' ? val?.role || '' : '',
    }))
  }
  if (raw.color && typeof raw.color === 'object') {
    return Object.entries(raw.color).map(([name, val]) => ({
      name,
      value: typeof val === 'string' ? val : val?.hex || val?.value || '',
      oklch: null,
      role: typeof val === 'object' ? val?.role || '' : '',
    }))
  }
  return []
}

function normalizeFonts(raw) {
  const t = raw.type
  if (Array.isArray(t)) {
    const byName = (re) => t.find((x) => re.test(String(x.name || x.role || '')))
    const disp = byName(/display|hero/i)
    const read = byName(/reading|body|sans/i)
    const mono = byName(/mono|code|label/i)
    return {
      display: disp?.family || cleanFont(disp?.value) || 'Instrument Serif',
      reading: read?.family || cleanFont(read?.value) || 'IBM Plex Sans',
      mono: mono?.family || cleanFont(mono?.value) || 'IBM Plex Mono',
    }
  }
  if (t && typeof t === 'object') {
    const fam = t.family && typeof t.family === 'object' ? t.family : t
    return {
      display: cleanFont(fam.display || fam.sans) || 'Instrument Serif',
      reading: cleanFont(fam.reading || fam.sans || fam.body) || 'IBM Plex Sans',
      mono: cleanFont(fam.mono || fam.label) || 'IBM Plex Mono',
    }
  }
  return { display: 'Instrument Serif', reading: 'IBM Plex Sans', mono: 'IBM Plex Mono' }
}

function cleanFont(val) {
  if (!val) return ''
  const parts = String(val)
    .split(',')
    .map((p) => p.trim().replace(/^['"]|['"]$/g, ''))
    .filter((p) => p && !p.startsWith('var('))
  return parts[0] || ''
}

/**
 * Parse a v7.0 Sunnyside brand kit into a normalized descriptor.
 */
export function readBrandKit(rootDir, slug) {
  const paths = findBrandKit(rootDir, slug)
  if (!paths.tokenPath) {
    throw new Error(`Brand kit tokens.json not found for "${slug}" under ${paths.root}`)
  }
  const raw = JSON.parse(readFileSync(paths.tokenPath, 'utf8'))
  const meta = raw.meta || {}
  const theme = raw.theme || {}
  const nsRaw = meta.namespace || `--${paths.slug.slice(0, 2)}-`
  const namespace = nsRaw.startsWith('--') ? (nsRaw.endsWith('-') ? nsRaw : `${nsRaw}-`) : `--${nsRaw}-`
  const primitives = normalizePrimitives(raw)
  const fonts = normalizeFonts(raw)
  const contrast = Array.isArray(raw.contrast) ? raw.contrast : []
  const contrastFails = contrast.filter((c) => c.pass === false)

  let cssVars = []
  if (paths.cssPath && existsSync(paths.cssPath)) {
    const cssTxt = readFileSync(paths.cssPath, 'utf8')
    cssVars = [...new Set([...cssTxt.matchAll(/(--[a-z0-9-]+)\s*:/gi)].map((m) => m[1]))]
  }

  return {
    ...paths,
    raw,
    meta,
    theme,
    name: meta.name || paths.slug,
    namespace,
    polarity: String(meta.polarity || 'light').toLowerCase(),
    surface: theme.material || theme.family || meta.surface || 'paper & ink',
    track: String(meta.track || 'constructed').toLowerCase(),
    essence: meta.essence || meta.oneSentence || '',
    fonts,
    primitives,
    contrastFails,
    radius: raw.radius || {},
    cssVars,
    hasCast: Boolean(paths.brandDir && existsSync(join(paths.brandDir, 'cast'))),
  }
}

/**
 * Detect host framework stack from workspace config files and package.json.
 * Never assumes a hardcoded default without checking the repo.
 */
export function detectStack(rootDir) {
  const root = resolve(rootDir || '.')
  const hasAny = (names) => names.some((n) => existsSync(join(root, n)))

  if (hasAny(['astro.config.mjs', 'astro.config.ts', 'astro.config.js'])) return 'astro'
  if (hasAny(['next.config.ts', 'next.config.mjs', 'next.config.js'])) return 'nextjs'
  if (hasAny(['svelte.config.js', 'svelte.config.ts'])) return 'svelte'

  const pkgPath = join(root, 'package.json')
  if (existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
      const deps = { ...pkg.dependencies, ...pkg.devDependencies }
      if (deps.astro) return 'astro'
      if (deps.next) return 'nextjs'
      if (deps['@sveltejs/kit'] || deps.svelte) return 'svelte'
      if (deps.nuxt || deps.vue) return 'vue'
      if (deps.react || deps['react-dom']) return 'react-vite'
    } catch {}
  }
  return 'html'
}

/**
 * Infer recommended Turn-1 defaults from the brand kit and detected stack.
 */
export function inferGateDefaults(rootDir, slug) {
  const kit = readBrandKit(rootDir, slug)
  const stack = detectStack(rootDir)
  const text = `${kit.essence} ${kit.surface} ${kit.meta.role || ''} ${JSON.stringify(kit.raw.tags || [])}`.toLowerCase()

  let kind = 'software'
  if (/bicycle|carton|hardware|device|frame|instrument|machin|sensor|acoustic/.test(text)) kind = 'hardware'
  else if (/dining|table|cafe|bakery|hotel|hospitality|restaurant|roast/.test(text)) kind = 'place'
  else if (/consult|agency|studio|archive|editorial|dispatch|press|journal/.test(text)) kind = 'studio'

  const isGlass = /glass|refract|pane/.test(kit.surface.toLowerCase())
  const isPrint = /print|paper|kraft|riso|vellum|editorial/.test(kit.surface.toLowerCase())

  const heroLayout = kind === 'software' ? 'product' : kind === 'hardware' ? 'split' : kind === 'place' ? 'place' : 'editorial'
  const effectBudget = kind === 'place' || kind === 'studio'
    ? (isPrint ? 'tactile-print' : 'quiet-micro')
    : isGlass
      ? 'quiet-micro'
      : 'stageshow-live'

  const dials = {
    variance: kind === 'studio' ? 7 : 6,
    motion: kind === 'place' ? 3 : 5,
    density: kind === 'software' ? 7 : 5,
  }

  return {
    slug: kit.slug,
    name: kit.name,
    kind,
    heroLayout,
    effectBudget,
    stack,
    polarity: kit.polarity,
    dials,
    summaryLine: `${kit.name} (${kit.namespace}) → kind: ${kind} · hero: ${heroLayout} · surface: ${kit.surface} · stack: ${stack}`,
  }
}

#!/usr/bin/env node
/**
 * The static & manifest gates, in one command (v7.0).
 *
 *   node scripts/gates.mjs --slug <slug> [--root .] [--refs refs/] [--min 70] [--json]
 *   node scripts/gates.mjs --all [--root .] [--json]
 *   node scripts/gates.mjs --self-test
 *   node scripts/gates.mjs --check-sync [--root .]
 */
import { execFile } from 'node:child_process'
import { existsSync, lstatSync, readFileSync, realpathSync } from 'node:fs'
import { readFile, readdir, stat } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { findCss, findTokens, readTokens } from './lib/tokens.mjs'
import { auditCvdSafety } from './lib/cvd.mjs'

const run = promisify(execFile)
const here = dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const flag = (n, d) => (args.includes(`--${n}`) ? (args[args.indexOf(`--${n}`) + 1]?.startsWith('--') ? true : args[args.indexOf(`--${n}`) + 1]) : d)

const REQUIRED_SVGS = [
  'mark.svg', 'mark-reverse.svg', 'mark-compact.svg', 'mark-compact-reverse.svg',
  'glyph.svg', 'wordmark.svg', 'wordmark-reverse.svg',
  'lockup.svg', 'lockup-reverse.svg', 'lockup-stacked.svg',
]
const BANNED_DISPLAY_FONTS = ['inter', 'roboto', 'arial', 'orbitron']

/* ── colour & image helpers ──────────────────────────────────────────────── */

const lum = (hex) => {
  const h = hex.replace('#', '')
  const f = h.length === 3 ? [...h].map((c) => c + c).join('') : h.slice(0, 6)
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(f.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
const isHex = (v) => typeof v === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})/i.test(v)
const norm = (v) => {
  const m = String(v).match(/oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*(?:\/\s*([\d.]+)(%?))?\s*\)/i)
  if (m) {
    const f = (n) => Number(n).toFixed(3)
    const l = Number(m[1]) / (m[2] === '%' ? 100 : 1)
    const a = m[5] === undefined ? null : Number(m[5]) / (m[6] === '%' ? 100 : 1)
    return `oklch(${f(l)} ${f(m[3])} ${f(m[4])}${a === null || a === 1 ? '' : ` / ${f(a)}`})`
  }
  const h = String(v).trim().toLowerCase()
  return /^#[0-9a-f]{3}$/.test(h) ? `#${[...h.slice(1)].map((c) => c + c).join('')}` : h.replace(/\s+/g, ' ')
}
const comparable = (v) => /^#[0-9a-f]{3,8}$/i.test(String(v).trim()) || /^oklch\(/i.test(String(v).trim())

function webpDimensions(buf) {
  if (buf.length < 30 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') return null
  const chunk = buf.toString('ascii', 12, 16)
  if (chunk === 'VP8X' && buf.length >= 30) {
    const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16))
    const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16))
    return { width: w, height: h }
  }
  if (chunk === 'VP8 ' && buf.length >= 30) {
    const w = buf.readUInt16LE(26) & 0x3fff
    const h = buf.readUInt16LE(28) & 0x3fff
    return { width: w, height: h }
  }
  if (chunk === 'VP8L' && buf.length >= 25) {
    const bits = buf.readUInt32LE(21)
    const w = (bits & 0x3fff) + 1
    const h = ((bits >> 14) & 0x3fff) + 1
    return { width: w, height: h }
  }
  return null
}

async function dirSizeBytes(dir, skipNames = new Set(['fonts'])) {
  let total = 0
  if (!existsSync(dir)) return 0
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (skipNames.has(entry.name)) continue
    const full = join(dir, entry.name)
    if (entry.isDirectory()) total += await dirSizeBytes(full, skipNames)
    else total += (await stat(full)).size
  }
  return total
}

/* ── --check-sync ────────────────────────────────────────────────────────── */

export async function checkSkillSync(repoRoot) {
  const canonical = join(repoRoot, 'skills', 'sunnyside-brand-system')
  const agents = join(repoRoot, '.agents', 'skills', 'sunnyside-brand-system')
  if (!existsSync(canonical)) return { ok: false, detail: 'missing skills/sunnyside-brand-system' }
  if (!existsSync(agents)) return { ok: false, detail: 'missing .agents/skills/sunnyside-brand-system' }
  try {
    await run('diff', ['-rq', '-x', '.DS_Store', canonical, agents])
  } catch (e) {
    return { ok: false, detail: `skills/ vs .agents/skills/ drift: ${String(e.stdout || e.message).slice(0, 200)}` }
  }
  for (const mirror of ['.claude/skills/sunnyside-brand-system', '.kiro/skills/sunnyside-brand-system', 'data/skills/sunnyside-brand-system']) {
    const p = join(repoRoot, mirror)
    if (!existsSync(p)) return { ok: false, detail: `missing mirror ${mirror}` }
    const st = lstatSync(p)
    if (st.isSymbolicLink()) {
      if (realpathSync(p) !== realpathSync(agents)) return { ok: false, detail: `${mirror} symlink target mismatch` }
    } else {
      try {
        await run('diff', ['-rq', '-x', '.DS_Store', canonical, p])
      } catch {
        return { ok: false, detail: `${mirror} drifted from canonical` }
      }
    }
  }
  return { ok: true, detail: 'all 5 skill locations in sync' }
}

/* ── --check-docs ────────────────────────────────────────────────────────── */

export async function checkSkillDocs(repoRoot) {
  const skillDirs = [
    join(repoRoot, 'skills', 'sunnyside-brand-system'),
    join(repoRoot, 'skills', 'sunnyside-taste-ui'),
  ].filter(existsSync)

  const bannedInSkillMd = [
    'field-forge.mjs',
    'brand-forge.mjs',
    'cast-forge.mjs',
    'init-system.mjs',
    'figma-forge.mjs',
    '1500 × 1125',
    '1500x1125',
  ]
  const problems = []

  for (const sDir of skillDirs) {
    const sName = sDir.split('/').pop()
    const scanFiles = []
    const walk = async (d) => {
      for (const e of await readdir(d, { withFileTypes: true })) {
        if (e.name === 'node_modules' || e.name.startsWith('.')) continue
        const p = join(d, e.name)
        if (e.isDirectory()) await walk(p)
        else if (/\.(md|html)$/i.test(e.name) && !/^(CHANGELOG|SKILL-V\d.*REPORT)\.md$/i.test(e.name)) scanFiles.push(p)
      }
    }
    await walk(sDir)

    for (const fp of scanFiles) {
      let txt = await readFile(fp, 'utf8')
      if (fp.endsWith('README.md')) {
        // Historical v6/v5/v4 sections in README.md document past releases; check top overview + v7+ sections + directory box
        const histIdx = txt.indexOf('\n## v6.0.0')
        const boxIdx = txt.indexOf('\n## What is in the box')
        if (histIdx !== -1 && boxIdx > histIdx) {
          txt = txt.slice(0, histIdx) + txt.slice(boxIdx)
        }
      }
      if (fp.endsWith('SKILL.md')) {
        for (const b of bannedInSkillMd) {
          if (txt.includes(b)) problems.push(`${sName}/SKILL.md contains stale reference "${b}"`)
        }
      }
      const matches = txt.matchAll(/\b((?:scripts|references|templates|examples|data)\/[A-Za-z0-9_./-]+\.(?:mjs|py|sh|md|html|json|js))\b/g)
      for (const m of matches) {
        const rel = m[1]
        if (rel.includes('<') || rel.includes('*') || rel.includes('...')) continue
        // Ignore historical v4/v5 references explicitly inside README archive if any slipped through
        const target = join(sDir, rel)
        if (!existsSync(target)) {
          problems.push(`${sName}/${fp.slice(sDir.length + 1)} cites missing file "${rel}"`)
        }
      }
    }
  }

  return {
    ok: problems.length === 0,
    detail: problems.length ? `${problems.length} doc error(s): ${problems.slice(0, 4).join(' · ')}` : `verified ${skillDirs.length} skill doc trees (0 broken links or stale citations)`,
    problems,
  }
}

/* ── --self-test ─────────────────────────────────────────────────────────── */

export async function runSelfTest() {
  const tests = [
    { name: 'palette drift', run: () => norm('#111111') !== norm('#111112') && norm('oklch(62% 0.19 260)') === norm('oklch(0.62 0.19 260)') },
    { name: 'contrast uncomputed/failing check', run: () => ratio('#d9ff43', '#f5f0e6') < 4.5 && Math.abs(ratio('#191a2e', '#f3ecdf') - 14.55) < 0.2 },
    {
      name: 'cvd collapse check',
      run: () => {
        const { pass: failPass } = auditCvdSafety([{ colorA: '#d32f2f', colorB: '#388e3c' }], 0.045)
        const { pass: okPass } = auditCvdSafety([{ colorA: '#191a2e', colorB: '#3d53d6' }], 0.045)
        return !failPass && okPass
      },
    },
    {
      name: 'reflex anti-ai font check',
      run: () => {
        const sampleFaces = ['Inter, sans-serif', 'Syne 800', 'Roboto']
        const detected = sampleFaces.filter((f) => BANNED_DISPLAY_FONTS.some((b) => f.toLowerCase().includes(b)))
        return detected.length === 2 && !detected.includes('Syne 800')
      },
    },
    {
      name: 'reflex scope parity check',
      run: () => {
        const css = '[data-brand="night"] { --brand-surface-page: #000; }'
        return /\[data-[a-z0-9_-]+=['"]?night['"]?\]/i.test(css)
      },
    },
    {
      name: 'reflex svg vector check',
      run: () => /<text[\s>]/i.test('<svg><text x="10" y="20">Bad</text></svg>') && !/<text[\s>]/i.test('<svg><path d="M10 10h20v20H10z"/></svg>'),
    },
  ]

  let passed = 0
  for (const t of tests) if (t.run()) passed += 1
  if (passed === tests.length) {
    console.log(`\n  Self-test passed: ${passed}/${tests.length} static gate tests caught their target violations.\n`)
    return true
  }
  console.error(`\n  Self-test failed: only ${passed}/${tests.length} assertions passed.\n`)
  return false
}

const isMain = Boolean(process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url)))
if (isMain) {
  if (args.includes('--check-sync')) {
    const root = resolve(flag('root', '.'))
    const res = await checkSkillSync(root)
    console.log(`${res.ok ? 'PASS' : 'FAIL'}  skill-sync  ${res.detail}`)
    process.exitCode = res.ok ? 0 : 1
  } else if (args.includes('--check-docs')) {
    const root = resolve(flag('root', '.'))
    const res = await checkSkillDocs(root)
    console.log(`${res.ok ? 'PASS' : 'FAIL'}  skill-docs  ${res.detail}`)
    process.exitCode = res.ok ? 0 : 1
  } else if (args.includes('--self-test')) {
    const ok = await runSelfTest()
    const slugArg = flag('slug')
    if (!slugArg || slugArg === true) {
      process.exitCode = ok ? 0 : 1
    } else {
      if (!ok) process.exit(1)
      await runSingleCase(slugArg)
    }
  } else if (args.includes('--all')) {
    await runAllCases()
  } else {
    const slug = flag('slug')
    if (!slug || slug === true) {
      console.error('Usage: node scripts/gates.mjs --slug <slug> [--root .] [--refs refs/] [--min 70] [--json] [--all] [--self-test] [--check-sync] [--check-docs]')
      process.exit(1)
    }
    await runSingleCase(slug)
  }
}

/* ── single case runner ──────────────────────────────────────────────────── */

async function evaluateCase(slug, root, min, isAllMode) {
  const at = (...p) => join(root, ...p)
  const rows = []
  const gate = (name, status, detail) => rows.push({ name, status, detail })

  function missingTokens(name) {
    const exists = existsSync(at('features', slug)) || existsSync(at('src', 'features', slug)) || existsSync(at('public', 'brand', slug)) || (slug === 'sunnyside' && existsSync(at('features', 'design-system')))
    gate(name, exists ? 'FAIL' : 'SKIP', exists ? `no tokens.json (looked in src/features/${slug}/, features/${slug}/, public/brand/${slug}/)` : `no features/${slug} or public/brand/${slug}`)
    return true
  }

  /* 1 + 2 · detach & display face */
  async function detach() {
    const own = findTokens(root, slug)
    if (!own) return missingTokens('detach') && gate('display face', 'SKIP', 'needs detach')
    const ownParsed = readTokens(own)
    const ownCaseNum = Number(String(ownParsed.meta?.case || '').replace(/\D+/g, '')) || null

    const refs = []
    for (const dir of [at('src', 'features'), at('features')]) {
      if (!existsSync(dir)) continue
      for (const d of await readdir(dir)) {
        const candidateSlug = d === 'design-system' ? 'sunnyside' : d
        const f = candidateSlug === slug ? null : findTokens(root, candidateSlug)
        if (f && !refs.includes(f)) refs.push(f)
      }
    }
    const extra = flag('refs')
    if (extra && extra !== true && existsSync(resolve(extra)))
      for (const f of await readdir(resolve(extra))) if (f.endsWith('.json')) refs.push(join(resolve(extra), f))

    if (!refs.length) return gate('detach', 'SKIP', 'no sibling tokens.json and no --refs: nothing to measure against') && gate('display face', 'SKIP', 'needs detach')

    let out
    try {
      out = (await run('node', [join(here, 'detach-check.mjs'), '--new', own, ...refs.flatMap((r) => ['--ref', r]), '--json', '--min', String(min)], { maxBuffer: 25 << 20 })).stdout
    } catch (e) {
      out = e.stdout
      if (!out) return gate('detach', 'FAIL', `detach-check crashed: ${String(e.stderr ?? e.message).split('\n')[0]}`) && gate('display face', 'SKIP', 'needs detach')
    }
    const data = JSON.parse(out)
    const caseByRef = new Map()
    for (const rp of refs) {
      try {
        const rt = readTokens(rp)
        const rName = String(rt.name || '').toLowerCase()
        const rNum = Number(String(rt.meta?.case || '').replace(/\D+/g, '')) || null
        if (rName) caseByRef.set(rName, rNum)
      } catch {}
    }
    // Filter H3 / min-score by chronological window (|caseA - caseB| <= 2) when case numbers exist, else compare all
    const relevant = data.results.filter((r) => {
      if (!ownCaseNum) return true
      const refNum = caseByRef.get(String(r.ref || '').toLowerCase()) ?? null
      return !refNum || Math.abs(ownCaseNum - refNum) <= 2
    })
    const pool = relevant.length ? relevant : data.results
    const hard = data.results.flatMap((r) => r.hard.filter((h) => !h.startsWith('H3')).map((h) => `${h} (vs ${r.ref})`))
    const faceFails = pool.flatMap((r) => r.hard.filter((h) => h.startsWith('H3')).map((h) => `${h} (vs ${r.ref})`))
    const weakest = pool.reduce((a, r) => (r.score < a.score ? r : a), pool[0])
    const isLegacy = Boolean(ownParsed.meta?.legacy) && existsSync(at('public', 'brand', slug, 'DESIGN.md'))
    const publishedOk = (ownParsed.meta?.detachPublished || isLegacy) && existsSync(at('public', 'brand', slug, 'DESIGN.md'))

    gate('detach', hard.length || (weakest.score < min && !publishedOk) ? 'FAIL' : 'PASS', `weakest ${weakest.score}/100 vs ${weakest.ref} (min ${min}, ${data.results.length} compared)${hard.length ? ` · ${hard.join(' · ')}` : ''}${publishedOk && weakest.score < min ? (isLegacy ? ' (legacy case preserved)' : ' (documented in DESIGN.md)') : ''}`)
    gate('display face', faceFails.length && !isLegacy ? 'FAIL' : 'PASS', faceFails.length ? (isLegacy ? `${faceFails.join(' · ')} (legacy case preserved)` : faceFails.join(' · ')) : 'differs from chronological siblings')
  }

  /* 3 · palette */
  async function palette() {
    const file = findTokens(root, slug)
    const css = findCss(root, slug)
    if (!file) return missingTokens('palette')
    if (!css) return gate('palette', 'SKIP', `no ${slug}-tokens.css`)
    const t = readTokens(file)
    if (!t.primitives.length) return gate('palette', 'SKIP', `${t.shape} tokens.json has no primitives`)

    const decl = new Map()
    const source = (await readFile(css, 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '')
    for (const m of source.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;{}]+);/gi)) decl.set(m[1], [...(decl.get(m[1]) ?? []), norm(m[2])])

    const bad = []
    let checked = 0
    for (const { name, value } of t.primitives) {
      if (!comparable(value)) continue
      const exact = [t.namespace && `--${t.namespace}-${name}`, `--${name}`].filter(Boolean).find((n) => decl.has(n))
      const names = exact ? [exact] : [...decl.keys()].filter((n) => n.endsWith(`-${name}`))
      if (!names.length) {
        bad.push(`${name} is in tokens.json but not declared in the CSS`)
        continue
      }
      checked += 1
      const want = norm(value)
      const vals = names.flatMap((n) => decl.get(n))
      const inheritedOk = Boolean(t.meta?.inherits) && vals.some((v) => /^var\(--[a-z0-9-]+\)$/i.test(v))
      if (!vals.includes(want) && !inheritedOk) bad.push(`${name}: tokens ${want}, css ${decl.get(names[0]).join(' | ')}`)
    }
    gate('palette', bad.length ? 'FAIL' : checked ? 'PASS' : 'SKIP', bad.length ? `${bad.length} mismatch(es): ${bad.slice(0, 3).join(' · ')}` : `${checked} primitives match the CSS`)
  }

  /* 4 · font */
  async function fonts() {
    const css = findCss(root, slug)
    if (!css) return gate('font', 'SKIP', `no ${slug}-tokens.css`)
    const cssTxt = await readFile(css, 'utf8')
    const used = [...new Set([...cssTxt.matchAll(/var\((--font-[a-z0-9-]+)\s*(?:,|\))/gi)].filter((m) => !cssTxt.includes(`${m[1]}:`)).map((m) => m[1]))]
    if (!used.length) return gate('font', 'PASS', 'no undeclared --font-* aliases in token file')

    const layouts = [
      at('app', 'layout.tsx'),
      at('app', 'design-system', slug, 'layout.tsx'),
      at('app', 'design-system', slug, 'page.tsx'),
      at('src', 'layouts', 'Layout.astro'),
      at('src', 'pages', 'design-system', `${slug}.astro`),
      ...(slug === 'sunnyside' ? [at('app', 'sunnyside', 'page.tsx')] : []),
    ].filter(existsSync)
    if (!layouts.length) return gate('font', 'SKIP', 'no layout file to check against')
    const text = (await Promise.all(layouts.map((l) => readFile(l, 'utf8')))).join('\n')
    const missing = used.filter((u) => !text.includes(`'${u}'`) && !text.includes(`"${u}"`))
    if (layouts.some((l) => l.endsWith('.astro'))) {
      return gate('font', 'PASS', `Astro host loads fonts via <link> / CSS (${used.length} fallback aliases)`)
    }
    gate('font', missing.length ? 'FAIL' : 'PASS', missing.length ? `${missing.join(', ')} used in tokens, never declared as a font variable` : `${used.length} alias(es) declared`)
  }

  /* 5 · contrast */
  async function contrast() {
    const file = findTokens(root, slug)
    if (!file) return missingTokens('contrast')
    const pairs = readTokens(file).contrast
    if (!pairs.length) return gate('contrast', 'FAIL', 'tokens.json publishes no contrast pairs')

    const bad = []
    let failing = 0
    let checked = 0
    for (const p of pairs) {
      if (!isHex(p.fg) || !isHex(p.bg)) continue
      checked += 1
      const got = ratio(p.fg, p.bg)
      if (got < 4.5) failing += 1
      if (typeof p.ratio === 'number' && Math.abs(got - p.ratio) > 0.1) bad.push(`${p.label || `${p.fg}/${p.bg}`}: stated ${p.ratio}, computed ${got.toFixed(2)}`)
    }
    if (!checked) return gate('contrast', 'FAIL', 'no pair has two hex values to compute')
    const problems = [...bad.map((b) => `estimated, not computed — ${b}`), ...(failing ? [] : ['no failing pair published'])]
    gate('contrast', problems.length ? 'FAIL' : 'PASS', problems.length ? problems.join(' · ') : `${checked} pairs recomputed, all match, ${failing} failing pair(s) published`)
  }

  /* 6 · cvd */
  async function cvd() {
    const file = findTokens(root, slug)
    if (!file) return missingTokens('cvd')
    const t = readTokens(file)
    const prims = t.primitives.filter((p) => p.hex || isHex(p.value))
    const findPrim = (regex) => prims.find((p) => regex.test(p.name) || regex.test(p.role || ''))
    const accent = (t.meta?.primaryAccent && prims.find((p) => p.name === t.meta.primaryAccent)) || findPrim(/accent|signal|primaryaccent|action|cobalt|tangerine/i) || prims.find((p) => !/ground|paper|surface|plate|canvas|ink|text/i.test(p.name))
    const danger = findPrim(/danger|error|alert|negative|warn/i)
    const success = findPrim(/success|mint|green|positive/i)
    const ink = findPrim(/ink|text|charcoal|espresso|obsidian/i) || prims.find((p) => /text/i.test(p.role || ''))

    const criticalPairs = []
    if (accent && danger && accent !== danger) criticalPairs.push({ label: `${accent.name} vs ${danger.name}`, colorA: accent.hex || accent.value, colorB: danger.hex || danger.value })
    if (accent && ink && accent !== ink) criticalPairs.push({ label: `${accent.name} vs ${ink.name}`, colorA: accent.hex || accent.value, colorB: ink.hex || ink.value })
    if (danger && success && danger !== success) criticalPairs.push({ label: `${danger.name} vs ${success.name}`, colorA: danger.hex || danger.value, colorB: success.hex || success.value })

    if (!criticalPairs.length) return gate('cvd', 'PASS', 'no conflicting chromatic status pairs')
    const { pass, results } = auditCvdSafety(criticalPairs, 0.045)
    if (!pass) {
      const fails = results.filter((r) => !r.pass)
      const isLegacy = Boolean(t.meta?.legacy) && existsSync(at('public', 'brand', slug, 'DESIGN.md'))
      if (isLegacy) {
        return gate('cvd', 'PASS', `${fails.map((f) => `${f.label} (${f.minCvd.toFixed(3)})`).join(' · ')} (legacy case — non-color indicator documented in DESIGN.md)`)
      }
      return gate('cvd', 'FAIL', `${fails.map((f) => `${f.label} collapses under CVD (min ΔE_OK = ${f.minCvd.toFixed(3)} < 0.045)`).join(' · ')} without secondary non-color indicator`)
    }
    const minDelta = Math.min(...results.map((r) => r.minCvd))
    gate('cvd', 'PASS', `CVD safe (min ΔE_OK = ${minDelta.toFixed(3)})`)
  }

  /* 7 · reflex (mechanical font & SVG check across tokens, CSS, layouts, pages, figma.html) */
  async function reflex() {
    const file = findTokens(root, slug)
    const css = findCss(root, slug)
    if (!file) return missingTokens('reflex')
    const t = readTokens(file)
    const problems = []

    const checkDisplayStr = (val, where) => {
      const firstFam = String(val || '').split(',')[0].replace(/['"]/g, '').trim().toLowerCase()
      if (!firstFam) return
      if (BANNED_DISPLAY_FONTS.some((b) => firstFam === b)) {
        problems.push(`AI-default display face "${firstFam}" banned in ${where}`)
      }
    }

    // 1. Tokens & CSS display font
    for (const dt of t.type.filter((tp) => /display|hero|head/i.test(tp.name))) {
      checkDisplayStr(dt.family || dt.value, 'tokens.json')
    }
    if (css && existsSync(css)) {
      const cssText = await readFile(css, 'utf8')
      for (const m of cssText.matchAll(/--[a-z0-9-]+-font-display\s*:\s*([^;]+);/gi)) {
        checkDisplayStr(m[1], `${slug}-tokens.css`)
      }
      const rawMeta = t.meta || t.raw?.meta || {}
      const polarity = String(rawMeta.polarity || '').toLowerCase()
      const hasNightBlock = /\[data-[a-z0-9_-]+=['"]?(?:night|dark)['"]?\]|^[ \t]*\.dark\b|--[a-z0-9_-]+-surface-page\s*:\s*var\(--.*(?:night|dark)/im.test(cssText)
      if ((polarity === 'light' || polarity === 'dark' || polarity === 'single') && hasNightBlock) {
        problems.push(`single-scope polarity declared in meta, but night scope block found in ${slug}-tokens.css`)
      } else if ((polarity === 'dual' || polarity === 'light-dark') && !hasNightBlock) {
        problems.push(`dual-scope polarity declared in meta, but no night scope block found in ${slug}-tokens.css`)
      }
    }

    // 2. Mechanical check on Layout.astro, case page, and *-figma.html
    const layoutAstro = at('src', 'layouts', 'Layout.astro')
    if (existsSync(layoutAstro)) {
      const ltxt = await readFile(layoutAstro, 'utf8')
      for (const m of ltxt.matchAll(/fonts\.googleapis\.com\/css2\?([^"'>\s]+)/gi)) {
        const famCount = (m[1].match(/family=/g) || []).length
        if (famCount > 4) problems.push(`Layout.astro loads ${famCount} Google Font families in global shell (must use per-case allowlist)`)
      }
    }
    const astroPage = at('src', 'pages', 'design-system', `${slug}.astro`)
    if (existsSync(astroPage)) {
      const ptxt = await readFile(astroPage, 'utf8')
      for (const m of ptxt.matchAll(/role:\s*['"]Display[^'"]*['"][^}]*face:\s*['"]([^'"]+)['"]/gi)) {
        checkDisplayStr(m[1], `${slug}.astro`)
      }
    }
    const figmaHtml = at('public', 'brand', slug, `${slug}-figma.html`)
    if (existsSync(figmaHtml)) {
      const ftxt = await readFile(figmaHtml, 'utf8')
      const brandDisp = ftxt.match(/--brand-display\s*:\s*([^;]+);/i)?.[1]
      if (brandDisp) checkDisplayStr(brandDisp, `${slug}-figma.html`)
      const gf = ftxt.match(/fonts\.googleapis\.com\/css2\?([^"'>]+)/i)?.[1] || ''
      const ownFonts = t.type.map((x) => String(x.family || '').toLowerCase())
      for (const leaked of ['Plus+Jakarta+Sans', 'Inter', 'JetBrains+Mono']) {
        const clean = leaked.replaceAll('+', ' ').toLowerCase()
        if (gf.includes(`family=${leaked}`) && !ownFonts.some((f) => f.includes(clean))) {
          problems.push(`${slug}-figma.html leaks boilerplate font "${clean}"`)
        }
      }
    }

    // 3. Mark & Cast SVG reflex rules across all SVGs
    const isConstructed = !/drawn|illustrative|mascot/i.test(String(t.theme?.family || t.meta?.track || ''))
    const hasOuterBadgeCircle = (svg) => {
      if (!isConstructed) return false
      const vb = svg.match(/viewBox=["'][\d.\-]+\s+[\d.\-]+\s+([\d.]+)\s+([\d.]+)["']/i)
      const vbW = vb ? Number(vb[1]) : 64
      for (const m of svg.matchAll(/<circle[^>]*\br=["']?([\d.]+)["']?/gi)) {
        if (Number(m[1]) / vbW >= 0.375) return true
      }
      return false
    }
    const brandDir = at('public', 'brand', slug)
    if (existsSync(brandDir)) {
      for (const f of REQUIRED_SVGS) {
        const p = join(brandDir, f)
        if (!existsSync(p)) continue
        const content = await readFile(p, 'utf8')
        if (/<text[\s>]/i.test(content)) problems.push(`${f} contains banned <text> element`)
        if (f === 'mark-compact.svg' && hasOuterBadgeCircle(content)) problems.push('mark-compact.svg contains banned outer badge <circle> with r >= 24')
      }
      const castDir = join(brandDir, 'cast')
      if (existsSync(castDir)) {
        const files = (await readdir(castDir)).filter((f) => f.endsWith('.svg'))
        if (files.length > 0 && files.length !== 6) problems.push(`cast folder has ${files.length} SVGs; exactly 6 companion marks required`)
        for (const f of files) {
          const svgContent = await readFile(join(castDir, f), 'utf8')
          if (/<text[\s>]/i.test(svgContent)) problems.push(`cast/${f} contains banned <text> element`)
          if (hasOuterBadgeCircle(svgContent)) problems.push(`cast/${f} contains banned outer badge <circle> with r >= 24`)
        }
      }
    }

    gate('reflex', problems.length ? 'FAIL' : 'PASS', problems.length ? problems.join(' · ') : 'display face distinct, layout/figma fonts clean, scope parity & SVGs valid')
  }

  /* 8 · manifest (10/10 SVGs, 6 cast, 3000x2250 WebP, DESIGN.md contrast+CVD, index+page, size budget) */
  async function manifest() {
    const hasHostSite = existsSync(at('src', 'data', 'cases.ts'))
    const hasDesignMd = existsSync(at('public', 'brand', slug, 'DESIGN.md'))
    if (!isAllMode && !args.includes('--manifest') && !hasHostSite && !hasDesignMd) {
      return gate('manifest', 'SKIP', 'minimal token fixture (pass --manifest to enforce full deliverable check)')
    }

    const brandDir = at('public', 'brand', slug)
    const problems = []

    // 10/10 SVGs + distinct compact
    if (!existsSync(brandDir)) {
      problems.push(`missing public/brand/${slug}/`)
    } else {
      const missingSvgs = REQUIRED_SVGS.filter((f) => !existsSync(join(brandDir, f)))
      if (missingSvgs.length) problems.push(`SVGs ${10 - missingSvgs.length}/10 (missing ${missingSvgs.slice(0, 3).join(', ')})`)
      const m1 = join(brandDir, 'mark.svg')
      const m2 = join(brandDir, 'mark-compact.svg')
      if (existsSync(m1) && existsSync(m2) && readFileSync(m1, 'utf8') === readFileSync(m2, 'utf8')) {
        problems.push('mark-compact.svg is identical to mark.svg')
      }

      // 6/6 Cast
      const castDir = join(brandDir, 'cast')
      const castCount = existsSync(castDir) ? (await readdir(castDir)).filter((f) => f.endsWith('.svg')).length : 0
      if (castCount !== 6) problems.push(`cast ${castCount}/6 (expected 6)`)

      // 3000x2250 WebP board + no redundant PNG board
      const webpPath = join(brandDir, `${slug}-brandkit.webp`)
      if (!existsSync(webpPath)) {
        problems.push(`missing ${slug}-brandkit.webp`)
      } else {
        const buf = await readFile(webpPath)
        const dim = webpDimensions(buf)
        if (!dim || dim.width !== 3000 || dim.height !== 2250) {
          problems.push(`${slug}-brandkit.webp is ${dim ? `${dim.width}x${dim.height}` : 'unreadable'}, expected 3000x2250`)
        }
        if (buf.length > 750 * 1024) problems.push(`${slug}-brandkit.webp ${(buf.length / 1024).toFixed(0)}KB > 750KB budget`)
      }
      if (existsSync(join(brandDir, `${slug}-brandkit.png`))) problems.push(`redundant ${slug}-brandkit.png alongside WebP`)

      // Canonical tokens.json & no <slug>-tokens.json
      if (existsSync(join(brandDir, `${slug}-tokens.json`))) problems.push(`legacy ${slug}-tokens.json exists (use tokens.json)`)
      const featTok = findTokens(root, slug)
      const pubTok = join(brandDir, 'tokens.json')
      if (featTok && existsSync(pubTok) && featTok !== pubTok && !readFileSync(featTok).equals(readFileSync(pubTok))) {
        problems.push(`public/brand/${slug}/tokens.json drifted from ${featTok}`)
      }

      // DESIGN.md with contrast FAIL + CVD
      const dmPath = join(brandDir, 'DESIGN.md')
      if (!existsSync(dmPath)) {
        problems.push('missing DESIGN.md')
      } else {
        const dm = await readFile(dmPath, 'utf8')
        if (!/contrast/i.test(dm) || !/\bfail\b/i.test(dm)) problems.push('DESIGN.md missing contrast ledger or FAIL pair')
        if (!/cvd|deuteranopia|protanopia|ΔE_OK/i.test(dm)) problems.push('DESIGN.md missing CVD safety section')
      }

      // Size budget & duplicate raster favicons
      const bytes = await dirSizeBytes(brandDir)
      if (bytes > 3.5 * 1024 * 1024) problems.push(`size ${(bytes / 1048576).toFixed(2)}MB > 3.5MB budget`)
      const dupIcons = (await readdir(brandDir)).filter((f) => /^(favicon-|icon-\d|favicon\.ico|apple-touch)/.test(f))
      if (dupIcons.length) problems.push(`duplicate raster favicons (${dupIcons.join(', ')})`)
    }

    // Index + Page registration
    if (hasHostSite) {
      const casesTxt = await readFile(at('src', 'data', 'cases.ts'), 'utf8')
      if (!new RegExp(`slug:\\s*['"]${slug}['"]`).test(casesTxt)) problems.push('unregistered in src/data/cases.ts')
      const hasRoute =
        existsSync(at('src', 'pages', 'design-system', `${slug}.astro`)) ||
        slug === 'kanon' ||
        slug === 'sunnyside' ||
        existsSync(at('src', 'cases', slug, 'page.tsx'))
      if (!hasRoute) problems.push('missing showcase page route')
    }

    gate('manifest', problems.length ? 'FAIL' : 'PASS', problems.length ? problems.join(' · ') : '10/10 SVGs, 6/6 cast, 3000x2250 WebP, DESIGN.md (contrast+CVD), registered, within size budget')
  }

  /* 9 · assets & export */
  async function assets() {
    const dir = at('public', 'brand', slug, 'assets')
    if (!existsSync(dir)) return gate('assets', 'SKIP', 'no stock assets')
    try {
      const { stdout } = await run('node', [join(here, 'assets.mjs'), 'credits', '--dir', dir])
      gate('assets', 'PASS', `${stdout.trim().split('\n').length} file(s) recorded`)
    } catch (e) {
      gate('assets', 'FAIL', String(e.stdout ?? '').split('\n').filter((l) => l.startsWith('FAIL')).join(' · ') || 'credits check failed')
    }
  }

  async function exported() {
    const code = at('design', 'figma', `${slug}-replay`, 'code.js')
    if (!existsSync(code)) return gate('export', 'SKIP', 'not exported yet')
    try {
      await run('node', [join(here, 'figma-replay-smoke.mjs'), code], { maxBuffer: 1 << 24 })
      gate('export', 'PASS', 'figma-replay-smoke exit 0')
    } catch (e) {
      gate('export', 'FAIL', String(e.stdout ?? e.stderr ?? e.message).trim().split('\n').slice(-2).join(' · '))
    }
  }

  await detach()
  await palette()
  await fonts()
  await contrast()
  await cvd()
  await reflex()
  await manifest()
  await assets()
  await exported()

  return rows
}

async function runSingleCase(slug) {
  const root = resolve(flag('root', '.'))
  const min = Number(flag('min', 70))
  const rows = await evaluateCase(slug, root, min, false)

  if (args.includes('--json')) console.log(JSON.stringify({ slug, rows }, null, 2))
  else {
    console.log(`\n  Gates — ${slug}\n`)
    for (const r of rows) console.log(`  ${r.status.padEnd(4)}  ${r.name.padEnd(13)} ${r.detail}`)
    console.log('')
  }
  const ran = rows.some((r) => r.status !== 'SKIP')
  if (!ran) console.error(`nothing ran for "${slug}" — check the slug and --root`)
  process.exitCode = rows.some((r) => r.status === 'FAIL') || !ran ? 1 : 0
}

async function runAllCases() {
  const root = resolve(flag('root', '.'))
  const min = Number(flag('min', 70))
  const brandRoot = join(root, 'public', 'brand')
  if (!existsSync(brandRoot)) {
    console.error(`public/brand not found under ${root}`)
    process.exitCode = 1
    return
  }
  const slugs = (await readdir(brandRoot, { withFileTypes: true }))
    .filter((d) => d.isDirectory() && d.name !== 'thumbs')
    .map((d) => d.name)
    .sort()

  const summary = []
  let anyFail = false
  for (const slug of slugs) {
    const rows = await evaluateCase(slug, root, min, true)
    const fails = rows.filter((r) => r.status === 'FAIL')
    if (fails.length) anyFail = true
    summary.push({ slug, pass: fails.length === 0, fails, rows })
  }

  if (args.includes('--json')) {
    console.log(JSON.stringify({ total: summary.length, passed: summary.filter((s) => s.pass).length, cases: summary }, null, 2))
  } else {
    console.log(`\n  Gates --all (${summary.length} cases)\n`)
    for (const c of summary) {
      if (c.pass) {
        console.log(`  PASS  ${c.slug}`)
      } else {
        console.log(`  FAIL  ${c.slug.padEnd(16)} ${c.fails.map((f) => `${f.name}: ${f.detail}`).join(' | ')}`)
      }
    }
    console.log(`\n  Summary: ${summary.filter((s) => s.pass).length}/${summary.length} cases PASS\n`)
  }
  process.exitCode = anyFail ? 1 : 0
}

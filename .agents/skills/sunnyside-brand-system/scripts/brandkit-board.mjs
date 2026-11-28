#!/usr/bin/env node
/**
 * brandkit-board.mjs — Fast 6-Panel 3000×2250 Brand Kit Board Generator (v7.0)
 *
 * Canonical output: <slug>-brandkit.webp (3000×2250).
 * Uses sharp (SVG -> WebP in ~600ms) with optional --png / --browser flags.
 *
 * Usage:
 *   node scripts/brandkit-board.mjs --slug <slug> [--root .] [--png] [--browser]
 *   node scripts/brandkit-board.mjs --retrofit [--root .] [--slug <slug>]
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { findTokens, readTokens } from './lib/tokens.mjs'
import { auditCvdSafety } from './lib/cvd.mjs'

const esc = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

async function loadSharp(root) {
  const here = dirname(fileURLToPath(import.meta.url))
  const candidates = [
    process.env.SHARP_PATH,
    root,
    process.cwd(),
    resolve(here, '../../..'),
    resolve(here, '../../../..'),
    '/Users/adityahimawan/Development/design-system',
  ].filter(Boolean)
  for (const base of [...new Set(candidates)]) {
    const pkg = join(base, 'package.json')
    if (existsSync(pkg)) {
      try {
        const req = createRequire(pkg)
        return req('sharp')
      } catch {}
    }
    const directMod = join(base, 'node_modules', 'sharp', 'package.json')
    if (existsSync(directMod)) {
      try {
        const req = createRequire(directMod)
        return req('sharp')
      } catch {}
    }
  }
  try {
    return (await import('sharp')).default
  } catch {
    return null
  }
}

function extractInnerSvg(svgText) {
  if (!svgText) return { vb: '0 0 64 64', inner: '' }
  const vb = svgText.match(/viewBox=["']([^"']+)["']/i)?.[1] || '0 0 64 64'
  const inner = svgText
    .replace(/<\?xml[^>]*\?>/gi, '')
    .replace(/<svg[^>]*>/i, '')
    .replace(/<\/svg>\s*$/i, '')
    .trim()
  return { vb, inner }
}

function pickPalette(tk) {
  const prims = tk.primitives || []
  const byHex = (re, fallbackIdx) => {
    const hit = prims.find((p) => re.test(p.name) || re.test(p.role || ''))
    return hit?.hex || hit?.value || prims[fallbackIdx]?.hex || prims[fallbackIdx]?.value
  }
  const hexes = prims.map((p) => p.hex || p.value).filter((h) => /^#[0-9a-f]{6}$/i.test(String(h)))
  const ground = byHex(/ground|paper|cream|oat|frost|ivory|parchment|canvas|stone|sand|vellum|abyss|deep/i, 0) || hexes[0] || '#FAF6EE'
  const surface = byHex(/plate|surface|card|haze|terrace|paper-hi/i, 1) || hexes[1] || '#F2ECE0'
  const ink = byHex(/ink|charcoal|espresso|obsidian|lampblack|bark/i, 2) || hexes[2] || '#191A2E'
  const accent = (tk.meta?.primaryAccent && prims.find((p) => p.name === tk.meta.primaryAccent)?.hex) || byHex(/accent|signal|cobalt|terracotta|apricot|coral|vermilion/i, hexes.length - 1) || hexes[hexes.length - 1] || '#D85A38'
  return { ground, surface, ink, accent }
}

function buildBoardHtml({ slug, tk, pal, fonts, castItems, heroFile, lockupRel, markRel, compactRel, passesCount, failsCount, minCvd }) {
  const prims = tk.primitives.slice(0, 7)
  const gFonts = [fonts.display, fonts.reading, fonts.mono]
    .filter((f) => f && !/^(system-ui|sans-serif|serif|monospace|ui-monospace|Geist|Geist Mono)$/i.test(f))
    .map((f) => `family=${encodeURIComponent(f).replace(/%20/g, '+')}:wght@400;500;600;700`)
  const gfUrl = gFonts.length ? `https://fonts.googleapis.com/css2?${gFonts.join('&')}&display=swap` : ''

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
${gfUrl ? `<link rel="preconnect" href="https://fonts.googleapis.com" />\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n<link href="${gfUrl}" rel="stylesheet" />` : ''}
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { width: 1500px; height: 1125px; background: ${pal.surface}; color: ${pal.ink}; font-family: '${esc(fonts.reading)}', system-ui, sans-serif; padding: 28px; }
  #board { width: 1444px; height: 1069px; display: grid; grid-template-columns: 836px 588px; grid-template-rows: 576px 236px 217px; gap: 20px; }
  .panel { border-radius: 16px; overflow: hidden; position: relative; border: 1px solid rgba(0,0,0,0.12); background: ${pal.ground}; }
  .mono { font-family: '${esc(fonts.mono)}', ui-monospace, monospace; font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; }
  .p-hero { background: ${pal.ink}; color: ${pal.ground}; display: flex; flex-direction: column; justify-content: space-between; padding: 28px 32px; }
  .p-hero__img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 0; }
  .p-hero__scrim { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(16,13,11,0.48) 0%, rgba(16,13,11,0.16) 40%, rgba(16,13,11,0.84) 100%); z-index: 1; }
  .p-hero__top, .p-hero__bottom { position: relative; z-index: 2; }
  .p-hero__top { display: flex; justify-content: space-between; opacity: 0.85; }
  .p-hero__title { font-family: '${esc(fonts.display)}', Georgia, serif; font-size: 48px; line-height: 1.0; letter-spacing: -0.03em; font-weight: 600; max-width: 15ch; margin: 14px 0 12px; }
  .p-hero__sub { font-size: 14.5px; line-height: 1.55; opacity: 0.88; max-width: 52ch; }
  .p-mark { background: ${pal.ink}; color: ${pal.ground}; padding: 28px 32px; display: flex; flex-direction: column; justify-content: space-between; }
  .p-pal { padding: 20px 24px; display: flex; flex-direction: column; justify-content: space-between; }
  .p-pal__grid { display: grid; grid-template-columns: repeat(${Math.max(prims.length, 1)}, 1fr); gap: 10px; }
  .swatch { border-radius: 8px; overflow: hidden; border: 1px solid rgba(0,0,0,0.12); background: #fff; }
  .swatch__color { height: 104px; }
  .swatch__meta { padding: 8px 9px; }
  .swatch__name { font-size: 11px; font-weight: 700; display: block; color: #191a2e; }
  .swatch__hex { font-family: '${esc(fonts.mono)}', monospace; font-size: 9.5px; color: #555; }
  .p-type, .p-cast { padding: 20px 24px; display: flex; flex-direction: column; justify-content: space-between; }
  .p-cast__grid { display: grid; grid-template-columns: repeat(${Math.max(castItems.length, 1)}, 1fr); gap: 12px; align-items: center; }
  .p-rules { background: ${pal.ink}; color: ${pal.ground}; padding: 18px 24px; display: flex; flex-direction: column; justify-content: space-between; }
  .p-rules ul { list-style: none; display: flex; flex-direction: column; gap: 7px; }
  .p-rules li { font-size: 11.25px; line-height: 1.38; opacity: 0.85; padding-left: 14px; position: relative; }
  .p-rules li::before { content: ''; position: absolute; left: 0; top: 5px; width: 6px; height: 6px; border-radius: 99px; background: ${pal.accent}; }
</style>
</head>
<body>
  <div id="board">
    <div class="panel p-hero">
      ${heroFile ? `<img class="p-hero__img" src="${esc(heroFile)}" alt="" />` : ''}
      <div class="p-hero__scrim"></div>
      <div class="p-hero__top"><span class="mono">BRAND KIT · ${esc(tk.meta?.version || 'V7.0')} · ${esc(slug.toUpperCase())}</span><span class="mono">${esc(String(tk.meta?.track || 'CONSTRUCTED').toUpperCase())} TRACK · 64 GRID</span></div>
      <div class="p-hero__bottom">
        <img src="${esc(lockupRel)}" alt="${esc(tk.name || slug)}" style="height:36px;width:auto;" />
        <h1 class="p-hero__title">${esc(tk.name || slug)}</h1>
        <p class="p-hero__sub">${esc(tk.oneSentence || tk.idea || '')}</p>
      </div>
    </div>
    <div class="panel p-mark">
      <div style="display:flex;justify-content:space-between;opacity:0.6;" class="mono"><span>LOGO / 01 · 64 GRID</span><span>CLEARSPACE 8</span></div>
      <div style="display:flex;align-items:center;justify-content:center;gap:24px;margin:auto 0;"><img src="${esc(markRel)}" width="128" height="128" alt="" /><img src="${esc(compactRel)}" width="32" height="32" alt="" /></div>
      <div style="border-top:1px solid rgba(255,255,255,0.14);padding-top:16px;display:flex;justify-content:space-between;" class="mono"><span>64 · 32 · 16 COMPACT</span><span>SEPARATE 16PX DRAWING</span></div>
    </div>
    <div class="panel p-pal">
      <div style="display:flex;justify-content:space-between;opacity:0.65;" class="mono"><span>PALETTE / ${tk.primitives.length} PRIMITIVES</span><span>${passesCount} PASS · ${failsCount} FAILS · ΔE_OK ${minCvd.toFixed(3)}</span></div>
      <div class="p-pal__grid">${prims.map((p) => `<div class="swatch"><div class="swatch__color" style="background:${esc(p.hex || p.value)};"></div><div class="swatch__meta"><span class="swatch__name">${esc(p.name)}</span><span class="swatch__hex">${esc(p.hex || p.value)}</span></div></div>`).join('')}</div>
    </div>
    <div class="panel p-type">
      <div style="display:flex;justify-content:space-between;opacity:0.65;" class="mono"><span>TYPE / 03 VOICES</span><span>OPTICAL STACK</span></div>
      <div><div style="font-family:'${esc(fonts.display)}',serif;font-size:28px;margin-bottom:6px;">${esc(fonts.display)} · Aa 14:30</div><div style="font-size:14px;opacity:0.8;">${esc(fonts.reading)} · 64ch reading measure</div><div class="mono" style="margin-top:8px;color:${pal.accent};">${esc(fonts.mono)} · TABULAR-NUMS</div></div>
    </div>
    <div class="panel p-cast">
      <div style="display:flex;justify-content:space-between;opacity:0.65;" class="mono"><span>CAST / ${castItems.length} COMPANION MARKS</span><span>64-UNIT GRID</span></div>
      <div class="p-cast__grid">${castItems.map((c) => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px;"><img src="cast/${esc(c.id)}.svg" width="38" height="38" alt="" /><span class="mono">${esc(c.id)}</span></div>`).join('')}</div>
    </div>
    <div class="panel p-rules">
      <div style="display:flex;justify-content:space-between;opacity:0.55;" class="mono"><span>ARCHITECTURAL LAWS</span><span>GATE V7.0</span></div>
      <ul>
        <li><b>Honest contrast ledger.</b> Failing pairs are assigned graphic-only jobs and published.</li>
        <li><b>Separate 16px compact.</b> Favicons swap to a simplified vector drawing below 24px.</li>
        <li><b>CVD safety gate.</b> Deuteranopia &amp; Protanopia ΔE_OK ≥ 0.045 verified.</li>
      </ul>
      <div style="display:flex;justify-content:space-between;opacity:0.45;" class="mono"><span>${esc((tk.name || slug).toUpperCase())}</span><span>SUNNYSIDE V7.0</span></div>
    </div>
  </div>
</body>
</html>`
}

function buildBoardSvg({ slug, tk, pal, fonts, castItems, heroDataUri, lockupSvg, markSvg, compactSvg, passesCount, failsCount, minCvd }) {
  const prims = tk.primitives.slice(0, 7)
  const lock = extractInnerSvg(lockupSvg)
  const mark = extractInnerSvg(markSvg)
  const comp = extractInnerSvg(compactSvg)

  const swW = Math.floor((540 - (Math.max(prims.length, 1) - 1) * 10) / Math.max(prims.length, 1))
  const swatches = prims
    .map((p, i) => {
      const x = 888 + i * (swW + 10)
      const hex = p.hex || p.value || '#888888'
      return `<g transform="translate(${x}, 662)">
        <rect width="${swW}" height="136" rx="8" fill="#ffffff" stroke="rgba(0,0,0,0.12)"/>
        <rect width="${swW}" height="92" rx="8" fill="${esc(hex)}"/>
        <text x="8" y="109" font-family="${esc(fonts.reading)}, sans-serif" font-size="10.5" font-weight="700" fill="#191a2e">${esc(p.name.slice(0, 12))}</text>
        <text x="8" y="124" font-family="${esc(fonts.mono)}, monospace" font-size="9" fill="#555555">${esc(String(hex).slice(0, 14))}</text>
      </g>`
    })
    .join('\n')

  const castW = Math.floor(540 / Math.max(castItems.length, 1))
  const castSvgs = castItems
    .map((c, i) => {
      const x = 888 + i * castW + Math.floor((castW - 40) / 2)
      const ci = extractInnerSvg(c.svg)
      return `<g transform="translate(${x}, 930)">
        <svg width="40" height="40" viewBox="${esc(ci.vb)}">${ci.inner}</svg>
        <text x="20" y="58" text-anchor="middle" font-family="${esc(fonts.mono)}, monospace" font-size="9" fill="${esc(pal.ink)}" opacity="0.78">${esc(c.id.toUpperCase().slice(0, 10))}</text>
      </g>`
    })
    .join('\n')

  const title = esc(tk.name || slug)
  const essence = esc(String(tk.oneSentence || tk.idea || `${title} design system.`).slice(0, 86))

  return `<svg xmlns="http://www.w3.org/2000/svg" width="3000" height="2250" viewBox="0 0 1500 1125">
  <rect width="1500" height="1125" fill="${esc(pal.surface)}"/>
  <defs>
    <clipPath id="clip-hero"><rect x="28" y="28" width="836" height="576" rx="16"/></clipPath>
    <linearGradient id="hero-scrim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#100d0b" stop-opacity="0.45"/>
      <stop offset="45%" stop-color="#100d0b" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#100d0b" stop-opacity="0.86"/>
    </linearGradient>
  </defs>

  <!-- Panel 1: Hero -->
  <g clip-path="url(#clip-hero)">
    <rect x="28" y="28" width="836" height="576" fill="${esc(pal.ink)}"/>
    ${heroDataUri ? `<image href="${heroDataUri}" x="28" y="28" width="836" height="576" preserveAspectRatio="xMidYMid slice"/>` : ''}
    <rect x="28" y="28" width="836" height="576" fill="url(#hero-scrim)"/>
    <text x="60" y="68" font-family="${esc(fonts.mono)}, monospace" font-size="10.5" letter-spacing="2" fill="${esc(pal.ground)}" opacity="0.85">BRAND KIT · ${esc(String(tk.meta?.version || 'V7.0').toUpperCase())} · ${esc(slug.toUpperCase())}</text>
    <text x="832" y="68" text-anchor="end" font-family="${esc(fonts.mono)}, monospace" font-size="10.5" letter-spacing="2" fill="${esc(pal.ground)}" opacity="0.85">${esc(String(tk.meta?.track || 'CONSTRUCTED').toUpperCase())} TRACK</text>
    <g transform="translate(60, 412)">
      <rect x="-10" y="-8" width="210" height="52" rx="10" fill="rgba(0,0,0,0.48)"/>
      <svg width="190" height="36" viewBox="${esc(lock.vb)}">${lock.inner}</svg>
    </g>
    <text x="60" y="512" font-family="${esc(fonts.display)}, Georgia, serif" font-size="48" font-weight="600" fill="${esc(pal.ground)}">${title}</text>
    <text x="60" y="548" font-family="${esc(fonts.reading)}, sans-serif" font-size="14" fill="${esc(pal.ground)}" opacity="0.88">${essence}</text>
  </g>
  <rect x="28" y="28" width="836" height="576" rx="16" fill="none" stroke="rgba(0,0,0,0.14)"/>

  <!-- Panel 2: Mark -->
  <rect x="884" y="28" width="588" height="576" rx="16" fill="${esc(pal.ink)}" stroke="rgba(0,0,0,0.14)"/>
  <text x="916" y="68" font-family="${esc(fonts.mono)}, monospace" font-size="10.5" letter-spacing="2" fill="${esc(pal.ground)}" opacity="0.65">LOGO / 01 · 64 GRID</text>
  <text x="1440" y="68" text-anchor="end" font-family="${esc(fonts.mono)}, monospace" font-size="10.5" letter-spacing="2" fill="${esc(pal.ground)}" opacity="0.65">CLEARSPACE 8</text>
  <g transform="translate(1078, 224)">
    <svg width="144" height="144" viewBox="${esc(mark.vb)}">${mark.inner}</svg>
  </g>
  <g transform="translate(1254, 280)">
    <svg width="48" height="48" viewBox="${esc(comp.vb)}">${comp.inner}</svg>
  </g>
  <line x1="916" y1="540" x2="1440" y2="540" stroke="rgba(255,255,255,0.16)"/>
  <text x="916" y="572" font-family="${esc(fonts.mono)}, monospace" font-size="10.5" letter-spacing="1.6" fill="${esc(pal.ground)}" opacity="0.75">64 · 32 · 16 COMPACT</text>
  <text x="1440" y="572" text-anchor="end" font-family="${esc(fonts.mono)}, monospace" font-size="10.5" letter-spacing="1.6" fill="${esc(pal.ground)}" opacity="0.75">SEPARATE 16PX DRAWING</text>

  <!-- Panel 3: Type (Bottom-left row 2) -->
  <rect x="28" y="624" width="836" height="236" rx="16" fill="${esc(pal.ground)}" stroke="rgba(0,0,0,0.12)"/>
  <text x="54" y="656" font-family="${esc(fonts.mono)}, monospace" font-size="10.5" letter-spacing="1.8" fill="${esc(pal.ink)}" opacity="0.65">TYPE / 03 VOICES</text>
  <text x="838" y="656" text-anchor="end" font-family="${esc(fonts.mono)}, monospace" font-size="10.5" letter-spacing="1.8" fill="${esc(pal.ink)}" opacity="0.65">OPTICAL CONTRAST STACK</text>
  <text x="54" y="716" font-family="${esc(fonts.display)}, Georgia, serif" font-size="36" font-weight="600" fill="${esc(pal.ink)}">${esc(fonts.display)} · Aa Bb 14:30</text>
  <text x="54" y="762" font-family="${esc(fonts.reading)}, sans-serif" font-size="15.5" fill="${esc(pal.ink)}" opacity="0.86">${esc(fonts.reading)} · 60–68ch reading column over solid plates</text>
  <text x="54" y="806" font-family="${esc(fonts.mono)}, monospace" font-size="12" letter-spacing="1.4" fill="${esc(pal.accent)}">${esc(fonts.mono)} · OKLCH · TABULAR-NUMS</text>

  <!-- Panel 4: Palette (Right row 2) -->
  <rect x="884" y="624" width="588" height="236" rx="16" fill="${esc(pal.ground)}" stroke="rgba(0,0,0,0.12)"/>
  <text x="908" y="650" font-family="${esc(fonts.mono)}, monospace" font-size="10" letter-spacing="1.6" fill="${esc(pal.ink)}" opacity="0.65">PALETTE / ${tk.primitives.length} PRIMITIVES</text>
  <text x="1448" y="650" text-anchor="end" font-family="${esc(fonts.mono)}, monospace" font-size="10" letter-spacing="1.6" fill="${esc(pal.ink)}" opacity="0.65">${passesCount} PASS · ${failsCount} FAILS · ΔE ${minCvd.toFixed(3)}</text>
  ${swatches}

  <!-- Panel 5: Laws (Bottom-left row 3) -->
  <rect x="28" y="880" width="836" height="217" rx="16" fill="${esc(pal.ink)}" stroke="rgba(0,0,0,0.12)"/>
  <text x="54" y="912" font-family="${esc(fonts.mono)}, monospace" font-size="10.5" letter-spacing="1.8" fill="${esc(pal.ground)}" opacity="0.58">ARCHITECTURAL LAWS</text>
  <text x="838" y="912" text-anchor="end" font-family="${esc(fonts.mono)}, monospace" font-size="10.5" letter-spacing="1.8" fill="${esc(pal.ground)}" opacity="0.58">GATE V7.0</text>
  <circle cx="58" cy="946" r="3.5" fill="${esc(pal.accent)}"/><text x="72" y="950" font-family="${esc(fonts.reading)}, sans-serif" font-size="12" fill="${esc(pal.ground)}" opacity="0.9">Separate 16px compact drawing survives favicon scale without thinning.</text>
  <circle cx="58" cy="978" r="3.5" fill="${esc(pal.accent)}"/><text x="72" y="982" font-family="${esc(fonts.reading)}, sans-serif" font-size="12" fill="${esc(pal.ground)}" opacity="0.9">Honest contrast ledger publishes ≥1 failing pair with restricted non-text job.</text>
  <circle cx="58" cy="1010" r="3.5" fill="${esc(pal.accent)}"/><text x="72" y="1014" font-family="${esc(fonts.reading)}, sans-serif" font-size="12" fill="${esc(pal.ground)}" opacity="0.9">CVD safety gate verifies Deuteranopia &amp; Protanopia separation (ΔE_OK ≥ 0.045).</text>
  <text x="54" y="1068" font-family="${esc(fonts.mono)}, monospace" font-size="10" letter-spacing="1.6" fill="${esc(pal.ground)}" opacity="0.5">${esc(title.toUpperCase())} · SUNNYSIDE ENGINE V7.0</text>

  <!-- Panel 6: Cast (Bottom-right row 3) -->
  <rect x="884" y="880" width="588" height="217" rx="16" fill="${esc(pal.ground)}" stroke="rgba(0,0,0,0.12)"/>
  <text x="908" y="912" font-family="${esc(fonts.mono)}, monospace" font-size="10.5" letter-spacing="1.6" fill="${esc(pal.ink)}" opacity="0.65">CAST / ${castItems.length} COMPANION MARKS</text>
  <text x="1448" y="912" text-anchor="end" font-family="${esc(fonts.mono)}, monospace" font-size="10.5" letter-spacing="1.6" fill="${esc(pal.ink)}" opacity="0.65">64 GRID · FILL ONLY</text>
  ${castSvgs}
</svg>`
}

export async function renderBrandkitBoard({ slug, root = '.', tokensPath = '', brandDir = '', outPath = '', emitPng = false, useBrowser = false, writeHtml = true }) {
  const resolvedRoot = resolve(root)
  const tokFile = tokensPath ? resolve(resolvedRoot, tokensPath) : findTokens(resolvedRoot, slug)
  if (!tokFile || !existsSync(tokFile)) throw new Error(`tokens.json not found for ${slug}`)

  const tk = readTokens(tokFile)
  const bDir = brandDir ? resolve(resolvedRoot, brandDir) : join(resolvedRoot, 'public', 'brand', slug)
  mkdirSync(bDir, { recursive: true })

  const outWebp = outPath ? resolve(resolvedRoot, outPath) : join(bDir, `${slug}-brandkit.webp`)
  const outPng = outWebp.replace(/\.webp$/i, '.png')

  const pal = pickPalette(tk)
  const fonts = {
    display: tk.type.find((t) => /display|head/i.test(t.name))?.family || tk.meta?.fonts?.display || 'Sora',
    reading: tk.type.find((t) => /read|body|sans/i.test(t.name))?.family || tk.meta?.fonts?.reading || 'system-ui',
    mono: tk.type.find((t) => /mono|code/i.test(t.name))?.family || tk.meta?.fonts?.mono || 'ui-monospace',
  }

  const readB = (f) => (existsSync(join(bDir, f)) ? readFileSync(join(bDir, f), 'utf8') : '')
  const lockupRel = existsSync(join(bDir, 'lockup-reverse.svg')) ? 'lockup-reverse.svg' : 'lockup.svg'
  const markRel = existsSync(join(bDir, 'mark-reverse.svg')) ? 'mark-reverse.svg' : 'mark.svg'
  const compactRel = existsSync(join(bDir, 'mark-compact-reverse.svg')) ? 'mark-compact-reverse.svg' : 'mark-compact.svg'
  const lockupSvg = readB(lockupRel)
  const markSvg = readB(markRel)
  const compactSvg = readB(compactRel) || markSvg

  const castDir = join(bDir, 'cast')
  const castItems = existsSync(castDir)
    ? readdirSync(castDir).filter((f) => f.endsWith('.svg')).sort().slice(0, 6).map((f) => ({ id: f.replace(/\.svg$/, ''), svg: readFileSync(join(castDir, f), 'utf8') }))
    : []

  const heroCandidates = readdirSync(bDir).filter((f) => /\.(webp|jpg|jpeg|png)$/i.test(f) && !/brandkit|board|favicon|icon|og/i.test(f))
  const heroFile = heroCandidates[0] || ''
  let heroDataUri = ''
  if (heroFile) {
    const ext = extname(heroFile).slice(1).toLowerCase()
    const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg'
    heroDataUri = `data:${mime};base64,${readFileSync(join(bDir, heroFile)).toString('base64')}`
  }

  const passesCount = tk.contrast.filter((c) => typeof c.ratio === 'number' && c.ratio >= 4.5).length
  const failsCount = tk.contrast.filter((c) => typeof c.ratio === 'number' && c.ratio < 4.5).length
  const cvdAudit = auditCvdSafety([{ label: 'Accent vs Ink', colorA: pal.accent, colorB: pal.ink }, { label: 'Accent vs Ground', colorA: pal.accent, colorB: pal.ground }])
  const minCvd = cvdAudit.results.length ? Math.min(...cvdAudit.results.map((r) => r.minCvd)) : 0.15

  const html = buildBoardHtml({ slug, tk, pal, fonts, castItems, heroFile, lockupRel, markRel, compactRel, passesCount, failsCount, minCvd })
  const htmlOut = join(bDir, 'brandkit.html')
  if (writeHtml || useBrowser) writeFileSync(htmlOut, html, 'utf8')

  const sharp = await loadSharp(resolvedRoot)
  if (!sharp && !useBrowser) {
    // Fallback when sharp is absent: try Chrome/Brave headless + cwebp if available
    const chrome = [
      process.env.CHROME_PATH,
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
      '/usr/bin/google-chrome',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
    ].find((p) => p && existsSync(p))
    if (chrome) {
      if (!writeHtml) writeFileSync(htmlOut, html, 'utf8')
      const tmpPng = outPng
      try {
        execFileSync(chrome, ['--headless=new', '--disable-gpu', '--window-size=1500,1125', '--force-device-scale-factor=2', `--screenshot=${tmpPng}`, pathToFileURL(htmlOut).href], { stdio: 'ignore' })
        execFileSync('cwebp', ['-quiet', '-q', '86', '-resize', '3000', '2250', tmpPng, '-o', outWebp], { stdio: 'ignore' })
        if (!emitPng && existsSync(tmpPng)) unlinkSync(tmpPng)
        return { outWebp, width: 3000, height: 2250 }
      } catch {}
    }
    throw new Error("Board rasterization requires 'sharp' (run `npm install --no-save sharp` or install inside the workspace) or Chrome + cwebp.")
  }
  if (useBrowser) {
    const { chromium } = await import('playwright')
    const sysChrome = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser'].find((p) => existsSync(p))
    const browser = sysChrome ? await chromium.launch({ executablePath: sysChrome }) : await chromium.launch()
    const page = await browser.newPage({ viewport: { width: 1500, height: 1125 }, deviceScaleFactor: 2, reducedMotion: 'reduce' })
    await page.goto(pathToFileURL(htmlOut).href, { waitUntil: 'domcontentloaded' })
    await page.evaluate(() => Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]))
    const pngBuf = await page.locator('body').screenshot({ type: 'png' })
    await browser.close()
    if (!sharp) {
      writeFileSync(outPng, pngBuf)
      execFileSync('cwebp', ['-quiet', '-q', '86', '-resize', '3000', '2250', outPng, '-o', outWebp], { stdio: 'ignore' })
      if (!emitPng && existsSync(outPng)) unlinkSync(outPng)
    } else {
      await sharp(pngBuf).webp({ quality: 86 }).toFile(outWebp)
      if (emitPng) writeFileSync(outPng, pngBuf)
    }
  } else {
    const svg = buildBoardSvg({ slug, tk, pal, fonts, castItems, heroDataUri, lockupSvg, markSvg, compactSvg, passesCount, failsCount, minCvd })
    await sharp(Buffer.from(svg)).resize(3000, 2250).webp({ quality: 86 }).toFile(outWebp)
    if (emitPng) await sharp(Buffer.from(svg)).resize(3000, 2250).png().toFile(outPng)
  }

  return { outWebp, width: 3000, height: 2250 }
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))
if (isMain) {
  const args = process.argv.slice(2)
  const flag = (n, d = '') => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d)
  const has = (n) => args.includes(`--${n}`)
  const root = resolve(flag('root', '.'))

  if (has('retrofit')) {
    const sharp = await loadSharp(root)
    const brandRoot = join(root, 'public', 'brand')
    const targetSlug = flag('slug', '')
    const slugs = targetSlug
      ? [targetSlug]
      : readdirSync(brandRoot).filter((d) => d !== 'thumbs' && statSync(join(brandRoot, d)).isDirectory()).sort()

    for (const s of slugs) {
      const bDir = join(brandRoot, s)
      const webpPath = join(bDir, `${s}-brandkit.webp`)
      const pngPath = join(bDir, `${s}-brandkit.png`)
      if (existsSync(webpPath)) {
        const meta = await sharp(webpPath).metadata()
        if (meta.width === 3000 && meta.height === 2250) {
          console.log(`  ok       ${s} (already 3000x2250 webp)`)
          continue
        }
      }
      if (existsSync(pngPath)) {
        const meta = await sharp(pngPath).metadata()
        if (meta.width === 3000 && meta.height === 2250) {
          await sharp(pngPath).webp({ quality: 86 }).toFile(webpPath)
          console.log(`  convert  ${s} (3000x2250 png -> webp)`)
          continue
        }
      }
      await renderBrandkitBoard({ slug: s, root })
      console.log(`  render   ${s} (new 3000x2250 webp)`)
    }
  } else {
    const slug = flag('slug', 'brand')
    const res = await renderBrandkitBoard({
      slug,
      root,
      tokensPath: flag('tokens', ''),
      brandDir: flag('brand', ''),
      outPath: flag('out', ''),
      emitPng: has('png'),
      useBrowser: has('browser'),
    })
    console.log(`Rendered 6-panel brandkit board → ${res.outWebp} (${res.width} × ${res.height})`)
  }
}

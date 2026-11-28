#!/usr/bin/env node
/**
 * consistency.mjs — Brand Kit <-> Page Fidelity & Design Record Verifier
 *
 * Usage:
 *   node scripts/consistency.mjs <url-or-file> --slug <slug> [--brand-root .] [--root dist] [--record <MASTER.md>] [--json]
 */
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { serveStaticIfNeeded, withCdpSession } from './lib/cdp.mjs'
import { readBrandKit } from './lib/tokens.mjs'

const args = process.argv.slice(2)
const has = (n) => args.includes(`--${n}`)
const flag = (n, fb) => {
  const i = args.indexOf(`--${n}`)
  return i === -1 ? fb : args[i + 1]
}

const isMain = Boolean(process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname))

if (isMain && (has('help') || !args.length)) {
  console.log(`
Sunnyside Taste UI Brand Consistency Verifier
Usage:
  node scripts/consistency.mjs <url-or-file> --slug <slug> [--brand-root .] [--root dist] [--record <MASTER.md>] [--json]
`)
  process.exit(0)
}

export async function runConsistency(opts) {
  const kit = readBrandKit(opts.brandRoot || '.', opts.slug)
  const findings = []

  // Verify MASTER.md design record if provided
  if (opts.recordPath) {
    if (!existsSync(opts.recordPath)) {
      findings.push({ severity: 'FAIL', rule: 'missing-master-record', detail: `Design record not found: ${opts.recordPath}` })
    } else {
      const md = readFileSync(opts.recordPath, 'utf8')
      if (!/idea sentence|on this page/i.test(md)) findings.push({ severity: 'WARN', rule: 'record-idea', detail: 'MASTER.md missing Idea Sentence' })
      if (!/claims|proof/i.test(md)) findings.push({ severity: 'WARN', rule: 'record-claims', detail: 'MASTER.md missing Claims-with-proof table' })
    }
  }

  const srv = await serveStaticIfNeeded(opts.target, opts.rootDir)
  try {
    const dom = await withCdpSession({}, async (page) => {
      await page.setViewport({ width: 1440, height: 900, mobile: false })
      await page.goto(srv.url)
      return await page.evaluate(`(() => {
        const h1 = document.querySelector('h1');
        const h1Font = h1 ? getComputedStyle(h1).fontFamily : '';
        const bodyFont = getComputedStyle(document.body).fontFamily;
        const navLinks = document.querySelectorAll('header nav a').length;
        const hasFooter = Boolean(document.querySelector('footer'));
        const footerText = document.querySelector('footer')?.textContent || '';
        const blurNodes = [...document.querySelectorAll('main *')].filter((el) => {
          const bf = getComputedStyle(el).backdropFilter || getComputedStyle(el).webkitBackdropFilter || '';
          return bf && bf !== 'none';
        }).length;
        const realPhotoCount = [...document.querySelectorAll('img')].filter((i) => !i.getAttribute('src')?.toLowerCase().split('?')[0].endsWith('.svg')).length;
        return { h1Font, bodyFont, navLinks, hasFooter, footerText, blurNodes, realPhotoCount };
      })()`)
    })

    const expDisp = kit.fonts.display.toLowerCase()
    if (expDisp && !dom.h1Font.toLowerCase().includes(expDisp.split(' ')[0])) {
      findings.push({ severity: 'WARN', rule: 'display-font-match', detail: `Rendered H1 font "${dom.h1Font}" does not match kit display "${kit.fonts.display}"` })
    }
    if (dom.navLinks > 6) {
      findings.push({ severity: 'WARN', rule: 'nav-link-cap', detail: `Header has ${dom.navLinks} nav links (target 3–5)` })
    }
    if (!dom.hasFooter) {
      findings.push({ severity: 'FAIL', rule: 'footer-required', detail: 'Page missing <footer> closing block' })
    }
    if (dom.realPhotoCount > 0 && !/photo|credit|archive|plate|sourced|unsplash|pexels|supplied/i.test(dom.footerText)) {
      findings.push({ severity: 'WARN', rule: 'photo-credits-footer', detail: 'Real photos used without provenance/credit note in footer' })
    }
    const isGlassKit = /glass|refract|pane/i.test(kit.surface)
    if (!isGlassKit && dom.blurNodes > 0) {
      findings.push({ severity: 'WARN', rule: 'surface-contract-blur', detail: `${dom.blurNodes} backdrop-filter node(s) on non-glass surface ("${kit.surface}")` })
    }

    const fails = findings.filter((f) => f.severity === 'FAIL')
    return { ok: fails.length === 0, slug: kit.slug, surface: kit.surface, failCount: fails.length, findings, dom }
  } finally {
    await srv.close()
  }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const target = args.find((a) => !a.startsWith('--'))
  const res = await runConsistency({
    target,
    slug: flag('slug', ''),
    brandRoot: flag('brand-root', '.'),
    rootDir: flag('root', ''),
    recordPath: flag('record', ''),
  })
  if (has('json')) console.log(JSON.stringify(res, null, 2))
  else {
    console.log(`\n  consistency.mjs — ${res.slug} (${res.surface}) · ${res.failCount} FAIL`)
    for (const f of res.findings) console.log(`  ${f.severity.padEnd(4)}  ${f.rule.padEnd(20)}  ${f.detail}`)
    console.log()
  }
  process.exit(res.ok ? 0 : 1)
}

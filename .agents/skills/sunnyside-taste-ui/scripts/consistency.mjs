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

export function verifyMasterRecord(recordPath) {
  const findings = []
  let inventoryCount = 0
  let claimsCount = 0
  if (!existsSync(recordPath)) {
    findings.push({ severity: 'FAIL', rule: 'missing-master-record', detail: `Design record not found: ${recordPath}` })
    return { ok: false, findings, inventoryCount, claimsCount }
  }
  const md = readFileSync(recordPath, 'utf8')
  if (!/idea sentence|on this page/i.test(md)) findings.push({ severity: 'WARN', rule: 'record-idea', detail: 'MASTER.md missing Idea Sentence' })
  if (!/claims|proof/i.test(md)) findings.push({ severity: 'WARN', rule: 'record-claims', detail: 'MASTER.md missing Claims-with-proof table' })
  const invSection = md.match(/##\s+Subject Inventory[^\n]*\n([\s\S]*?)(?=\n##\s+|$)/i)?.[1] || ''
  inventoryCount = invSection
    .split('\n')
    .filter((l) => /^\s*(?:\d+\.|[-*])\s+\S+/.test(l)).length
  if (inventoryCount < 8 || inventoryCount > 12) {
    findings.push({
      severity: 'FAIL',
      rule: 'inventory-count-8-12',
      detail: `MASTER.md Subject Inventory has ${inventoryCount} item(s); 8–12 concrete items required`,
    })
  }
  const claimsSection = md.match(/##\s+Claims With Proof[^\n]*\n([\s\S]*?)(?=\n##\s+|$)/i)?.[1] || ''
  claimsCount = claimsSection
    .split('\n')
    .filter((l) => /^\|/.test(l.trim()) && !/^\|[\s-|]+$/.test(l.trim()) && !/^\|\s*Section\s*\|/i.test(l.trim())).length
  return { ok: !findings.some((f) => f.severity === 'FAIL'), findings, inventoryCount, claimsCount }
}

export async function runConsistency(opts) {
  const kit = readBrandKit(opts.brandRoot || '.', opts.slug)
  const findings = []

  // Verify MASTER.md design record + 8-12 subject inventory count if provided
  let inventoryCount = 0
  let claimsCount = 0
  if (opts.recordPath) {
    const rec = verifyMasterRecord(opts.recordPath)
    findings.push(...rec.findings)
    inventoryCount = rec.inventoryCount
    claimsCount = rec.claimsCount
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
    return { ok: fails.length === 0, slug: kit.slug, surface: kit.surface, inventoryCount, claimsCount, failCount: fails.length, findings, dom }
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

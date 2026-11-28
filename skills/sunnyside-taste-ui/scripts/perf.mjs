#!/usr/bin/env node
/**
 * perf.mjs — Browser Speed, Asset Weight, WebGL Cap & CLS Checker
 *
 * Usage:
 *   node scripts/perf.mjs <url-or-file> [--root dist] [--kind software] [--json]
 */
import { resolve } from 'node:path'
import { serveStaticIfNeeded, withCdpSession } from './lib/cdp.mjs'

const args = process.argv.slice(2)
const has = (n) => args.includes(`--${n}`)
const flag = (n, fb) => {
  const i = args.indexOf(`--${n}`)
  return i === -1 ? fb : args[i + 1]
}

if (has('help') || !args.length) {
  console.log(`
Sunnyside Taste UI Perf Checker
Usage:
  node scripts/perf.mjs <url-or-file> [--root dist] [--kind software|hardware|studio|place|editorial] [--json]
`)
  process.exit(0)
}

const target = args.find((a) => !a.startsWith('--'))
const rootDir = flag('root', '')
const kind = flag('kind', 'software')
const jsonMode = has('json')

const srv = await serveStaticIfNeeded(target, rootDir)
try {
  const metrics = await withCdpSession({}, async (page) => {
    await page.setViewport({ width: 1440, height: 900, mobile: false })
    // Install CLS observer before navigation? Or measure layout-shift entries + resource timings after load
    await page.goto(srv.url)
    return await page.evaluate(`(() => {
      const domNodes = document.querySelectorAll('*').length;
      const imgs = [...document.querySelectorAll('img')];
      const missingDims = imgs.filter(i => !i.getAttribute('width') || !i.getAttribute('height')).map(i => i.getAttribute('src'));
      const belowFoldNoLazy = imgs.filter(i => i.getBoundingClientRect().top > 950 && i.getAttribute('loading') !== 'lazy').map(i => i.getAttribute('src'));
      const canvases = document.querySelectorAll('canvas').length;
      const resources = performance.getEntriesByType('resource');
      const imgBytes = resources.filter(r => r.initiatorType === 'img').reduce((a, r) => a + (r.transferSize || r.encodedBodySize || 0), 0);
      const totalBytes = resources.reduce((a, r) => a + (r.transferSize || r.encodedBodySize || 0), 0);
      const shifts = performance.getEntriesByType('layout-shift') || [];
      const cls = shifts.filter(s => !s.hadRecentInput).reduce((a, s) => a + (s.value || 0), 0);
      return { domNodes, imgCount: imgs.length, missingDims, belowFoldNoLazy, canvases, imgKB: Math.round(imgBytes / 1024), totalKB: Math.round(totalBytes / 1024), cls: Number(cls.toFixed(4)) };
    })()`)
  })

  const findings = []
  if (metrics.domNodes > 1800) findings.push({ severity: 'WARN', rule: 'dom-size', detail: `${metrics.domNodes} DOM nodes (> 1800)` })
  if (metrics.imgKB > 3072) findings.push({ severity: 'FAIL', rule: 'img-weight', detail: `Images ${metrics.imgKB} KB > 3072 KB budget` })
  if (metrics.cls > 0.1) findings.push({ severity: 'FAIL', rule: 'cls-budget', detail: `CLS ${metrics.cls} > 0.10` })
  if (metrics.missingDims.length) findings.push({ severity: 'WARN', rule: 'img-dimensions', detail: `${metrics.missingDims.length} <img> missing explicit width/height` })
  if (metrics.belowFoldNoLazy.length) findings.push({ severity: 'WARN', rule: 'img-lazy', detail: `${metrics.belowFoldNoLazy.length} below-fold <img> without loading="lazy"` })
  if ((kind === 'place' || kind === 'studio' || kind === 'editorial') && metrics.canvases > 0) {
    findings.push({ severity: 'FAIL', rule: 'canvas-kind-cap', detail: `${metrics.canvases} <canvas> on ${kind} page (0 allowed)` })
  } else if (metrics.canvases > 4) {
    findings.push({ severity: 'FAIL', rule: 'canvas-cap', detail: `${metrics.canvases} <canvas> contexts (max 4)` })
  }

  const failCount = findings.filter((f) => f.severity === 'FAIL').length
  const out = { ok: failCount === 0, ...metrics, failCount, findings }
  if (jsonMode) console.log(JSON.stringify(out, null, 2))
  else {
    console.log(`\n  perf.mjs — DOM ${metrics.domNodes} · ${metrics.imgCount} imgs (${metrics.imgKB} KB) · CLS ${metrics.cls} · ${failCount} FAIL`)
    for (const f of findings) console.log(`  ${f.severity.padEnd(4)}  ${f.rule.padEnd(16)}  ${f.detail}`)
    console.log()
  }
  process.exit(out.ok ? 0 : 1)
} finally {
  await srv.close()
}

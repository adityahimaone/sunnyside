#!/usr/bin/env node
/**
 * shoot.mjs — Multi-Viewport & Per-Section Screenshotter
 *
 * Usage:
 *   node scripts/shoot.mjs <url-or-file> [--root dist] [--out shots] [--widths 1440,768,390] [--sections] [--dark] [--slug <slug>]
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { serveStaticIfNeeded, withCdpSession } from './lib/cdp.mjs'

const args = process.argv.slice(2)
const has = (n) => args.includes(`--${n}`)
const flag = (n, fb) => {
  const i = args.indexOf(`--${n}`)
  return i === -1 ? fb : args[i + 1]
}

if (has('help') || !args.length) {
  console.log(`
Sunnyside Taste UI Screenshotter
Usage:
  node scripts/shoot.mjs <url-or-file> [--root dist] [--out shots] [--widths 1440,768,390] [--sections] [--dark] [--slug <slug>]
`)
  process.exit(0)
}

const target = args.find((a) => !a.startsWith('--'))
const rootDir = flag('root', '')
const outDir = resolve(flag('out', 'shots'))
const widths = flag('widths', '1440,768,390').split(',').map((w) => Number(w.trim())).filter(Boolean)
const slug = flag('slug', '')
mkdirSync(outDir, { recursive: true })

const srv = await serveStaticIfNeeded(target, rootDir)
try {
  const saved = []
  await withCdpSession({}, async (page) => {
    for (const w of widths) {
      const h = w <= 420 ? 844 : w <= 820 ? 1024 : 900
      await page.setViewport({ width: w, height: h, mobile: w <= 480 })
      await page.goto(srv.url)
      const buf = await page.screenshotPng({ fullPage: true })
      const p = join(outDir, `${w}.png`)
      writeFileSync(p, buf)
      saved.push(p)
    }

    if (has('dark')) {
      await page.setViewport({ width: 1440, height: 900, mobile: false })
      await page.goto(srv.url)
      await page.evaluate(`(() => {
        const el = document.querySelector('[data-scope],[data-gl-scope],[data-${slug}-scope],main,body') || document.documentElement;
        for (const n of document.querySelectorAll('*')) {
          for (const a of n.getAttributeNames()) {
            if (/^data-.*scope$/i.test(a) || a === 'data-theme') n.setAttribute(a, 'night');
          }
        }
        document.documentElement.classList.add('dark');
        const btn = document.querySelector('[data-theme-toggle], #themeToggle');
        if (btn) btn.click();
      })()`)
      await new Promise((r) => setTimeout(r, 150))
      const buf = await page.screenshotPng({ fullPage: false })
      const p = join(outDir, '1440-night.png')
      writeFileSync(p, buf)
      saved.push(p)
    }

    if (has('sections')) {
      await page.setViewport({ width: 1440, height: 900, mobile: false })
      await page.goto(srv.url)
      const count = await page.evaluate(`document.querySelectorAll('main > section').length`)
      for (let i = 0; i < count; i++) {
        await page.evaluate(`document.querySelectorAll('main > section')[${i}].scrollIntoView({ behavior: 'instant', block: 'start' })`)
        await new Promise((r) => setTimeout(r, 120))
        const buf = await page.screenshotPng({ fullPage: false })
        const p = join(outDir, `sec-${String(i + 1).padStart(2, '0')}.png`)
        writeFileSync(p, buf)
        saved.push(p)
      }
    }
  })

  console.log(`shoot.mjs: saved ${saved.length} screenshot(s) in ${outDir}`)
} finally {
  await srv.close()
}

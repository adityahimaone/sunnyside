#!/usr/bin/env node
/**
 * lint.mjs — Static Zero-Drift, Floor & Emil 11-Row Motion Linter
 *
 * Usage:
 *   node scripts/lint.mjs <file-or-dir...> [--slug <slug>] [--root .] [--json]
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { extname, join, resolve } from 'node:path'

const args = process.argv.slice(2)
const has = (n) => args.includes(`--${n}`)
const flag = (n, fb) => {
  const i = args.indexOf(`--${n}`)
  return i === -1 ? fb : args[i + 1]
}

const isMain = Boolean(process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname))

if (isMain && (has('help') || !args.length)) {
  console.log(`
Sunnyside Taste UI Static Linter
Usage:
  node scripts/lint.mjs <file-or-dir...> [--slug <slug>] [--root .] [--json]
Checks zero-drift token usage, soft-button-radius ban, and Emil's 11-row motion/UI checklist.
`)
  process.exit(0)
}

const jsonMode = has('json')
const targets = isMain
  ? (() => {
      const t = []
      for (let i = 0; i < args.length; i++) {
        if (args[i].startsWith('--')) {
          if (['--slug', '--root'].includes(args[i])) i++
          continue
        }
        t.push(resolve(args[i]))
      }
      return t
    })()
  : []

function collectFiles(p) {
  if (!existsSync(p)) return []
  const st = statSync(p)
  if (st.isFile()) return [p]
  const out = []
  for (const e of readdirSync(p, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue
    out.push(...collectFiles(join(p, e.name)))
  }
  return out.filter((f) => /\.(css|astro|tsx|jsx|html)$/i.test(f))
}

const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u

export function lintSourceFiles(filePaths) {
  const findings = []
  let hasTransitionOrAnim = false
  let hasReducedMotion = false
  let hasFocusVisible = false

  for (const fp of filePaths) {
    const raw = readFileSync(fp, 'utf8')
    const ext = extname(fp).toLowerCase()
    const isTokenFile = /-tokens\.css$/i.test(fp)
    if (isTokenFile) continue

    // Extract CSS portions (whole file for .css, <style> blocks for .astro/.html)
    let cssBlocks = []
    if (ext === '.css') {
      cssBlocks.push({ text: raw, baseLine: 1 })
    } else {
      for (const m of raw.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) {
        const before = raw.slice(0, m.index).split('\n').length
        cssBlocks.push({ text: m[1], baseLine: before })
      }
    }

    if (/:focus-visible/.test(raw)) hasFocusVisible = true
    if (/prefers-reduced-motion\s*:\s*reduce/i.test(raw)) hasReducedMotion = true

    for (const blk of cssBlocks) {
      const lines = blk.text.split('\n')
      let inHoverMedia = false
      let hoverMediaDepth = 0
      let inReducedMotion = false
      let reducedMotionDepth = 0
      let braceDepth = 0

      lines.forEach((line, idx) => {
        const ln = blk.baseLine + idx
        const clean = line.replace(/\/\*[\s\S]*?\*\//g, '')

        if (/@media[^{]*hover\s*:\s*hover/i.test(clean)) {
          inHoverMedia = true
          hoverMediaDepth = braceDepth
        }
        if (/@media[^{]*prefers-reduced-motion/i.test(clean)) {
          inReducedMotion = true
          reducedMotionDepth = braceDepth
        }
        braceDepth += (clean.match(/\{/g) || []).length - (clean.match(/\}/g) || []).length
        if (inHoverMedia && braceDepth <= hoverMediaDepth) inHoverMedia = false
        if (inReducedMotion && braceDepth <= reducedMotionDepth) inReducedMotion = false

        // 1. Zero-drift raw color check (allow /* taste-allow-literal */)
        if (!/taste-allow-literal/.test(line)) {
          const hexM = clean.match(/#[0-9a-fA-F]{3,8}\b/g)
          const fnM = clean.match(/\b(?:rgb|rgba|hsl|hsla|oklch|oklab)\s*\(/gi)
          if (hexM || fnM) {
            findings.push({
              severity: 'FAIL',
              rule: 'zero-drift-color',
              file: fp,
              line: ln,
              detail: `Raw color literal (${(hexM || fnM).join(', ')}) — use var(--<ns>-*) or color-mix()`,
            })
          }
        }

        // 2. Emil #1: transition: all
        if (/transition\s*:[^;]*\ball\b/i.test(clean)) {
          findings.push({ severity: 'FAIL', rule: 'no-transition-all', file: fp, line: ln, detail: 'Banned `transition: all` — specify transform, opacity, or background-color' })
        }

        // 3. Emil #8: animating layout properties
        if (/transition(?:-property)?\s*:[^;]*\b(width|height|margin|padding|top|left|right|bottom)\b/i.test(clean)) {
          findings.push({ severity: 'FAIL', rule: 'no-layout-transition', file: fp, line: ln, detail: 'Transition animates layout property (use transform/opacity/clip-path)' })
        }

        // 4. Emil #2: scale(0) entry
        if (/scale\(\s*0(?:\.0+)?\s*\)/.test(clean)) {
          findings.push({ severity: 'FAIL', rule: 'no-scale-zero', file: fp, line: ln, detail: 'Banned `scale(0)` — start entries from scale(0.95) with opacity: 0' })
        }

        // 5. Emil #3: ease-in (without -out)
        if (/\bease-in\b(?!-out)/i.test(clean)) {
          findings.push({ severity: 'FAIL', rule: 'no-ease-in', file: fp, line: ln, detail: 'Banned `ease-in` on UI transition — use ease-out or custom curve' })
        }

        // 6. Emil #6: UI transition > 300ms (exempt modal/drawer/sheet/toast/scene/overlay/clip)
        if (/transition\s*:/.test(clean) || /animation\s*:/.test(clean)) {
          hasTransitionOrAnim = true
          for (const tm of clean.matchAll(/\b(\d+(?:\.\d+)?)(ms|s)\b/g)) {
            const ms = tm[2] === 's' ? Number(tm[1]) * 1000 : Number(tm[1])
            const ctx = lines.slice(Math.max(0, idx - 3), idx + 1).join(' ')
            if (ms > 300 && !/modal|drawer|sheet|toast|scene|overlay|hold|delete|clip-path/i.test(ctx)) {
              findings.push({ severity: 'WARN', rule: 'ui-duration-cap', file: fp, line: ln, detail: `UI transition ${ms}ms > 300ms cap (keep UI <= 300ms)` })
            }
          }
        }

        // 7. Emil #7: :hover transform outside @media (hover: hover) and (pointer: fine)
        if (/:hover\b/.test(clean) && !inHoverMedia && !inReducedMotion) {
          const slice = lines.slice(idx, Math.min(lines.length, idx + 6)).join(' ')
          const ruleBody = slice.slice(0, slice.indexOf('}') === -1 ? slice.length : slice.indexOf('}') + 1)
          if (!/transform\s*:\s*none/i.test(ruleBody) && (/\btransform\s*:/i.test(ruleBody) || /scale\(|translate/i.test(ruleBody))) {
            findings.push({ severity: 'FAIL', rule: 'hover-media-query', file: fp, line: ln, detail: ':hover transform must be gated behind @media (hover: hover) and (pointer: fine)' })
          }
        }

        // 8. Soft button radius ban (9..16px hardcoded on buttons)
        if (/border-radius\s*:\s*(9|1[0-6])px\b/i.test(clean)) {
          const ctx = lines.slice(Math.max(0, idx - 4), idx + 1).join(' ')
          if (/btn|button|cta/i.test(ctx)) {
            findings.push({ severity: 'FAIL', rule: 'button-radius', file: fp, line: ln, detail: 'Soft 9–16px button radius banned — use 0px, <=6px, 999px pill, or var(--<ns>-radius-*)' })
          }
        }
      })
    }

    // Markup checks (skip script/style comments)
    const strippedMarkup = raw.replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<script[\s\S]*?<\/script>/gi, '')
    const mLines = strippedMarkup.split('\n')
    mLines.forEach((line, idx) => {
      if (EMOJI_RE.test(line) && !/taste-allow-emoji/.test(line)) {
        findings.push({ severity: 'FAIL', rule: 'no-emoji-ui', file: fp, line: idx + 1, detail: 'Structural emoji banned — use crisp SVG icon from icons.mjs' })
      }
      if (/onKeyDown=\{[^}]*animate|addEventListener\(['"]keydown['"][^)]*animate/i.test(line)) {
        findings.push({ severity: 'WARN', rule: 'no-keydown-anim', file: fp, line: idx + 1, detail: 'Avoid animating keyboard-initiated actions' })
      }
    })
  }

  if (filePaths.length && !hasFocusVisible) {
    findings.push({ severity: 'FAIL', rule: 'focus-visible-required', file: filePaths[0], line: 1, detail: 'Missing :focus-visible ring declaration in audited sources' })
  }
  if (hasTransitionOrAnim && !hasReducedMotion) {
    findings.push({ severity: 'FAIL', rule: 'reduced-motion-required', file: filePaths[0], line: 1, detail: 'Transitions/animations present without @media (prefers-reduced-motion: reduce)' })
  }

  const fails = findings.filter((f) => f.severity === 'FAIL')
  const warns = findings.filter((f) => f.severity === 'WARN')
  return { ok: fails.length === 0, filesChecked: filePaths.length, failCount: fails.length, warnCount: warns.length, findings }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const files = [...new Set(targets.flatMap(collectFiles))]
  const res = lintSourceFiles(files)
  if (jsonMode) {
    console.log(JSON.stringify(res, null, 2))
  } else {
    console.log(`\n  lint.mjs — ${res.filesChecked} file(s) · ${res.failCount} FAIL · ${res.warnCount} WARN`)
    for (const f of res.findings) {
      console.log(`  ${f.severity.padEnd(4)}  ${f.rule.padEnd(22)}  ${f.file}:${f.line} — ${f.detail}`)
    }
    console.log()
  }
  process.exit(res.ok ? 0 : 1)
}

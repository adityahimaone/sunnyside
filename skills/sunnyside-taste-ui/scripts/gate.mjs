#!/usr/bin/env node
/**
 * gate.mjs — Stateful Finish Gate (Max 3 Fix Rounds) & 14-Pass Critique Scorer
 *
 * Usage:
 *   node scripts/gate.mjs <target> --slug <slug> --kind <kind> [--source <src>] [--brand-root .] [--root dist] [--record <MASTER.md>] [--json]
 *   node scripts/gate.mjs --self-test
 */
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { lintCopyFile } from './copy-lint.mjs'
import { lintSourceFiles } from './lint.mjs'

const exec = promisify(execFile)
const here = dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const has = (n) => args.includes(`--${n}`)
const flag = (n, fb) => {
  const i = args.indexOf(`--${n}`)
  return i === -1 ? fb : args[i + 1]
}

if (has('help') || !args.length) {
  console.log(`
Sunnyside Taste UI Finish Gate (v2.0)
Usage:
  node scripts/gate.mjs <target> --slug <slug> --kind <kind> [--source <src...>] [--brand-root .] [--root dist] [--record <MASTER.md>] [--json]
  node scripts/gate.mjs --self-test
`)
  process.exit(0)
}

if (has('self-test')) {
  const tmp = `/tmp/taste_ui_gate_selftest_${Date.now()}`
  mkdirSync(tmp, { recursive: true })
  const badCss = join(tmp, 'bad.css')
  const badHtml = join(tmp, 'bad.html')
  writeFileSync(badCss, `.btn { border-radius: 12px; color: #ff0000; transition: all 400ms ease-in; }\n.card:hover { transform: translateY(-2px); }\n`)
  writeFileSync(badHtml, `<h1>Elevate your seamless next-gen workflow today in this very fast-paced modern enterprise world</h1><a href="#">Learn more</a>`)
  const cssRes = lintSourceFiles([badCss])
  const copyRes = lintCopyFile(badHtml)
  const checks = [
    cssRes.findings.some((f) => f.rule === 'zero-drift-color'),
    cssRes.findings.some((f) => f.rule === 'no-transition-all'),
    cssRes.findings.some((f) => f.rule === 'no-ease-in'),
    cssRes.findings.some((f) => f.rule === 'hover-media-query'),
    cssRes.findings.some((f) => f.rule === 'button-radius'),
    copyRes.findings.some((f) => f.rule === 'copy-slop-phrase'),
    copyRes.findings.some((f) => f.rule === 'h1-word-cap'),
  ]
  const passed = checks.filter(Boolean).length
  console.log(`\n  Self-test: ${passed}/${checks.length} static gate checks caught target violations.\n`)
  process.exit(passed === checks.length ? 0 : 1)
}

const target = args.find((a) => !a.startsWith('--'))
const slug = flag('slug', 'page')
const kind = flag('kind', 'software')
const brandRoot = resolve(flag('brand-root', '.'))
const rootDir = flag('root', '')
const recordPath = flag('record', '')
const sourceArg = flag('source', '')

const sourceFiles = sourceArg
  ? sourceArg.split(',').map((s) => resolve(brandRoot, s.trim())).filter(existsSync)
  : []

const lintRes = sourceFiles.length ? lintSourceFiles(sourceFiles) : { ok: true, failCount: 0, warnCount: 0, findings: [] }
const copyTarget = sourceFiles.find((f) => /\.(astro|tsx|html)$/i.test(f)) || (existsSync(resolve(target)) ? resolve(target) : null)
const copyRes = copyTarget ? lintCopyFile(copyTarget) : { ok: true, failCount: 0, warnCount: 0, findings: [] }

async function runNodeJson(scriptName, scriptArgs) {
  try {
    const { stdout } = await exec(process.execPath, [join(here, scriptName), ...scriptArgs, '--json'], { maxBuffer: 12 * 1024 * 1024 })
    return JSON.parse(stdout)
  } catch (e) {
    if (e.stdout) {
      try { return JSON.parse(e.stdout) } catch {}
    }
    return { ok: false, failCount: 1, findings: [{ severity: 'FAIL', rule: `${scriptName}-crash`, detail: e.message }] }
  }
}

const [inspectRes, perfRes, consRes] = await Promise.all([
  runNodeJson('inspect.mjs', [target, ...(rootDir ? ['--root', rootDir] : []), '--slug', slug, '--kind', kind, '--landscape', '--check-dark', '--check-zoom']),
  runNodeJson('perf.mjs', [target, ...(rootDir ? ['--root', rootDir] : []), '--kind', kind]),
  runNodeJson('consistency.mjs', [target, '--slug', slug, '--brand-root', brandRoot, ...(rootDir ? ['--root', rootDir] : []), ...(recordPath ? ['--record', resolve(brandRoot, recordPath)] : [])]),
])

const allFindings = [
  ...lintRes.findings.map((f) => ({ source: 'lint', ...f })),
  ...copyRes.findings.map((f) => ({ source: 'copy', ...f })),
  ...(inspectRes.findings || []).map((f) => ({ source: 'inspect', ...f })),
  ...(perfRes.findings || []).map((f) => ({ source: 'perf', ...f })),
  ...(consRes.findings || []).map((f) => ({ source: 'consistency', ...f })),
]

const totalFails = allFindings.filter((f) => f.severity === 'FAIL').length
const totalWarns = allFindings.filter((f) => f.severity === 'WARN').length

// 14-pass Awwwards-weighted score: Design 40%, Usability 30%, Creativity 20%, Content 10%
const penalty = (rules, amt) => allFindings.filter((f) => rules.includes(f.rule)).length * amt
const designScore = Math.max(4.0, 9.6 - penalty(['zero-drift-color', 'type-scale-ratio', 'h1-two-lines', 'light-contrast', 'dark-contrast', 'equal-edges', 'fullness-rule', 'no-nested-cards', 'surface-contract-blur'], 0.8))
const usabilityScore = Math.max(4.0, 9.5 - penalty(['no-overflow', 'reduced-motion-payoff', 'reduced-motion-required', 'focus-visible-required', 'tap-target-24', 'zoom-200-overflow', 'cls-budget'], 0.8))
const creativityScore = Math.max(4.0, 9.4 - penalty(['one-live-thing', 'software-visual-floor', 'imagery-floor', 'no-transition-all', 'hover-media-query', 'no-scale-zero', 'no-ease-in', 'button-radius'], 0.7))
const contentScore = Math.max(4.0, 9.6 - penalty(['copy-slop-phrase', 'h1-word-cap', 'h1-char-cap', 'unverified-proof', 'zero-eyebrows', 'mono-legal-only', 'photo-credits-footer'], 0.9))

let weighted = designScore * 0.4 + usabilityScore * 0.3 + creativityScore * 0.2 + contentScore * 0.1
if (totalFails > 0) weighted = Math.min(weighted, 6.9)
const score = Number(weighted.toFixed(2))

// Track rounds (max 3)
const stateDir = join(brandRoot, '.taste-ui')
mkdirSync(stateDir, { recursive: true })
const stateFile = join(stateDir, `gate-${slug}.json`)
let round = 1
if (existsSync(stateFile)) {
  try {
    const prev = JSON.parse(readFileSync(stateFile, 'utf8'))
    round = (prev.round || 0) + 1
  } catch {}
}
const status = totalFails === 0 && score >= 8.0 ? 'PASS' : round >= 3 ? 'OPEN' : 'FAIL'
writeFileSync(stateFile, JSON.stringify({ slug, kind, round, status, score, failCount: totalFails, warnCount: totalWarns, updatedAt: new Date().toISOString() }, null, 2) + '\n')

const report = {
  gate: status,
  slug,
  kind,
  round,
  score,
  breakdown: {
    design: Number(designScore.toFixed(2)),
    usability: Number(usabilityScore.toFixed(2)),
    creativity: Number(creativityScore.toFixed(2)),
    content: Number(contentScore.toFixed(2)),
  },
  failCount: totalFails,
  warnCount: totalWarns,
  findings: allFindings,
}

if (has('json')) {
  console.log(JSON.stringify(report, null, 2))
} else {
  console.log(`\n  GATE: ${status} · ${slug} (${kind}) · score ${score}/10 (D:${report.breakdown.design} U:${report.breakdown.usability} C:${report.breakdown.creativity} Co:${report.breakdown.content}) · round ${round}/3`)
  console.log(`  ${totalFails} FAIL · ${totalWarns} WARN`)
  for (const f of allFindings.slice(0, 12)) {
    console.log(`  ${f.severity.padEnd(4)}  [${f.source}] ${f.rule.padEnd(22)}  ${f.detail}`)
  }
  console.log()
}
process.exit(status === 'PASS' ? 0 : 1)

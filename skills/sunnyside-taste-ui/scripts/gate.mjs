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
Sunnyside Taste UI Finish Gate (v2.1)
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
const designRules = ['zero-drift-color', 'type-scale-ratio', 'h1-two-lines', 'light-contrast', 'dark-contrast', 'equal-edges', 'fullness-rule', 'no-nested-cards', 'surface-contract-blur']
const usabilityRules = ['no-overflow', 'reduced-motion-payoff', 'reduced-motion-required', 'focus-visible-required', 'tap-target-24', 'zoom-200-overflow', 'cls-budget']
const creativityRules = ['one-live-thing', 'software-visual-floor', 'imagery-floor', 'no-transition-all', 'hover-media-query', 'no-scale-zero', 'no-ease-in', 'button-radius']
const contentRules = ['copy-slop-phrase', 'h1-word-cap', 'h1-char-cap', 'unverified-proof', 'zero-eyebrows', 'mono-legal-only', 'photo-credits-footer']

const penalty = (rules, amt) => allFindings.filter((f) => rules.includes(f.rule)).length * amt
const penalties = {
  design: Number(penalty(designRules, 0.8).toFixed(2)),
  usability: Number(penalty(usabilityRules, 0.8).toFixed(2)),
  creativity: Number(penalty(creativityRules, 0.7).toFixed(2)),
  content: Number(penalty(contentRules, 0.9).toFixed(2)),
}
const baseScores = { design: 9.6, usability: 9.5, creativity: 9.4, content: 9.6 }

const desktop = (inspectRes.viewports || []).find((v) => v.width >= 1200) || (inspectRes.viewports || [])[0] || {}
const lintWarns = (lintRes.findings || []).filter((f) => f.severity === 'WARN').length
const consWarns = (consRes.findings || []).filter((f) => f.severity === 'WARN').length

const award = (cond, id, pts, list) => {
  if (cond) list.push({ id, points: pts })
  return cond ? pts : 0
}
const bonusDetails = { design: [], usability: [], creativity: [], content: [] }
const bonuses = {
  design: Number((
    award((desktop.minContrast || 0) >= 7.0, 'high-contrast-aaa', 0.15, bonusDetails.design) +
    award((desktop.typeRatio || 0) >= 3.0, 'expressive-type-scale', 0.15, bonusDetails.design) +
    award(lintWarns === 0 && consWarns === 0, 'zero-lint-consistency-warns', 0.10, bonusDetails.design)
  ).toFixed(2)),
  usability: Number((
    award(perfRes.cls === 0 && (perfRes.domNodes || 9999) <= 400, 'zero-cls-lean-dom', 0.20, bonusDetails.usability) +
    award((perfRes.missingDims?.length || 0) === 0 && (perfRes.belowFoldNoLazy?.length || 0) === 0, 'strict-image-hygiene', 0.15, bonusDetails.usability) +
    award(!allFindings.some((f) => f.rule === 'zoom-200-overflow' || f.rule === 'tap-target-24'), 'zoom-and-target-clean', 0.15, bonusDetails.usability)
  ).toFixed(2)),
  creativity: Number((
    award((desktop.liveThingControls || 0) >= 3, 'multi-control-live-thing', 0.20, bonusDetails.creativity) +
    award(Boolean(desktop.hasFauxUi) || (desktop.realPhotoCount || 0) >= 2, 'dual-stage-or-rich-plates', 0.20, bonusDetails.creativity) +
    award(Boolean(desktop.hasThemeToggle), 'interactive-dual-scope', 0.20, bonusDetails.creativity)
  ).toFixed(2)),
  content: Number((
    award((desktop.h1Words || 99) > 0 && desktop.h1Words <= 6 && (desktop.h1Chars || 99) > 0 && desktop.h1Chars <= 42, 'tight-h1-arithmetic', 0.20, bonusDetails.content) +
    award((consRes.inventoryCount || 0) >= 9 && (consRes.claimsCount || 0) >= 3, 'thorough-master-record', 0.20, bonusDetails.content)
  ).toFixed(2)),
}

const clampScore = (v) => Number(Math.min(10.0, Math.max(4.0, v)).toFixed(2))
const designScore = clampScore(baseScores.design - penalties.design + bonuses.design)
const usabilityScore = clampScore(baseScores.usability - penalties.usability + bonuses.usability)
const creativityScore = clampScore(baseScores.creativity - penalties.creativity + bonuses.creativity)
const contentScore = clampScore(baseScores.content - penalties.content + bonuses.content)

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
const breakdown = {
  design: designScore,
  usability: usabilityScore,
  creativity: creativityScore,
  content: contentScore,
}
const metrics = {
  minContrast: desktop.minContrast ?? null,
  typeRatio: desktop.typeRatio ?? null,
  h1Words: desktop.h1Words ?? null,
  h1Chars: desktop.h1Chars ?? null,
  liveThingControls: desktop.liveThingControls ?? 0,
  hasFauxUi: Boolean(desktop.hasFauxUi),
  hasThemeToggle: Boolean(desktop.hasThemeToggle),
  realPhotoCount: desktop.realPhotoCount ?? 0,
  cls: perfRes.cls ?? null,
  domNodes: perfRes.domNodes ?? null,
  inventoryCount: consRes.inventoryCount ?? null,
  claimsCount: consRes.claimsCount ?? null,
}
const statePayload = {
  rubricVersion: '2.1.0',
  slug,
  kind,
  round,
  status,
  score,
  baseScores,
  bonuses,
  bonusDetails,
  penalties,
  breakdown,
  metrics,
  failCount: totalFails,
  warnCount: totalWarns,
  findings: allFindings,
  updatedAt: new Date().toISOString(),
}
writeFileSync(stateFile, JSON.stringify(statePayload, null, 2) + '\n')

const report = {
  rubricVersion: '2.1.0',
  gate: status,
  slug,
  kind,
  round,
  score,
  breakdown,
  bonuses,
  penalties,
  metrics,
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

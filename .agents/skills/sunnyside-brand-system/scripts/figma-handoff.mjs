#!/usr/bin/env node
/**
 * figma-handoff — Canonical v2 HTML + Native Replay Figma pipeline.
 *
 *   node scripts/figma-handoff.mjs --slug vesper --root .
 *   node scripts/figma-handoff.mjs --slug vesper --root . --check
 */
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { findTokens } from './lib/tokens.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const script = (name) => join(HERE, name)

const args = process.argv.slice(2)
const one = (name, fallback) => {
  const i = args.indexOf(`--${name}`)
  return i === -1 ? fallback : args[i + 1]
}
const has = (name) => args.includes(`--${name}`)

const slug = one('slug', '')
const root = resolve(one('root', '.'))
const outBase = resolve(one('out', join(root, 'design', 'figma')))
const tokensArg = one('tokens', null)
const check = has('check')

if (!slug) {
  console.error('Usage: node scripts/figma-handoff.mjs --slug <slug> [--root .] [--tokens <path>] [--out <dir>] [--with-replay] [--check] [--no-smoke]')
  process.exit(1)
}

const tokensPath = tokensArg ? resolve(tokensArg) : findTokens(root, slug)
if (!tokensPath || !existsSync(tokensPath)) {
  console.error(`No tokens.json for "${slug}" under ${root} — pass --tokens <path>`)
  process.exit(1)
}

const raw = JSON.parse(readFileSync(tokensPath, 'utf8'))
const meta = raw.meta ?? raw.$meta ?? {}
const name = raw.name ?? meta.name ?? slug.charAt(0).toUpperCase() + slug.slice(1)
const sheetOut = join(root, 'public', 'brand', slug, `${slug}-figma.html`)
const manifestOut = join(outBase, `${slug}.manifest.json`)
const replayOut = join(outBase, `${slug}-replay`)

function run(label, file, argv) {
  console.log(`\n  ── ${label}`)
  const out = execFileSync(process.execPath, [script(file), ...argv], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  process.stdout.write(out)
}

function runTolerant(label, file, argv) {
  console.log(`\n  ── ${label}`)
  const res = spawnSync(process.execPath, [script(file), ...argv], { encoding: 'utf8' })
  if (res.stdout) process.stdout.write(res.stdout)
  if (res.stderr) process.stdout.write(res.stderr)
  return res.status === 0
}

console.log(`  ${name} · Canonical Figma Handoff${check ? ' (dry run)' : ''}`)

if (!has('skip-sheet')) {
  const argv = ['--slug', slug, '--root', root, '--tokens', tokensPath, '--out', sheetOut]
  if (check) argv.push('--check')
  run('1/3  HTML sheet + embedded replay plugin', 'figma-html.mjs', argv)
}

let hasSeed = false
if (has('with-replay')) {
  if (check) {
    run('2/3  replay plugin (dry run)', 'figma-replay.mjs', ['--slug', slug, '--brand', name, '--root', root, '--out', replayOut, '--check'])
  } else {
    hasSeed = runTolerant('2/3  extract manifest', 'figma-manifest.mjs', ['--html', sheetOut, '--out', manifestOut])
    const argv = ['--slug', slug, '--brand', name, '--root', root, '--out', replayOut]
    if (hasSeed) argv.push('--manifest', manifestOut)
    run('2/3  replay plugin', 'figma-replay.mjs', argv)
  }
}

if (!check && !has('no-smoke') && has('with-replay')) {
  const argv = [join(replayOut, 'code.js')]
  if (hasSeed) argv.push('--manifest', manifestOut)
  run('3/3  replay smoke', 'figma-replay-smoke.mjs', argv)
  if (hasSeed) {
    run('3/3  parity gate', 'figma-parity.mjs', ['--manifest', manifestOut, '--plugin', join(replayOut, 'code.js'), '--out', join(outBase, `${slug}.parity.json`)])
  }
}

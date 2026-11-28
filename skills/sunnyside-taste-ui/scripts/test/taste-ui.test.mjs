import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { lintCopyFile } from '../copy-lint.mjs'
import { verifyMasterRecord } from '../consistency.mjs'
import { detectStack, readBrandKit } from '../lib/tokens.mjs'
import { lintSourceFiles } from '../lint.mjs'
import { searchRef } from '../search-ref.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const scriptsDir = resolve(here, '..')
const repoRoot = resolve(here, '../../../..')

test('detectStack detects nextjs in sunnyside repo without assuming', () => {
  assert.equal(detectStack(repoRoot), 'nextjs')
})

test('readBrandKit ingests v7.0 sunnyside tokens', () => {
  const kit = readBrandKit(repoRoot, 'sunnyside')
  assert.equal(kit.slug, 'sunnyside')
  assert.ok(kit.primitives.length >= 4)
})

test('lintSourceFiles catches zero-drift hex, transition:all, scale(0), ease-in, hover, and soft button radius', () => {
  const dir = mkdtempSync(join(tmpdir(), 'taste-lint-'))
  try {
    const css = join(dir, 'page.css')
    writeFileSync(
      css,
      `.btn { border-radius: 12px; color: #ff0000; transition: all 400ms ease-in; }\n.box { transform: scale(0); }\n.card:hover { transform: translateY(-2px); }\n`,
    )
    const res = lintSourceFiles([css])
    assert.equal(res.ok, false)
    const rules = new Set(res.findings.map((f) => f.rule))
    assert.ok(rules.has('zero-drift-color'))
    assert.ok(rules.has('no-transition-all'))
    assert.ok(rules.has('no-scale-zero'))
    assert.ok(rules.has('no-ease-in'))
    assert.ok(rules.has('hover-media-query'))
    assert.ok(rules.has('button-radius'))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('lintCopyFile catches stock slop phrases and H1 > 12 words', () => {
  const dir = mkdtempSync(join(tmpdir(), 'taste-copy-'))
  try {
    const html = join(dir, 'index.html')
    writeFileSync(html, '<h1>Elevate your seamless next-gen workflow today in this very fast-paced modern enterprise world</h1>')
    const res = lintCopyFile(html)
    assert.equal(res.ok, false)
    const rules = new Set(res.findings.map((f) => f.rule))
    assert.ok(rules.has('copy-slop-phrase'))
    assert.ok(rules.has('h1-word-cap'))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('searchRef returns explicit fallback status on 0 results', () => {
  const res = searchRef({ query: 'zzzznonexistentxyzzy', domain: 'gsap' })
  assert.equal(res.status, 'fallback')
  assert.equal(res.results.length, 0)
  assert.ok(/falling back/i.test(res.note))
})

test('scaffold-ui --persist writes MASTER.md and skips existing unless --force', () => {
  const dir = mkdtempSync(join(tmpdir(), 'taste-scaffold-'))
  try {
    mkdirSync(join(dir, 'src/features/demo'), { recursive: true })
    writeFileSync(
      join(dir, 'src/features/demo/tokens.json'),
      JSON.stringify({
        meta: { name: 'Demo', slug: 'demo', namespace: '--dm-', polarity: 'light' },
        primitives: [
          { name: 'ground', value: '#F5F3EE' },
          { name: 'plate', value: '#FFFFFF' },
          { name: 'ink', value: '#141413' },
          { name: 'accent', value: '#D84B2A' },
        ],
        type: [
          { name: 'font-display', family: 'Gloock', value: "'Gloock', serif" },
          { name: 'font-reading', family: 'IBM Plex Sans', value: "'IBM Plex Sans', sans-serif" },
          { name: 'font-mono', family: 'IBM Plex Mono', value: "'IBM Plex Mono', monospace" },
        ],
      }),
    )
    execFileSync(process.execPath, [join(scriptsDir, 'scaffold-ui.mjs'), '--slug', 'demo', '--root', dir, '--persist', '--idea', 'First idea'])
    const master = join(dir, 'design-system/demo/MASTER.md')
    assert.ok(existsSync(master))
    assert.ok(readFileSync(master, 'utf8').includes('First idea'))

    // Without --force: should skip
    execFileSync(process.execPath, [join(scriptsDir, 'scaffold-ui.mjs'), '--slug', 'demo', '--root', dir, '--persist', '--idea', 'Second idea'])
    assert.ok(readFileSync(master, 'utf8').includes('First idea'))

    // With --force: should overwrite
    execFileSync(process.execPath, [join(scriptsDir, 'scaffold-ui.mjs'), '--slug', 'demo', '--root', dir, '--persist', '--force', '--idea', 'Second idea'])
    assert.ok(readFileSync(master, 'utf8').includes('Second idea'))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('gate.mjs --self-test exits 0', () => {
  const out = execFileSync(process.execPath, [join(scriptsDir, 'gate.mjs'), '--self-test'], { encoding: 'utf8' })
  assert.ok(/Self-test:\s*7\/7/.test(out))
})

test('verifyMasterRecord fails MASTER.md with 4-item inventory (inventory-count-8-12)', () => {
  const dir = mkdtempSync(join(tmpdir(), 'taste-cons-'))
  try {
    const master = join(dir, 'MASTER.md')
    writeFileSync(
      master,
      `# Demo MASTER\n\n## Idea Sentence\nOn this page, demo becomes tactile.\n\n## Subject Inventory (8–12 items)\n1. Mark\n2. Palette\n3. Specimen\n4. Note\n\n## Claims With Proof\n| Section | Claim | Proof |\n|---|---|---|\n| Hero | Fast | Verified |\n`,
    )
    const res = verifyMasterRecord(master)
    assert.equal(res.ok, false)
    assert.equal(res.inventoryCount, 4)
    assert.ok(res.findings.some((f) => f.rule === 'inventory-count-8-12' && f.severity === 'FAIL'))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

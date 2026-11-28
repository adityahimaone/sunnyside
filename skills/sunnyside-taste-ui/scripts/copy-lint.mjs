#!/usr/bin/env node
/**
 * copy-lint.mjs — Copy Deck, Headline Arithmetic & Anti-Slop Linter
 *
 * Usage:
 *   node scripts/copy-lint.mjs <file> [--kind software|hardware|studio|place|editorial] [--json]
 */
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const args = process.argv.slice(2)
const has = (n) => args.includes(`--${n}`)
const flag = (n, fb) => {
  const i = args.indexOf(`--${n}`)
  return i === -1 ? fb : args[i + 1]
}

const isMain = Boolean(process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname))

if (isMain && (has('help') || !args.length)) {
  console.log(`
Sunnyside Taste UI Copy Linter
Usage:
  node scripts/copy-lint.mjs <file> [--kind software|hardware|studio|place|editorial] [--json]
Checks headline arithmetic, AI-slop/stock phrases, vague CTAs, and unverified proof claims.
`)
  process.exit(0)
}

const SLOP_PHRASES = [
  'elevate your',
  'seamless',
  'unleash',
  'empower',
  'next-gen',
  'game-changer',
  'game changer',
  'in today\'s fast-paced',
  'revolutionary',
  'supercharge',
  'unlock the power',
  'reimagining',
  'built for modern teams',
  'lorem ipsum',
  'acme corp',
  'john doe',
  'jane doe',
]

const VAGUE_CTAS = new Set(['learn more', 'click here', 'submit', 'read more', 'get started'])

function stripTags(s) {
  return s
    .replace(/<[^>]+>/g, ' ')
    .replace(/\{[^}]+\}/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function lintCopyFile(filePath) {
  const raw = readFileSync(filePath, 'utf8')
  const findings = []

  // Remove frontmatter / style / script blocks for prose scan
  const body = raw
    .replace(/^---[\s\S]*?---/, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
  const plain = stripTags(body)
  const lower = plain.toLowerCase()

  for (const phrase of SLOP_PHRASES) {
    if (lower.includes(phrase)) {
      findings.push({ severity: 'FAIL', rule: 'copy-slop-phrase', detail: `Stock AI phrase detected: "${phrase}"` })
    }
  }

  // Extract H1 (HTML/Astro/JSX or Markdown # )
  const h1Html = [...body.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => stripTags(m[1]))
  const h1Md = !h1Html.length ? [...body.matchAll(/^#\s+(.+)$/gm)].map((m) => m[1].trim()) : []
  const h1s = [...h1Html, ...h1Md].filter(Boolean)

  if (!h1s.length) {
    findings.push({ severity: 'WARN', rule: 'missing-h1', detail: 'No static H1 text found to measure headline arithmetic' })
  } else {
    for (const h1 of h1s) {
      const words = h1.split(/\s+/).filter(Boolean).length
      if (words > 12) {
        findings.push({ severity: 'FAIL', rule: 'h1-word-cap', detail: `H1 has ${words} words (max 12; median target ~5): "${h1}"` })
      } else if (h1.length > 56) {
        findings.push({ severity: 'FAIL', rule: 'h1-char-cap', detail: `H1 is ${h1.length} chars (max 56, ~32 safe): "${h1}"` })
      } else if (h1.length > 42) {
        findings.push({ severity: 'WARN', rule: 'h1-char-target', detail: `H1 is ${h1.length} chars (target ~32 chars safe): "${h1}"` })
      }
    }
  }

  // Vague CTAs
  for (const m of body.matchAll(/<(?:a|button)[^>]*>([\s\S]*?)<\/(?:a|button)>/gi)) {
    const label = stripTags(m[1]).replace(/[→↗↓↑]/g, '').trim().toLowerCase()
    if (VAGUE_CTAS.has(label)) {
      findings.push({ severity: 'WARN', rule: 'vague-cta', detail: `Vague CTA "${label}" — use verb + domain object` })
    }
  }

  // Unverified generic proof
  if (/trusted by \d[\d,+]*\s+(?:companies|teams|users)|★{4,5}/i.test(plain) && !/data-verified/.test(body)) {
    findings.push({ severity: 'FAIL', rule: 'unverified-proof', detail: 'Generic social proof ("Trusted by X+" or star ratings) banned unless real & data-verified' })
  }

  const failCount = findings.filter((f) => f.severity === 'FAIL').length
  const warnCount = findings.filter((f) => f.severity === 'WARN').length
  return { ok: failCount === 0, file: filePath, h1: h1s[0] || null, failCount, warnCount, findings }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const target = args.find((a) => !a.startsWith('--'))
  if (!target || !existsSync(resolve(target))) {
    console.error('copy-lint.mjs: target file not found')
    process.exit(1)
  }
  const res = lintCopyFile(resolve(target))
  if (has('json')) {
    console.log(JSON.stringify(res, null, 2))
  } else {
    console.log(`\n  copy-lint.mjs — ${res.file} · ${res.failCount} FAIL · ${res.warnCount} WARN`)
    if (res.h1) console.log(`  H1 (${res.h1.length} chars): "${res.h1}"`)
    for (const f of res.findings) console.log(`  ${f.severity.padEnd(4)}  ${f.rule.padEnd(18)}  ${f.detail}`)
    console.log()
  }
  process.exit(res.ok ? 0 : 1)
}

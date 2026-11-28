#!/usr/bin/env node
/**
 * scaffold-ui.mjs — v2.0 Brand-Aware Scaffolder & Design Record Persister
 *
 * Reads tokens.json (via lib/tokens.mjs), auto-detects stack, optionally persists
 * design-system/<slug>/MASTER.md (skip-if-exists unless --force), and scaffolds
 * zero-drift Astro, Next.js TSX, or standalone HTML landing starters.
 *
 * Usage:
 *   node scripts/scaffold-ui.mjs --slug <slug> [--kind software|hardware|studio|place|editorial]
 *     [--hero product|split|editorial|place] [--variance 6] [--motion 5] [--density 6]
 *     [--idea "..."] [--persist] [--page <name>] [--force] [--out <dir>] [--html] [--infer] [--root .]
 */
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { inferGateDefaults, readBrandKit } from './lib/tokens.mjs'

const args = process.argv.slice(2)
const flag = (n, fb) => {
  const i = args.indexOf(`--${n}`)
  return i === -1 ? fb : args[i + 1]
}
const has = (n) => args.includes(`--${n}`)

if (has('help') || !args.length) {
  console.log(`
Sunnyside Taste UI Scaffolder (v2.0)
Usage:
  node scripts/scaffold-ui.mjs --slug <slug> [--kind <kind>] [--hero <id>] [--variance 1-10] [--motion 1-10] [--density 1-10]
    [--idea "..."] [--persist] [--page <name>] [--force] [--out <dir>] [--html] [--infer] [--root .]
`)
  process.exit(0)
}

const root = resolve(flag('root', '.'))
const slug = flag('slug', '').toLowerCase()
if (!slug) {
  console.error('scaffold-ui: --slug <slug> is required.')
  process.exit(1)
}

const inferred = inferGateDefaults(root, slug)
if (has('infer')) {
  console.log(JSON.stringify(inferred, null, 2))
  process.exit(0)
}

const kit = readBrandKit(root, slug)
const kind = flag('kind', inferred.kind)
const hero = flag('hero', inferred.heroLayout)
const stack = has('html') ? 'html' : flag('stack', inferred.stack)
const variance = Number(flag('variance', String(inferred.dials.variance)))
const motion = Number(flag('motion', String(inferred.dials.motion)))
const density = Number(flag('density', String(inferred.dials.density)))
const idea = flag('idea', `On this page, ${kit.name} becomes ${kit.essence || 'a living proof instrument'}.`)
const ns = kit.namespace

const padBlock = density >= 8 ? '64px' : density <= 3 ? '128px' : '96px'

// Persist MASTER.md (+ optional pages/<page>.md) with skip-if-exists / --force rule
if (has('persist')) {
  const dsDir = join(root, 'design-system', slug)
  const masterPath = join(dsDir, 'MASTER.md')
  await mkdir(dsDir, { recursive: true })
  if (existsSync(masterPath) && !has('force')) {
    console.log(`scaffold-ui: skipped existing ${masterPath} (pass --force to overwrite)`)
  } else {
    const masterMd = `# ${kit.name} — Landing Design Record (v2.0)

- **Slug:** \`${slug}\` · **Kind:** \`${kind}\` · **Hero:** \`${hero}\` · **Stack:** \`${stack}\`
- **Surface Contract:** ${kit.surface} · **Polarity:** ${kit.polarity} · **Namespace:** \`${ns}\`
- **Dials:** \`--variance ${variance}\` · \`--motion ${motion}\` · \`--density ${density}\`
- **Fonts:** Display \`${kit.fonts.display}\` · Reading \`${kit.fonts.reading}\` · Mono \`${kit.fonts.mono}\`

## Idea Sentence
> ${idea}

## Subject Inventory (8–12 items)
1. ${kit.name} primary mark & lockup (\`/brand/${slug}/mark.svg\`)
2. ${kit.primitives.slice(0, 4).map((p) => p.name).join(', ')} token primitives (${kit.primitives.length} total)
3. Surface contract: ${kit.surface} (${kit.polarity} scope)
4. Typography stack: ${kit.fonts.display} / ${kit.fonts.reading} / ${kit.fonts.mono}
5. Hero architecture: ${hero} relation matched to ${kind}
6. Domain-specific live interactive specimen (\`[data-live-thing]\`)
7. Measured contrast ledger (${kit.contrastFails.length} documented fail pair(s))
8. Brand provenance & 6-mark companion cast (\`/brand/${slug}/cast/\`)

## Claims With Proof
| Section | Claim | Proof |
|---|---|---|
| 01 Hero | Core capability stated in <= 2 lines | Interactive \`[data-live-thing]\` in first screen |
| 02 Ledger | Real operational metrics | Tabular spec table (\`tabular-nums\`) |
| 03 Close | Zero-drift brand provenance | Token sheet & close band |

## Copy Deck
- **H1:** ${kit.name} built to specification.
- **Lede:** ${kit.essence || 'Measured tokens, honest contrast, and zero decorative filler.'}
- **Primary CTA:** Open ${kit.name} console
`
    await writeFile(masterPath, masterMd, 'utf8')
    console.log(`scaffold-ui: persisted ${masterPath}`)
  }

  const pageName = flag('page', '')
  if (pageName) {
    const pagesDir = join(dsDir, 'pages')
    const pagePath = join(pagesDir, `${pageName}.md`)
    await mkdir(pagesDir, { recursive: true })
    if (existsSync(pagePath) && !has('force')) {
      console.log(`scaffold-ui: skipped existing ${pagePath} (pass --force to overwrite)`)
    } else {
      await writeFile(pagePath, `# ${kit.name} — Page Override (${pageName})\n\n- **Kind:** ${kind}\n- **Hero:** ${hero}\n- **Dials:** variance=${variance}, motion=${motion}, density=${density}\n`, 'utf8')
      console.log(`scaffold-ui: persisted ${pagePath}`)
    }
  }
}

const outDir = resolve(root, flag('out', join('features', slug, 'landing')))
await mkdir(outDir, { recursive: true })

const zeroDriftCss = `.page {
  background: var(${ns}surface-page);
  color: var(${ns}text-primary);
  min-height: 100vh;
  font-family: var(${ns}font-reading);
}
.wrap {
  width: 100%;
  max-width: 1200px;
  margin-inline: auto;
  padding-inline: clamp(20px, 4vw, 48px);
}
.page :focus-visible {
  outline: 2px solid var(${ns}accent);
  outline-offset: 3px;
}
.hero {
  padding-block: ${padBlock};
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: clamp(24px, 4vw, 56px);
  align-items: center;
}
.headline {
  font-family: var(${ns}font-display);
  font-size: clamp(2.25rem, 5vw, 4.25rem);
  line-height: 0.98;
  letter-spacing: -0.03em;
  max-width: 16ch;
}
.btnPrimary {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 12px 24px;
  background: var(${ns}accent);
  color: var(${ns}surface-page);
  border-radius: var(${ns}radius-sm, 0px);
  font-weight: 600;
  text-decoration: none;
  transition: transform 140ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms cubic-bezier(0.23, 1, 0.32, 1);
}
.btnPrimary:active {
  transform: scale(0.97);
}
@media (hover: hover) and (pointer: fine) {
  .btnPrimary:hover {
    transform: translateY(-1px);
  }
}
@media (max-width: 820px) {
  .hero { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .btnPrimary { transition: background-color 140ms ease; }
  .btnPrimary:active, .btnPrimary:hover { transform: none; }
}
`

if (stack === 'html') {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${kit.name} — Living Interface</title>
  <link rel="stylesheet" href="/brand/${slug}/${slug}-tokens.css" />
  <style>${zeroDriftCss}</style>
</head>
<body class="page">
  <header class="wrap"><a href="#main">${kit.name}</a></header>
  <main id="main" class="wrap">
    <section class="hero">
      <div>
        <h1 class="headline">${kit.name} built to specification.</h1>
        <p>${kit.essence || 'Zero-drift tokens and measured contrast.'}</p>
        <a class="btnPrimary" href="#live">Inspect live stage</a>
      </div>
      <div id="live" data-live-thing data-faux-ui>Interactive ${kit.name} stage</div>
    </section>
  </main>
  <footer class="wrap"><span>${kit.name} · ${kit.surface}</span></footer>
</body>
</html>
`
  await writeFile(join(outDir, 'index.html'), html, 'utf8')
  console.log(`scaffold-ui: written HTML → ${join(outDir, 'index.html')}`)
} else {
  const tsx = `import React from 'react'
import styles from './landing.module.css'

export function ${kit.name.replace(/[^a-zA-Z0-9]/g, '')}Landing() {
  return (
    <div className={styles.page}>
      <main id="main" className={styles.wrap}>
        <section className={styles.hero}>
          <div>
            <h1 className={styles.headline}>${kit.name} built to specification.</h1>
            <p>${kit.essence || 'Zero-drift tokens and measured contrast.'}</p>
            <a className={styles.btnPrimary} href="#live">Inspect live stage</a>
          </div>
          <div id="live" data-live-thing data-faux-ui>Interactive ${kit.name} stage</div>
        </section>
      </main>
      <footer className={styles.wrap}><span>${kit.name} · ${kit.surface}</span></footer>
    </div>
  )
}
`
  await writeFile(join(outDir, 'landing.tsx'), tsx, 'utf8')
  await writeFile(join(outDir, 'landing.module.css'), zeroDriftCss, 'utf8')
  console.log(`scaffold-ui: written React starter → ${join(outDir, 'landing.tsx')}`)
}

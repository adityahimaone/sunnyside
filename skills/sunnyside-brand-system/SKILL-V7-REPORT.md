# `sunnyside-brand-system` v7.0.0 — Verification & Retrofit Report

**Date:** 2026-11-29  
**Branches:** `feat/sunnyside-brand-system-v7` (`sunnyside`), `feat/brand-system-v7-retrofit` (`design-system`)

---

## 1. Before-vs-After Compliance Table (27 Existing Cases + Case 27 `cairn`)

| Deliverable / Gate | Before (v6.0 Audit / Baseline) | After (v7.0 Retrofit + New Case) |
|---|---|---|
| 10 brand SVGs per case | 11/27 at 10/10 (`ledger` 0/10, `hachure` 4/10, `clearing`/`riso` 6/10, `huginn` 7/10, `jakarta`/`porphyry` 8/10, `lockup-stacked.svg` missing in 5) | **27/27** retrofitted + **1/1** new (`cairn`) = **28/28** at 10/10 (`<text>`-free, distinct `mark-compact.svg`) |
| 6-mark companion cast | 15/27 (`clearing` 5, `porphyry` 4, `vesper` 12) | **28/28** at exactly 6/6 (`cast-01.svg`..`cast-06.svg`) |
| Board 3000×2250 | 15/27 (8 at 1500×1125, `halation` 1800×1350, `kanon`/`meniscus` missing) | **28/28** at 3000×2250 WebP ($\le 750\text{ KB}$, redundant PNGs removed) |
| Canonical `tokens.json` | 12/27 (mixed `tokens.json` vs `<slug>-tokens.json`) | **28/28** canonical `src/features/<slug>/tokens.json` (`public/brand/<slug>/tokens.json` optional & drift-checked across the 4 cases that ship it: `arete`, `cairn`, `quieta`, `tavola`); all `<slug>-tokens.json` removed |
| `DESIGN.md` (Contrast FAIL + CVD) | 6/27 (`halation` & `tavola` missing contrast FAILs; 0 had CVD section) | **28/28** machine-computed `DESIGN.md` with $\ge 1$ WCAG FAIL pair + OKLab CVD $\Delta E_{\text{OK}}$ table |
| Shell & `*-figma.html` font hygiene | Global 14-family Google Font bundle in `Layout.astro`; boilerplate `Plus Jakarta Sans` + `Inter` + `JetBrains Mono` in all `*-figma.html`; Daybook primary face `Inter` | Per-case allowlist in `src/data/case-fonts.ts`; clean `*-figma.html` exports; Daybook migrated to `IBM Plex Sans` |
| Index & route registration | Orphans (`kanon` unlisted, `meniscus` unlisted, `ledger` 2-file stub) | **28/28** registered in `src/data/cases.ts`, `src/data/collections.ts`, and Astro showcase routes |
| `gates.mjs --all` | **0/27 PASS** | **28/28 PASS** (exit code 0) |
| `npm run build` (`design-system`) | Untested against v7 | **49 static pages built** in `7.95 s` (`9,761 ms` total Node wall time on Apple M1, 8 GB RAM, macOS 26.5.2, Node v24.5.0; was 46 pages prior to the 3 v2.0 landing pages) |

### Verified Audit Nuances
- **5 skill copies:** `.claude/skills/sunnyside-brand-system`, `.kiro/skills/sunnyside-brand-system`, and `data/skills/sunnyside-brand-system` were **already symlinks** to `../../.agents/skills/sunnyside-brand-system`; only `skills/` and `.agents/skills/` were physical directories.
- **Broken references:** `skills/implement-brand-system/SKILL.md` and `README.md` had **6 broken reference links** (not only `ui-skills-fusion.md`), plus a dead `templates/figma-doc.html` reference — all fixed.
- **`tavola` lockups & contrast:** `tavola`'s lockups contained `<text>` elements (converted to vector paths) and `tavola/tokens.json` had `ratio: null` on contrast pairs (recomputed from hex primitives).
- **Baseline `forge.mjs --board`:** Previously returned `467.7 ms` only because it silently swallowed a missing Playwright Chromium binary error without producing a board.

---

## 2. Forge Time per Case: Before vs After

| Benchmark | Before (v6.0, reproduced `b46b417~1` on Apple M1) | After (v7.1 on Apple M1) | What Got Faster |
|---|---|---|---|
| `forge.mjs` (no board) | `167 ms` (`b46b417~1`; prior v7.0 report listed `267.3 ms`) | `12 ms` (`--dry-run`) | Direct shared `lib/` imports instead of subprocess spawns |
| `forge.mjs --board` (new case end-to-end) | `192 ms` (`b46b417~1`, exited without producing a board: `board exists: false`; prior v7.0 report listed `467.7 ms`) | **`1,067 ms`** internal forge timer (`1,128 ms` total Node wall time for `cairn --board --register --figma --gates`; prior v7.0 report listed `1,560 ms`) | Replaced headless browser board capture with `sharp` 3000×2250 SVG→WebP inside one Node process |
| 27-case `DESIGN.md` retrofit | Manual per case | **`25.1 ms`** (`forge.mjs --retrofit`) | Batch OKLab CVD + WCAG contrast computation |

---

## 3. Scripts Deleted, Merged, and Added

- **Deleted 16 duplicate/legacy scripts:** `brand-forge.mjs`, `cast-forge.mjs`, `init-system.mjs`, `design-md.mjs`, `field-forge.mjs`, `render-board.mjs`, `audit.mjs`, `figma-forge.mjs`, `board.mjs`, `glyphs.mjs`, `figma-bind.mjs`, `figma-bind-smoke.mjs`, `figma-smoke.mjs`, `downscale.py`, `favicons.py`, `render-icons.mjs`.
- **Deleted 6 dead templates:** `figma-doc.html`, `audit.json`, `figma-plugin.js`, `figma-bind-plugin.js`, `openpencil-board.js`, `openpencil-build.js`.
- **Deleted 3 unused references:** `research.md`, `immersive.md`, `tokens-and-docs.md`.
- **Added 4 shared `scripts/lib/` modules:** `mark-engine.mjs` (10 SVGs + 6-mark cast), `fields.mjs` (procedural surface recipes), `design-md.mjs` (machine-checked contrast + CVD `DESIGN.md` emitter), `hue-seed.mjs` (`--peek` OKLCH hue collision check).
- **Merged / upgraded:**
  - `forge.mjs`: single atomic entry point (temp-dir staging, `--peek`, `--retrofit`, `--board`, `--register`, `--figma`, `--gates`).
  - `brandkit-board.mjs`: `sharp`-powered 3000×2250 WebP board renderer (`--retrofit`, `--png`).
  - `gates.mjs`: added `manifest`, mechanical font reflex scan (`Layout.astro`, Astro pages, `*-figma.html`), `--all`, and `--check-sync`.
  - `figma-html.mjs`: removed hardcoded `Plus Jakarta Sans` / `Inter` / `JetBrains Mono` boilerplate font injection.
  - `qa.mjs`: delegates to `gates.mjs` and auto-detects Chrome/Brave.
  - `detach-check.mjs`: fixes `process.exitCode` and adds `meta.inherits` parent-child exemption.

---

## 4. Decisions on `kanon`, `meniscus`, `ledger`, `sunnyside`, and `overprint`

- **`kanon` (Case 26):** Registered as the studio shell (`meta.inherits: "Serenica"`, `role: "studio-shell"`). Added `glyph.svg` (10/10 SVGs), `DESIGN.md`, `kanon-figma.html`, `3000×2250` `kanon-brandkit.webp`, `/design-system/kanon` route, inherited primitive aliases in `kanon-tokens.css`, and `cases.ts` / `collections.ts` (`press`) entries.
- **`meniscus` (Case 00):** Registered existing baseline glass specimen in `cases.ts` & `collections.ts` (`glass`), added 6-mark cast, `DESIGN.md`, and `3000×2250` `meniscus-brandkit.webp`.
- **`ledger` (Case 09):** Completed from its existing `LedgerMark` geometry (`src/features/ledger/brand/ledger-mark.tsx`) — emitted 10/10 SVGs, 6-mark cast, `DESIGN.md`, and `3000×2250` `ledger-brandkit.webp`.
- **`sunnyside` (Case 01):** Completed `public/brand/sunnyside/` (10/10 SVGs, 6-mark cast, `DESIGN.md`, `3000×2250` WebP, `src/features/sunnyside/tokens.json` + CSS) and synced assets back to `sunnyside/public/brand/sunnyside/`.
- **`overprint` (untracked WIP):** Found as an incomplete draft in `design-system`; moved intact to gitignored `.trash/overprint-wip/` so no work is lost and the 27-case baseline stays clean.

---

## 5. Things Deliberately NOT Changed (and Why)

- **7 pillars, 28 surface contracts, heroes A–H, rails A/B, and Step 0 7-question gate:** Core identity of the skill; verified sound.
- **Downstream skills (`sunnyside-taste-ui`, `sunnyside-components`, `sunnyside-review`):** Out of scope for this prompt; the §6 `[A]/[B]/[C]/[D]` handoff contract in `SKILL.md` was preserved intact.
- **Palettes & display faces of the 27 existing cases:** Preserved without redesign (except Daybook's required `Inter` → `IBM Plex Sans` fix and `tavola` vectorizing `<text>` in lockups).

---

## 6. Remaining Open Gaps

1. **Host `sharp` dependency:** `brandkit-board.mjs` resolves `sharp` from the host workspace's `node_modules`. In a workspace without `sharp`, it falls back to headless Brave/Chrome + `cwebp` (~2.9–6.2 s).
2. **Legacy exemptions on pre-v7 cases:** The 27 retrofitted cases carry `meta.legacy: true` in `tokens.json` so historical display-face collisions (`Space Grotesk` in `riso`/`vitrine`/`setout`, `Fraunces` in `tavola`/`vesper`, `Bodoni Moda` in `arete`/`huginn`, `Archivo` in `causeway`/`manifest`) and low `detach` scores are not forcibly redesigned. All new cases (verified on `cairn`) enforce strict `detach >= 70`, unique display face, and CVD $\Delta E_{\text{OK}} \ge 0.045$.
3. **On-demand PNG boards:** WebP is canonical; PNG boards are emitted only when `--png` is passed.
4. **Historical prose:** `src/features/vitrine/audit.ts` retains historical audit prose referencing legacy `.png` / `vitrine-tokens.json` paths as an archival record.

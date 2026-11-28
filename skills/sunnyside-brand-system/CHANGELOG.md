# Changelog — `sunnyside-brand-system`

## v7.0.0 (2026-11-29)

### Added
- **Atomic single-pass forge (`scripts/forge.mjs`)**: Stages all outputs in a temporary directory and commits 10/10 SVGs, 6/6 cast marks, procedural fields, `tokens.json`, `<slug>-tokens.css`, machine-computed `DESIGN.md`, 3000×2250 WebP board (`--board`), host registration (`--register`), Figma HTML (`--figma`), and gate verification (`--gates`) in a single run.
- **Shared library modules (`scripts/lib/`)**: Added `mark-engine.mjs`, `fields.mjs`, `design-md.mjs`, and `hue-seed.mjs` alongside `tokens.mjs` and `cvd.mjs`.
- **Manifest & mechanical reflex gates (`scripts/gates.mjs`)**:
  - `manifest` gate enforces 10/10 SVGs, 6/6 cast marks, 3000×2250 WebP board ($\le 750\text{ KB}$), `DESIGN.md` contrast FAIL + CVD section, `cases.ts` + page registration, and 3.5 MB per-case size budget.
  - `reflex` gate scans `Layout.astro`, Astro case pages, and `*-figma.html` for banned display fonts (`Inter`, `Roboto`, `Arial`, etc.) and leaked boilerplate Google Fonts.
  - Added `--all` (repo-wide gate sweep) and `--check-sync` (skill mirror parity check).
- **`--retrofit` mode**: Added `forge.mjs --retrofit` and `brandkit-board.mjs --retrofit` to bring existing cases up to v7.0 standards without redesigning palettes or display faces.

### Changed
- **Canonical WebP boards**: `brandkit-board.mjs` now renders 3000×2250 WebP via `sharp` (falling back to Chromium/Brave + `cwebp`) in <700 ms; PNG boards are emitted only on `--png`.
- **Figma HTML (`scripts/figma-html.mjs`)**: Removed hardcoded `Plus Jakarta Sans` / `Inter` / `JetBrains Mono` boilerplate Google Font injection; loads only each case's own fonts.
- **Script consolidation**: Removed 16 legacy/duplicate scripts (`brand-forge.mjs`, `cast-forge.mjs`, `init-system.mjs`, `design-md.mjs`, `field-forge.mjs`, `render-board.mjs`, `audit.mjs`, `figma-forge.mjs`, `board.mjs`, `glyphs.mjs`, `figma-bind.mjs`, `figma-bind-smoke.mjs`, `figma-smoke.mjs`, `downscale.py`, `favicons.py`, `render-icons.mjs`), 6 dead templates, and 3 unused references.
- **Impact on existing cases**: All 27 existing cases in `adityahimaone/design-system` were retrofitted to 10/10 SVGs, 6/6 cast marks, machine-checked `DESIGN.md`, canonical `tokens.json`, 3000×2250 WebP boards, per-case Google Font allowlists (`src/data/case-fonts.ts`), and clean `*-figma.html` exports while preserving shipped palettes and display faces (`meta.legacy: true`, with Daybook's `Inter` replaced by `IBM Plex Sans`).

## v6.0.0
- Introduced `forge.mjs`, `gates.mjs`, CVD OKLab safety gate, and multi-effect surface recipes.

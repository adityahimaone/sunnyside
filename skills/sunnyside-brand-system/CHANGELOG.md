# Changelog — `sunnyside-brand-system`

## v7.1.0 (2026-11-29)

### Added
- **26-case `.brand.json` backfill & `spec.overrides`:** Added declarative `.brand.json` specs for all 26 retrofitted/legacy cases in `design-system/brand/` (`28/28` total), with honest `spec.overrides` support in `scripts/forge.mjs` so hand-tuned SVGs, multi-layer CSS, legacy token schemas, and editorial `DESIGN.md` prose reproduce byte-identically in temp-directory round-trip tests.
- **Doc-consistency gate (`scripts/gates.mjs --check-docs`):** Fails if `SKILL.md`, `references/`, `templates/`, or `examples/` cite non-existent `scripts/`/`references/`/`templates/`/`data/` files or stale `1500 × 1125` / deleted-script names; wired into `.github/workflows/skill-check.yml`.

### Fixed
- **Stale v6.0 documentation references:** Removed deleted script citations (`field-forge.mjs`, `brand-forge.mjs`, `cast-forge.mjs`, `figma-forge.mjs`, `figma-bind.mjs`, `render-board.mjs`, `audit.mjs`, `references/research.md`, `references/immersive.md`) and `1500 × 1125` / `.png` board claims from `SKILL.md`, `README.md`, `templates/`, `examples/`, and `references/`.
- **Report accuracy:** Corrected `SKILL-V7-REPORT.md` to state the exact `tokens.json` rule (`src/features/<slug>/tokens.json` canonical across `28/28`, optional drift-checked `public/brand/<slug>/tokens.json` in `4/28`) and re-measured Apple M1 timings.

### Why & Impact (29 Nov 2026 Audit)
- **Why:** The 29 Nov 2026 audit verified 28/28 gates passing, but flagged 26 missing `.brand.json` specs, stale `field-forge.mjs` / `1500 × 1125` PNG text in `SKILL.md`, imprecise `tokens.json` sync wording, and unverified timing claims.
- **Impact on existing cases:** Zero visual or deliverable drift on the 28 shipped cases; all 28 now have declarative `brand/<slug>.brand.json` specs that round-trip byte-identically (`0` diffs) in temp regeneration tests.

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

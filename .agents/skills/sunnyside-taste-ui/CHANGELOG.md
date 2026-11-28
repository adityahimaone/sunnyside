# Changelog — `sunnyside-taste-ui`

## v2.0.0 (2026-11-29)

### Added
- **Browser QA & Finish Gate (`scripts/`):** Added `lib/cdp.mjs`, `lib/tokens.mjs`, `inspect.mjs`, `lint.mjs`, `copy-lint.mjs`, `perf.mjs`, `shoot.mjs`, `consistency.mjs`, and `gate.mjs` (with `--self-test` and 14-pass Awwwards-weighted scoring capped at 3 rounds).
- **Curated Data & Reference Suite:** Added `data/{hero-layouts,gsap-presets,ux-guidelines,stacks}.json`, `search-ref.mjs` (with explicit 0-results fallback), `icons.mjs`, `photos.mjs`, `effects.mjs`, and `moments.mjs`.
- **References:** Added `taste-rules.md`, `motion.md`, `product-flows.md`, `qa-and-critique.md`, and `delivery.md`; updated `faux-ui-stages.md` (zero-drift CSS) and `macrostructures.md` (11 hero layouts + design dials).
- **Scaffolder v2.0 (`scripts/scaffold-ui.mjs`):** Added framework auto-detection (`detectStack`), `--infer`, `--variance/--motion/--density` dials, and `design-system/<slug>/MASTER.md` persistence with skip-if-exists / `--force`.

### Changed
- **Turn-1 Gate:** Replaced blind 4-question interrogation with 1-line brand-kit inference (`--infer`) and stack auto-detection, saving a round-trip on standard builds.
- **Impact on v1.0 pages:** Existing v1.0 pages (such as `/landing-page/gloaming`) remain intact and can now be audited directly with `lint.mjs`, `inspect.mjs`, and `gate.mjs` before any targeted fixes.

## v1.0.0
- Initial release with `SKILL.md`, `faux-ui-stages.md`, `macrostructures.md`, and `scaffold-ui.mjs`.

# Changelog — `sunnyside-taste-ui`

## v2.1.0 (2026-11-29)

### Added
- **Auditable Positive-Bonus Scoring (`scripts/gate.mjs`, `scripts/inspect.mjs`):** Added 11 measured bonus criteria across Design, Usability, Creativity, and Content (clamped at `10.0`, while keeping all v2.0 failure penalties and the `<= 6.9` fail cap unchanged) and persisted `rubricVersion: "2.1.0"`, `baseScores`, `bonuses`, `bonusDetails`, `penalties`, `breakdown`, `metrics`, and `findings` in `.taste-ui/gate-<slug>.json`.
- **Inventory Count Gate (`scripts/consistency.mjs`, `scripts/scaffold-ui.mjs`):** Added `inventory-count-8-12` check failing `MASTER.md` files outside 8–12 items, and updated `scaffold-ui.mjs --persist` to emit 8 kit-derived items.
- **Worked Examples:** Added verified case examples (`ledger`, `causeway`, `daybook`, `gloaming`) to all 5 reference guides and documented the v2.1 scoring rubric in `references/qa-and-critique.md`.

### Why & Impact (29 Nov 2026 Audit)
- **Why:** The 29 Nov 2026 audit flagged 4-item `MASTER.md` inventories, a fixed `9.53` scoring ceiling with non-auditable gate JSON, compressed references without worked examples, unverified speed claims, and an open `Geist Sans` font WARN on `ledger`.
- **Impact on existing pages:** `ledger`, `causeway`, and `daybook` look/feel remain unchanged (with `Geist Sans`/`Geist Mono` now self-hosted on `ledger` to close the font WARN); all 3 pass with `0 FAIL · 0 WARN` and differentiated `gate.mjs` scores (`10.00`, `9.90`, `9.94`).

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

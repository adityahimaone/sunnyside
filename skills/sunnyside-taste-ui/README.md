# sunnyside-taste-ui (v2.0.0)

**Post-Brand Landing Pages, Web Apps, Motion Craft & Measured Browser QA**

`sunnyside-taste-ui` ingests an approved v7.0 Sunnyside brand kit (`tokens.json`, `<slug>-tokens.css`, `DESIGN.md`, `public/brand/<slug>/`) and ships production interfaces verified by a zero-dependency Node 22 + CDP browser QA suite.

## What's New in v2.0.0

1. **Measured Browser QA Suite (`scripts/`)**: `inspect.mjs` (1440/1024/768/390/375 + 844×390 landscape, light+dark contrast, 200% zoom, reduced motion), `lint.mjs` (zero-drift + Emil 11-row motion checklist + soft-button-radius ban), `copy-lint.mjs`, `perf.mjs`, `shoot.mjs`, `consistency.mjs`, and `gate.mjs` (max 3 rounds, 14-pass Awwwards-weighted score).
2. **Art Direction & Copy Discipline (`references/taste-rules.md`)**: Subject inventory, `"On this page, X becomes Y"` + Competitor Test, claims-with-proof, pre-markup copy deck, One Live Thing (`[data-live-thing]`), Fullness, Adapted Imagery Floor, and Numeric Craft Laws.
3. **Motion & Interaction Craft (`references/motion.md`)**: Frequency/purpose framework, custom curves, `< 300ms` UI cap, `clip-path: inset()` patterns, `@starting-style`, origin-aware popovers, spring/gesture rules, and tiered `prefers-reduced-motion`.
4. **Layout, Dials & Design Records**: 11 hero layouts (`data/hero-layouts.json`), 17 motion presets (`data/gsap-presets.json`), `--variance / --motion / --density` dials, auto stack detection, and persisted `design-system/<slug>/MASTER.md`.
5. **Asset & Reference Helpers**: `search-ref.mjs`, `icons.mjs`, `photos.mjs`, `effects.mjs`, `moments.mjs`.

## Quick Start

```bash
node skills/sunnyside-taste-ui/scripts/scaffold-ui.mjs --slug ledger --root . --infer
node skills/sunnyside-taste-ui/scripts/gate.mjs dist/landing-page/ledger/index.html --slug ledger --kind software --source src/pages/landing-page/ledger.astro,src/features/ledger/ledger-landing.css --brand-root . --root dist --record design-system/ledger/MASTER.md
```

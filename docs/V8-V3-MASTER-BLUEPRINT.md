# Sunnyside v8.0 & Taste UI v3.0 — Master Implementation Blueprint

> **Purpose:** Prioritized, end-to-end engineering roadmap to upgrade `sunnyside-brand-system` (`v7.1 → v8.0`), `sunnyside-taste-ui` (`v2.1 → v3.0`), `sunnyside-components`, and `sunnyside-review` from "good AI craft that passes mechanical checks" to **museum-grade studio tooling**.
> **Governance:** Locked by ADRs [`0004`](./adr/0004-two-tier-forge-and-foundry-type.md), [`0005`](./adr/0005-three-layer-physics-token-compiler.md), [`0006`](./adr/0006-two-tier-taste-gate-and-structural-detach.md), [`0007`](./adr/0007-native-css-first-and-micro-runtime.md), [`0008`](./adr/0008-hybrid-mark-authorship-and-optical-gates.md), and [`0009`](./adr/0009-kind-aware-floor-and-pixel-contrast.md). Shared vocabulary in [`docs/SKILLS-GLOSSARY.md`](./SKILLS-GLOSSARY.md).
> **Rule:** Execute phases strictly in priority order (`P0 → P1 → P2 → P3`). Never start a new phase until the previous phase's acceptance criteria pass on real cases in `/Users/adityahimawan/Development/design-system`.

---

## P0 · Live Bug Fixes (Trust Restoration)

Fix active defects currently shipping broken assets or false `10/10` passes before adding new capabilities.

| ID | Target File(s) | Defect & Concrete Fix | ADR |
|---|---|---|---|
| **P0.1** | `skills/sunnyside-brand-system/scripts/lib/mark-engine.mjs:256-258` | **`glyph.svg` invisible accent-on-accent:** `emitBrandMarks` paints `c.spark = accent` on a `<rect fill="${accent}"/>` (live bug in `cairn/glyph.svg`). Swap foreground/accent to a verified high-contrast pair (`ink` or `ground` on `accent`, or `accent` on `ink`) and assert contrast `>= 4.5:1`. | [0008](./adr/0008-hybrid-mark-authorship-and-optical-gates.md) |
| **P0.2** | `skills/sunnyside-brand-system/scripts/brandkit-board.mjs:196-244` | **Broken dark-polarity boards:** Hardcoded `pal.ink` background + `#100d0b` scrim renders dark-polarity brands (`cairn`) as `#0C1718` text on `#100d0b`. Branch panel ground/scrim/ink polarity from `tokens.meta.polarity` (and luminance of `ground`). | [0004](./adr/0004-two-tier-forge-and-foundry-type.md) |
| **P0.3** | `skills/sunnyside-brand-system/scripts/lib/fields.mjs:16-21,122,148` | **Broken scrim & CSS gradient stops:** Fix no-op `scrim` (line 122 draws `ground` over `ground`), fix inverted stops in `.heroScrimDirectional` (`96% → 45% → 72%` → monotonic `0% → 45% → 72%`), remove raw `#hex` fallbacks inside `var()` in `*-field.css`, and switch `mixHex` from sRGB to OKLab. | [0005](./adr/0005-three-layer-physics-token-compiler.md) |
| **P0.4** | `skills/sunnyside-taste-ui/scripts/inspect.mjs` | **Broken `oklch()` contrast, dark toggle & photo contrast:** Parse CSS `oklch()`/`oklab()`/`color-mix()` computed colors instead of skipping them; wire `--check-dark` to toggle `[data-theme="night"]` (plus legacy selectors during migration) and assert dark contrast independently; sample actual rendered canvas pixels behind text over photography instead of falling back to `#ffffff`. | [0006](./adr/0006-two-tier-taste-gate-and-structural-detach.md), [0009](./adr/0009-kind-aware-floor-and-pixel-contrast.md) |
| **P0.5** | `skills/sunnyside-taste-ui/scripts/perf.mjs` | **Zero-blind CLS measurement:** Replace single-frame CLS read with a buffered `PerformanceObserver({ type: 'layout-shift', buffered: true })` across initial load + font swap + scroll. | [0006](./adr/0006-two-tier-taste-gate-and-structural-detach.md) |
| **P0.6** | `design-system/src/pages/landing-page/{ledger,causeway,daybook}.astro` | **Dead mobile navigation:** At `<= 640px`, `.lgp-nav` / `.cwp-nav` / `.dbp-nav` set `display: none` with no menu button or drawer. Add accessible mobile nav trigger + drawer and enforce mobile-nav presence in `inspect.mjs`. | [0006](./adr/0006-two-tier-taste-gate-and-structural-detach.md) |

### P0 Acceptance Criteria
- Re-forging `cairn` produces a legible `glyph.svg` (`>= 4.5:1`), legible dark-polarity `cairn-brandkit.webp`, and valid monotonic `cairn-field.css` with zero raw `#hex` fallbacks.
- `inspect.mjs` accurately reports contrast for `oklch()` tokens (`ledger`), toggles dark scope, and samples photo-backed text (`gloaming`, `causeway`).
- `perf.mjs` captures real layout-shift entries via buffered `PerformanceObserver`.
- All verification landing pages expose working keyboard-accessible navigation at `390×844`.

---

## P1 · `sunnyside-brand-system` v8.0 (Museum-Grade Identity & Token Compiler)

Upgrade the brand forge from a 4-var stub + geometric block alphabet into a two-tier foundry & physics compiler.

### P1.1 · Two-Tier Forge (`--draft` vs `--polish`) & Foundry Wordmarks ([ADR-0004](./adr/0004-two-tier-forge-and-foundry-type.md))
- Add `--draft` (fast `<2s`, pure Node) and `--polish` (production, default for final kits) flags to `scripts/forge.mjs`.
- In `--polish`, invoke real foundry glyph outlining (`scripts/extract-wordmark.py` via HarfBuzz/fontTools or `opentype.js` fallback) using the brand's actual `fonts.display` face—banning the `mark-engine.mjs` block A–Z fallback.
- Support optical overshoot, kerning pairs (`AV`, `CA`, `TO`, `WA`, `LT`), ink traps, and an ownable geometric cut derived from the mark's signature angle (replacing the hardcoded `5×5` square dot at `y=19`).
- Upgrade `scripts/brandkit-board.mjs` to render with real WOFF2 webfonts (headless browser path in `--polish`) and **surface-aware layouts** (e.g., sharp `0px` exposed-grid board for *Cardboard & steel* / *Blueprint*, specular frosted panes for *Liquid/Frosted glass*, uncoated press sheet for *Paper & ink*)—eliminating hardcoded `#fff` cards and boilerplate "ARCHITECTURAL LAWS" copy.

### P1.2 · Hybrid Mark Authorship & Optical Gates ([ADR-0008](./adr/0008-hybrid-mark-authorship-and-optical-gates.md))
- Expand `scripts/lib/mark-engine.mjs` to implement all 23 declared mark concepts (fixing the 8 silent `horizon` fallbacks) and emit **4 optical masters** (`16px` compact, `32px` UI, `64px` primary, `hero`) plus `mark-mono.svg` and `lockup-stacked-reverse.svg`.
- Fix lockup alignment to optical baseline alignment (not geometric vertical centering `wmY = 19`).
- Support agent-authored bespoke SVG paths in `spec.overrides.svgs` during `--polish`, validated by new optical checks in `scripts/gates.mjs`:
  - Tile-vs-glyph contrast (`>= 4.5:1`)
  - Minimum negative-space channel width (`>= 8%` of viewBox)
  - Optical weight balance & centroid check
  - **Mandatory Domain Cast gate:** fail if `cast/*.svg` filenames match hardcoded defaults (`arc`, `beam`, `keystone`, `slab`, `spark`, `terrace`) unless explicitly domain-justified in `spec.cast`.

### P1.3 · Full 3-Layer + Physics Token Compiler & Perceptual Math ([ADR-0005](./adr/0005-three-layer-physics-token-compiler.md))
- Upgrade `forge.mjs` (`tokens.json` + `<slug>-tokens.css`) to compile every brand into the complete Token Ledger:
  - **Layer 1 Primitives:** Immutable material colors with OKLCH + binary-searched sRGB gamut-safe hex (fix `hue-seed.mjs` and `figma-html.mjs` hard RGB clamping).
  - **Layer 2 Semantic Roles:** `surface-page`, `surface-plate`, `surface-elevated`, `surface-invert`, `text-primary`, `text-secondary`, `text-muted`, `border-subtle`, `border-strong`, `accent`, `accent-hover`, `on-accent`, `focus-ring`, `selection`, plus `danger`/`success`/`warning` ramps.
  - **Layer 3 Physics (Contract-Mapped):** `radius-xs..pill`, `space-1..8`, fluid `clamp()` display/body type scale, contract-native elevation (`shadow-*` or hard offset or glass specular rim), motion (`dur-fast/base/slow`, `ease-out`, `spring-snappy`), and `icon-stroke` / `icon-cap` grammar.
  - **Universal Polarity Selector:** Emit ONE canonical dark scope `[data-theme="night"]` with perceptual chroma damping and multi-step dark surface elevation (retiring `.dark`, `[data-<slug>="night"]`, `[data-cw-theme="night"]`, `[data-db-theme="night"]`).
- Upgrade `scripts/lib/cvd.mjs` to Brettel/Machado/Viénot LMS cone-projection matrices (replacing OKLab axis-zeroing).
- Unify sRGB linearization cutoff (`0.04045` everywhere) and emit dual **WCAG 2.2 + APCA (`Lc`)** tables in `scripts/lib/design-md.mjs`.
- Fix `scripts/lib/canonical.mjs` and `scripts/figma-html.mjs` to consume the compiled Token Ledger & Surface Contract instead of hardcoded `#FFFFFF` + Tailwind Slate/Rose/Emerald boilerplate.
- Upgrade `forge.mjs` Astro showcase scaffold (`registerCaseInHost`) to respect Step 0's Surface Contract, Rail, and Hero shape instead of emitting an unstyled inline-CSS stub.

### P1 Acceptance Criteria
- `forge.mjs --spec brand/cairn.brand.json --polish --board --figma --gates` passes all static + optical gates in one pass.
- `cairn/wordmark.svg` is outlined from `Cormorant Garamond` (zero block-font fallback), `cairn/cast/` uses 6 highland survey nouns, and `cairn-tokens.css` emits complete Layer 1–3 + Physics tokens with zero missing semantic/radius/motion vars.
- `cairn-figma.html` and `cairn-brandkit.webp` reflect Cairn's dark sea-basalt material contract with zero Tailwind Slate/White leakage.

---

## P2 · `sunnyside-taste-ui` v3.0 (Non-Templated Craft, Native Motion & Honest Gates)

Eliminate the "9.94/10 Clone Syndrome" and elevate interaction, motion, and verification to Awwwards/Apple/Linear studio quality.

### P2.1 · Two-Tier Taste Gate & Structural Detach ([ADR-0006](./adr/0006-two-tier-taste-gate-and-structural-detach.md))
- Refactor `scripts/gate.mjs` into two explicit tiers:
  - **Tier 1 (Automated, max `8.5 / 10`):** Floor compliance, `oklch()` + pixel-sampled contrast, dual `[data-theme="night"]` check, buffered CLS, mobile nav drawer check, **Surface-Contract Realization** (asserts computed DOM styles actually express declared glass blur/rim, grain, radius, or motion physics), and **Cross-Brand Structural Detach** (`scripts/consistency.mjs` fingerprints section order, hero geometry, grid rhythm, and live-widget type against sibling pages and penalizes clones).
  - **Tier 2 (Visual Critique, `8.6 – 10.0 / 10`):** Requires `--critique <report.json>` grounded in multi-viewport `shoot.mjs` screenshots (`1440`, `1024`, `768`, `390`, day + night) scoring typographic hierarchy, photography art direction, pacing, and brand specificity.
- Update `scripts/photos.mjs` to **ban** `/brand/thumbs/*` from counting toward the 4-photo floor or appearing as gallery photography.

### P2.2 · Kind-Aware Floor Profiles ([ADR-0009](./adr/0009-kind-aware-floor-and-pixel-contrast.md))
- Keep universal invariants non-negotiable (zero-drift tokens, zero overflow, `:focus-visible`, contrast, semantic HTML, reduced-motion).
- Introduce kind-aware profiles in `scripts/lint.mjs` and `scripts/inspect.mjs`:
  - `software` / `hardware`: crisp `<= 300ms` transitions, interactive workbench or `stageshow` `Act` as `[data-live-thing]`.
  - `editorial` / `place` / `studio`: allow up to `450ms` ambient transitions and scroll-choreographed visual chapters as `[data-live-thing]` (preventing false penalties on expressive editorial builds like `gloaming`).
- Report dual **APCA (`Lc`) + WCAG 2.2** contrast metrics in `inspect.mjs` with pixel-sampled background luminance behind text over photography.

### P2.3 · Native CSS-First Motion, Micro-Runtime & Real Scaffolding ([ADR-0007](./adr/0007-native-css-first-and-micro-runtime.md))
- Upgrade `scripts/scaffold-ui.mjs` so `--hero`, `--kind`, `--variance`, `--motion`, and `--density` generate **genuinely distinct macrostructures** (not one 50/50 split hero + 3-card + range-slider + table starter), wired to `[data-theme="night"]` and Layer 2/3 Token Ledger variables.
- Ship a **Native CSS-First** motion baseline (`@starting-style` entries, CSS Scroll-Driven Animations `animation-timeline: view()/scroll()`, `linear()` spring easings, `@view-transition`, tiered `prefers-reduced-motion`).
- Ship a tiny zero-dependency composable **Micro-Runtime** (`scripts/moments.mjs` + `scripts/effects.mjs` emitters) providing:
  - Animated `stageshow` `Act` cursor choreography (`Window`/`Terminal`/`Phone`/`Receipt`) with instant user takeover and clean reduced-motion static payoff.
  - `⌘K` command-palette & multi-filter workbench primitives (replacing generic `<input type="range">` calculators).
  - Spring-driven mobile nav drawer & sheet transitions.
- Upgrade `scripts/icons.mjs` to read `tokens.theme.stroke` (e.g., filled/solid icon variants for `constructed` filled-vector brands vs `1.5px`/`2px` hairline variants for `drawn`/instrument brands) and surface the brand's 6-mark `cast/*.svg` as first-class UI assets.

### P2 Acceptance Criteria
- Re-running `gate.mjs` on unmodified `daybook.astro` flags **Surface-Contract violation** (0px flat opaque cards on "Glass & light"), **Thumb-as-Photo violation** (`/brand/thumbs/daybook.webp`), **Structural Detach collision** with `causeway.astro`, and caps automated score `<= 8.5/10`.
- Rebuilding one showcase landing page (e.g., `cairn` or upgraded `daybook` + `ledger`) with v3.0 passes Tier 1 (`8.5/8.5`) with zero clone overlap, native CSS scroll choreography, real `stageshow` Act / workbench, and unlocks `>= 9.3/10` via Tier 2 screenshot critique.

---

## P3 · Seam & Downstream Alignment (`sunnyside-components` & `sunnyside-review`)

Close the remaining gaps so all four skills share one Token Ledger, one directory resolution table, and one quality bar.

| ID | Target File(s) | Concrete Upgrade |
|---|---|---|
| **P3.1** | `skills/sunnyside-components/scripts/anatomy-sheet.mjs` | Fix token discovery to check `src/features/<slug>/tokens.json` first; bind canvas, plate, ink, accent, font stack, `R1`/`R2` concentric radii, and `S1` spacing directly to `tokens.json` (eliminating hardcoded `#090A0F`, `#4FD1C5`, `SF Pro Text`, `R1=20px`). |
| **P3.2** | `skills/sunnyside-components/scripts/kit-gen.mjs` (new) | Add deterministic generator for Mode 1 (`kit`) and Mode 3 (`docs`): emits token-bound 8-state primitives (`Button`, `Field`, `Tabs`, `Dialog/Sheet`, `DataTable`, `Badge`) wired to Layer 2/3 Token Ledger + `[data-theme="night"]`, consumable directly by `sunnyside-taste-ui`. |
| **P3.3** | `skills/sunnyside-review/scripts/check-taste.mjs` | Fix token discovery (`src/features/<slug>/tokens.json`), add `.astro` file scanning, default `--target` to `src/features/<slug>` when `src/` exists, validate `[data-theme="night"]` and Layer 2/3 token usage, and align Floor rules with Kind-Aware profiles (ADR-0009). |
| **P3.4** | `skills/sunnyside-taste-ui` + `skills/sunnyside-brand-system` | Enforce **6-Mark Domain Cast consumption**: showcase routes render the cast in `02 / The Mark`, and `sunnyside-taste-ui` surfaces at least 2–3 domain cast marks purposefully (empty states, section dividers, capability proofs, or specimen headers) so cast generation is never dead work. |

### P3 Acceptance Criteria
- `node skills/sunnyside-components/scripts/anatomy-sheet.mjs --slug cairn --component card --root /Users/adityahimawan/Development/design-system` succeeds and renders Cairn's actual basalt/quartz/verdigris palette and radii.
- `node skills/sunnyside-review/scripts/check-taste.mjs --slug ledger --root /Users/adityahimawan/Development/design-system` scans `.astro` + `.css` files cleanly against `src/features/ledger/tokens.json`.
- End-to-end smoke test (`forge --polish` → `kit-gen` → `scaffold-ui` → `gate` + `check-taste`) passes with zero manual token patching.

---

## Recommended Execution Sequencing (Prompt Plan)

1. **Sprint 1 (P0):** Fix the 6 live trust bugs (`mark-engine`, `brandkit-board`, `fields`, `inspect`, `perf`, mobile nav) and verify on `cairn`, `ledger`, `causeway`, `daybook`.
2. **Sprint 2 (P1):** Ship `sunnyside-brand-system` v8.0 (`--draft`/`--polish`, foundry wordmarks, 23 concepts + 4 optical masters + optical gates, 3-layer + physics token compiler, `[data-theme="night"]`, LMS CVD + APCA, surface-aware boards & Figma). Re-forge `cairn` as the v8.0 reference case.
3. **Sprint 3 (P2):** Ship `sunnyside-taste-ui` v3.0 (Two-Tier `8.5` + critique gate, Structural Detach, Surface-Contract realization, Kind-Aware Floors, native CSS-first + micro-runtime, real `--hero`/`--kind` scaffolding, stroke-aware icons). Build `cairn` landing page + upgrade `daybook` to prove Glass & Light fidelity.
4. **Sprint 4 (P3):** Align `sunnyside-components` (`anatomy-sheet.mjs`, `kit-gen.mjs`) and `sunnyside-review` (`check-taste.mjs` `.astro` + v8 paths), run full cross-repo regression suite, and bump skill versions (`v8.0.0`, `v3.0.0`, `v2.0.0`, `v2.0.0`).

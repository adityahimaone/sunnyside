# ADR-0005: Three-Layer + Physics Token Compiler & Perceptual Color Engine

- **Status:** Accepted
- **Date:** 2026-11-29
- **Scope:** `skills/sunnyside-brand-system` (v8.0), Figma Handoff (`canonical.mjs`, `figma-html.mjs`), downstream `sunnyside-taste-ui` / `sunnyside-components`
- **Related:** ADR-0004 (Two-Tier Forge), ADR-0009 (Kind-Aware Floor & Pixel Contrast), `docs/SKILLS-GLOSSARY.md`

---

## Context

In `sunnyside-brand-system` v7.1.0, token compilation, color math, and Figma handoff suffer from severe structural gaps compared to production design systems (such as the hand-crafted `design-system/src/features/ledger/tokens.json` [504 lines] and `arete/tokens.json` [357 lines]):

1. **Anemic CSS/token output (`scripts/forge.mjs:379-398`):**
   - `forge.mjs` emits only 4 semantic color variables (`surface-page`, `surface-plate`, `text-primary`, `accent`) and 3 font-family variables (`cairn-tokens.css` is 20 lines total).
   - Missing entire foundational layers required by modern UI engineering: semantic interactive state ramps (`hover`, `active`, `selected`, `disabled`, `tint/wash`), border/hairline hierarchy (`subtle`, `default`, `strong`), focus-ring and text-selection tokens, surface elevation/shadow physics, icon stroke/cap/join grammar, motion duration/easing/spring tokens, and fluid `clamp()` type ramps with optical tracking and leading.
2. **Crude dark mode & inconsistent theme selectors (`scripts/forge.mjs:390-397`):**
   - Dual-scope dark mode emits only 3 variables using `[data-${slug}="night"]` and `color-mix(in oklab, var(--darkCanvas) 88%, white)`. There is no dark-mode surface elevation ladder, no perceptual chroma desaturation for accents on dark grounds, and no dark-mode contrast recalculation.
   - Downstream consumers (`sunnyside-taste-ui`) use incompatible selectors (`data-cw-theme`, `data-db-theme`, `data-*-scope`), breaking automated dark-mode auditing.
3. **Inaccurate color science (`scripts/lib/cvd.mjs`, `scripts/lib/hue-seed.mjs`, `scripts/figma-html.mjs`, `scripts/forge.mjs`):**
   - `scripts/lib/cvd.mjs:70-86` simulates Deuteranopia/Protanopia/Tritanopia by zeroing OKLab `a` or `b` axes (`[L, 0, b]`, `[L, a, 0]`) instead of using physiological LMS cone-projection matrices (Machado / Viénot / Brettel), misestimating red-green luminance shifts and confusion lines.
   - `scripts/forge.mjs:44-56` and `scripts/lib/design-md.mjs:13-26` use WCAG 2.1 with the legacy `0.03928` sRGB linearization threshold (mismatching `cvd.mjs:14`'s `0.04045`) and lack polarity-aware **APCA (`Lc`)** perceptual contrast (critical for dark-polarity brands where WCAG 2.1 overstates legibility).
   - `scripts/lib/hue-seed.mjs:21-26` and `scripts/figma-html.mjs:276-283` (`oklchToHex`) hard-clamp out-of-gamut RGB channels (`Math.min(1, Math.max(0, v))`), introducing hue shifts on saturated ramps.
4. **Tailwind Slate/White boilerplate leaks in Figma handoff (`scripts/lib/canonical.mjs:157-182`, `scripts/figma-html.mjs:706-726`):**
   - Both files hardcode `#FFFFFF` ground, Tailwind Slate/Rose/Emerald semantic hexes (`#111827`, `#64748B`, `#94A3B8`, `#E2E8F0`, `#E11D48`, `#18B368`), and generic shadows (`rgba(16,24,40,0.08)`), erasing the brand's actual surface contract, polarity, radius physics, and type scale on Figma import.
5. **Broken sRGB field blending & CSS gradient syntax (`scripts/lib/fields.mjs:16-21, 122, 148`):**
   - `mixHex` interpolates in raw sRGB instead of OKLab; `scrim` paints `ground` over `ground` (line `122`); and `.heroScrimDirectional` (line `148`) has inverted gradient stops (`96%` before `45%` before `72%`).

---

## Decision

Upgrade `forge.mjs` into a **Three-Layer + Physics Token Compiler** backed by a **Perceptual Color Engine**:

1. **Complete Three-Layer + Physics Token Graph (W3C DTCG-aligned `tokens.json` + `<slug>-tokens.css`):**
   - **Layer 1 (Primitives):** OKLCH + gamut-mapped sRGB hex primitives, plus 10-step tonal ramps derived via OKLCH chroma binary-search gamut mapping (zero channel hard-clamping).
   - **Layer 2 (Semantic & State):** `surface-{page,plate,raised,recess,overlay}`, `text-{primary,secondary,muted,inverse,on-accent}`, `border-{subtle,default,strong}`, `accent-{default,hover,active,wash,ink}`, `status-{danger,warning,success,info}` (with `-surface`/`-ink`/`-border`), `focus-ring`, `selection-bg`, `selection-fg`.
   - **Layer 3 (Surface Physics — Mapped Natively to the 28 Surface Contracts):** Every brand compiles the same universal physics token slots, whose *values* obey the chosen Surface Contract (#1–#28) so contract purity and UI completeness never conflict:
     - `elevation-{sm,md,lg}`: e.g., hard ink offset (`4px 4px 0 var(--ns-ink)`) for Print/Risograph; `backdrop-filter` + 1px specular inset for Glass/Liquid Glass; 1px stepped tonal shift for Cockpit/Blueprint; `none` + hairline for Newsprint/Museum Label.
     - `radius-{xs,sm,md,lg,pill}` + concentric inner/outer formula (`calc(var(--outer) - var(--pad))`).
     - `type-{hero,h1,h2,h3,lead,body,small,micro}`: fluid `clamp()` sizes paired with optical `line-height` and `letter-spacing`.
     - `motion-{fast,base,slow}`, `ease-{out,spring,step}` matching the contract's tactile character.
     - `icon-{stroke,cap,join,size-sm,size-md}` so downstream icon sets (`sunnyside-taste-ui/scripts/icons.mjs`) match the brand's stroke physics.
2. **One Canonical Polarity Scope Selector:**
   - Standardize dual-scope dark mode across all skills on **`[data-theme="night"]`** (with optional alias support for legacy `[data-<slug>="night"]` during migration).
   - Auto-derive dark mode with a 4-step surface elevation ladder (stepping `L` upward per elevation tier) and **15–25% perceptual chroma damping** on high-chroma accents, recomputing contrast ledgers for *both* Day and Night scopes.
3. **Perceptual Color Engine (`cvd.mjs` + `contrast.mjs`):**
   - Unify sRGB linearization on the exact IEC 61966-2-1 threshold (`0.04045`).
   - Replace OKLab axis zeroing in `cvd.mjs` with **Machado (2009) / Viénot LMS cone-deficiency projection matrices** (severity `1.0`), then compute OKLab `ΔE_OK` on the simulated outputs.
   - Emit **dual WCAG 2.2 + APCA (`Lc`)** contrast ledgers in `tokens.json` and `DESIGN.md` (preserving the mandatory `>= 1` published FAIL pair with restricted non-text job).
4. **Material-Faithful Figma & Procedural Fields Handoff:**
   - Drive `canonical.mjs` and `figma-html.mjs` 100% from the compiled 3-layer + physics tokens, exporting native **Light / Dark Figma Variable Modes** and contract-accurate surfaces/shadows/radii instead of `#FFFFFF` + Tailwind Slate defaults.
   - Upgrade `fields.mjs` to interpolate in OKLab, fix `scrim` and `.heroScrimDirectional` stop ordering, and emit true luminance-mapped ordered Bayer dither + `feTurbulence` paper/deckle textures.

---

## Consequences

### Positive
- Every newly forged brand immediately ships production-ready UI tokens on par with `ledger` and `arete` without hand-authoring 400 lines of CSS.
- Resolves the Surface Contract purity vs. UI completeness tension: Print stays flat/hard-offset while Glass stays translucent/specular, yet both expose identical semantic token APIs to Figma, `sunnyside-taste-ui`, and `sunnyside-components`.
- Eliminates broken dark-mode audits caused by ad-hoc `data-*-theme` / `data-*-scope` attributes.
- Scientifically accurate CVD and polarity-aware APCA contrast catch dark-mode and red-green failures that v7.1 missed.

### Negative & Mitigations
- **Larger `<slug>-tokens.css` and `tokens.json` footprint (~80–120 CSS vars vs. 20).**
  - *Mitigation:* Still < 6 KB gzipped; well within the 3.5 MB brand budget. Keep token names flat, predictable, and namespaced (`--<ns>-*`).
- **Legacy cases (`legacy: true`) use older `tokens.json` shapes and `[data-<slug>="night"]`.**
  - *Mitigation:* `scripts/lib/tokens.mjs` retains backward-compatible readers and `gates.mjs` respects `meta.legacy` while enforcing the v8 schema on all new builds.

---

## Alternatives Rejected

1. **Leave physics tokens optional/null on Print/Industrial contracts:** Rejected. Forces every downstream UI component and Figma sheet to write contract-specific conditional fallbacks or silently fall back to Tailwind Slate defaults.
2. **Use WCAG 2.1 only (skip APCA):** Rejected. WCAG 2.1 is polarity-blind and routinely misrates dark-mode pairs (overrating dark text on saturated accents and underrating crisp light ink on mid-dark surfaces).
3. **Keep per-slug dark selectors (`[data-cairn="night"]`, `[data-cw-theme="night"]`):** Rejected. Breaks shared tooling (`inspect.mjs --check-dark`, `sunnyside-review`, Figma variable mode mapping) with brittle regex heuristics.

---

## Verification Criteria

- [ ] `forge.mjs` emits all 3 layers (primitives, semantic+state, contract-mapped physics) in both `tokens.json` and `<slug>-tokens.css`, with zero missing focus-ring, border, motion, icon, or fluid `clamp()` type tokens.
- [ ] Dual-scope brands emit `[data-theme="night"]` with stepped dark elevation surfaces, damped accent chroma, and recomputed Day + Night contrast pairs.
- [ ] `cvd.mjs` unit tests verify Machado LMS projection matrices against known Protanopia/Deuteranopia/Tritanopia reference pairs; `oklchToHex` unit tests verify zero hue drift on out-of-gamut inputs.
- [ ] `DESIGN.md` and `tokens.json` publish both WCAG 2.2 ratios and APCA `Lc` values (including `>= 1` honest FAIL pair).
- [ ] `canonical.mjs` and `figma-html.mjs` contain zero hardcoded Tailwind Slate/Rose/Emerald fallback hexes when brand tokens are present, and export Light/Dark variable modes for dual-scope brands.
- [ ] `fields.mjs` passes CSS gradient stop-order checks (`.heroScrimDirectional`) and OKLab interpolation tests.

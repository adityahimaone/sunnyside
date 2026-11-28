# ADR-0008: Hybrid Mark Authorship, 4-Scale Optical Masters & Optical Craft Gates

- **Status:** Accepted
- **Date:** 2026-11-29
- **Scope:** `skills/sunnyside-brand-system` (`scripts/lib/mark-engine.mjs`, `scripts/score-mark.py`, `scripts/gates.mjs`, `references/logo-system.md`)
- **Related:** ADR-0004 (Two-Tier Forge), ADR-0005 (Token Compiler), `docs/SKILLS-GLOSSARY.md`

---

## Context

Auditing `scripts/lib/mark-engine.mjs`, `scripts/score-mark.py`, `references/logo-system.md`, and live outputs in `design-system/public/brand/` revealed critical gaps between the documented Pentagram/Kuwayama craft bar and what the generator actually ships:

1. **Invisible accent geometry on `glyph.svg` (`scripts/lib/mark-engine.mjs:256-258`):**
   - `emitBrandMarks()` renders `glyph.svg` as `<rect width="64" height="64" rx="14" fill="${accent}"/><g transform="translate(9.6 9.6) scale(0.7)">${markBody(plate, true)}</g>`.
   - Because `markBody()` passes `accent` unchanged into `buildConceptPaths()`, `c.spark` remains `accent` on an `accent` background tile—making the accent half of every generated `glyph.svg` completely invisible (verified in `design-system/public/brand/cairn/glyph.svg:2`: `#42C4C1` diamond on `#42C4C1` rect).
2. **8 of 12 documented Drawn concepts are unimplemented stubs (`scripts/lib/mark-engine.mjs:16-19, 95-205`):**
   - `DRAWN_CONCEPTS` advertises 12 concepts (`sunburst`, `aperture`, `orbit`, `hatch`, `stack`, `facet`, `dotmatrix`, `lines`, `overprint`, `nodes`, `monogram`, `crest`), matching `references/logo-system.md:181-196`.
   - However, `buildConceptPaths()` implements only 4 (`crest`, `sunburst`, `aperture`, `stack`); requesting any of the other 8 silently falls back to `concepts.horizon` (line `204`).
3. **Geometric rather than optical lockups & missing promised variants (`scripts/lib/mark-engine.mjs:289-316`):**
   - Horizontal lockups compute `wmY = r((64 - 26) / 2)` (`19`) — pure geometric centering that violates `references/logo-system.md:101` ("The mark and wordmark should share an optical baseline, not a geometric one") — and hardcode an 8-unit gap (`translate(72 ...)`) regardless of mark side-bearing or visual weight.
   - `mark-mono.svg` and `lockup-stacked-reverse.svg` are promised in `references/logo-system.md:163` but never emitted by `emitBrandMarks()`.
4. **Algorithmic sameness across 25+ portfolio brands:**
   - Reusing the same 11 constructed primitives and 6 default `CAST_SHAPES` (`arc`, `spark`, `slab`, `beam`, `keystone`, `terrace` at `mark-engine.mjs:301`) causes unrelated brands (e.g., `cairn` highland survey archive using the exact same default cast) to look template-generated.
5. **Optical blind spots in `score-mark.py` and `gates.mjs`:**
   - Neither `score-mark.py` nor `gates.mjs` checks glyph-vs-tile contrast (which allowed `cairn/glyph.svg` to pass all gates with an invisible accent), enforces the `>= 8%` viewBox (`5.1u` on 64) negative-space channel rule from `references/logo-system.md:10`, or verifies optical center-of-mass balance.

---

## Decision

Adopt a **Hybrid Mark Authorship** model paired with **4-Scale Optical Masters** and **Automated Optical Craft Gates**:

1. **Complete 23-Concept Parametric Engine + 4 Optical Masters (for `--draft` and scaffolding):**
   - Implement all 23 documented concepts in `mark-engine.mjs` (11 Constructed + all 12 Drawn, zero silent `horizon` fallbacks).
   - Upgrade responsive degradation from 2 scales (`primary` / `compact`) to **4 optical masters** where geometry, stroke weight, and negative channels adapt cleanly:
     - `16px` (`mark-compact.svg`, `mark-compact-reverse.svg`): simplified 1–2 core forms, `>= 10%` channels, `>= 3.0u` minimum strokes.
     - `32px` (`mark-nav.svg`): nav-bar optical master tuned for crisp 1×/2× alignment.
     - `64px` (`mark.svg`, `mark-reverse.svg`, `mark-mono.svg`): canonical grid master + true 1-color stamp (drawn with negative-space knockouts, never naively flattened).
     - `hero` (`mark-hero.svg` optional for high-detail Drawn/Constructed marks): refined proportions for large poster/display placements.
   - Fix `glyph.svg` and `icon.svg` polarity/contrast: `glyph.svg` is the **tileless mark** (matching `references/logo-system.md:116` and `references/craft-bar.md:49`), while `icon.svg` is the app-icon tile that automatically resolves foreground/accent fills so zero shape ever matches its own tile fill (`min ΔE_OK >= 0.12` and `>= 3:1` graphic contrast).
   - Emit `mark-mono.svg` and `lockup-stacked-reverse.svg` so the 13-file family matches `references/logo-system.md:163`.
   - Align lockups optically using computed visual ink-box centroids and cap-height baseline ratios rather than hardcoded `wmY = 19` / `tx = 72`.
2. **Bespoke Agent-Authored Geometry Preferred in `--polish`:**
   - In `--polish` mode (ADR-0004), `forge.mjs` accepts and prioritizes bespoke custom SVG paths (`spec.mark.paths`, `spec.mark.compactPaths`, `spec.mark.monoPaths`, and bespoke `spec.cast[]`) authored directly from the brand's **One Mechanism** rather than falling back to stock templates.
   - **Mandatory Domain-Noun 6-Mark Cast:** Every brand shipping a cast must name 6 domain-specific nouns with 1-line jobs derived from the brand's physical world (e.g., for an alpine survey archive: `cairn`, `bearing`, `contour`, `plumb`, `col`, `datum` — never the generic `arc/spark/slab/beam/keystone/terrace` fallback).
3. **Strict Automated Optical Craft Gates (`score-mark.py` + `gates.mjs` v8):**
   - **Zero Invisible-Fill / Tile-Collision Gate:** Rasterize `icon.svg` and `glyph.svg` and verify every path's fill has `>= 3:1` luminance contrast (or `ΔE_OK >= 0.12`) against its underlying tile/ground.
   - **Negative-Space Channel Floor Gate:** Measure minimum inter-shape channel width on Constructed marks and fail if `< 8%` of viewBox (`< 5.1u` on 64).
   - **Optical Center-of-Mass Gate:** Compute alpha-weighted centroid of `mark.svg` and `lockup.svg` to catch off-balance weight distribution (`> 12%` unintended drift from optical center).
   - **Domain Cast Uniqueness Gate:** Fail `--polish` if `cast/` uses all 6 default stock IDs (`arc`, `spark`, `slab`, `beam`, `keystone`, `terrace`).

---

## Consequences

### Positive
- Immediately eliminates live visual bugs like `cairn/glyph.svg`'s invisible accent diamond and silent `horizon` concept fallbacks.
- Restores alignment between `references/logo-system.md`, `references/craft-bar.md`, and `mark-engine.mjs` (tileless `glyph.svg`, true `mark-mono.svg`, optical lockups).
- Breaks portfolio sameness by pairing a complete 23-concept draft engine with bespoke `--polish` geometry and mandatory domain-noun casts.

### Negative & Mitigations
- **Authoring bespoke SVG paths in `--polish` requires more agent care and can introduce malformed paths.**
  - *Mitigation:* The upgraded `score-mark.py` + `gates.mjs` optical gates act as an objective safety net, catching thin strokes, invisible fills, clogged 16px counters, and detached specks automatically.
- **Changing `glyph.svg` from tiled to tileless alters existing expectations in older templates.**
  - *Mitigation:* `icon.svg` carries the tiled app-icon job (as already specified in `logo-system.md:116,128`); update `brandkit-board.mjs` and `figma-html.mjs` to display `icon.svg` for app icons and `glyph.svg` for tileless pattern/sticker usage.

---

## Alternatives Rejected

1. **Purely procedural CSG/Boolean mark generator with no bespoke override path:** Rejected. Even sophisticated procedural grammars converge on recognizable algorithmic motifs across 25+ brands; true Pentagram/Kuwayama craft requires bespoke concept-driven geometry in `--polish`.
2. **Delete `mark-engine.mjs` templates entirely and require manual SVG authoring from scratch on every run:** Rejected. Destroys `< 2s` `--draft` exploration, 3-set bake-offs, and deterministic CI test fixtures.
3. **Keep `glyph.svg` as an accent-tiled square and just recolor `c.spark` to `ink`:** Rejected. Directly contradicts `references/logo-system.md:116` ("glyph — the mark without its tile") and duplicates `icon.svg`.

---

## Verification Criteria

- [ ] All 23 concepts in `CONSTRUCTED_CONCEPTS` and `DRAWN_CONCEPTS` render distinct, non-fallback SVG paths in `mark-engine.mjs` (verified by unit test in `scripts/test/forge.test.mjs`).
- [ ] `emitBrandMarks()` emits tileless `glyph.svg`, contrast-safe `icon.svg`, true knockout `mark-mono.svg`, `mark-nav.svg` (32px), and `lockup-stacked-reverse.svg`.
- [ ] `score-mark.py` fails on the v7.1 `cairn/glyph.svg` fixture (catching the `#42C4C1`-on-`#42C4C1` invisible accent) and passes on the fixed v8 output.
- [ ] `gates.mjs` fails `--polish` builds that ship the 6 default generic cast IDs (`arc`, `spark`, `slab`, `beam`, `keystone`, `terrace`) unchanged.
- [ ] Lockup optical alignment test confirms visual baseline and side-bearing gap match `logo-system.md` across narrow (`I`/`L`) and wide (`W`/`M`) wordmarks.

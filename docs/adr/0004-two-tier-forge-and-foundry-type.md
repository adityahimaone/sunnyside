# ADR-0004: Two-Tier Brand Forge (`--draft` / `--polish`) & Foundry Wordmark Pipeline

- **Status:** Accepted
- **Date:** 2026-11-29
- **Scope:** `skills/sunnyside-brand-system` (v8.0)
- **Related:** ADR-0005 (3-Layer + Physics Token Compiler), ADR-0008 (Hybrid Mark Authorship & Optical Gates), `docs/SKILLS-GLOSSARY.md`

---

## Context

In `sunnyside-brand-system` v7.1.0, `scripts/forge.mjs` optimized exclusively for sub-2-second, zero-subprocess Node execution. While fast for rapid iteration, this single-tier constraint introduced four concrete craft defects observed across generated brands (including `design-system/public/brand/cairn/`):

1. **Algorithmic, cookie-cutter wordmarks (`scripts/lib/mark-engine.mjs:22-85`):**
   - `FILLED_GLYPHS` and `buildOutlinedWordmarkBody()` render every brand's wordmark from a single hardcoded geometric block alphabet with flat `tracking = 2.8`, zero kerning pairs (`AV`, `CA`, `TO`, `LT`), zero optical overshoot on bowls/apexes (`O`, `C`, `S`, `A`, `V` clamp flat to `y = 0..24`), and zero ink traps at acute joins (`A`, `M`, `N`, `V`, `W`, `K`).
   - Line `82` stamps an identical `5×5` square `<rect x="${r(totalW + 4)}" y="19" width="5" height="5"/>` onto every brand as its "ownable keystone cut."
   - Although `scripts/extract-wordmark.py` (using `fontTools` + `uharfbuzz`) already exists in the skill to shape real foundry fonts with HarfBuzz kerning and export outlined SVG paths, `scripts/forge.mjs` never invokes it.
2. **Broken webfont rendering on brandkit boards (`scripts/brandkit-board.mjs:148-253, 318-321`):**
   - Default board generation rasterizes an inline SVG string (`buildBoardSvg()`) through `sharp` (`librsvg`), which cannot load Google Fonts or remote WOFF2s. Display and mono typography silently fall back to system fonts unless the caller manually passes `--browser`.
3. **Rigid, polarity-blind board layout (`scripts/brandkit-board.mjs:183-253`):**
   - Every brand is forced into the exact same 6-panel, `rx="16"` grid with hardcoded `#ffffff` swatch cards, hardcoded `#191a2e` swatch labels, and identical boilerplate `"ARCHITECTURAL LAWS"` bullets (lines `242-244`).
   - Lines `196-206`, `211`, and `239` hardcode `pal.ink` as dark panel background and `pal.ground` as light text over a fixed `#100d0b` hero scrim. On dark-polarity brands such as `cairn` (`ground: #0C1718`, `ink: #ECF5F5`), this inverts the hero into dark `#0C1718` text over a `#100d0b` dark scrim (`design-system/public/brand/cairn/brandkit.html:14-16`).
4. **No separation between exploration speed and shippable craft:**
   - Because there is only one execution path, authors either accept draft-grade geometric output as final or bypass `forge.mjs` entirely via ad-hoc manual overrides.

---

## Decision

Split `scripts/forge.mjs` into an explicit **Two-Tier Forge** with distinct contracts and gates:

1. **`--draft` (Fast Exploration Tier — `< 2s`, pure Node):**
   - Keeps zero-subprocess speed for rapid ideation, 3-set bake-offs, and structural prototyping.
   - Emits full tokens, 23-concept draft marks (`mark-engine.mjs`), draft wordmarks (upgraded with basic kerning table + overshoot), procedural fields, and a clearly watermarked draft board (`DRAFT · NOT FOR SHIP`).
   - Cannot clear the production `--gates` ship check without upgrading to `--polish`.
2. **`--polish` (Production Ship Tier — default for final brand kits & showcases):**
   - **Foundry Wordmark Shaping:** Invokes `scripts/extract-wordmark.py` (HarfBuzz + `fontTools`) — or a pure-Node `opentype.js` + cached WOFF2 fallback when Python deps are absent — to shape the brand's actual display typeface with real kerning pairs, optical overshoot preservation, and a **brand-linked custom cut** (angled terminal, counter notch, or ligature join derived from the mark's geometry rather than a fixed `5×5` square).
   - **Real Webfont, Surface-Aware Brandkit Boards:** Renders `brandkit.html` via headless Chromium (Playwright / system Chrome) or local WOFF2-embedded fonts by default, guaranteeing exact display/reading/mono font fidelity at `3000×2250` WebP.
   - **Polarity-Aware & Contract-Matched Board Compositions:** Replaces the single 6-box layout with 4 art-directed board templates mapped to the brand's Surface Contract family (Print Specimen, Industrial/Cockpit Telemetry, Glass/Spatial Bento, Editorial Gallery), resolving foreground/background roles by luminance rather than assuming light-ground/dark-ink, and printing the brand's actual `mechanism` and bespoke rules instead of boilerplate bullets.
   - **Bespoke SVG & Optical Gates:** Enforces the full optical verification suite (ADR-0008) before marking the kit ship-ready.

---

## Consequences

### Positive
- Eliminates robotic `FILLED_GLYPHS` wordmarks and identical `5×5` square cuts on every shipped brand.
- Guarantees display/mono typography on `3000×2250` brandkit boards matches the actual brand type stack.
- Fixes dark-polarity inversion bugs (such as `cairn`'s unreadable hero panel) permanently via luminance-driven staging.
- Preserves `< 2s` feedback loops during early exploration via `--draft`.

### Negative & Mitigations
- **`--polish` adds runtime latency (est. 3–6s) and font/browser dependencies.**
  - *Mitigation:* Cache downloaded Google Font WOFF2 files in `.cache/fonts/` (outside `public/brand/<slug>/` so size budgets stay clean) and support a deterministic pure-Node `opentype.js` fallback when `fonttools`/`uharfbuzz` are unavailable.
- **Two tiers create risk of accidentally shipping a `--draft` kit.**
  - *Mitigation:* `forge.mjs --draft` writes `"tier": "draft"` into `tokens.json` (`meta.tier`) and `DESIGN.md`; `scripts/gates.mjs` hard-fails ship/manifest checks if `meta.tier !== "polish"` unless `--allow-draft` is explicitly passed.

---

## Alternatives Rejected

1. **Keep pure-Node `< 2s` forge only and hand-tune `FILLED_GLYPHS`:** Rejected. No single geometric glyph table can represent 28 distinct Surface Contracts (e.g., high-contrast Didone serif for Paper & Ink vs. condensed grotesque for Newsprint vs. humanist sans for Transit Map).
2. **Require Python + Playwright for every single run (no `--draft` tier):** Rejected. Slows down 3-set identity bake-offs and CI unit tests where fast deterministic iteration is valuable.
3. **Allow `<text>` elements in `wordmark.svg` and rely on CSS font loading:** Rejected. Violates `references/logo-system.md:104` ("A logo that changes when a font fails is not a logo") and breaks Figma/SVG portability.

---

## Verification Criteria

- [ ] `forge.mjs --draft` completes in `< 2.0s` with zero external subprocesses and stamps `meta.tier = "draft"`.
- [ ] `forge.mjs --polish` produces a `<text>`-free `wordmark.svg` outlined from the brand's actual display typeface with real HarfBuzz/`opentype.js` kerning and zero generic `5×5` trailing square.
- [ ] `brandkit-board.mjs` renders dark-polarity brands (e.g., `cairn`) with verified `>= 7:1` / `Lc >= 75` hero text contrast on the board and loads real display/mono fonts in the `3000×2250` WebP output.
- [ ] Board layout adapts to at least 4 distinct Surface Contract families and renders brand-specific `mechanism` copy rather than static boilerplate bullets.
- [ ] `gates.mjs` rejects `--draft` kits in ship mode (`--manifest`) unless `--allow-draft` is specified.

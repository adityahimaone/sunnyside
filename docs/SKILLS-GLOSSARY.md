# Sunnyside Shared Ubiquitous Language (Glossary)

> **Scope:** Canonical domain vocabulary shared across `sunnyside-brand-system` (v8.0), `sunnyside-taste-ui` (v3.0), `sunnyside-components`, and `sunnyside-review`.
> **Status:** Active · Aligned with `docs/adr/0004..0009` · Updated 2026-11-29.
> **Rule:** Every script, token schema, gate, and skill reference MUST use these terms consistently. If an artifact diverges from a definition below, the artifact is wrong—not the glossary.

---

## 1. Brand Spec (`<slug>.brand.json`)

**Definition:** The single declarative source of truth for a brand identity. Encodes the 3-axis synthesis (Surface Contract, Spatial Density, Corner/Stroke Physics), the One Mechanism statement, foundry typography stack, OKLCH/hex primitives, Polarity Scope, mark concept or bespoke SVG overrides, and the 6 domain-specific nouns for the companion cast.

- **File / Schema Anchors:** `brand/<slug>.brand.json` · ingested by `skills/sunnyside-brand-system/scripts/forge.mjs`.
- **Never confuse with:** `tokens.json` (which is a *compiled output* of the Brand Spec) or `MASTER.md` (which is a downstream *landing/UI design record*).

---

## 2. Surface Contract

**Definition:** One of the 28 indivisible material-physics definitions (`references/styles.md` Contracts #1–#28: e.g., *Paper & ink*, *Cardboard & steel*, *Liquid glass*, *Frosted glass*, *Blueprint grid*, *Cockpit panel*). A Surface Contract binds ground, plate, hairline rules, edge/refraction/grain recipe, radius law, elevation expression (e.g., hard offset for Print, blur + specular rim for Glass), and motion curve into a single non-blendable unit.

- **File / Schema Anchors:** `skills/sunnyside-brand-system/references/styles.md` · `tokens.json` (`theme.material`, `theme.edge`, `theme.radius`, `theme.fieldRecipe`) · compiled to `<slug>-tokens.css` (ADR-0005) and verified in rendered DOM by `sunnyside-taste-ui/scripts/gate.mjs` (ADR-0006).
- **Never confuse with:** A visual moodboard or prose tag. A Surface Contract that is declared in `DESIGN.md` but absent in computed CSS (e.g., flat `0px` opaque cards on a "Glass & light" brand) is a **Surface-Contract violation**.

---

## 3. Token Ledger (3-Layer + Physics)

**Definition:** The canonical machine-readable (`tokens.json`) and CSS-executable (`<slug>-tokens.css`) token bundle produced by `forge.mjs` (ADR-0005). Structured strictly in three layers plus physical grammar:
1. **Layer 1 · Primitives:** Material-named colors (`--<ns>-kraft`, `--<ns>-harbor-050`) that **never** flip values in dark mode.
2. **Layer 2 · Semantic Roles:** Purpose-bound tokens (`surface-page`, `surface-plate`, `surface-elevated`, `text-primary`, `text-secondary`, `text-muted`, `border-subtle`, `border-strong`, `accent`, `accent-hover`, `on-accent`, `focus-ring`, `selection`, status ramps). Only Layer 2 rewrites under Polarity Scope flips.
3. **Layer 3 · Physics & Component Grammar:** Radii (`radius-xs..pill` + concentric inner formulas), spacing scale, fluid `clamp()` type ramp, contract-native elevation/shadow tokens, motion durations & easing/spring curves, and icon stroke/corner tokens.

- **File / Schema Anchors:** `src/features/<slug>/tokens.json` (or `features/<slug>/tokens.json`), `src/features/<slug>/<slug>-tokens.css`, `public/brand/<slug>/DESIGN.md` · read by `sunnyside-taste-ui/scripts/lib/tokens.mjs`, `sunnyside-components`, and `sunnyside-review`.
- **Never confuse with:** Un-namespaced host defaults (`--background`, `--card`) or raw hex fallbacks inside `var(--cn-surface-page, #0C1718)`.

---

## 4. Polarity Scope

**Definition:** The binding color-scope declaration from Step 0 (`light-only`, `dark-only`, `dual-day-first`, `dual-night-first`). Governs whether a dark token block exists, whether a navbar scope toggle renders, how boards render contrast, and which selector flips the active scope. Under ADR-0005, **all** dual-scope systems standardize on ONE canonical selector: `[data-theme="night"]` (replacing legacy `.dark`, `[data-<slug>="night"]`, `[data-cw-theme="night"]`, and `[data-db-theme="night"]`).

- **File / Schema Anchors:** `tokens.json` (`meta.polarity`) · `<slug>-tokens.css` (`:root` + `[data-theme="night"]`) · `sunnyside-taste-ui/scripts/inspect.mjs --check-dark`.
- **Never confuse with:** A second palette. A night scope re-maps Layer 2 semantic roles onto the same brand material family (with perceptual chroma damping and elevation steps), never inventing unrelated hues.

---

## 5. Two-Tier Forge (`--draft` / `--polish`)

**Definition:** The dual execution architecture of `sunnyside-brand-system/scripts/forge.mjs` (ADR-0004):
- **`--draft` (fast, `<2s`, pure Node):** Deterministic rapid exploration with expanded parametric mark concepts (23 concepts, 4 optical masters) and fast board preview.
- **`--polish` (production, museum-grade):** Foundry-font outlined wordmarks (HarfBuzz/`fontTools` or `opentype.js` with optical overshoot, kerning pairs, and ink traps), bespoke agent-authored SVG mark support validated by optical gates (ADR-0008), real WOFF2 webfont rendering on surface-aware 3000×2250 boards, and material-faithful Figma variable modes.

- **File / Schema Anchors:** `skills/sunnyside-brand-system/scripts/forge.mjs` (`--draft` | `--polish`), `scripts/extract-wordmark.py`, `scripts/brandkit-board.mjs`, `scripts/gates.mjs`.
- **Never confuse with:** Build scope (Rapid Kit vs Full Showcase). `--draft` vs `--polish` controls *craft fidelity and toolchain tier*; build scope controls *which deliverables are emitted*.

---

## 6. Mark Family & Domain Cast

**Definition:** The complete vector identity suite under `public/brand/<slug>/`:
- **4 Optical Masters:** Distinct drawings tuned for scale (`16px` compact, `32px` UI, `64px` primary, `hero` display) plus reverse and monochrome variants—never a single scaled-down SVG.
- **Foundry Wordmark & Lockups:** Outlined `<path>` glyphs derived from the brand's actual display face (zero `<text>` tags, zero generic block A–Z fallback in `--polish`) with optical baseline alignment and at least one ownable geometric cut matching the mark's signature angle.
- **6-Mark Domain Cast (`cast/*.svg`):** Six symbols drawn on the same `64×64` grid and cut-line weight representing **six operational nouns from the brand's own domain** (never generic defaults like `arc`/`beam`/`slab`/`terrace`), actively consumed in showcase and downstream UI surfaces.

- **File / Schema Anchors:** `public/brand/<slug>/{mark,mark-compact,mark-mono,glyph,wordmark,lockup,lockup-stacked}*.svg`, `public/brand/<slug>/cast/*.svg` · `scripts/lib/mark-engine.mjs`, `scripts/extract-wordmark.py` (ADR-0004, ADR-0008).
- **Never confuse with:** Generic 24×24 UI icons (`arrow-right`, `filter`, `clock` in `icons.mjs`), which are functional chrome—not brand emblems.

---

## 7. Perceptual Contrast Ledger

**Definition:** The machine-computed, polarity-aware legibility and color-vision-deficiency record published in `tokens.json` and `DESIGN.md` (ADR-0005, ADR-0009). Combines:
1. **Dual WCAG 2.2 + APCA (`Lc`):** Standard contrast ratios alongside polarity-aware perceptual lightness contrast, including **1–3 intentionally published `FAIL` pairs** with explicit restricted non-text jobs (*"Wash / fill / graphic only — never body type"*).
2. **LMS CVD Safety Gate:** Brettel/Machado/Viénot LMS cone-projection simulation (replacing OKLab axis-zeroing) for Deuteranopia, Protanopia, and Tritanopia ($\Delta E_{\text{OK}} \ge 0.045$ or mandatory non-color label parity).
3. **Pixel-Sampled Photo Contrast:** Real rendered pixel sampling behind text over full-bleed photography or gradients in `inspect.mjs`, replacing DOM white-background fallbacks.

- **File / Schema Anchors:** `skills/sunnyside-brand-system/scripts/lib/cvd.mjs`, `scripts/lib/design-md.mjs` · `skills/sunnyside-taste-ui/scripts/inspect.mjs` (ADR-0005, ADR-0009).
- **Never confuse with:** Hand-written prose contrast claims or DOM-only `getComputedStyle()` checks that miss photographic backgrounds and `oklch()` values.

---

## 8. Macrostructure & Signature Stage

**Definition:** The bespoke, non-repeating spatial architecture of a downstream interface (`sunnyside-taste-ui`, ADR-0007):
- **Macrostructure:** The combination of hero relation (`product`, `split`, `editorial`, `place`, `typographic`, etc.), asymmetric section cadence driven by `--variance / --motion / --density`, and footer shape derived from the hero.
- **Signature Stage (`[data-live-thing]` / `[data-faux-ui]`):** One domain-native interactive proof in the interface—either a live `stageshow` `Act` (cursor-choreographed `Window`/`Terminal`/`Phone`/`Receipt` with instant user takeover), a `⌘K`/filterable workbench, or (for `editorial`/`place` kinds under ADR-0009) a scroll-choreographed visual chapter.

- **File / Schema Anchors:** `design-system/<slug>/MASTER.md` · `skills/sunnyside-taste-ui/references/macrostructures.md`, `references/faux-ui-stages.md`, `scripts/scaffold-ui.mjs`, `scripts/moments.mjs`.
- **Never confuse with:** A reusable 4-band wireframe (50/50 split hero → 3 equal cards → `<input type="range">` calculator → 4-row table → giant-word footer) recycled across unrelated brands.

---

## 9. Structural Detach

**Definition:** The cross-brand layout differentiation metric enforced by `sunnyside-taste-ui/scripts/gate.mjs` (ADR-0006)—the UI counterpart to `sunnyside-brand-system`'s chromatic `detach-check.mjs`. Measures DOM section sequence, hero geometry, grid rhythm, and interactive widget archetype against sibling shipped pages in the repo to prevent "Clone Syndrome" where different brands ship identical wireframes.

- **File / Schema Anchors:** `skills/sunnyside-taste-ui/scripts/consistency.mjs`, `scripts/gate.mjs` (ADR-0006).
- **Never confuse with:** Visual token swap. Changing colors and fonts on an identical 4-section DOM skeleton scores **0** on Structural Detach.

---

## 10. Component Kit & Dimensional Spec

**Definition:** The bridge layer owned by `sunnyside-components`:
- **8-State Component Kit:** Production primitives (`Button`, `Input/Field`, `Select`, `Dialog/Sheet`, `Tabs`, `Badge`, `Card`, `DataTable`, `Toast`) bound exclusively to Layer 2/3 Token Ledger variables, implementing all 8 interactive states (`default`, `hover`, `focus-visible`, `active`, `disabled`, `loading` with width preservation, `invalid` with `aria-describedby`, `selected`).
- **Dimensional Spec (`<component>-anatomy.html`):** Apple-style monochrome technical redline drawing with closed-form `S#`/`H#`/`R#` dimension chains, `HUG`/`FLEX`/`FILL` slot boxes, and axonometric layer stack—driven dynamically by the brand's actual `tokens.json` radii, spacing, and colors.

- **File / Schema Anchors:** `skills/sunnyside-components/SKILL.md`, `scripts/anatomy-sheet.mjs`, `public/brand/<slug>/<component>-anatomy.html`, `docs/system/<slug>/<component>.md`.
- **Never confuse with:** Ad-hoc raw HTML controls hand-rolled inside landing pages with missing `disabled`/`loading`/`invalid` states.

---

## 11. Taste & Fidelity Gate

**Definition:** The two-tier quality verification protocol in `sunnyside-taste-ui/scripts/gate.mjs` (ADR-0006, ADR-0009) and `sunnyside-review/scripts/check-taste.mjs`:
- **Tier 1 · Automated Floor & Contract Fidelity (capped at `8.5 / 10`):** Zero-drift token compliance, Kind-Aware Floor Laws (ADR-0009), real `oklch()` + pixel-sampled contrast, dual-scope `[data-theme="night"]` verification, buffered `PerformanceObserver` CLS, mobile navigation drawer check, Surface-Contract realization in computed styles, and Structural Detach.
- **Tier 2 · Structured Visual Critique (`8.6 – 10.0 / 10`):** Mandatory inspection of multi-viewport rendered screenshots (`shoot.mjs` at `1440`, `1024`, `768`, `390`, day + night) evaluating typographic tension, photographic art direction, spatial pacing, and studio-grade craft. **No purely automated run can score above `8.5/10`.**

- **File / Schema Anchors:** `skills/sunnyside-taste-ui/scripts/gate.mjs`, `scripts/inspect.mjs`, `scripts/lint.mjs`, `scripts/perf.mjs`, `scripts/shoot.mjs` · `skills/sunnyside-review/scripts/check-taste.mjs`.
- **Never confuse with:** Mechanical linting alone. Passing every regex/DOM check is the *floor* (`<= 8.5`), never proof of museum-grade visual craft.

# ADR-0006: Two-Tier Taste Gate & Cross-Brand Structural Detach

- **Status:** Accepted
- **Date:** 2026-11-29
- **Deciders:** Aditya Himawan (Design Director), Sunnyside Architecture Swarm
- **Scope:** `skills/sunnyside-taste-ui` (v3.0) — `scripts/gate.mjs`, `scripts/inspect.mjs`, `scripts/perf.mjs`, `scripts/shoot.mjs`, `scripts/consistency.mjs`, `references/qa-and-critique.md`

---

## Context

In `sunnyside-taste-ui` v2.1.0, real-browser verification builds in `/Users/adityahimawan/Development/design-system` exposed a severe gap between **passing mechanical checks** and **achieving genuine Awwwards/Apple/Linear-grade craft** ("9.94/10 Clone Syndrome"):

1. **Inflated Base Score & Checkbox Bonuses (`scripts/gate.mjs:117-158`):**
   - `gate.mjs` initializes dimension base scores at `Design: 9.6`, `Usability: 9.5`, `Creativity: 9.4`, `Content: 9.6` (`9.53/10` weighted before any creative merit).
   - Creativity bonuses (`gate.mjs:139-143`) reward purely structural DOM checkboxes (`liveThingControls >= 3`, `hasFauxUi || realPhotoCount >= 2`, `hasThemeToggle`) with zero evaluation of layout variety, section rhythm, motion craft, or visual hierarchy.
2. **Clone Syndrome Scoring `9.90–10.00/10`:**
   - `src/pages/landing-page/{ledger,causeway,daybook}.astro` and `src/features/{ledger,causeway,daybook}/*-landing.css` are structurally identical 4-section clones: 68px sticky header → 50/50 split hero → 3-column equal card grid (`repeat(3, minmax(0, 1fr))` in `ledger-landing.css:171`, `causeway-landing.css:99`, `daybook-landing.css:85`, directly violating `references/taste-rules.md:23`) → 2-column boxed `[data-live-thing]` with an unstyled browser `<input type="range">` → 4-row plain `<table>` → oversized wordmark footer.
   - All three scored `10.00` (Ledger), `9.90` (Causeway), and `9.94` (Daybook) in `.taste-ui/gate-{ledger,causeway,daybook}.json`, while `gloaming.astro` — the only page with genuine editorial pacing, full-bleed blue-hour atmosphere, asymmetric bento, and pinned scroll choreography — failed at `6.90`.
3. **Silent Measurement Blind Spots:**
   - **Broken `oklch()` Contrast (`scripts/inspect.mjs:35-39, 173, 183`):** `parseRgb()` only matches `rgba?(...)`. Chromium serializes CSS Color 4 `oklch()` tokens (used throughout `ledger-tokens.css:41-74`) as `oklch(...)` / `color(srgb ...)`, causing `parseRgb` to return `null`. Line 183 (`if (!fg || !bg) continue;`) silently skips every element, leaving `minContrast = 21` and awarding `+0.15 high-contrast-aaa` on `gate-ledger.json:87`.
   - **Unexercised Dark-Mode Toggle (`scripts/inspect.mjs:245-252`):** `--check-dark` mutates only `/^data-.*scope$/i` or `data-theme="night"`, never clicking `header button[aria-pressed]`. `causeway.astro:13` (`data-cw-theme="day"`) and `daybook.astro:13` (`data-db-theme="day"`) match neither, so dark mode was never tested.
   - **Permanently Zero CLS (`scripts/perf.mjs:47-48`):** `performance.getEntriesByType('layout-shift')` always returns `[]` in Chromium; buffered `PerformanceObserver` is required. Every build received `cls: 0` and `+0.20 zero-cls-lean-dom` (`gate.mjs:135`).
   - **Missing Mobile Nav & Floor-10 Checks:** All three verification builds hide desktop nav at `<= 640px` (`ledger-landing.css:203`, `causeway-landing.css:149`, `daybook-landing.css:135`) with no mobile drawer/menu, and `inspect.mjs` does not check sticky-header overlap or real keyboard focus rings.

---

## Decision

We adopt a **Two-Tier Taste Gate** with mandatory **Cross-Brand Structural Detach** and **Surface-Contract Realization**:

1. **Tier 1 — Automated Mechanical Gate (Hard Ceiling: `8.50 / 10.00`):**
   - Lower `gate.mjs` automated base scores to `7.0` per dimension; automated bonuses may earn up to `8.50/10.00` maximum. A purely automated run **can never score `> 8.50`**.
   - **Trust-Restoration Fixes (P0):**
     - Fix `inspect.mjs` color parsing to resolve `oklch()` / `oklab()` / `color(srgb ...)` (paired with pixel-sampled contrast per ADR-0009).
     - Fix `inspect.mjs --check-dark` to click the real `header button[aria-pressed]` toggle (falling back to `[data-theme="night"]`, `[data-*-theme="night"]`, `[data-*-scope="night"]`, and `.dark`) and assert that computed page background luminance actually changes on dual-scope kits.
     - Fix `perf.mjs` CLS collection by injecting a `PerformanceObserver({ type: 'layout-shift', buffered: true })` via CDP `Page.addScriptToEvaluateOnNewDocument` before navigation.
     - Enforce Floor-10 mobile usability in `inspect.mjs`: if desktop `<nav>` is hidden at `390px`, an interactive mobile menu trigger (`button[aria-expanded]` / `<details>` / drawer) **must** be visible and `>= 44×44px`; add sticky-header clearance and Tab-walk `:focus-visible` checks.
   - **Structural Detach & Surface-Contract Realization:**
     - Add a **Layout Signature** check (`inspect.mjs` + `consistency.mjs`): extract the rendered section rhythm (hero layout geometry, column-count sequence, band polarity, media/stage type) and verify (a) the rendered hero matches `MASTER.md`'s declared `heroLayout` (rejecting silent fallback to 50/50 split), (b) no page repeats identical uniform card grids across consecutive sections, and (c) consecutive builds in the same workspace do not share an identical structural signature (**Cross-Brand Structural Detach**).
     - Verify **Surface-Contract Realization**: e.g. `glass` contracts must render specular rims / translucent glass panes where declared; `print/paper` contracts must honor hairline rules and zero gratuitous blur; `studio/place/hardware` galleries may not pad photo counts with `/brand/thumbs/*` archive thumbnails.

2. **Tier 2 — Structured Visual Critique Pass (Unlocks `8.60 – 10.00`):**
   - Achieving `> 8.50` requires an explicit, auditable **Visual Critique Record** (`visualCritique` block in `.taste-ui/gate-<slug>.json`) completed against rendered `shoot.mjs` captures (`1440` fold, full-page, dark scope, `390` mobile).
   - The rubric scores 5 qualitative craft axes (`0.0–0.3` each, total `+1.50` max):
     1. **Above-the-Fold Tension & Idea Realization** (does the first screen unmistakably embody the `MASTER.md` Idea Sentence?)
     2. **Typographic Voice & Scale Rhythm** (optical hierarchy, measure, display/reading contrast)
     3. **Material & Surface Tactility** (does the page feel like its Surface Contract — glass, kraft, uncoated paper, slate — rather than flat boxes?)
     4. **Pacing, Negative Space & Section Grammar** (varied rhythm, deliberate rest, non-template transitions)
     5. **Interactive Depth & Micro-Craft** (custom tactile controls vs raw browser defaults, living stage polish)
   - Each axis requires a concrete evidence note citing the rendered screenshot; missing or unsubstantiated visual critiques remain capped at `8.50`.

---

## Consequences

- **Positive:**
  - Eliminates false `10.00/10` scores on visually generic clones; restores credibility to `gate.mjs` as a genuine design-quality signal.
  - Catches real `oklch()` contrast bugs, dark-mode regressions, real CLS shifts, and missing mobile navigation automatically in CI/local runs.
  - Forces agents to inspect rendered screenshots before claiming "polished / 9.5+" delivery.
- **Trade-offs:**
  - Existing verification builds (`ledger`, `causeway`, `daybook`) will drop from `9.90–10.00` to `<= 8.50` (or `FAIL` until mobile nav and structural detach are addressed) — this is intentional and honest.
  - Reaching `>= 9.0` requires an explicit visual critique step after `shoot.mjs`, adding ~15–30s to final sign-off.

---

## Alternatives Rejected

1. **Purely Heuristic Automated `10.0/10` Scoring:** Rejected because DOM/CSS heuristics are trivially gamed by agents optimizing for green checks (as proven by `ledger`/`causeway`/`daybook` scoring `9.90–10.00` while sharing one skeleton).
2. **Replacing Automated Checks Entirely with VLM Visual Scoring:** Rejected because VLMs hallucinate contrast ratios, miss `1px` mobile overflow at `375px`/`844×390`, and cannot verify `tabular-nums`, raw hex literals, or buffered CLS deterministically.

---

## Verification Criteria

- [ ] `inspect.mjs` computes non-trivial, accurate contrast ratios on `oklch()` pages (`ledger` reports actual minimum contrast, never default `21` when muted/accent text is present).
- [ ] `inspect.mjs --check-dark` clicks the real toggle on `causeway` and `daybook` and asserts computed background luminance changes between scopes.
- [ ] `perf.mjs` detects an injected synthetic layout shift (`CLS > 0.10`) in unit/integration tests via `PerformanceObserver`.
- [ ] `inspect.mjs` fails any page where desktop `<nav>` is hidden at `390px` without an accessible mobile nav control.
- [ ] `gate.mjs` hard-caps any run without a valid `visualCritique` payload at `<= 8.50` and persists `tier: 1 | 2` + `layoutSignature` in `.taste-ui/gate-<slug>.json`.
- [ ] Running `gate.mjs` against two structurally identical clone pages triggers a `structural-detach` finding.

# ADR-0009: Kind-Aware Floor Profiles & Real Pixel-Sampled Contrast (APCA + WCAG 2.2)

- **Status:** Accepted
- **Date:** 2026-11-29
- **Deciders:** Aditya Himawan (Design Director), Sunnyside Architecture Swarm
- **Scope:** `skills/sunnyside-taste-ui` (v3.0) — `scripts/inspect.mjs`, `scripts/lint.mjs`, `scripts/gate.mjs`, `references/taste-rules.md`, `references/motion.md`, `references/qa-and-critique.md`

---

## Context

Auditing the hand-crafted editorial benchmark `src/pages/landing-page/gloaming.astro` against `sunnyside-taste-ui` v2.1.0 exposed three structural defects where rigid, one-size-fits-all mechanical checks actively penalized superior art direction (`.taste-ui/gate-gloaming.json`, `6.90 FAIL` with `6 FAIL · 3 WARN`):

1. **False Contrast Failures Over Full-Bleed Photography (`scripts/inspect.mjs:51-59, 181-194`):**
   - `effBg(el)` walks up the DOM looking for a computed `backgroundColor` with `alpha >= 0.85` and falls back to solid white `{ r: 255, g: 255, b: 255 }` (line 58) when no opaque ancestor exists.
   - On `gloaming.astro:90-116`, the translucent header sits directly over the dark full-bleed blue-hour photograph (`blue-hour.jpg` + `.glp-hero__scrim`). `effBg()` ignored the rendered pixels and compared light nav text `"The season"` against imaginary white, emitting 4 false `FAIL`s at `1.13:1` (`gate-gloaming.json:121, 127, 133, 145`).
   - Simultaneously, `parseRgb()` (`inspect.mjs:35-39`) failed on `oklch()` colors in `ledger-tokens.css`, letting Ledger pass unchecked with `minContrast: 21`.
2. **Rigid `[data-live-thing]` Widget Requirement vs. Editorial Storytelling:**
   - `inspect.mjs:140-141` failed Gloaming (`one-live-thing`) because it lacked a `<button>`/`<input>` calculator widget inside `[data-live-thing]`, even though `gloaming.astro:230-288, 398-440` implements a pinned, scroll-choreographed 3-step Field Book reading stage that updates live row states on scroll and freezes cleanly under reduced motion.
3. **Rigid `300ms` Transition Cap Penalizing Atmospheric Transitions (`scripts/lint.mjs:145-154`):**
   - `lint.mjs:150` warned on Gloaming's `320ms` and `420ms` day/night scope and atmospheric crossfades (`gate-gloaming.json:93, 101, 109`), even though editorial/place atmosphere transitions intentionally breathe slower than `140ms` button presses.
4. **WCAG 2.1-Only Contrast Without APCA Polarity Awareness:**
   - WCAG 2.1 contrast ratios treat dark-on-light and light-on-dark identically and fail to account for font size/weight perceptual legibility, especially on dark/night polarity scopes and glass/scrim surfaces.

---

## Decision

We adopt **Kind-Aware Floor Profiles** paired with **Real Pixel-Sampled Dual Contrast (APCA `Lc` + WCAG 2.2)**:

1. **Universal Non-Negotiable Floor (Applies to All 5 Business Kinds):**
   - Zero-drift brand tokens (zero raw `#hex`/`rgb()`/`oklch()` in page CSS).
   - Zero horizontal overflow (`1440`, `1024`, `768`, `390`, `375`, `844×390` landscape) + `200%` zoom resilience.
   - Accessible mobile navigation, `:focus-visible` rings, `>= 24×24px` controls (`>= 44px` mobile CTAs), sticky-bar clearance.
   - Tiered `prefers-reduced-motion: reduce` (nothing stuck at `opacity: 0`; static payoff preserved).
   - Zero eyebrows above `<h1>`/`<h2>`, `<h1> <= 2` lines, single filled primary action in hero fold, no nested bordered cards, equal edge margins (`<= 4px`).
   - Dual-scope independent contrast verification (light + dark).

2. **Kind-Aware Floor Profiles (`software`, `hardware`, `studio`, `place`, `editorial`):**
   - **`editorial` & `place`:**
     - **Ambient/Atmospheric Transitions:** Allow up to `450ms` for scope flips, photographic scrim/plate crossfades, and editorial section reveals (while keeping direct interactive controls — buttons, tabs, links — strictly `<= 250ms` and press `<= 160ms`).
     - **Living Craft (`[data-live-thing]`):** Satisfied by *either* an interactive domain control workbench (e.g., reservation receipt, shelf selector) **or** a scroll-choreographed / pinned narrative reading stage (`[data-live-thing="scroll-stage"]` with live active-state progression and reduced-motion static payoff, as in Gloaming's Field Book).
     - **Imagery Floor:** `>= 4` real domain photographs (supplied archive plates or generated editorial renders; `/brand/thumbs/*` thumbnails banned from counting toward the gallery floor).
   - **`software` & `hardware`:**
     - **UI Crispness:** Strict `<= 300ms` UI transition cap (exempting modals/drawers/sheets/toasts/scroll-scenes).
     - **Living Craft (`[data-live-thing]`):** Requires an interactive domain workbench (`>= 2` real state-mutating controls) plus `[data-faux-ui]` (`software`) or `>= 4` real hardware photographs/dimensional specs (`hardware`).
   - **`studio`:**
     - Allows `<= 400ms` portfolio plate/case transitions; requires `>= 4` real case plates or living stage + interactive index/filter or scroll-choreographed case study.

3. **Real Pixel-Sampled Contrast + Dual APCA (`Lc`) & WCAG 2.2 Engine (`scripts/inspect.mjs`):**
   - **Color Normalization:** Resolve all computed CSS colors (`oklch()`, `oklab()`, `color(srgb ...)`, `rgb()`, `rgba()`) to sRGB via an offscreen `1×1` Canvas 2D context in the browser page — guaranteeing 100% browser-accurate color conversion with zero regex blind spots.
   - **Pixel-Sampled Background Over Media/Glass:** Whenever `effBg(el)` encounters a translucent background (`alpha < 0.95`), `backdrop-filter`, or a positioned background `<img>`/`<video>`/gradient scrim behind text, `inspect.mjs` captures the rendered viewport via CDP `Page.captureScreenshot`, decodes the bounding box of the text element (sampling the median/worst-case perimeter pixels around the glyphs), and computes true rendered contrast against the actual pixels behind the text.
   - **Dual Metric Ledger:** Compute and report both **WCAG 2.2** (`>= 4.5:1` body, `>= 3.0:1` large) and **APCA (`Lc`)** (`|Lc| >= 60` body text, `|Lc| >= 45` large display `>= 24px`/`>= 18.66px bold`, `|Lc| >= 75` for AAA bonus), aligned with `sunnyside-brand-system` v8.0's Perceptual Contrast Ledger.

---

## Consequences

- **Positive:**
  - Eliminates both false negatives (`ledger` skipping `oklch()` contrast) and false positives (`gloaming` failing against imaginary white behind a full-bleed blue-hour photo).
  - Allows high-craft editorial and hospitality pages (`editorial`, `place`) to breathe with authentic pacing and scroll-choreographed storytelling without sacrificing accessibility or token discipline.
  - Unifies perceptual contrast math (`APCA Lc` + `WCAG 2.2`) across `sunnyside-brand-system` v8.0 and `sunnyside-taste-ui` v3.0.
- **Trade-offs:**
  - Pixel-sampled contrast adds one CDP screenshot decode pass per scope (`light` + `dark`) during `inspect.mjs` (~150–300ms overhead), which is well within the `< 10s` gate budget.
  - `lint.mjs` must accept `--kind <kind>` so transition duration caps respect the active kind profile.

---

## Alternatives Rejected

1. **Keep One Universal Floor Across All 5 Kinds:** Rejected because it forces editorial/hospitality sites to bolt on contrived range-slider calculators just to satisfy `one-live-thing` and penalizes 350–450ms atmospheric mood transitions.
2. **DOM-Only CSS Gradient/Scrim Contrast Approximation:** Rejected because CSS `background-image`, layered `<img>` elements, `mix-blend-mode`, and `backdrop-filter` cannot be accurately resolved from DOM styles alone; only sampling rendered framebuffer pixels measures what humans actually see.

---

## Verification Criteria

- [ ] `inspect.mjs` resolves `oklch()` / `oklab()` / `color(srgb ...)` colors via Canvas 2D normalization and never silently skips elements with valid CSS Color 4 values.
- [ ] Re-running `inspect.mjs` on `gloaming.astro` pixel-samples the blue-hour photo + scrim behind `"The season"` and passes contrast cleanly (eliminating the false `1.13:1` failure).
- [ ] `inspect.mjs` outputs both `minContrast` (WCAG 2.2) and `minApcaLc` (APCA `|Lc|`) in light and dark scopes.
- [ ] `lint.mjs --kind editorial` permits `<= 450ms` ambient/scope transitions while still failing `> 300ms` button/control transitions and `transition: all`.
- [ ] `inspect.mjs --kind editorial` accepts `[data-live-thing="scroll-stage"]` when live scroll-linked state progression and reduced-motion static payoff are verified.

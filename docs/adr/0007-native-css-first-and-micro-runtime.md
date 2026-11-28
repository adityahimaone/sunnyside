# ADR-0007: Native CSS-First Architecture & Zero-Dependency Micro-Runtime

- **Status:** Accepted
- **Date:** 2026-11-29
- **Deciders:** Aditya Himawan (Design Director), Sunnyside Architecture Swarm
- **Scope:** `skills/sunnyside-taste-ui` (v3.0) — `scripts/scaffold-ui.mjs`, `scripts/effects.mjs`, `scripts/moments.mjs`, `references/motion.md`, `references/faux-ui-stages.md`, `references/product-flows.md`, `data/hero-layouts.json`, `data/gsap-presets.json`

---

## Context

`sunnyside-taste-ui` v2.1.0 documents ambitious motion physics, 11 hero layouts, design dials (`--variance / --motion / --density`), and living `stageshow` faux-UI stages, but its actual generators and references leave critical gaps that produce flat, static pages:

1. **No-Op Scaffolder (`scripts/scaffold-ui.mjs:50-59, 122-233`):**
   - `scaffold-ui.mjs` accepts `--hero`, `--variance`, `--motion`, `--density`, and `--kind`, yet only `--density` changes the emitted output (`padBlock` on line 59). All 11 hero IDs and `--variance`/`--motion` dials emit the exact same 2-column `.hero` split and a static `<div id="live" data-live-thing data-faux-ui>`.
2. **Stubbed Effects & Motion Selectors:**
   - `scripts/effects.mjs:36-49` returns 3 lines of prose advice (`allowedLayers` / `bannedLayers`) and emits zero reusable CSS or surface primitives (no specular glass rims, paper grain, ordered dither, or tactile controls).
   - `scripts/moments.mjs:30-34` hardcodes 2 preset names per `kind` while ignoring `--motion` (even `--motion 1` recommends `act-cursor-stage`, whose `data/gsap-presets.json:15` range is `[7, 10]`).
3. **Incomplete Faux-UI Stages & Toy Interactivity:**
   - `references/faux-ui-stages.md` omits `Phone` and `Receipt` stages despite `SKILL.md:35` advertising both, and describes `Act` cursor choreography in 4 prose bullets (`faux-ui-stages.md:181-187`) with zero working code and zero user-takeover handling.
   - In real builds (`ledger.astro:54-86, 104`, `causeway.astro:85`, `daybook.astro:90`), hero faux-UI stages are static HTML and `[data-live-thing]` workbenches rely on unstyled default browser `<input type="range">` controls with zero spring feel, zero scroll choreography, and zero View Transitions.

---

## Decision

We adopt a **Native CSS-First Architecture** paired with an **Optional Zero-Dependency Micro-Runtime** wired directly into `scaffold-ui.mjs`, `effects.mjs`, and `moments.mjs`:

1. **Native CSS-First Defaults (Zero JS Required):**
   - **Scroll-Driven Choreography:** Emit CSS Scroll-Driven Animations (`animation-timeline: view()` / `scroll()`) for scroll progress rails, `clip-path: inset()` photographic plate reveals, and subtle parallax/scale shifts, wrapped in `@supports (animation-timeline: view())` with clean static fallback.
   - **Zero-JS Entries & Spring Curves:** Use `@starting-style` for mount/popover entries and pre-computed CSS `linear()` spring easing tokens (`--ease-spring-snappy`, `--ease-spring-gentle`) in `effects.mjs` / `motion.md` — no GSAP or Framer Motion required for standard UI (`--motion 1..7`).
   - **View Transitions:** Emit opt-in `@view-transition { navigation: auto; }` and `document.startViewTransition()` helpers for day/night scope flips and tab/filter state swaps, gracefully bypassed under `prefers-reduced-motion: reduce`.
   - **Tactile Token-Pure Controls:** Ship CSS recipes in `effects.mjs` for custom scrubbable range sliders (with detent ticks and focus rings), `clip-path` sliding segmented tab pills, pointer-reactive `1px` specular rims (strictly for glass contracts), and mobile slide-over drawers.

2. **Optional Zero-Dependency Micro-Runtime (Vanilla ESM, `< 4 KB` gzipped, Stack-Agnostic):**
   - Runs identically in Astro (`<script>`), Next.js (`useEffect`), Svelte, Vue, or standalone HTML with zero external npm dependencies:
     - **Stageshow `Act` Controller (`Window`, `Terminal`, `Phone`, `Receipt`):** Animates a visible SVG cursor through domain-specific steps (`<= 3.5s` cycle), pauses offscreen via `IntersectionObserver` + `document.visibilityState`, **immediately yields control on first user pointer/keyboard interaction** (instant user takeover), and freezes on the populated payoff frame under `prefers-reduced-motion: reduce`.
     - **Interactive Workbench Primitives:** Accessible `⌘K` Command Palette (zero animation for 100+/day shortcuts), URL-synced filterable/sortable ledgers (`URLSearchParams` + `popstate` back-nav preservation), and keyboard-accessible comparison sliders.
     - **Velocity-Aware Spring Drawer:** Pointer-capture mobile nav / detail drawers with velocity dismissal (`|dx|/dt > 0.11`) and boundary damping.
     - **Opt-In Micro-Audio/Haptic Hook:** Strictly muted by default; optional Web Audio API subtle tick (`< 15ms` filtered click) only when user explicitly toggles sound on.

3. **Real Wiring Across `scaffold-ui.mjs`, `effects.mjs`, and `moments.mjs`:**
   - `scaffold-ui.mjs` must generate distinct structural skeletons for all **11 hero layouts** (`data/hero-layouts.json`), apply `--variance` (asymmetric grid ratios, alternating section polarity, pinned chapters), `--motion` (1–3 CSS-only micro, 4–7 CSS scroll-driven + tactile controls, 8–10 `Act` stage + pinned chapters), and `--kind` (domain-appropriate section grammar).
   - `effects.mjs` emits actual copy-pasteable, token-pure CSS layers matched to the brand kit's Surface Contract (using `var(--<ns>-*)`, zero raw literals).
   - `moments.mjs` strictly filters `data/gsap-presets.json` and native CSS recipes by `motionRange[0] <= motion <= motionRange[1]` before selecting `kind`-appropriate moments.

---

## Consequences

- **Positive:**
  - Every scaffolded page starts with genuine hero/layout differentiation and tactile craft instead of a bare 50/50 split and raw browser sliders.
  - Zero-JS progressive enhancement keeps bundle weight near zero, preserves `CLS === 0`, and guarantees full usability if JS fails or reduced motion is enabled.
  - Works seamlessly across Astro, Next.js, and static HTML without forcing React/GSAP/Framer Motion dependencies onto every host repo.
- **Trade-offs:**
  - `animation-timeline: view()` and `linear()` have progressive browser support (Chromium/Safari modern; older browsers fall back cleanly to static or `@supports`-gated transitions).
  - Maintaining 11 hero templates + 4 `stageshow` primitives in `scaffold-ui.mjs` / `references/` increases skill surface area and requires unit test coverage in `scripts/test/taste-ui.test.mjs`.

---

## Alternatives Rejected

1. **Mandatory GSAP + React Component Runtime:** Rejected because host repos include static Astro (`design-system`), plain HTML, and Next.js; forcing a heavy JS runtime violates progressive enhancement and inflates bundle budgets for `place`/`editorial` sites.
2. **Pure CSS Only (No JS Micro-Runtime):** Rejected because `Act` cursor stages with user takeover, `⌘K` command palettes, velocity-based touch drawers, and URL-synced live workbenches require lightweight client-side state.

---

## Verification Criteria

- [ ] `scaffold-ui.mjs --hero photo` vs `--hero editorial` vs `--hero product` vs `--hero triptych` produce measurably distinct CSS grid/layout structures (verified in `taste-ui.test.mjs`).
- [ ] `moments.mjs --kind software --motion 2` never returns a preset whose `motionRange` starts above `2`.
- [ ] `effects.mjs --slug <slug> --emit-css` outputs valid, zero-drift CSS (`lint.mjs` passes with `0 FAIL`) tailored to the kit's Surface Contract.
- [ ] `references/faux-ui-stages.md` ships complete, token-pure recipes for `Window`, `Terminal`, `Phone`, `Receipt`, and the `Act` controller with instant user takeover and reduced-motion static payoff.
- [ ] All interactive workbenches and `Act` stages pass `inspect.mjs` under `prefers-reduced-motion: reduce` with zero elements stuck at `opacity: 0`.

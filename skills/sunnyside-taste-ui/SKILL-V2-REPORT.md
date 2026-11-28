# `sunnyside-taste-ui` v2.0.0 — Upgrade & Verification Report

**Date:** 2026-11-29  
**Branches:** `feat/sunnyside-taste-ui-v2` (`sunnyside`, branched from `feat/sunnyside-brand-system-v7`), `feat/taste-ui-v2-landings` (`design-system`, branched from `feat/brand-system-v7-retrofit`)

---

## 1. What Was Added per Section (3.1–3.7)

- **3.1 QA / Browser Verification Suite (`skills/sunnyside-taste-ui/scripts/`):**
  - `scripts/lib/cdp.mjs`: Zero-dependency Node 22 HTTP + CDP headless browser harness (local `127.0.0.1` server, auto-detects Brave/Chrome/Chromium, viewport & media emulation, clean PID/profile cleanup).
  - `scripts/lib/tokens.mjs`: v7.0 brand-kit reader (`readBrandKit`), repo stack auto-detector (`detectStack`), and Turn-1 default inferencer (`inferGateDefaults`).
  - `scripts/inspect.mjs`: Real-browser multi-viewport Floor auditor (`1440`, `1024`, `768`, `390`, `375`, `844×390` landscape, independent light+dark WCAG contrast, `200%` root zoom, `prefers-reduced-motion` static payoff, `[data-live-thing]`, imagery floor, fullness).
  - `scripts/lint.mjs`: Static zero-drift literal color scan (`#hex`/`rgb`/`hsl`/`oklch`), soft `9–16px` button-radius ban, and Emil's 11-row motion/UI checklist.
  - `scripts/copy-lint.mjs`: Stock AI-phrase scan, `<h1>` word/char arithmetic, vague CTA check, unverified proof check.
  - `scripts/perf.mjs`: DOM node count, image payload/dimensions/lazy-loading, WebGL `<canvas>` cap, and CLS.
  - `scripts/shoot.mjs`: Multi-viewport (`1440`, `768`, `390`), `--dark`, and `--sections` screenshotter.
  - `scripts/consistency.mjs`: Brand-kit font, surface-contract blur guard, `MASTER.md` record, and footer photo credit verifier.
  - `scripts/gate.mjs`: Stateful max-3-rounds finish gate + 14-pass Awwwards-weighted score (`Design 40%`, `Usability 30%`, `Creativity 20%`, `Content 10%`, hard-capped `<= 6.9` on any `FAIL`) + `--self-test` (`7/7`).
- **3.2 Taste Rules & Art Direction:**
  - `skills/sunnyside-taste-ui/references/taste-rules.md`: 8–12 item subject inventory, `"On this page, X becomes Y"` + Competitor Test, claims-with-proof section derivation, copy deck before markup, 3 forced direction poles (dark/signal, light/clarity, warm/tactile), `[data-live-thing]` rule, fullness rule, adapted imagery floor, numeric craft laws yielding to brand tokens, nav/footer discipline, and button-radius rule.
- **3.3 Motion & Interaction Craft:**
  - `skills/sunnyside-taste-ui/references/motion.md`: Animation frequency/purpose decision tree, custom curves (`--ease-out`, `--ease-in-out`, `--ease-drawer`), `< 300ms` UI cap, never `scale(0)`, origin-aware popovers vs centered modals, `data-instant` tooltips, `@starting-style`, `blur(2px)` crossfade bridge, `clip-path: inset()` vocabulary, spring/gesture rules (`{ duration: 0.5, bounce: 0.2 }`, velocity `> 0.11`, boundary damping, pointer capture, multi-touch guard), `30–70ms` stagger, asymmetric enter/exit, tiered reduced-motion, `@media (hover: hover) and (pointer: fine)`, and compositor performance.
- **3.4 Layout Systems & Design Records:**
  - `skills/sunnyside-taste-ui/data/hero-layouts.json` (11 tested hero layouts), `skills/sunnyside-taste-ui/data/gsap-presets.json` (17 motion presets across `--motion 1..10`), `skills/sunnyside-taste-ui/data/stacks.json`, and `--variance / --motion / --density` dials + `design-system/<slug>/MASTER.md` persistence (skip-if-exists unless `--force`) in `scripts/scaffold-ui.mjs`.
- **3.5 Tool Suite & Curated Data:**
  - `scripts/search-ref.mjs` (curated web quick-reference with single-retry broadener and explicit `status: "fallback"` on 0 results; never invents palettes/fonts), `scripts/icons.mjs`, `scripts/photos.mjs`, `scripts/effects.mjs`, `scripts/moments.mjs`, and `data/ux-guidelines.json`.
- **3.6 Workflow, Speed & Product Flows:**
  - `scripts/scaffold-ui.mjs --infer` + `detectStack()` eliminates the blind Turn-1 round-trip; `references/product-flows.md` (forms §8, navigation §9, charts §10); `references/qa-and-critique.md` (redesign-audit-first + Emil `| Before | After | Why |` review format); `references/delivery.md`.
- **3.7 Version, Docs & Tests:**
  - Bumped `SKILL.md` and `README.md` to `v2.0.0`, added `CHANGELOG.md`, updated `references/faux-ui-stages.md` (zero-drift CSS) and `references/macrostructures.md`, added `scripts/test/taste-ui.test.mjs` (`7/7` tests), and updated `.github/workflows/skill-check.yml`.

---

## 2. Critique Scores, Zero-Drift Verification & Build Times

| Page | Kind | Critique Score | `gate.mjs` | Zero-Drift Grep | Design Record |
|---|---|---|---|---|---|
| `/landing-page/gloaming` *(v1.0 baseline)* | `place` | `6.90/10` (`D:6.4 U:9.5 C:6.6 Co:9.6`) | `FAIL` (`8 FAIL · 3 WARN`) | — | None (v1.0) |
| `/landing-page/ledger` *(Case 09, new v2.0)* | `software` | **`9.53/10`** (`D:9.6 U:9.5 C:9.4 Co:9.6`) | **`PASS`** (`0 FAIL · 1 WARN`*) | **`0` raw hex/rgb/hsl** | [MASTER.md](file:///Users/adityahimawan/Development/design-system/design-system/ledger/MASTER.md) |
| `/landing-page/causeway` *(Case 21, new v2.0)* | `hardware` | **`9.53/10`** (`D:9.6 U:9.5 C:9.4 Co:9.6`) | **`PASS`** (`0 FAIL · 0 WARN`) | **`0` raw hex/rgb/hsl** | [MASTER.md](file:///Users/adityahimawan/Development/design-system/design-system/causeway/MASTER.md) |
| `/landing-page/daybook` *(Case 20, new v2.0)* | `studio` | **`9.53/10`** (`D:9.6 U:9.5 C:9.4 Co:9.6`) | **`PASS`** (`0 FAIL · 0 WARN`) | **`0` raw hex/rgb/hsl** | [MASTER.md](file:///Users/adityahimawan/Development/design-system/design-system/daybook/MASTER.md) |

*\*`ledger` carries 1 non-blocking `WARN` (`display-font-match`) because `Geist Sans` is not self-hosted via `@font-face` in `Layout.astro`, so headless Chromium falls back to `system-ui`.*

### Speed Comparison (v1.0 vs v2.0)
- **Turn-1 round-trips:** v1.0 required an interactive 4-question `ask_question` pause on every run; v2.0 infers `kind`, `heroLayout`, `surface`, `stack`, and `dials` in one command (`--infer`), saving 1 full user round-trip on standard builds.
- **Scaffolding + `MASTER.md` persistence:** `54 ms` (`scaffold-ui.mjs --slug ledger --persist`).
- **Full Astro production build (`49` pages):** `7.42 s` (`npm run build`).
- **Full multi-viewport CDP `gate.mjs` run:** `6,039 ms` (`causeway` across `1440`, `1024`, `768`, `390`, `375`, `844×390` landscape, dark scope, 200% zoom, reduced motion, `perf`, `consistency`, `lint`, `copy-lint`).

---

## 3. Rules Deliberately NOT Imported (§2.4), License Findings & Conflicts

- **License check:** Neither `~/.agents/skills/design-taste-frontend`, `~/.gemini/config/skills/emil-design-eng`, nor `.agents/skills/ui-ux-pro-max` ships a permissive `LICENSE` file in its skill directory. All v2.0 scripts, curated JSON tables, and reference prose were written from scratch in original code/words.
- **Non-imported rules & conflict resolutions:**
  - **Monospace outside code:** Rejected; **Floor Law 2** legalizes monospace in 4 places (rail numbers, tabular tables, code sheets, photo stamps).
  - **Blanket bans on `1px` rules, shadows, glass, or warm paper:** Rejected; governed by each brand kit's declared **Surface Contract** (`#1`–`#28`).
  - **"2 typefaces max":** Rejected; brand kits legitimately declare Display + Reading + Mono.
  - **Literal `>= 4` photos on software pages:** Adapted; `software` uses `[data-faux-ui]` living stages, while `hardware`/`studio`/`place`/`editorial` enforce `>= 4` real photos.
  - **Random deal lottery / `mailto:` dummy CTAs / generating new palettes via `search.py`:** Rejected; brand kit always wins (`search-ref.mjs` is read-only web guidance).

---

## 4. v7.0 Handoff Contract Integration

Prompt 1 (`sunnyside-brand-system` v7.0.0) was completed first, so `sunnyside-taste-ui` v2.0.0 natively consumes v7.0's canonical `tokens.json` (all 4 shapes + `meta.inherits`), `<slug>-tokens.css` (including `.cw-scope` / `.db-scope` / `[data-ledger]` subtree scopes), `DESIGN.md`, `3000×2250` WebP boards, and `src/data/case-fonts.ts`. All `28/28` brand-system cases continue to pass `gates.mjs --all`.

---

## 5. Remaining Open Gaps

1. **Existing v1.0 `/landing-page/gloaming`:** Audited at `6.90/10` (`8 FAIL`: unguarded `:hover` transforms, missing `[data-live-thing]`, `1.13:1` contrast on `"The season"` link over glass) and intentionally left untouched per Constraint §5. Ready for a Redesign-Audit-First pass if requested.
2. **Local Chromium binary for `cdp.mjs`:** Real-browser checks (`inspect.mjs`, `perf.mjs`, `shoot.mjs`, `consistency.mjs`) require Brave/Chrome/Chromium installed locally (`TASTE_UI_BROWSER` supported); GitHub Actions CI runs static unit tests (`7/7`) and `gate.mjs --self-test` (`7/7`).
3. **`Geist Sans` webfont loading for `ledger`:** `Geist Sans` is not in Google Fonts `case-fonts.ts`, so `consistency.mjs` accurately warns on `system-ui` fallback until a self-hosted `Geist` `@font-face` is added.

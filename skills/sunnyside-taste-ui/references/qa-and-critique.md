# QA, Real-Browser Inspection & 14-Pass Critique (v2.0)

Load this reference during verification and redesign audits.

---

## 1. Tool Suite (`scripts/`)

| Script | Purpose |
|---|---|
| `lint.mjs` | Static scan: zero-drift raw colors, soft-button-radius ban, Emil 11-row motion/UI checklist |
| `copy-lint.mjs` | Copy deck & markup scan: stock AI phrases, H1 word/char caps, vague CTAs, unverified proof |
| `inspect.mjs` | Real-browser CDP audit across `1440`, `1024`, `768`, `390`, `375` + `844×390` landscape, dark contrast, 200% zoom, reduced motion |
| `perf.mjs` | DOM node count, image weight/dims/lazy, WebGL cap, CLS |
| `shoot.mjs` | Multi-viewport (`1440`, `768`, `390`), `--dark`, and `--sections` PNG captures |
| `consistency.mjs` | Brand-kit font, surface-contract fidelity, `MASTER.md` record, and footer photo credit check |
| `gate.mjs` | Stateful finish gate (max **3 fix rounds**) + 14-pass Awwwards-weighted score |

---

## 2. 14-Pass Critique Rubric (Weighted 10.0)

- **Design (40%):** (1) Token & surface fidelity, (2) Type scale (`h1/body >= 2.4`) & `h1 <= 2` lines, (3) Light & dark contrast (`>= 4.5:1` body, `>= 3:1` large), (4) Equal edges & spatial rhythm, (5) Fullness & visual substance.
- **Usability (30%):** (6) Zero overflow `1440..375` + landscape, (7) `:focus-visible` & sticky-bar clearance, (8) Target sizes (`>= 24px`, mobile CTAs `>= 44px`), (9) Reduced-motion static payoff & 200% zoom resilience.
- **Creativity (20%):** (10) Idea sentence & non-template hero, (11) Living `[data-live-thing]` & `[data-faux-ui]` / photography craft, (12) Motion discipline.
- **Content (10%):** (13) Anti-slop copy & headline arithmetic, (14) Honest proof & photo credits.

**Hard Cap:** Any `FAIL` from `lint.mjs`, `copy-lint.mjs`, `inspect.mjs`, `perf.mjs`, or `consistency.mjs` caps the score at `<= 6.9/10` (`GATE: FAIL`). Fix top 3 issues per round, max 3 rounds. Judge **only the rendered screenshots and measured output**.

---

## 3. Canonical Web Pre-Delivery Checklist

- [ ] Tested at `1440×900`, `1024×768`, `768×1024`, `390×844`, `375×667`, and `844×390` landscape (`scrollWidth === clientWidth`).
- [ ] Dark/night scope contrast verified independently (`inspect.mjs --check-dark`), never inferred from light mode.
- [ ] Verified under `prefers-reduced-motion: reduce` (nothing stuck at `opacity: 0`) and `200%` root font zoom.
- [ ] All controls `>= 24×24px` (mobile primary CTAs `>= 44px` tall), visible `:focus-visible` ring, nothing hidden under sticky headers.
- [ ] Zero raw `#hex` / `rgb()` / `oklch()` literals in landing CSS (`lint.mjs`).

---

## 4. Emil UI Review Format (`| Before | After | Why |`)

When auditing or reporting UI code fixes, always format findings as a markdown table:

| Before | After | Why |
|---|---|---|
| `transition: all 200ms` | `transition: transform 160ms var(--ease-out)` | Specify exact GPU properties |
| `transform: scale(0)` | `transform: scale(0.95); opacity: 0` | Elements should not appear from nothing |
| `ease-in` on popover | `cubic-bezier(0.23, 1, 0.32, 1)` | `ease-in` feels sluggish at start |
| `.card:hover { transform: ... }` | `@media (hover: hover) and (pointer: fine) { ... }` | Prevent sticky hover on touch screens |

---

## 5. Redesign-Audit-First & 0-Results Discipline

- **Existing page redesign:** Run `lint.mjs` + `inspect.mjs` + `shoot.mjs` on the existing page **first**, list measured findings and keep real domain copy/behavior before redrawing.
- **0-results / fallback rule:** In `search-ref.mjs` or browser/asset lookups, retry once with a broader term; if still empty, label any fallback explicitly as a fallback and **never report an unrun check as passing**.

---

## v2.1.0 Scoring Rubric & Auditable `.taste-ui/gate-<slug>.json` Schema

- **Base scores & failure penalties (unchanged):**
  - Design (`40%`): base `9.6`, `-0.8` per Design rule finding.
  - Usability (`30%`): base `9.5`, `-0.8` per Usability rule finding.
  - Creativity (`20%`): base `9.4`, `-0.7` per Creativity rule finding.
  - Content (`10%`): base `9.6`, `-0.9` per Content rule finding.
  - Any `FAIL` caps weighted total at `<= 6.9`.
- **Measured positive bonuses (v2.1.0, clamped at `10.0` per dimension):**
  - Design: `+0.15` `high-contrast-aaa` (`minContrast >= 7.0`), `+0.15` `expressive-type-scale` (`typeRatio >= 3.0`), `+0.10` `zero-lint-consistency-warns`.
  - Usability: `+0.20` `zero-cls-lean-dom` (`cls === 0 && domNodes <= 400`), `+0.15` `strict-image-hygiene` (0 missing dims & 0 missing `loading="lazy"`), `+0.15` `zoom-and-target-clean`.
  - Creativity: `+0.20` `multi-control-live-thing` (`liveThingControls >= 3`), `+0.20` `dual-stage-or-rich-plates` (`hasFauxUi || realPhotoCount >= 2`), `+0.20` `interactive-dual-scope` (`hasThemeToggle`).
  - Content: `+0.20` `tight-h1-arithmetic` (`1 <= h1Words <= 6 && 1 <= h1Chars <= 42`), `+0.20` `thorough-master-record` (`inventoryCount >= 9 && claimsCount >= 3`).
- **Persisted JSON fields (`.taste-ui/gate-<slug>.json`):** `rubricVersion` (`"2.1.0"`), `slug`, `kind`, `round`, `status`, `score`, `baseScores`, `bonuses`, `bonusDetails`, `penalties`, `breakdown`, `metrics`, `failCount`, `warnCount`, `findings`, `updatedAt`.

## Worked Examples (Verified Cases)

- **Ledger (`software`):** Self-hosted `Geist Sans` (`public/fonts/geist/Geist.ttf`) and `Geist Mono` (`geist-mono.woff2`) resolve `font-family` cleanly with `0 FAIL · 0 WARN`, `10`-item `MASTER.md` inventory, and differentiated `gate.mjs` score above `9.53`.
- **Gloaming (`editorial`):** Existing v1.0 case audited directly with `gate.mjs` to establish a baseline without modifying its design.

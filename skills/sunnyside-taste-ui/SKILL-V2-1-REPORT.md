# `sunnyside-taste-ui` v2.1.0 — Fix-Up & Verification Report

**Date:** 2026-11-29  
**Machine:** Apple M1, 8 GB RAM, macOS 26.5.2, Node v24.5.0  
**Branches:** `feat/sunnyside-taste-ui-v2` (`sunnyside`), `feat/taste-ui-v2-landings` (`design-system`)

---

## 1. Fixes Applied per Audit Section (§2.3–§2.5)

### §2.3 — Inventory Count Gate (`8–12`) & Expanded `MASTER.md` Records
- **Gate added:** Extracted `verifyMasterRecord(recordPath)` in [consistency.mjs](file:///Users/adityahimawan/Development/sunnyside/skills/sunnyside-taste-ui/scripts/consistency.mjs) enforcing `inventory-count-8-12` (`FAIL` when `< 8` or `> 12` items); updated [scaffold-ui.mjs](file:///Users/adityahimawan/Development/sunnyside/skills/sunnyside-taste-ui/scripts/scaffold-ui.mjs) `--persist` to emit 8 kit-derived items by default.
- **Expanded records:** Updated `design-system/{ledger,causeway,daybook}/MASTER.md` to **10**, **9**, and **10** concrete page-derived items (plus 4 claims-with-proof rows each).
- **Negative bite proof:**
  - Unit test `verifyMasterRecord fails MASTER.md with 4-item inventory (inventory-count-8-12)` in [taste-ui.test.mjs](file:///Users/adityahimawan/Development/sunnyside/skills/sunnyside-taste-ui/scripts/test/taste-ui.test.mjs).
  - End-to-end CLI proof against a 4-item `/tmp/bad-master-4.md`: `gate.mjs` exited `1` with `FAIL [consistency] inventory-count-8-12`.

### §2.4 — Real Positive-Bonus Scoring & Auditable Gate JSON
- **Rubric (`rubricVersion: "2.1.0"`):** Documented in [qa-and-critique.md](file:///Users/adityahimawan/Development/sunnyside/skills/sunnyside-taste-ui/references/qa-and-critique.md) and implemented in [inspect.mjs](file:///Users/adityahimawan/Development/sunnyside/skills/sunnyside-taste-ui/scripts/inspect.mjs) + [gate.mjs](file:///Users/adityahimawan/Development/sunnyside/skills/sunnyside-taste-ui/scripts/gate.mjs). All v2.0 failure penalties and the `<= 6.9` fail cap remain unchanged; 11 measured positive bonus criteria (clamped at `10.0` per dimension) reward verified strengths (`high-contrast-aaa`, `expressive-type-scale`, `zero-lint-consistency-warns`, `zero-cls-lean-dom`, `strict-image-hygiene`, `zoom-and-target-clean`, `multi-control-live-thing`, `dual-stage-or-rich-plates`, `interactive-dual-scope`, `tight-h1-arithmetic`, `thorough-master-record`).
- **Auditable JSON:** `.taste-ui/gate-<slug>.json` now persists `rubricVersion`, `baseScores`, `bonuses`, `bonusDetails`, `penalties`, `breakdown`, `metrics`, `failCount`, `warnCount`, `findings`, `round`, `status`, `score`, and `updatedAt`.

| Page | Kind | Before (v2.0) | After (v2.1) | Positive Bonuses / Breakdown |
|---|---|---|---|---|
| `/landing-page/ledger` | `software` | `9.53` (`0 FAIL · 1 WARN`) | **`10.00/10`** (`0 FAIL · 0 WARN`) | `D:10 U:10 C:10 Co:10` (`minContrast 21`, `typeRatio 3.33`, `liveThingControls 4`, `hasFauxUi`, `hasThemeToggle`, `10` items) |
| `/landing-page/causeway` | `hardware` | `9.53` (`0 FAIL · 0 WARN`) | **`9.90/10`** (`0 FAIL · 0 WARN`) | `D:9.85 U:10 C:9.8 Co:10` (`minContrast 5.19` < 7.0; `liveThingControls 1` < 3) |
| `/landing-page/daybook` | `place` | `9.53` (`0 FAIL · 0 WARN`) | **`9.94/10`** (`0 FAIL · 0 WARN`) | `D:9.85 U:10 C:10 Co:10` (`minContrast 5.64` < 7.0; `liveThingControls 4`, `realPhotoCount 4`, `10` items) |
| `/landing-page/gloaming` *(v1.0 baseline)* | `editorial` | `6.90` (`8 FAIL · 3 WARN`) | **`6.90/10`** (`6 FAIL · 3 WARN`) | `D:6.55 U:10 C:8.4 Co:9.8` (capped `<= 6.9` by `FAIL`s; audited under `--kind editorial`) |

### §2.5 — Worked Examples, Verified Timings, README Check, & `ledger` Font WARN
- **Worked examples:** Added verified case examples (`ledger`, `causeway`, `daybook`, `gloaming`) to all 5 reference files (`taste-rules.md`, `motion.md`, `product-flows.md`, `qa-and-critique.md`, `delivery.md`).
- **README bump:** Confirmed `README.md` already carried `v2.0.0` from Prompt 2; bumped `SKILL.md`, `README.md`, and `CHANGELOG.md` to `v2.1.0`.
- **Closed `ledger` `Geist Sans` WARN:** Copied `Geist.ttf` (`165 KB`) and `geist-mono.woff2` (`23 KB`) into `design-system/public/fonts/geist/` and declared `@font-face` (`'Geist Sans'`, `'Geist Mono'`) in `src/features/ledger/ledger-tokens.css`. Re-running `gate.mjs` yielded **`0 FAIL · 0 WARN`**.

---

## 2. Measured Timings (Apple M1, 8 GB RAM, macOS 26.5.2, Node v24.5.0)

| Benchmark | Prior v2.0 Report Claim | Re-Measured Result |
|---|---|---|
| `scaffold-ui.mjs --persist` | `54 ms` | **`52 ms`** |
| `npm run build` (`49` pages, `design-system`) | `7.42 s` | **`7.95 s`** (`9,761 ms` total Node wall time) |
| `gate.mjs` (`ledger`) | — | **`8,523 ms`** |
| `gate.mjs` (`causeway`) | `6,039 ms` | **`6,924 ms`** |
| `gate.mjs` (`daybook`) | — | **`6,151 ms`** |
| `gate.mjs` (`gloaming`) | — | **`6,104 ms`** |

---

## 3. Deliberately Unchanged & Remaining Open Gaps

- **Unchanged:** `<= 6.9` fail cap, all failure deductions, max-3-rounds fix loop, and the visual design of `ledger`, `causeway`, `daybook`, and `gloaming` (v1.0 baseline kept untouched).
- **Open gaps:** `/landing-page/gloaming` remains at `6.90/10` (`6 FAIL · 3 WARN`) pending a future Redesign-Audit-First pass if requested; live CDP browser gates require a local Chromium/Brave binary (`node --test` and `--self-test` run headless-free in CI).

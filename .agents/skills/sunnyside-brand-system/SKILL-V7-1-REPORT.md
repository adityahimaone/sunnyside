# `sunnyside-brand-system` v7.1.0 — Fix-Up & Verification Report

**Date:** 2026-11-29  
**Machine:** Apple M1, 8 GB RAM, macOS 26.5.2, Node v24.5.0  
**Branches:** `feat/sunnyside-taste-ui-v2` (`sunnyside`), `feat/taste-ui-v2-landings` (`design-system`)

---

## 1. Fixes Applied per Audit Section (§2.1–§2.2)

### §2.1 — 26-Case `.brand.json` Backfill & Round-Trip Proof
- **What changed:**
  - Extended [forge.mjs](file:///Users/adityahimawan/Development/sunnyside/skills/sunnyside-brand-system/scripts/forge.mjs) with declarative `spec.overrides` support (`svgs`, `castSvgs`, `skipGeneratedFields`, `skipBrandkitHtml`, `publicTokensCopy`, `tokensJson`, `tokensCss`, `designMd`, `reason`, `deviations`, `boardNote`) and ensured `registerCaseInHost` creates `src/pages/design-system/` recursively.
  - Extended [brandkit-board.mjs](file:///Users/adityahimawan/Development/sunnyside/skills/sunnyside-brand-system/scripts/brandkit-board.mjs) with `writeHtml = true` option.
  - Backfilled all **26** missing `brand/<slug>.brand.json` specs (plus updated `gloaming.brand.json`) in `design-system/brand/` (`28/28` total specs present).
- **Round-trip verification:**
  - All **28/28** cases round-tripped in temp directories with **`total diffs = 0`** across SVGs, cast marks, `tokens.json`, `<slug>-tokens.css`, and `DESIGN.md`; WebP boards ranged `49 KB..267 KB` (all `<= 750 KB`).
  - **Override honesty:** `27/28` retrofitted/legacy cases declare `spec.overrides` with explicit `reason` and `deviations` preserving exact shipped hand-tuned marks, multi-layer CSS scopes, legacy token schemas, and editorial `DESIGN.md` prose without redesign; `cairn` (new v7.0 case) regenerates with zero overrides.
- **2-case delete-and-regenerate proof:**
  - Selected `causeway` and `arete` at random, deleted their generated outputs in temp copies, regenerated from `brand/<slug>.brand.json` alone:
    - `causeway`: `0` diffs, `gates=ALL_PASS`
    - `arete`: `0` diffs, `gates=ALL_PASS`

### §2.2 — Stale Documentation Cleanup, `--check-docs`, & Verified Timings
- **Stale citations removed:** Fixed `SKILL.md:188` (`field-forge.mjs`), `SKILL.md:219` (`1500 × 1125` / `<slug>-brandkit.png`), and swept `README.md`, `CHANGELOG.md`, `SKILL-V7-REPORT.md`, `templates/{single-page.html,brandkit.html}`, `examples/{sunnyside.md,vitrine.md}`, `references/{logo-system.md,craft-bar.md,form-theming.md,gates.md,figma-export.md}`, and `scripts/{assets.mjs,qa.mjs}` to remove all references to deleted v6 scripts and `1500 × 1125` PNG boards.
- **Automated doc-consistency gate:** Added `checkSkillDocs(repoRoot)` + `--check-docs` CLI flag to [gates.mjs](file:///Users/adityahimawan/Development/sunnyside/skills/sunnyside-brand-system/scripts/gates.mjs), wired it into [skill-check.yml](file:///Users/adityahimawan/Development/sunnyside/.github/workflows/skill-check.yml), and added a negative unit test (`checkSkillDocs fails when a temp SKILL.md cites a deleted script`) in [gates.test.mjs](file:///Users/adityahimawan/Development/sunnyside/skills/sunnyside-brand-system/scripts/test/gates.test.mjs).
- **Report wording fix:** Updated [SKILL-V7-REPORT.md](file:///Users/adityahimawan/Development/sunnyside/skills/sunnyside-brand-system/SKILL-V7-REPORT.md) to state the exact `tokens.json` rule (`28/28` canonical `src/features/<slug>/tokens.json`; `4/28` optional drift-checked `public/brand/<slug>/tokens.json` in `arete`, `cairn`, `quieta`, `tavola`).

---

## 2. Measured Timings (Apple M1, 8 GB RAM, macOS 26.5.2, Node v24.5.0)

| Benchmark | Prior v7.0 Report Claim | Re-Measured Result |
|---|---|---|
| Historical v6.0 `forge.mjs` (no board, `b46b417~1`) | `267.3 ms` | **`167 ms`** |
| Historical v6.0 `forge.mjs --board` (`b46b417~1`) | `467.7 ms` (no board) | **`192 ms`** (`board exists: false`) |
| Full single-pass `cairn` (`--board --register --figma --gates`) | `1,560 ms` | **`1,067 ms`** internal (`1,128 ms` total Node wall time) |
| `npm run build` (`design-system`) | `46` pages in `8.16 s` | **`49` pages in `7.95 s`** (`9,761 ms` total Node wall time) |

---

## 3. Deliberately Unchanged & Remaining Open Gaps

- **Unchanged:** Core 7 pillars, 28 surface contracts, Step 0 7-question gate, shipped palettes/geometry of the 28 cases, and `meta.legacy: true` exemptions on pre-v7 cases.
- **Open gaps:** `27/28` retrofitted specs rely on `spec.overrides` to preserve shipped hand-tuned deliverables byte-identically without redesign; `brandkit-board.mjs` uses `sharp` from the host `node_modules` (falling back to Chromium/Brave + `cwebp` if absent).

# Persisted Design Record & Delivery Report Spec (v2.0)

Load this reference when persisting `MASTER.md` or writing the final delivery summary.

---

## 1. Persisted Design Record (`design-system/<slug>/MASTER.md`)

Created via `scripts/scaffold-ui.mjs --persist` (skips overwriting existing `MASTER.md` unless `--force` is explicitly authorized):

- Brand metadata (`slug`, `kind`, `hero`, `stack`, `surface`, `polarity`, `namespace`, `--variance/--motion/--density` dials, fonts).
- Subject inventory (8–12 domain items).
- Idea sentence (`"On this page, X becomes Y."`) passing the Competitor Test.
- Claims-with-proof table.
- Pre-markup Copy Deck (`h1`, lede, primary CTA).
- Optional per-page overrides in `design-system/<slug>/pages/<page>.md`.

---

## 2. Mandatory Delivery Report

Every completed build must report:
1. **Direction & Dials:** Chosen pole, hero layout (`1` of `11`), `--variance / --motion / --density`, and any redraw reason.
2. **Idea Sentence & Live Thing:** Exact `"On this page, X becomes Y"` sentence and what `[data-live-thing]` does on desktop & mobile.
3. **Measured Gate & Critique Scores:** `gate.mjs` status (`PASS`/`OPEN`), weighted `X.X/10` score + `(D / U / C / Co)` breakdown, and viewport check summary (`1440..375`, landscape, dark contrast, reduced motion).
4. **Zero-Drift & Provenance:** Confirmation of zero raw hex/arbitrary values, plus photography provenance credits (`photos.mjs --credits`) and any stand-ins or sample data clearly labeled.
5. **Unchecked Items:** Explicitly state anything that could not be verified — never claim an unrun check passed.

---

## Worked Example (Verified Delivery)

```text
Brand Kit:   Ledger (ledger · software · Tactile Glass & Crisp Grid)
Build:       dist/landing-page/ledger/index.html (Astro static build)
Fonts:       Geist Sans + Geist Mono self-hosted under public/fonts/geist/
Gate:        PASS · round 1/3 · 0 FAIL · 0 WARN (rubricVersion 2.1.0)
Record:      design-system/ledger/MASTER.md (10 inventory items · 4 claims-with-proof)
Artifact:    .taste-ui/gate-ledger.json (persisted breakdown, bonuses, metrics, findings)
```

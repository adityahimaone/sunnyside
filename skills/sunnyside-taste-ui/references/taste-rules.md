# Taste Rules & Art Direction (v2.0)

Load this reference before writing copy or layout markup. **Hierarchy rule:** whenever a taste rule conflicts with a Floor law or an explicit brand-kit declaration (`tokens.json` / `DESIGN.md`), **the Floor and brand kit win**.

---

## 1. Pre-Markup Sequence (Subject → Idea → Claims → Copy Deck)

1. **Subject Inventory (8–12 items):** List 8–12 real, concrete nouns from the brief and brand kit (materials, tools, measurements, routes, places, artifacts — never generic SaaS filler).
2. **Idea Sentence + Competitor Test:** Write one sentence:
   > *"On this page, [subject] becomes [concrete visual/structural transformation]."*
   Apply the **Competitor Test**: if you swap the brand name for its nearest competitor and the sentence still holds, the idea belongs to the category, not the brand — rewrite until only this brand owns it.
3. **Argument-First Section Derivation:** List the page as **claims with proof** (`Claim → Proof`). Delete any section that has no distinct claim instead of blindly copying a macrostructure menu.
4. **Copy Deck Before Markup:** Write every headline, lede, CTA, and table cell before touching HTML/CSS:
   - `<h1>`: **≤ 2 lines** across `1440px`, `1024px`, and `390px` (median ~5 words, ~32 chars safe, hard cap 12 words / 56 chars).
   - **Full content:** no `"Lorem ipsum"`, no placeholder `"Acme"` rows, no invented testimonials/user counts.
   - **CTAs:** verb + domain object (`"Open ledger console"`, `"Inspect frame geometry"`), never bare `"Learn more"` or `"Click here"`.

---

## 2. Forced Direction Choice (3 Style Poles)

Never blend a fresh direction back into a generic hero-and-3-cards layout. When choosing a direction (or presenting 3 directions before locking `MASTER.md`), anchor on 3 distinct structural poles matched to the brand kit's surface:

1. **Dark / Signal-Lit Instrument** *(e.g. GhostCook pole)*: Near-black or deep mineral ground, sharp `<h1>`, one high-contrast signal accent, cropped living product/ledger stage, generous dark breathing room.
2. **Light / Airy Clarity** *(e.g. Scatter pole)*: Pale paper or cool sky ground, centred or split wordmark + pill/sharp CTA, clean node/flow or metric bands, crisp tabular proof.
3. **Warm / Tactile Physical** *(e.g. Asky pole)*: Warm uncoated paper/linen ground, real photography + cropped physical plates or receipts, distinct tactile cards, full-width brand wordmark close.

Choose **by fit** with the brand kit's `surface` and `kind`. Once locked in `design-system/<slug>/MASTER.md`, only redraw for a stated structural reason.

---

## 3. One Live Thing, Fullness & Adapted Imagery Floor

- **One Live Thing (`[data-live-thing]`):** Every landing page must include **at least one** real interactive element wired to real domain values (a filterable ledger, geometry/dose calculator, scope/frame comparator, or live receipt estimator) that works on `390px` mobile and degrades to a useful static state without JS.
- **Fullness Rule:** De-ornamented pages fail if they feel empty. Fail any build with `>= 2` near-empty sections (`height < 220px` and `< 80` chars). Fill with typographic scale, real domain copy, and real visuals; allow at most **one** deliberate rest band per page.
- **Adapted Imagery Floor:**
  - `hardware`, `studio`, `place`, `editorial`: **≥ 4 real photographs** (`<img>` `.webp`/`.jpg`, SVG marks do not count). Sourcing order: (1) supplied brand archive plates (`public/brand/<slug>/`), (2) bespoke/generated project renders, (3) open collections with provenance, (4) drawn in code.
  - `software`: `[data-faux-ui]` living product stage (`Window`/`Terminal`/`Phone`/`Receipt`) counts as the lead visual alongside real product fragments (no grey wireframe boxes).
  - **Credits:** Include one concise provenance credit line in `<footer>` when photographs are rendered (generated via `scripts/photos.mjs --credits`).

---

## 4. Numeric Craft Laws (Yielding to Brand Tokens)

Brand tokens supply the **values**; these laws govern the **relationships**:

- **Type scale:** `h1 / body` ratio **≥ 2.4** (target median ~4.3 on editorial/display covers); display tracking `-0.02em` to `-0.05em`; display leading `0.88–1.06`.
- **Body prose:** `16px–20px`, line-height `1.45–1.65`, measure `45–70ch`, `≤ 5` distinct type sizes per page.
- **Spatial rhythm:** section vertical padding `96px–180px` (`min(80vh, 760px)` for hero/lead bands), single container grid with equal left/right margins (`16px–48px` responsive gutter).
- **Nav & Footer discipline:** `<header>` holds wordmark + `3–5` plain links + `<= 1` action (no search bars or badge clutter). `<footer>` is a designed close carrying the brand name at scale + provenance credits.
- **Button-Radius Rule:** Buttons are **flat (`0px`)**, **crisp (`<= 6px`)**, or **pill (`999px`)**, unless the brand kit explicitly declares another `var(--<ns>-radius-*)` token. Hardcoded `9px–16px` "soft" button radii are banned by `lint.mjs`.

---

## 5. Deliberately NOT Imported (Guardrails & Conflict Resolution)

| External Pattern Rejected | Reason / Sunnyside Rule That Wins |
|---|---|
| Blanket ban on monospace outside code | **Floor Law 2** deliberately legalizes monospace in 4 places (rail numbers, tabular tables, code sheets, photo stamps). |
| Blanket ban on 1px rules, shadows, or glass | Surface `#19 Liquid glass` & ledgers rely on `1px` rules and specular rims; governed by **Pillar 1 (Surface Contract)**. |
| Blanket ban on warm paper / cream+terracotta | Warm paper (`#F6F3EC`, `#FAF7F2`) is Sunnyside's core material identity. |
| Blanket "2 typefaces max" | Brand kits legitimately pair Display + Reading + Mono (`tokens.json`). |
| Literal ≥ 4 photos on software pages | Adapted: `software` uses living `[data-faux-ui]` product stages; `>= 4` photos applies to `hardware`/`studio`/`place`/`editorial`. |
| Random deal lottery & seed numbers | Brand kit already defines identity; `scaffold-ui.mjs --infer` + fit-based choice replaces random dice. |
| `mailto:` / `#checkout` dummy CTAs | Sunnyside builds real routes and product flows. |
| Auto-generating new palettes/fonts (`search.py`) | Contradicts **Zero-Drift Brand Ingestion**; `search-ref.mjs` is read-only web guidance. |

---

## Worked Examples (Verified Cases)

- **Ledger (`software` · glass pane):**
  - *Subject Inventory (10 items):* 1. Split ledger row, 2. Receipt OCR crop, 3. Uncategorized inbox queue, 4. Settlement batch timestamp, 5. Category tag chip, 6. Reconciliation variance delta, 7. Period close lock, 8. Multi-currency FX rate, 9. Export CSV/JSON button, 10. Audit-trail hash.
  - *Idea Sentence:* "On this page, bookkeeping software becomes a tactile glass audit desk where every split line and variance chip settles live."
  - *Competitor Test:* Fails if swapped to QuickBooks/Xero because the glass audit desk + live split-settlement micro-ledger is tied directly to Ledger's Tactile Glass & Crisp Grid surface.
- **Daybook (`place` · editorial gallery):**
  - *Subject Inventory (10 items):* 1. Film-grain bookshop interior plate, 2. Staff handwritten shelf card, 3. Sunday poetry reading broadside, 4. Linen-bound stock ledger, 5. Espresso bar counter ticket, 6. Press-printed bookmark, 7. Neighborhood reading hours, 8. Author signing table, 9. Window display seasonal rotation, 10. Mail-order parcel stamp.
  - *Idea Sentence:* "On this page, an independent bookshop becomes an editorial reading room with archival film plates and a live shelf-note selector."
  - *Competitor Test:* Fails for Amazon/Barnes & Noble because it is anchored to Daybook's physical shelf cards, reading hours, and archival plates.

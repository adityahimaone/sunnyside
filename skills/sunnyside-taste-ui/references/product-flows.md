# Product Flows: Forms, Navigation & Telemetry Charts (v2.0)

Load this reference when building multi-screen product flows, interactive workbenches, reservation receipts, or telemetry/spec ledgers.

---

## 1. Forms & Interactive Workbenches

- **Explicit labels:** Every input has a visible `<label for="...">`; placeholders are formatting hints, never labels.
- **Inline validation on blur:** Validate after first blur/change; never show angry red errors before the user finishes typing.
- **Preserve user input:** Never clear form values on validation failure or submission error.
- **Error summary with focus:** Multi-field submit errors must render a linked summary above the form and move keyboard focus to it.
- **Forgiving input & paste:** Never block `paste` on email, token, or password fields; trim accidental leading/trailing whitespace automatically.
- **Dirty-state guard:** Warn before discarding unsaved edits in multi-step forms or configuration workbenches.

---

## 2. Navigation, URL State & Route Focus

- **Deep linking:** Shareable filters, tabs, and workbench presets should reflect in URL search params or hash (`?scope=night`, `#ledger`).
- **Predictable back navigation:** Browser Back restores previous filter/drawer state rather than wiping the page.
- **Skip link & landmark focus:** Place `<a class="skip" href="#main">Skip to content</a>` first in DOM order; on client-side route transitions, move focus to `<main>` or `<h1>`.
- **Header restraint:** Wordmark + `3–5` plain links + `<= 1` action.

---

## 3. Telemetry, Ledgers & Data Visualizations

- **Match visual to data:**
  - Exact multi-attribute comparison → **tabular ledger** (`font-variant-numeric: tabular-nums`).
  - Time series → line/step chart with explicit time granularity (`day / week / month`).
  - Categorical counts → horizontal/vertical bar with direct value labels.
- **Screen-reader & keyboard parity:** Pair visual charts with an accessible `<table>` or concise `aria-label` summary; every interactive data point must be keyboard-focusable (`Tab`/`Arrow`/`Enter`), never hover-only.
- **Non-color encoding:** Never rely on color alone for status (`PASS`/`FAIL`, healthy/degraded) — always pair with text label, symbol, or numeric badge.

---

## Worked Examples (Verified Cases)

- **Ledger (`software` — dual-scope light/dark):**
  - *Controls:* Header theme toggle (`aria-pressed` switches `data-theme="light" | "dark"` on `[data-ledger]`), live split-ledger filter tabs, and reconciliation period selector.
  - *Empty / Error / Status states:* Unmatched entry row pairs amber/red ink with explicit `UNMATCHED` / `SETTLED` text badges and tabular amounts (`font-variant-numeric: tabular-nums`), never relying on color alone.
- **Causeway (`hardware` — telemetry console):**
  - *Controls:* Node channel switcher (`CH-01`..`CH-04`) updating latency, packet loss, and threshold status simultaneously with explicit `NOMINAL` / `WARN` labels.

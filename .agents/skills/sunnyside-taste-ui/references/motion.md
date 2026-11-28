# Motion & Interaction Craft (v2.0)

Load this reference when designing transitions, `Act` cursor stages, drawers, popovers, or scroll reveals.

---

## 1. Animation Decision Framework

Before writing any animation, check **Frequency** and **Purpose**:

| Frequency | Decision |
|---|---|
| **100+ / day** (keyboard shortcuts, command palette, fast row selection) | **Zero animation.** Instant response. |
| **Tens / day** (hovers, tab switches, list filters) | Subtle, fast (`125–180ms`), never block input. |
| **Occasional** (drawers, modals, toasts, scope switches) | Standard (`180–280ms` UI; up to `450ms` drawers/modals). |
| **Rare / explanatory** (`Act` cursor stage, scroll-once reveal) | Purposeful choreography with static reduced-motion payoff. |

**Valid purposes:** spatial continuity, state indication, explanation, tactile feedback (`scale(0.97)`), or preventing jarring swaps. **Never animate keyboard-initiated shortcuts.**

---

## 2. Curves, Durations & Entry Rules

```css
/* Custom curves (built-in CSS ease-out is too weak) */
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
```

- **Never use `ease-in`** on UI transitions (delays the first frames the user watches).
- **Never animate from `scale(0)`** — start from `scale(0.95); opacity: 0;`.
- **UI `< 300ms` rule:** buttons `100–160ms`, tooltips/popovers `125–200ms`, selects/tabs `150–250ms` (only modals/drawers/toasts/scroll-scenes may exceed `300ms`).
- **Asymmetric enter/exit:** exits are `~60–70%` of enter duration (e.g. enter `220ms`, exit `150ms`). Hold-to-confirm uses slow deliberate press (`2s linear`) and fast release (`200ms ease-out`).
- **Origin-aware popovers vs centered modals:** popovers scale from `transform-origin: var(--transform-origin)`; modals remain `transform-origin: center`.
- **Instant subsequent tooltips:** first tooltip delays; once open, adjacent `[data-instant]` tooltips set `transition-duration: 0ms`.
- **`@starting-style` & blur crossfade:** prefer `@starting-style` for zero-JS CSS entries; for stubborn state crossfades, bridge with `filter: blur(2px)` (`< 20px` max).
- **Transitions over keyframes for interruptible UI:** rapid toggles/toasts must use CSS transitions so they retarget mid-flight instead of restarting at zero.

---

## 3. `clip-path`, Springs & Touch Gestures

- **`clip-path: inset()` vocabulary:**
  - Scroll image/plate reveals: `clip-path: inset(0 0 100% 0)` → `inset(0 0 0 0)`.
  - Seamless tab pill color swap: duplicate active tab list clipped with `inset()` over the base list.
  - Comparison sliders: `clip-path: inset(0 calc(100% - var(--pos)) 0 0)` + keyboard arrow controls.
  - Hold-to-delete/confirm overlay: `inset(0 100% 0 0)` → `inset(0 0 0 0)` over `2s linear`.
- **Springs & Phone/Drawer Gestures:**
  - Recommended spring feel: `{ duration: 0.5, bounce: 0.2 }` (keep bounce `0.1–0.3`).
  - Velocity-based dismissal: dismiss if `Math.abs(dragDistance) / elapsedMs > 0.11` even on short flicks.
  - Apply boundary damping (friction, not hard walls), `setPointerCapture` on drag start, and ignore secondary touch points while dragging.
- **Stagger & Motion Count:**
  - Non-uniform `30–70ms` delays (`0ms, 45ms, 80ms, 110ms`), never blocking pointer clicks.

---

## 4. Reduced Motion, Hover Gating & Performance

- **Tiered Reduced Motion (Comprehension Preserved):**
  Under `@media (prefers-reduced-motion: reduce)`, strip movement/transforms/parallax/loops and freeze `Act` stages on their **final populated payoff state**, while keeping gentle `120–150ms` opacity/color transitions that preserve state comprehension.
- **Touch Hover Gating:** Every `:hover` transform MUST sit inside `@media (hover: hover) and (pointer: fine)` so mobile taps never stick in hover state.
- **Compositor-Only & Recalc Discipline:**
  - Only animate `transform`, `opacity`, `clip-path`, and `background-color` (never `transition: all`, `width`, `height`, `margin`, `padding`).
  - Never mutate CSS custom properties on a parent container with many children on every frame — update `element.style.transform` directly or use WAAPI (`element.animate(...)`).
  - Pause offscreen loops with `IntersectionObserver` and `document.visibilityState`.
- **Debugging Discipline:** Test at `2x–5x` slow-motion in DevTools Animations panel, inspect frame-by-frame, and test touch drawers on a real device over local IP before sign-off.

---

## Worked Examples (Verified Cases)

- **Ledger (`software`):** Interactive split-allocation slider & category tabs in `[data-live-thing]` transition via `160ms cubic-bezier(0.22, 1, 0.36, 1)` on `transform` and `opacity` only (`transition: all` banned). Under `prefers-reduced-motion: reduce`, the live split state still updates immediately without animated travel, satisfying `reduced-motion-payoff`.
- **Causeway (`hardware`):** Telemetry probe selector in `[data-live-thing]` switches channel readings and SVG trace highlights using `180ms` `ease-out` stroke/opacity transitions; hover states are gated inside `@media (hover: hover) and (pointer: fine)` so touch viewports never stick.
- **Gloaming (`editorial`):** Scroll-triggered section reveals (preset `fade-up`) use `transform: translateY(16px)` → `0` and `opacity: 0` → `1` once per element, never `scale(0)` and never looping indefinitely.

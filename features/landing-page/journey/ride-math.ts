/**
 * Scroll to journey, as pure arithmetic.
 *
 * The page is a list of windows onto the city (the hero, the gaps between the
 * paper sheets, the terminus). Window `i` owns the journey from `i` to `i + 1`.
 * Behind a sheet the city is covered, so the journey simply holds its value.
 */

export type RideWindow = {
  /** Document-space top, px. */
  top: number
  height: number
  /** The hero is pinned: its ride is only the scroll it holds the screen for. */
  pinned?: boolean
}

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

/** How far through one window the reader is, 0 to 1. */
export function windowProgress(w: RideWindow, scrollY: number, vh: number) {
  if (w.pinned) return clamp01((scrollY - w.top) / Math.max(1, w.height - vh))
  return clamp01((scrollY + vh - w.top) / Math.max(1, w.height + vh))
}

export function journeyAt(
  windows: readonly RideWindow[],
  scrollY: number,
  vh: number,
) {
  let u = 0
  for (let i = 0; i < windows.length; i++) {
    const p = windowProgress(windows[i], scrollY, vh)
    if (p <= 0) break
    u = i + p
  }
  return u
}

/** The largest share of the screen any one window fills, 0 to 1. */
export function cityShare(
  windows: readonly RideWindow[],
  scrollY: number,
  vh: number,
) {
  return windows.reduce((most, w) => {
    const seen =
      Math.min(w.top + w.height, scrollY + vh) - Math.max(w.top, scrollY)
    return Math.max(most, clamp01(seen / vh))
  }, 0)
}

/** Is any part of any window on screen? If not, nothing needs drawing. */
export function cityVisible(
  windows: readonly RideWindow[],
  scrollY: number,
  vh: number,
  slack = 0,
) {
  return windows.some(
    (w) => w.top < scrollY + vh + slack && w.top + w.height > scrollY - slack,
  )
}

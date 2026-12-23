export const clamp = (v: number, lo = 0, hi = 1) =>
  Math.min(hi, Math.max(lo, v))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
/** 0 to 1 while `v` goes from `a` to `b`, eased at both ends. */
export const between = (v: number, a: number, b: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export type Frame = {
  /** 0 to 1 while the sleeve slides up over the one before. */
  enter: number
  /** Screens scrolled since it covered the screen. */
  screens: number
  /** 0 to 1 while the next one slides over it. */
  leave: number
}

/**
 * Where a sleeve is, from the distance of its top to the top of the screen.
 * `run` is how many screens it holds still for before the next one arrives.
 */
export const frameAt = (top: number, screen: number, run: number): Frame => ({
  enter: clamp(1 - top / screen),
  screens: clamp(-top / screen, 0, run),
  leave: clamp(-top / screen - run),
})

/** A mouse wheel turns in steps; a trackpad already glides by itself. */
export const isMouseWheel = (event: {
  deltaMode: number
  deltaY: number
  wheelDeltaY?: number
}) => {
  if (event.deltaMode === 1) return true
  const notch = Math.abs(event.wheelDeltaY ?? 0)
  return (
    notch >= 120 &&
    notch % 120 === 0 &&
    Math.abs(notch - 3 * Math.abs(event.deltaY)) > 1
  )
}

/**
 * HIMA MART is laid out once, in "design pixels" on the shop's front plane.
 * The HTML sits on that plane and the 3D camera looks straight at it, so the
 * two line up without measuring anything.
 */
export const UNIT = 250
/** Design point that is the world's origin: mid-shop, on the pavement. */
export const ORIGIN = { x: 1100, y: 1080 } as const

export const MACHINE = { x: 520, y: 200, w: 520, h: 880 } as const
export const DOORS = { x: 1100, y: 420, w: 480, h: 660 } as const
export const GACHA = { x: 1640, y: 300, w: 400, h: 780 } as const

export type Frame = { x: number; y: number; w: number; h: number }
export type Shot = {
  /** Design point at the middle of the screen. */
  x: number
  y: number
  /** Screen pixels per design pixel. */
  s: number
}

const WIDE: Frame = { x: 1100, y: 380, w: 2060, h: 1400 }
const AT_MACHINE: Frame = { x: 780, y: 640, w: 580, h: 940 }
const AT_GACHA: Frame = { x: 1840, y: 690, w: 500, h: 860 }
const AT_SLOT: Frame = { x: 965, y: 925, w: 150, h: 150 }

/** Room for the header above and the receipt below. */
const fit = (frame: Frame, vw: number, vh: number, top = 84): Shot => {
  const bottom = vw < 700 ? 68 : 24
  const s = Math.min(vw / frame.w, (vh - top - bottom) / frame.h)
  return { x: frame.x, y: frame.y - (top - bottom) / 2 / s, s }
}

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const mix = (a: Shot, b: Shot, t: number): Shot => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  // Zoom evenly, not linearly.
  s: a.s * (b.s / a.s) ** t,
})

/**
 * The camera's path through the section: the whole shop, the machine, the
 * capsules, and back into the coin slot. A tall screen skips the whole shop.
 */
export function shotAt(p: number, vw: number, vh: number): Shot {
  const machine = fit(AT_MACHINE, vw, vh)
  // A tall screen starts at the machine, under the heading.
  const first = vw / vh < 0.8 ? fit(AT_MACHINE, vw, vh, 236) : fit(WIDE, vw, vh)
  let shot = mix(first, machine, smooth(0.14, 0.3, p))
  shot = mix(shot, fit(AT_GACHA, vw, vh), smooth(0.58, 0.7, p))
  return mix(shot, fit(AT_SLOT, vw, vh), smooth(0.87, 0.99, p))
}

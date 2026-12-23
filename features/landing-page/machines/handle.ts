/** The gachapon handle: one full turn, four clicks. No DOM, no 3D. */
export const TURN = Math.PI * 2
export const QUARTER = TURN / 4

/** The clockwise angle from one pointer position to the next, round a centre. */
export function angleBetween(
  centre: readonly [number, number],
  from: readonly [number, number],
  to: readonly [number, number],
) {
  const a = Math.atan2(from[1] - centre[1], from[0] - centre[0])
  const b = Math.atan2(to[1] - centre[1], to[0] - centre[0])
  // The short way round, over the seam at 180 degrees.
  return Math.atan2(Math.sin(b - a), Math.cos(b - a))
}

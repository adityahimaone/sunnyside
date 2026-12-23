/**
 * A dropped thing on a spring: the height above its ledge, frame by frame at
 * sixty a second, until it rests.
 */
export function springDrop(stiffness: number, damping: number, height = 120) {
  const frames = [-height]
  let at = -height
  let speed = 0
  for (let i = 0; i < 240; i++) {
    speed += (-stiffness * at - damping * speed) / 60
    at += speed / 60
    frames.push(at)
    if (Math.abs(at) < 0.5 && Math.abs(speed) < 6) break
  }
  frames.push(0)
  return frames
}

/** x of the zig-zag chute at a distance down it: side to side every `step`. */
export function zigzag(y: number, step: number, mid: number, reach: number) {
  const phase = (((y / step) % 2) + 2) % 2
  return mid + reach * (phase < 1 ? phase * 2 - 1 : 3 - phase * 2)
}

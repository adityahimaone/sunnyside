import * as THREE from 'three'

import { layoutScript } from '@/lib/script-alphabet'

/**
 * The marker script, once: the same strokes give the thick letters and the
 * wall the capsules bounce off. A letter is wherever its line is.
 */
export type Setting = {
  text: string
  /** How wide it is set, where its middle is, and where it stands. */
  wide: number
  x: number
  y: number
}
/** The slant the flat lettering has too. */
const SLANT = Math.tan((9 * Math.PI) / 180)

export function strokes(settings: readonly Setting[], r: number) {
  const pen = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  const lines: THREE.Vector2[][] = []
  for (const { text, wide, x, y } of settings) {
    const word = layoutScript(text)
    const high = word.bottom - word.top
    const size = (wide - r * 2) / (word.width + high * SLANT)
    // The hand leaves its a open at the top. This thick, it would read as a u.
    const bowls = word.boxes
      .filter((_, i) => text[i] === 'a')
      .map(
        ({ x0 }) =>
          `M${x0 + 5} -10C${x0 + 7.2} -10.5 ${x0 + 8.8} -9.2 ${x0 + 9.4} -6.8`,
      )
    const paths = [word.main, ...word.extra, ...bowls]
      .flatMap((d) => d.split(/(?=M)/))
      .filter((d) => d.trim())
    for (const d of paths) {
      pen.setAttribute('d', d)
      const long = pen.getTotalLength()
      const steps = Math.max(1, Math.round((long * size) / 0.03))
      lines.push(
        Array.from({ length: steps + 1 }, (_, i) => {
          const p = pen.getPointAtLength((long * i) / steps)
          const up = word.bottom - p.y
          return new THREE.Vector2(
            x + (p.x - word.width / 2 + (up - high / 2) * SLANT) * size,
            y + r + up * size,
          )
        }),
      )
    }
  }
  return lines
}

/** The same strokes as points close together. */
export const wallOf = (lines: readonly THREE.Vector2[][]) =>
  new Float32Array(lines.flatMap((line) => line.flatMap((p) => [p.x, p.y])))

import { layoutScript } from '@/lib/script-alphabet'
import { even, pour } from '@/features/landing-page/ending/model/smooth-letters'

/** A path of moves, lines and cubic curves, as points. */
const walk = (d: string) => {
  const lines: [number, number][][] = []
  let at: [number, number] = [0, 0]
  for (const [, kind, rest] of d.matchAll(/([MLC])([^MLC]*)/g)) {
    const n = (rest.match(/-?\d*\.?\d+/g) ?? []).map(Number)
    if (kind === 'M') lines.push([(at = [n[0], n[1]])])
    else if (kind === 'L') lines.at(-1)!.push((at = [n[0], n[1]]))
    else
      for (let c = 0; c + 5 < n.length; c += 6) {
        const p = [
          at,
          [n[c], n[c + 1]],
          [n[c + 2], n[c + 3]],
          [n[c + 4], n[c + 5]],
        ]
        for (let i = 1; i <= 14; i++) {
          const t = i / 14
          const w = [
            (1 - t) ** 3,
            3 * t * (1 - t) ** 2,
            3 * t * t * (1 - t),
            t ** 3,
          ]
          lines
            .at(-1)!
            .push([
              w.reduce((s, v, k) => s + v * p[k][0], 0),
              w.reduce((s, v, k) => s + v * p[k][1], 0),
            ])
        }
        at = p[3] as [number, number]
      }
  }
  return lines
}

describe('the smooth name', () => {
  const word = layoutScript('himaone')
  const size = 3.2 / word.width
  const lines = [word.main, ...word.extra]
    .flatMap(walk)
    .map((line) =>
      line.map(
        ([x, y]) => [x * size - 1.6, (word.bottom - y) * size + 0.06] as const,
      ),
    )
  const made = pour(even(lines), 0.0585, 1.35, 0.0205)

  it('is closed: every edge has a face on both sides', async () => {
    const { index } = await made
    const edges = new Map<string, number>()
    for (let i = 0; i < index.length; i += 3)
      for (let k = 0; k < 3; k++) {
        const [a, b] = [index[i + k], index[i + ((k + 1) % 3)]]
        expect(a).not.toBe(4294967295)
        const key = a < b ? `${a}-${b}` : `${b}-${a}`
        edges.set(key, (edges.get(key) ?? 0) + (a < b ? 1 : -1))
      }
    expect([...edges.values()].filter(Boolean)).toHaveLength(0)
  })

  it('keeps the holes that make it readable', async () => {
    const { index, position } = await made
    const edges = new Set<string>()
    for (let i = 0; i < index.length; i += 3)
      for (let k = 0; k < 3; k++) {
        const [a, b] = [index[i + k], index[i + ((k + 1) % 3)]]
        edges.add(a < b ? `${a}-${b}` : `${b}-${a}`)
      }
    const euler = position.length / 3 - edges.size + index.length / 3
    // Two pieces, the name and the dot: each is 2, and every hole takes 2.
    expect((4 - euler) / 2).toBeGreaterThanOrEqual(3)
  })

  it('has no crease: neighbours face nearly the same way', async () => {
    const { index, normal } = await made
    let sharp = 0
    for (let i = 0; i < index.length; i += 3) {
      const [a, b] = [index[i] * 3, index[i + 1] * 3]
      const dot =
        normal[a] * normal[b] +
        normal[a + 1] * normal[b + 1] +
        normal[a + 2] * normal[b + 2]
      if (dot < 0.6) sharp++
    }
    // What is left lies deep in the tightest corners, a pixel or two wide.
    expect(sharp / (index.length / 3)).toBeLessThan(0.01)
  })

  it('is light enough to draw', async () => {
    expect((await made).index.length / 3).toBeLessThan(34_000)
  })
})

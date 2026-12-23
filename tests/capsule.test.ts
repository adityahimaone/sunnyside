import { drawCapsule } from '@/features/landing-page/mart/catalogue'
import { angleBetween } from '@/features/landing-page/machines/handle'
import { createPile } from '@/features/landing-page/machines/model/pile'

describe('the gachapon handle', () => {
  it('measures clockwise as forward, on a screen', () => {
    expect(angleBetween([0, 0], [0, -1], [1, 0])).toBeCloseTo(Math.PI / 2)
    expect(angleBetween([0, 0], [1, 0], [0, -1])).toBeCloseTo(-Math.PI / 2)
  })
  it('takes the short way over the seam', () => {
    const from = [Math.cos(3.1), Math.sin(3.1)] as const
    const to = [Math.cos(3.3), Math.sin(3.3)] as const
    expect(angleBetween([0, 0], from, to)).toBeCloseTo(0.2)
  })
})

describe('the pile of capsules', () => {
  const R = 0.026
  const box = { x0: -0.12, x1: 0.12, y0: 0.3, y1: 0.51, z0: -0.18, z1: 0 }
  const check = (pile: ReturnType<typeof createPile>) => {
    for (let i = 0; i < pile.count; i++) {
      if (pile.gone[i]) continue
      const [x, y, z] = pile.at.subarray(i * 3, i * 3 + 3)
      expect(Math.abs(x)).toBeLessThanOrEqual(0.12 - R + 1e-4)
      expect(y).toBeGreaterThanOrEqual(0.3 + R - 1e-4)
      expect(y).toBeLessThan(0.51)
      expect(z).toBeGreaterThanOrEqual(-0.18 + R - 1e-4)
      expect(z).toBeLessThanOrEqual(-R + 1e-4)
      for (let j = i + 1; j < pile.count; j++) {
        if (pile.gone[j]) continue
        const far = Math.hypot(
          ...[0, 1, 2].map((k) => pile.at[i * 3 + k] - pile.at[j * 3 + k]),
        )
        expect(far).toBeGreaterThan(R * 2 * 0.9)
      }
    }
  }
  it('stays in its box, without capsules inside each other', () => {
    const pile = createPile(44, R, box)
    pile.settle()
    check(pile)
  })
  it('settles again after many turns, and never leaves the box', () => {
    const pile = createPile(44, R, box)
    pile.settle()
    for (let turn = 0; turn < 12; turn++) {
      for (let n = 0; n < 50; n++) {
        pile.stir(0.12)
        if (n % 12 === 0) pile.knock(1.5)
        pile.step(1 / 60)
      }
      const i = pile.lowest(0.05, -0.05)
      pile.remove(i)
      for (let n = 0; n < 30; n++) pile.step(1 / 60)
      pile.refill(i)
    }
    let frames = 0
    while (pile.step(1 / 60) && frames < 900) frames++
    expect(frames).toBeLessThan(900)
    check(pile)
  })
})

it('gives every system in a series once before any comes twice', () => {
  const all = Array.from({ length: 10 }, (_, i) => `s${i}`)
  const found: string[] = []
  for (let i = 0; i < 10; i++) found.push(drawCapsule(all, found))
  expect(new Set(found).size).toBe(10)
  expect(all).toContain(drawCapsule(all, found))
})

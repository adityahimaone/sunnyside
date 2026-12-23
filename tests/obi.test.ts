import { frameAt, isMouseWheel } from '@/features/landing-page/obi/maths'
import { SLEEVES } from '@/features/landing-page/obi/theme'
import { GLYPHS } from '@/features/landing-page/obi/type/glyphs'
import { spots } from '@/features/landing-page/obi/type/opener'

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

describe('a sleeve', () => {
  it('slides in, holds, and is covered, one after the other', () => {
    expect(frameAt(800, 800, 2)).toEqual({ enter: 0, screens: 0, leave: 0 })
    expect(frameAt(0, 800, 2).enter).toBe(1)
    expect(frameAt(-1600, 800, 2)).toEqual({ enter: 1, screens: 2, leave: 0 })
    expect(frameAt(-2400, 800, 2).leave).toBe(1)
  })
})

describe('the theme', () => {
  it.each(Object.entries(SLEEVES))('%s can be read', (_, theme) => {
    expect(contrast(theme.text, theme.ground)).toBeGreaterThan(4.5)
    expect(contrast(theme.obiInk, theme.obi)).toBeGreaterThan(4.5)
    for (const glyph of theme.word) expect(GLYPHS[glyph]).toMatch(/^M/)
  })
})

describe('the opener', () => {
  it.each([
    [1440, 900],
    [820, 1180],
    [390, 844],
    [320, 568],
  ])('fills %i × %i without leaving it', (w, h) => {
    for (const count of [1, 2]) {
      const { from } = spots(count, w, h)
      const left = from[0].x - from[0].size / 2
      const right = from[count - 1].x + from[0].size / 2
      expect(left).toBeGreaterThanOrEqual(0)
      expect(right).toBeLessThanOrEqual(w)
      expect(from[0].size * count).toBeGreaterThan(Math.min(w, h) * 0.6)
    }
  })
})

describe('the glide', () => {
  it('is for mouse wheels, never trackpads', () => {
    const at = (deltaY: number, wheelDeltaY: number, deltaMode = 0) =>
      isMouseWheel({ deltaMode, deltaY, wheelDeltaY })
    expect(at(100, -120)).toBe(true)
    expect(at(3, 0, 1)).toBe(true)
    expect(at(4, -12)).toBe(false)
    expect(at(40, -120)).toBe(false)
  })
})

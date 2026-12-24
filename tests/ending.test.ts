import {
  LONGEST,
  subjectOf,
  writeLetter,
} from '@/features/landing-page/ending/letter'
import { createMorningPile } from '@/features/landing-page/ending/model/morning-pile'
import { runAt } from '@/features/landing-page/ending/sunrise/train'
import { EMPTY_HAUL, type Haul } from '@/features/landing-page/night/haul'

const TO = 'mailto:someone@example.com'
const taken: Haul = {
  gold: false,
  items: ['Kanon', 'Huginn'].map((title) => ({
    id: title,
    kind: 'project' as const,
    title,
    href: '/',
    color: '#fff',
  })),
}
const bodyOf = (href: string) => new URL(href).searchParams.get('body')!

describe('the letter', () => {
  it('is exactly what was written, with a subject to find it by', () => {
    const letter = writeLetter(TO, {
      name: 'Sam',
      message: 'Our tables are slow & sad.',
      haul: EMPTY_HAUL,
    })
    expect(new URL(letter.href).searchParams.get('subject')).toBe(
      'The hard part: Our tables are slow & sad',
    )
    expect(letter.text).toBe('Hi Aditya,\n\nOur tables are slow & sad.\n\nSam')
    expect(bodyOf(letter.href).trim()).toBe(letter.text)
    expect(letter.cut).toBe(false)
  })

  it('cuts a long subject between words', () => {
    const subject = subjectOf(
      'We have forty buttons and all of them are nearly the same blue',
    )
    expect(subject).toMatch(/^The hard part: We have forty buttons.*…$/)
    expect(subject.length).toBeLessThan(66)
    expect(subjectOf('  ')).toBe('Hello from your site')
  })

  it('mentions what was taken, and leaves no holes when nothing is written', () => {
    const { text } = writeLetter(TO, { name: '', message: '', haul: taken })
    expect(text).toBe('Hi Aditya,\n\nI was looking at Kanon and Huginn.')
  })

  it('keeps the link short in any script, and says so', () => {
    for (const letter of ['a', '難', '🙂']) {
      const { href, text, cut } = writeLetter(TO, {
        name: 'Sam',
        message: letter.repeat(LONGEST),
        haul: taken,
      })
      expect(href.length).toBeLessThan(2000)
      expect(() => bodyOf(href)).not.toThrow()
      expect(text).toContain(letter.repeat(LONGEST))
      expect(cut).toBe(letter !== 'a')
    }
  })
})

describe('the letter train', () => {
  it('carries a letter only when there is one, first and then every third', () => {
    const with_ = [0, 1, 2, 3, 4, 5, 6].map((n) => runAt(n, true).mail)
    expect(with_).toEqual([true, false, false, true, false, false, true])
    expect([0, 1, 2, 3].some((n) => runAt(n, false).mail)).toBe(false)
  })
  it('runs both ways in turn', () => {
    expect([0, 1, 2].map((n) => runAt(n, false).from)).toEqual([
      'west',
      'east',
      'west',
    ])
  })
})

describe('the morning pile', () => {
  const room = { x: 1.8, top: 1.2, z0: -0.32, z1: 0.42 }
  // An arch, and a post beside it.
  const line: number[] = []
  for (let i = 0; i <= 60; i++) {
    const a = (i / 60) * Math.PI
    line.push(Math.cos(a) * 0.4, Math.sin(a) * 0.8)
  }
  for (let i = 0; i <= 40; i++) line.push(1, i * 0.02)
  const wall = { points: new Float32Array(line), r: 0.07 }
  const radii = Array.from({ length: 60 }, (_, i) => (i % 5 ? 0.09 : 0.075))
  const poured = () => {
    const pile = createMorningPile(radii, room, wall)
    for (let i = 0; i < radii.length; i++)
      pile.drop(i, ((i * 0.37) % 3.2) - 1.6, 1.3 + i * 0.05, (i % 3) * 0.1)
    pile.settle()
    return pile
  }
  const wrong = (pile: ReturnType<typeof poured>) => {
    let worst = 0
    for (let i = 0; i < radii.length; i++) {
      const [x, y, z] = pile.at.subarray(i * 3, i * 3 + 3)
      worst = Math.max(worst, radii[i] - y, Math.abs(x) + radii[i] - room.x)
      for (let n = 0; n < line.length; n += 2)
        worst = Math.max(
          worst,
          radii[i] + wall.r - Math.hypot(x - line[n], y - line[n + 1], z),
        )
    }
    return worst
  }

  it('comes to rest outside the letters, the floor and the sides', () => {
    expect(wrong(poured())).toBeLessThan(0.02)
  })

  it('still does after being thrown about, then goes to sleep', () => {
    const pile = poured()
    for (let i = 0; i < 12; i++) {
      pile.sweep(-1.5 + i * 0.27, 0.1, 0.09, 0.03, 0.2)
      pile.step(1 / 60)
    }
    pile.knock(0, 1.5)
    pile.hold(9, 1.2, 0.9)
    pile.step(1 / 60)
    pile.release(-0.2, 0.1)
    let steps = 0
    while (pile.step(1 / 60) && steps < 400) steps++
    expect(steps).toBeLessThan(300)
    expect(wrong(pile)).toBeLessThan(0.03)
  })

  it('keeps to both ends where the ground leans', () => {
    const pile = createMorningPile(
      radii.slice(0, 20),
      { ...room, lean: 1.1 },
      null,
    )
    for (let i = 0; i < 20; i++)
      pile.drop(i, (i % 2 ? 1 : -1) * (0.5 + (i % 5) * 0.2), 0.6 + i * 0.1, 0)
    pile.settle()
    const out = Array.from({ length: 20 }, (_, i) => Math.abs(pile.at[i * 3]))
    expect(Math.min(...out)).toBeGreaterThan(0.3)
    expect(out.reduce((a, b) => a + b) / 20).toBeGreaterThan(1)
  })
})

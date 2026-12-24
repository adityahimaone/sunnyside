import {
  HARD_PARTS,
  LONGEST,
  writeLetter,
} from '@/features/landing-page/ending/letter'
import { createMorningPile } from '@/features/landing-page/ending/model/morning-pile'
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
  it.each(HARD_PARTS.map((part) => part.id))(
    'names the hard part: %s',
    (id) => {
      const letter = writeLetter(TO, id, {
        name: 'Sam',
        message: 'Our tables are slow & sad.',
        haul: EMPTY_HAUL,
      })
      expect(new URL(letter.href).searchParams.get('subject')).toBe(
        HARD_PARTS.find((part) => part.id === id)!.subject,
      )
      expect(letter.text).toBe(
        'Hi Aditya,\n\nOur tables are slow & sad.\n\nSam',
      )
      expect(bodyOf(letter.href).trim()).toBe(letter.text)
      expect(letter.cut).toBe(false)
    },
  )

  it('mentions what was taken, and leaves no holes when nothing is written', () => {
    const { text } = writeLetter(TO, 'hi', {
      name: '',
      message: '',
      haul: taken,
    })
    expect(text).toBe('Hi Aditya,\n\nI was looking at Kanon and Huginn.')
  })

  it('keeps the link short in any script, and says so', () => {
    for (const letter of ['a', '難', '🙂']) {
      const { href, text, cut } = writeLetter(TO, 'data', {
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
    pile.stand(0, 0.2, 0.09, 0.3)
    for (let i = 1; i < radii.length; i++)
      pile.drop(i, ((i * 0.37) % 3.2) - 1.6, 1.3 + i * 0.05, (i % 3) * 0.1)
    pile.settle()
    return pile
  }
  const wrong = (pile: ReturnType<typeof poured>) => {
    let worst = 0
    for (let i = 0; i < radii.length; i++) {
      const [x, y, z] = pile.at.subarray(i * 3, i * 3 + 3)
      worst = Math.max(worst, radii[i] - y, Math.abs(x) + radii[i] - room.x)
      for (let n = 0; i && n < line.length; n += 2)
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

  it('never moves what stands there', () => {
    const pile = poured()
    pile.knock(0.2, 2)
    for (let i = 0; i < 60; i++) pile.step(1 / 60)
    expect([...pile.at.subarray(0, 3)].map((v) => +v.toFixed(3))).toEqual([
      0.2, 0.09, 0.3,
    ])
  })
})

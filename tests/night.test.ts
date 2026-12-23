import { WORK_PROJECTS } from '@/data/projects'
import {
  buy,
  codeOf,
  drawCapsule,
  isLucky,
  packOf,
  type Purchase,
} from '@/features/landing-page/mart/catalogue'
import {
  addToHaul,
  EMPTY_HAUL,
  listNames,
  mailtoWithHaul,
  type HaulItem,
} from '@/features/landing-page/night/haul'

const idle: Purchase = { phase: 'idle', item: null }

describe('buying from the machine', () => {
  it('drops, lands, then waits to be taken', () => {
    const pressed = buy(idle, { type: 'press', slug: 'a' })
    expect(pressed).toEqual({
      state: { phase: 'dropping', item: 'a' },
      drop: 'a',
    })
    const landed = buy(pressed.state, { type: 'landed' })
    expect(landed.state).toEqual({ phase: 'ready', item: 'a' })
    expect(buy(landed.state, { type: 'take' })).toEqual({
      state: idle,
      bag: 'a',
      open: 'a',
    })
  })

  it('shows the item at once when it is pressed again', () => {
    const dropping: Purchase = { phase: 'dropping', item: 'a' }
    expect(buy(dropping, { type: 'press', slug: 'a' }).open).toBe('a')
  })

  it('never ignores a press: the waiting item goes in the bag', () => {
    const ready: Purchase = { phase: 'ready', item: 'a' }
    expect(buy(ready, { type: 'press', slug: 'b' })).toEqual({
      state: { phase: 'dropping', item: 'b' },
      bag: 'a',
      drop: 'b',
    })
  })

  it('ignores a take with nothing in the slot', () => {
    expect(buy(idle, { type: 'take' }).state).toBe(idle)
    expect(buy(idle, { type: 'landed' }).state).toBe(idle)
  })
})

describe('the shop', () => {
  it('has a packet and a shelf code for every release', () => {
    for (const project of WORK_PROJECTS)
      expect(packOf(project.genre)).toBeTruthy()
    expect([0, 3, 4, 15, 16].map((i) => codeOf(i))).toEqual([
      'A1',
      'A4',
      'B1',
      'D4',
      'E1',
    ])
  })

  it('gives every capsule once before repeating any', () => {
    const all = ['a', 'b', 'c', 'd']
    const found: string[] = []
    for (let i = 0; i < all.length; i++) found.push(drawCapsule(all, found))
    expect([...found].sort()).toEqual(all)
    expect(all).toContain(drawCapsule(all, found))
  })

  it('wins now and then', () => {
    expect(isLucky(() => 0)).toBe(true)
    expect(isLucky(() => 0.9)).toBe(false)
  })
})

describe('the night’s haul', () => {
  const item = (title: string): HaulItem => ({
    id: title,
    kind: 'project',
    title,
    href: '/',
    color: '#000',
  })

  it('keeps each thing once', () => {
    const one = addToHaul(EMPTY_HAUL, item('A'))
    expect(addToHaul(one, item('A'))).toBe(one)
  })

  it('writes the email', () => {
    expect(listNames(['A', 'B', 'C'])).toBe('A, B and C')
    expect(mailtoWithHaul('mailto:x@y.z', EMPTY_HAUL)).toBe('mailto:x@y.z')
    const haul = addToHaul(EMPTY_HAUL, item('Riso Co.'))
    const href = decodeURIComponent(mailtoWithHaul('mailto:x@y.z', haul))
    expect(href).toContain('I was looking at Riso Co.\n')
  })
})

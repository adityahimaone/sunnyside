import { shotAt, RIDE, type Shot } from '@/features/landing-page/city/ride'
import { skyAt } from '@/features/landing-page/city/daylight'
import {
  cityShare,
  cityVisible,
  journeyAt,
} from '@/features/landing-page/journey/ride-math'
import { stampSheet } from '@/features/landing-page/journey/stamps'
import { STOPS } from '@/features/landing-page/journey/stops'

const vh = 1000
const windows = [
  { top: 0, height: 3000, pinned: true },
  { top: 3000, height: 700 },
  { top: 6000, height: 700 },
]

describe('scroll to journey', () => {
  it('starts at zero and never runs backwards on the way down', () => {
    let last = -1
    for (let y = 0; y <= 8000; y += 25) {
      const u = journeyAt(windows, y, vh)
      expect(u).toBeGreaterThanOrEqual(last)
      last = u
    }
    expect(journeyAt(windows, 0, vh)).toBe(0)
    expect(last).toBe(3)
  })

  it('holds still while a sheet covers the city', () => {
    expect(journeyAt(windows, 3800, vh)).toBe(journeyAt(windows, 4800, vh))
    expect(cityVisible(windows, 4200, vh)).toBe(false)
    expect(cityShare(windows, 4200, vh)).toBe(0)
    expect(cityShare(windows, 500, vh)).toBe(1)
  })
})

describe('the ride', () => {
  const shot = (u: number, tall: boolean) => ({
    ...shotAt(u, tall, {} as Shot),
  })

  it('has one leg per window: hero, five transits, terminus', () => {
    expect(RIDE).toHaveLength(STOPS.length + 1)
  })

  it.each([false, true])('never cuts between legs (portrait: %s)', (tall) => {
    for (let i = 1; i < RIDE.length; i++) {
      const before = shot(i - 1e-5, tall)
      const after = shot(i, tall)
      for (const key of Object.keys(before) as (keyof Shot)[]) {
        expect(Math.abs(before[key] - after[key])).toBeLessThan(0.02)
      }
    }
  })

  it('only moves the clock forward, sunrise to night', () => {
    let last = -1
    for (let u = 0; u <= RIDE.length; u += 0.02) {
      const { time } = shot(u, false)
      expect(time).toBeGreaterThanOrEqual(last - 1e-9)
      last = time
    }
    expect(shot(0, false).time).toBe(0)
    expect(skyAt(0).night).toBe(0)
    expect(skyAt(1).night).toBe(1)
  })
})

it('prints one stamp per stop on the souvenir sheet', () => {
  const svg = stampSheet()
  for (const stop of STOPS) expect(svg).toContain(stop.ja.text)
  expect(svg).not.toMatch(/&(?!amp;)/)
})

import { expect, test } from '@playwright/test'

import {
  buildCity,
  islandSize,
} from '../features/landing-page/city/model/city-map'
import {
  createTraffic,
  createWalkers,
} from '../features/landing-page/city/model/city-traffic'
import {
  ModelKit,
  type Plot,
} from '../features/landing-page/city/model/model-kit'
import type { CityPrints } from '../features/landing-page/city/model/print-sheet'

const cell = { uv: [0, 0, 1, 1], spill: '#ffffff' }
/** Any print is the same blank cell; any set of prints holds one. */
const prints = new Proxy(
  {},
  {
    get: (_, key) =>
      ['blades', 'bands'].includes(String(key)) ? [cell] : cell,
  },
) as CityPrints

const overlap = (a: Plot, b: Plot) =>
  Math.min(
    Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0),
    Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0),
    Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0),
  )
/** Pieces of one structure are allowed to meet. */
const JOINED = ['rail+rail', 'column+rail', 'column+span']

for (const [name, stacked] of [
  ['wide', false],
  ['tall', true],
] as const) {
  test(`${name} city: nothing stands inside anything else`, () => {
    const kit = new ModelKit()
    buildCity(kit, prints, { stacked, light: stacked })
    const clashes: string[] = []
    kit.plots.forEach((a, i) =>
      kit.plots.slice(i + 1).forEach((b) => {
        const pair = [a.kind, b.kind].sort().join('+')
        if (JOINED.includes(pair) || overlap(a, b) < 0.15) return
        clashes.push(`${pair} near ${Math.round(a.x0)}, ${Math.round(a.z0)}`)
      }),
    )
    expect(kit.plots.length).toBeGreaterThan(300)
    expect(clashes).toEqual([])
  })

  test(`${name} city: no bridge deck runs into the island`, () => {
    const kit = new ModelKit()
    const plan = { stacked, light: stacked }
    buildCity(kit, prints, plan)
    const [rx, rz] = islandSize(plan)
    const inside = kit.plots
      .filter((p) => p.kind === 'bridge')
      .flatMap((p) =>
        [p.x0, p.x1].flatMap((x) =>
          [p.z0, p.z1].filter((z) => (x / rx) ** 2 + (z / rz) ** 2 < 0.999),
        ),
      )
    expect(inside).toEqual([])
  })

  test(`${name} city: nothing blocks a footbridge`, () => {
    const kit = new ModelKit()
    buildCity(kit, prints, { stacked, light: stacked })
    const foot = kit.plots.filter((p) => p.kind === 'bridge' && p.x1 - p.x0 < 6)
    expect(foot).toHaveLength(2)
    // The landing, and on to the buildings across the quay road.
    const blocked = foot.flatMap((b) => {
      const [z0, z1] = b.z0 > 0 ? [b.z1, b.z1 + 22] : [b.z0 - 4, b.z0]
      return kit.plots.filter(
        (p) => p !== b && p.x0 < b.x1 && p.x1 > b.x0 && p.z0 < z1 && p.z1 > z0,
      )
    })
    expect(blocked.map((p) => `${p.kind} at ${p.x0}, ${p.z0}`)).toEqual([])
  })

  test(`${name} city: cars keep clear of each other and of people`, () => {
    const traffic = createTraffic(stacked)
    const people = createWalkers(stacked, stacked)
    const hits = new Set<string>()
    const travelled = new Map(traffic.cars.map((c) => [c, 0]))
    for (let i = 0; i < 1200; i++) {
      const before = traffic.cars.map((c) => c.d)
      traffic.step(0.1)
      // Three points along each car, 1.1 m around each.
      const spots = traffic.cars.map((c, n) => {
        const line = traffic.lines[c.route]
        travelled.set(c, travelled.get(c)! + Math.max(0, c.d - before[n]))
        return [-0.38, 0, 0.38].map((o) => line.at(c.d + o * c.long))
      })
      if (i % 4) continue
      spots.forEach((a, m) => {
        for (let n = m + 1; n < spots.length; n++)
          if (
            Math.abs(a[1].x - spots[n][1].x) < 11 &&
            a.some((p) =>
              spots[n].some((q) => Math.hypot(p.x - q.x, p.z - q.z) < 1.9),
            )
          )
            hits.add(
              `routes ${traffic.cars[m].route} and ${traffic.cars[n].route}`,
            )
      })
      for (const person of people) {
        const at = person.at(traffic.clock)
        if (
          spots.some((s) =>
            s.some((p) => Math.hypot(p.x - at.x, p.z - at.z) < 1.3),
          )
        )
          hits.add(`person at ${Math.round(at.x)}, ${Math.round(at.z)}`)
      }
    }
    expect([...hits]).toEqual([])
    // And nobody is stuck: two minutes is several green lights.
    expect(Math.min(...travelled.values())).toBeGreaterThan(100)
  })
}

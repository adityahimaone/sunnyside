import * as THREE from 'three'

import {
  bridge,
  building,
  giantRow,
  house,
  measure,
  railway,
  ring,
  signalTower,
  streetTree,
} from './city-parts'
import { fuji, hill } from './city-fuji'
import { QUAY } from './city-traffic'
import { ferry, lanternBoat } from './city-vehicles'
import {
  concrete,
  lamp,
  metal,
  type ModelKit,
  paint,
  paving,
  type Skin,
  SURF,
} from './model-kit'
import { TOWN } from './paper-town'
import { rand } from './parts'
import type { CityPrints } from './print-sheet'

/**
 * Hinata, seen from the south. x runs east, z runs towards the camera, one unit
 * is one metre and the Giant Name stands on the origin. See the band table in
 * `docs/hinata-city-plan.md`.
 */

export type Plan = { stacked: boolean; light: boolean }

/** Where the detailed Station Wall sits in the city. */
export const STATION = { x: 14.8, z: -66 } as const
export const LOOP_DECK = 9.6
export const LOOP = ring(205, -85, 142, 38)
export const FAST_DECK = 15
export const FAST: [number, number][] = [
  [-620, -196],
  [620, -248],
]

const RIVER = [-42, 44] as const
const CANAL = [70, 80] as const
const EAST = 262
const NS = [-140, -70, 0, 70, 140] as const
const wide = (x: number) => (x ? 10 : 18)

/** Streets that run east and west: centre line and half width. */
const STREETS = [
  [-140, 4],
  [-102, 4],
  [-56.9, 4],
  [QUAY, 4],
  [102, 5],
  [163, 4],
] as const
/** The suspension bridge and its ramps. */
const SPAN = { x: 238, half: 4.5, reach: 97 } as const

/** Points on the Loop, close enough together to measure against. */
const ring3 = (() => {
  const line = measure(LOOP)
  return Array.from({ length: Math.ceil(line.length / 3) }, (_, i) =>
    line.at(i * 3),
  )
})()
/** Something else already runs through this piece of ground. */
const taken = (x: number, z: number, w: number, d: number) =>
  ring3.some(
    (p) => Math.abs(p.x - x) < w / 2 + 5.6 && Math.abs(p.z - z) < d / 2 + 5.6,
  ) ||
  (Math.abs(x - SPAN.x) < w / 2 + SPAN.half + 1.5 &&
    Math.abs(z) < d / 2 + SPAN.reach)
const onStreet = (x: number, z: number, room = 2) =>
  NS.some((n) => Math.abs(n - x) < wide(n) / 2 + room) ||
  STREETS.some(([at, half]) => Math.abs(at - z) < half + room)

const field = (c: string, flooded = false): Skin => ({
  c,
  s: SURF.field,
  r: 0.9,
  m: flooded ? 1 : 0,
  g: 0,
})
const WATER: Skin = { c: TOWN.cobalt, s: SURF.water, r: 0.1, m: 0, g: 0 }
const road = (half: number, crossing = false): Skin => ({
  c: TOWN.road,
  s: SURF.road,
  r: (half * 8) / 255,
  m: crossing ? 1 : 0,
  g: 0,
})

/** How tall a building may be here without hiding what matters. */
const ceiling = (x: number, z: number) => {
  // Low roofs in front of INTERFACES, so its small print stays in view.
  if (z > 80 && z < 97 && x > -62 && x < 0) return 7.5
  // And in front of MOTION, for the same reason.
  if (z > 105 && z < 132 && x > 12 && x < 46) return 8
  if (z > 44) return Math.abs(x) < 104 ? 13 : 24
  // Behind the word: calm and mid-height, open towards the mountain.
  if (x > -62 && x < 176) return z > -130 ? 21 : 17
  return x < 0 ? 78 : 62
}

/** Fill a city block with buildings, shop side first. */
function fill(
  k: ModelKit,
  x0: number,
  x1: number,
  z0: number,
  z1: number,
  seed: number,
  low = 0.45,
  dress?: (x: number, w: number, z: number, h: number, n: number) => void,
) {
  const rows = z1 - z0 > 27 ? 2 : 1
  const depth = (z1 - z0) / rows
  for (let row = 0; row < rows; row++) {
    let x = x0
    let n = seed + row * 41
    while (x < x1 - 6) {
      n++
      const left = x1 - x
      let w = 9 + rand(n) * 12
      if (left - w < 8) w = left
      const d = depth - 1.6 - rand(n + 0.3) * depth * 0.16
      const cx = x + w / 2
      const cz = z1 - row * depth - d / 2 - 0.6
      const top = ceiling(cx, cz)
      const h = top * (low + (1 - low) * rand(n + 0.7) ** 1.3)
      const wide = Math.min(w, 26) - 1.1
      if (taken(cx, cz, wide, d)) {
        x += 3
        continue
      }
      const roof = building(k, cx, cz, wide, d, Math.max(7, h), n, {
        shop: row === 0,
      })
      if (row === 0) dress?.(cx, wide, cz + d / 2, roof, n)
      x += w
    }
  }
}

export const islandSize = (plan: Plan) =>
  plan.stacked ? ([72, 25] as const) : ([128, 21] as const)
/** Where the footbridges land, and how far out the island reaches there. */
const footbridges = (plan: Plan) => {
  const [rx, rz] = islandSize(plan)
  const x = plan.stacked ? -58 : -110
  return { x, shore: rz * Math.sqrt(1 - (x / rx) ** 2) }
}

function land(k: ModelKit, plan: Plan) {
  const floor = paving(TOWN.paperLo)
  const bank = concrete(TOWN.paper)
  const put = (x0: number, x1: number, z0: number, z1: number, s = floor) =>
    k.crate(x1 - x0, 5, z1 - z0, s, (x0 + x1) / 2, -5, (z0 + z1) / 2)
  put(-620, EAST, -182, RIVER[0])
  put(-900, 900, -470, -182, field(TOWN.grass))
  put(-620, EAST, RIVER[1], CANAL[0])
  put(-620, EAST, CANAL[1], 230)
  // Stone lip along every bank, open where a road or a path goes over.
  const foot = footbridges(plan).x
  for (const z of [...RIVER, ...CANAL]) {
    const river = z === RIVER[0] || z === RIVER[1]
    const gates = river
      ? [
          [-140, 12],
          [foot, 5],
          [140, 12],
        ]
      : NS.map((x) => [x, wide(x) + 2])
    let from = -620
    for (const [x, w] of [...gates].sort((a, b) => a[0] - b[0])) {
      const to = x - w / 2
      k.crate(to - from, 0.9, 0.7, bank, (from + to) / 2, 0, z, { ghost: true })
      from = x + w / 2
    }
    k.crate(EAST - from, 0.9, 0.7, bank, (from + EAST) / 2, 0, z, {
      ghost: true,
    })
  }
}

function streets(k: ModelKit) {
  for (const [z, half] of STREETS)
    k.strip([-620, z], [EAST - 2, z], half * 2, 0.06, road(half))
  for (const x of NS) {
    const half = wide(x) / 2
    const across = [-140, 140].includes(x)
    k.strip([x, 226], [x, CANAL[1]], half * 2, 0.1, road(half))
    bridge(k, x, CANAL[0], CANAL[1], wide(x) + 2, TOWN.paperHi)
    k.strip([x, CANAL[1]], [x, CANAL[0]], half * 2, 0.1, road(half))
    // Only two roads go on over the river; the others end on the quays.
    k.strip(
      [x, CANAL[0]],
      [x, across ? RIVER[1] : QUAY],
      half * 2,
      0.1,
      road(half),
    )
    if (across) {
      bridge(k, x, RIVER[0], RIVER[1], 12, TOWN.tangerine)
      k.strip([x, RIVER[1]], [x, RIVER[0]], 10, 0.1, road(5))
    }
    if (x)
      k.strip(
        [x, across ? RIVER[0] : -56.9],
        [x, -180],
        half * 2,
        0.1,
        road(half),
      )
    // Junctions are bare: no lane line runs through another.
    for (const [z, h] of STREETS)
      if (x || z > 0)
        k.strip(
          [x - half, z],
          [x + half, z],
          h * 2,
          0.13,
          paint(TOWN.road, 0.9),
        )
    // Zebras at the shopping street, bars lying along the traffic.
    for (const s of [-1, 1]) {
      const [n, e] = [102 + s * 7.4, x + s * (half + 2.6)]
      k.strip([x, n - 1.9], [x, n + 1.9], half * 2 - 1, 0.15, road(5, true))
      k.strip([e - 1.9, 102], [e + 1.9, 102], 9, 0.15, road(5, true))
    }
  }
  // The Crossing adds both diagonals. The second stops short of the first.
  const [dx, dz] = [7.2, 4]
  const l = Math.hypot(dx, dz)
  const bars = (x: number, z: number, way: 1 | -1, length: number) => {
    // Bars lie across the way people walk.
    const [nx, nz] = [(-dz * way) / l, dx / l]
    k.strip(
      [x - nx * 1.3, 102 + z - nz * 1.3],
      [x + nx * 1.3, 102 + z + nz * 1.3],
      length,
      0.15,
      road(5, true),
    )
  }
  bars(0, 0, 1, l * 2 - 1)
  for (const s of [-1, 1]) bars(s * dx * 0.62, -s * dz * 0.62, -1, l * 0.72)
}

function island(k: ModelKit, plan: Plan) {
  const [rx, rz] = islandSize(plan)
  const shape = () => {
    const s = new THREE.Shape()
    s.absellipse(0, 0, rx, rz, 0, Math.PI * 2)
    return s
  }
  const lay = (key: string, scale: number, h: number, y: number, s: Skin) =>
    k.cut(
      `island-${key}-${rx}`,
      () =>
        new THREE.Shape(
          shape()
            .getPoints(56)
            .map((p) => p.multiplyScalar(scale)),
        ),
      h,
      s,
      0,
      y - h / 2,
      0,
      { rx: -Math.PI / 2, b: 0.1, steps: 1 },
    )
  lay('base', 1, 5, 0.2, concrete(TOWN.paper))
  lay('lawn', 0.93, 0.6, 0.55, field(TOWN.grass))
  const stage = paving(TOWN.paper)
  if (plan.stacked) {
    // HIMA stands on a riverside hall, ONE on the steps in front of it.
    const h = 27
    k.block(98, 21.4, 13, TOWN.cobalt, 'ribbon', 0, 0.3, -9, {
      seed: 0.42,
      lit: 0.7,
      shop: true,
    })
    k.crate(99, 0.8, 14, concrete(TOWN.paper), 0, 21.7, -9)
    giantRow(k, 'HIMA', h, 0, 22.4, -9)
    k.crate(92, 1.4, 11, stage, 0, 0.4, 9)
    giantRow(k, 'ONE', h, 0, 1.8, 9.5)
  } else {
    k.crate(212, 1, 14, stage, 0, 0.4, 0)
    k.crate(206, 0.8, 10.5, stage, 0, 1.4, 0)
    giantRow(k, 'HIMAONE', 30, 0, 2.2, 0)
  }
  const half = plan.stacked ? 50 : 106
  for (let i = 0; i < (plan.light ? 14 : 34); i++) {
    const a = rand(i + 60) * Math.PI * 2
    const x = Math.cos(a) * rx * 0.84
    const z = Math.sin(a) * rz * 0.8
    // Clear of the letters, their stays and the path from the bridge.
    if (Math.abs(x) < half + 2 && z > -15) continue
    if (Math.abs(x - footbridges(plan).x) < 5) continue
    streetTree(
      k,
      x,
      0.5,
      z,
      5.5 + rand(i) * 3,
      i + 300,
      i % 3 ? undefined : TOWN.pink,
    )
  }
  // Footbridges north and south, from the quay to dry land.
  const { x, shore } = footbridges(plan)
  // Each deck stops where the kerb is furthest out, and a ramp takes the step.
  const kerb = rz * Math.sqrt(1 - ((Math.abs(x) - 2.5) / rx) ** 2)
  bridge(k, x, RIVER[0], -kerb, 5, TOWN.paperHi)
  bridge(k, x, kerb, RIVER[1], 5, TOWN.paperHi)
  const run = kerb - shore + 1.4
  for (const s of [-1, 1])
    k.crate(
      4.4,
      0.25,
      Math.hypot(run, 0.6),
      concrete(TOWN.paper),
      x,
      0.06,
      s * (kerb - run / 2),
      { rx: s * Math.atan2(0.6, run), ghost: true },
    )
}

function blocks(
  k: ModelKit,
  dress: (x: number, w: number, z: number, h: number, n: number) => void,
  clear: (x: number, z: number) => boolean,
  plan: Plan,
) {
  const between: [number, number][] = [
    [-420, -213],
    [-197, -147],
    [-133, -77],
    [-63, -15],
    [15, 63],
    [77, 133],
    [147, 197],
    [213, EAST - 6],
  ]
  between.forEach(([x0, x1], i) => {
    const s = i * 13.7
    const center = i === 3 || i === 4
    const lay = (z0: number, z1: number, seed: number, low: number) => {
      // Leave the plots of the Key Signs free.
      let from = x0
      for (let x = x0; x <= x1; x++) {
        if (clear(x, (z0 + z1) / 2) || x === x1) {
          if (x - from > 8) fill(k, from, x, z0, z1, seed + from, low, dress)
          from = x + 1
        }
      }
    }
    // North bank. The station takes the middle of the first row, the tower the
    // open plot east of it.
    if (!center) {
      if (i !== 6) lay(-79, -63.5, s + 100, 0.5)
    } else if (i === 3) fill(k, x0, -21, -78, -63.5, s + 100, 0.5, dress)
    // On phones the tower stands here instead of further east.
    else if (!plan.stacked) fill(k, 20, x1, -78, -63.5, s + 100, 0.5, dress)
    lay(-134, -108, s + 200, 0.4)
    lay(-178, -146, s + 300, 0.3)
    // Between the river and the canal, then the lanes south of it.
    lay(55.5, 68.6, s + 400, 0.55)
    lay(82.5, 95.6, s + 500, 0.5)
    lay(109, 131, s + 600, 0.5)
    lay(147.5, 158, s + 700, 0.4)
  })
  for (let x = -230; x < EAST - 10; x += 13) {
    if (NS.some((n) => Math.abs(n - x) < wide(n) / 2 + 7)) continue
    if (taken(x, 182, 11, 26)) continue
    house(k, x, 174 + rand(x) * 3, 9.5, 8.5, x)
    house(k, x + 1, 190 + rand(x + 1) * 3, 9.5, 8.5, x + 0.5)
  }
}

/** Fix a print to a facade: a dark box behind it, light in front at dusk. */
const mounted =
  (k: ModelKit) =>
  (
    cell: { uv: readonly [number, number, number, number]; spill: string },
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    glow = 0.9,
    frame: string = TOWN.slate,
  ) => {
    const edge = frame === TOWN.slate ? 0.6 : 1.5
    k.crate(
      w + edge,
      h + edge,
      0.7,
      paint(frame, 0.6),
      x,
      y - h / 2 - edge / 2,
      z - 0.42,
      {
        ghost: true,
      },
    )
    k.print(cell, w, h, x, y, z, 0, glow, { quiet: true })
    k.pool(cell.spill, x, y, z + 1.5, w * h * 0.45 * glow)
  }

/** Street Signs: one shop building in two carries something. */
const dresser = (k: ModelKit, p: CityPrints) => {
  const wall = mounted(k)
  return (x: number, w: number, z: number, h: number, n: number) => {
    const r = (i: number) => rand(n * 5.3 + i)
    if (z < -60 && Math.abs(x) < 120) return
    if (r(1) > 0.42 && h > 9.5) {
      // Tall sign at the corner of the building, clear of the shopfront.
      const tall = Math.min(h - 4.8, 9)
      const cell = p.blades[Math.floor(r(2) * p.blades.length)]
      const wide = tall * (200 / 760)
      const side = r(3) > 0.5 ? 1 : -1
      wall(
        cell,
        wide,
        tall,
        x + side * (w / 2 - wide),
        h - tall / 2 - 0.4,
        z + 0.7,
        0.7,
      )
    }
    if (r(4) > 0.5 && w > 11) {
      const cells = [...p.bands, p.mart]
      const cell = cells[Math.floor(r(5) * cells.length)]
      const wide = w * 0.62
      const ratio = (cell.uv[2] - cell.uv[0]) / (cell.uv[3] - cell.uv[1])
      wall(cell, wide, wide / ratio, x, 5.2, z + 0.7, 0.7)
    }
  }
}

const interfacesAt = (plan: Plan) => (plan.stacked ? -21 : -34)
const billboardAt = (plan: Plan) => (plan.stacked ? -24 : 112)
const MOTION_X = 28

function signs(k: ModelKit, p: CityPrints, plan: Plan) {
  const wall = mounted(k)
  // INTERFACES: a whole facade on the north bank of the canal.
  const ix = interfacesAt(plan)
  building(k, ix, 62, 48, 13, 18.4, 901, {
    wall: TOWN.paper,
    style: 'ribbon',
    // A hut up here hid the foot of the A.
    bare: true,
  })
  wall(p.interfaces, 45, 12.3, ix, 11.6, 69.4, 0.9, TOWN.tangerine)
  // MOTION: the building screen over The Crossing.
  building(k, MOTION_X, 89, 24, 13, 18, 902, {
    wall: TOWN.sky,
    style: 'glass',
    shop: true,
  })
  wall(p.motion, 21, 13, MOTION_X, 11.6, 96.2)
  // DESIGN SYSTEMS: rooftop billboard behind the word, to its right.
  const bx = billboardAt(plan)
  const top = building(k, bx, -118, 30, 16, 34, 903, {
    wall: TOWN.cobalt,
    style: 'ribbon',
  })
  const steel = paint(TOWN.slate, 0.5)
  for (let i = -3; i <= 3; i++)
    k.crate(0.4, 18, 0.4, steel, bx + i * 4.6, top, -112, { ghost: true })
  wall(p.billboard, 40, 16.5, bx, top + 10.6, -110.6, 0.9, TOWN.tangerine)
}

function green(k: ModelKit, plan: Plan) {
  const step = plan.light ? 15 : 8.5
  const row = (z: number, x0: number, x1: number, y = 0, tone?: string) => {
    for (let x = x0; x < x1; x += step * (0.8 + rand(x + z) * 0.5)) {
      if (NS.some((n) => Math.abs(n - x) < wide(n) / 2 + 4)) continue
      if (Math.abs(x - SPAN.x) < 8 || taken(x, z, 0, 0)) continue
      // Nothing stands where a footbridge lands.
      if (Math.abs(z) < 46 && Math.abs(x - footbridges(plan).x) < 7) continue
      // Nothing stands where a footbridge lands.
      if (Math.abs(z) < 46 && Math.abs(x - footbridges(plan).x) < 7) continue
      streetTree(k, x, y, z, 5.4 + rand(x * 1.3) * 2.6, x + z, tone)
    }
  }
  row(-45.5, -240, -24)
  row(-45.5, 24, EAST - 8)
  row(45, -240, EAST - 8)
  row(108.6, -200, 200)
  // The boulevard keeps its double line of trees.
  for (let z = 112; z < 200; z += plan.light ? 14 : 9)
    for (const s of [-1, 1])
      if (!onStreet(99, z, 3) && Math.abs(z - 142) > 8)
        streetTree(k, s * 11.2, 0, z, 6.4, z * s)
  // Shrine grove, west.
  for (let i = 0; i < (plan.light ? 16 : 42); i++) {
    const a = rand(i + 900) * 6.3
    const r = Math.sqrt(rand(i + 950)) * 22
    streetTree(
      k,
      -232 + Math.cos(a) * r,
      0,
      62 + Math.sin(a) * r * 0.22,
      8 + rand(i) * 4,
      i + 40,
      TOWN.leaf,
      !plan.light,
    )
  }
}

function torii(k: ModelKit, x: number, z: number, h: number) {
  const red = paint(TOWN.tangerine, 0.5)
  for (const s of [-1, 1])
    k.crate(h * 0.09, h, h * 0.09, red, x + s * h * 0.42, 0, z)
  k.crate(h * 1.25, h * 0.1, h * 0.14, red, x, h, z)
  k.crate(h * 1.02, h * 0.07, h * 0.08, red, x, h * 0.78, z)
}

/** Rice fields, farmhouses, the hills and the mountain. */
function country(k: ModelKit, plan: Plan) {
  // Sized for the picture, not the atlas: the whole peak has to stay in frame.
  const [mx, tall] = plan.stacked ? [58, 88] : [34, 54]
  const hills = [
    [-330, -470, 150, 26],
    [-190, -480, 120, 17],
    [250, -480, 130, 20],
    [400, -470, 160, 30],
    [-480, -440, 150, 24],
  ] as const
  /** Under a slope: nobody builds there. */
  const buried = (x: number, z: number) =>
    Math.hypot(x - mx, z + 470) < tall * 2.35 + 8 ||
    hills.some(([hx, hz, r]) => Math.hypot(x - hx, z - hz) < r + 8)
  const tones = [TOWN.grass, TOWN.mustard, TOWN.teal, TOWN.grass, TOWN.leaf]
  let n = 0
  for (let z = -264; z > -400; z -= 25)
    for (let x = -430 + (n % 3) * 9; x < 440; x += 52) {
      n++
      const w = 44 + rand(n) * 6
      const wet = rand(n + 0.5) > 0.58
      k.strip(
        [x, z],
        [x + w, z - 1],
        21,
        0.1,
        field(wet ? TOWN.grass : tones[n % tones.length], wet),
      )
      if (rand(n + 0.2) > 0.8 && !buried(x + 8, z - 4)) {
        house(k, x + 8, z - 4, 12, 8, n)
        streetTree(k, x + 20, 0, z - 4, 8, n, TOWN.leaf, true)
      }
    }
  for (const z of [-186, -190])
    for (let x = -420; x < 440; x += plan.light ? 22 : 12)
      streetTree(k, x + rand(x) * 7, 0, z, 6 + rand(x + z) * 3, x, TOWN.leaf)
  torii(k, 64, -262, 13)

  fuji(k, TOWN.cobalt, mx, -470, tall * 2.35, tall, plan.light)
  for (const [x, z, r, h] of hills) hill(k, TOWN.cobaltInk, x, z, r, h, x)
}

function harbour(k: ModelKit) {
  const red = paint(TOWN.tangerine, 0.45)
  const steel = paint('#f3ecdf', 0.5)
  // Suspension bridge across the river mouth, with a ramp down to each street.
  const { x, reach } = SPAN
  const [deck, land] = [12, 50]
  k.crate(9, 1.2, land * 2, steel, x, deck - 1.2, 0)
  k.plot('span', x, 0, 9, land * 2, deck - 1.2, deck + 36)
  const run = reach - land
  const slope = Math.atan2(deck, run)
  for (const s of [-1, 1]) {
    k.crate(
      9,
      1.2,
      Math.hypot(run, deck) + 0.6,
      steel,
      x,
      deck / 2 - 1.2,
      s * (land + run / 2),
      { rx: s * slope },
    )
    for (const t of [0.22, 0.48, 0.74]) {
      const top = deck * (1 - t) - 1
      k.crate(5.4, top, 1.5, steel, x, 0, s * (land + run * t))
      k.plot('column', x, s * (land + run * t), 5.4, 1.5, 0, top)
    }
    // Two legs from the river bed, tied above and below the road.
    for (const e of [-1, 1]) k.crate(1.6, 42, 2, red, x + e * 5.3, -4, s * land)
    for (const y of [deck - 2.6, 24, 35])
      k.crate(12.2, 1.5, 1.7, red, x, y, s * land)
    for (const e of [-1, 1])
      k.bar(
        [x + e * 5.3, 37.6, s * land],
        [x + e * 4.4, deck * 0.16, s * (reach - run * 0.16)],
        0.3,
        red,
        4,
      )
  }
  const sag = (t: number) => 37.6 - 22 * 4 * t * (1 - t)
  for (const e of [-1, 1])
    for (let i = 0; i < 10; i++) {
      const [a, b] = [i / 10, (i + 1) / 10]
      const z = (t: number) => -land + t * land * 2
      k.bar(
        [x + e * 5.3, sag(a), z(a)],
        [x + e * 5.3, sag(b), z(b)],
        0.3,
        red,
        4,
      )
      if (i)
        k.bar(
          [x + e * 5.3, sag(a), z(a)],
          [x + e * 4.4, deck - 0.2, z(a)],
          0.12,
          steel,
          4,
        )
    }
}

/** Moored boats and street lamps; whatever moves is in `city-movers.ts`. */
function life(k: ModelKit) {
  // Tied up along the canal wall and in the harbour, clear of every bridge.
  for (const [x, z, ry] of [
    [-100, 72.6, 0],
    [46, 72.6, Math.PI],
    [108, 72.6, 0],
  ])
    k.at(x, -2.2, z, ry, () => lanternBoat(false, k))
  for (const [x, z, ry] of [
    [-172, -36, 0],
    [176, 38, Math.PI],
  ])
    k.at(x, -2.2, z, ry, () => ferry(false, k))
  const post = paint(TOWN.slateHi, 0.5)
  const line = (z: number, x0: number, x1: number, out: number) => {
    for (let x = x0; x < x1; x += 26) {
      if (NS.some((n) => Math.abs(n - x) < wide(n) / 2 + 4)) continue
      k.crate(0.24, 6, 0.24, post, x, 0, z, { ghost: true })
      // The arm reaches out over the road from the top of its own post.
      k.crate(0.2, 0.16, 1.5, post, x, 5.9, z + out * 0.65, { ghost: true })
      k.crate(0.5, 0.2, 0.9, lamp('#ffd9a0'), x, 5.72, z + out * 1.3, {
        ghost: true,
      })
      k.pool('#ffc988', x, 5.4, z + out * 1.3, 34, [0, -1, 0])
    }
  }
  line(-52.4, -200, 230, -1)
  line(54.9, -200, 230, -1)
  line(96.5, -200, 230, 1)
  line(107.4, -200, 230, -1)
}

/** Everything that stands still, in one buffer. */
export function buildCity(k: ModelKit, p: CityPrints, plan: Plan) {
  land(k, plan)
  streets(k)
  const billboard = billboardAt(plan)
  blocks(
    k,
    dresser(k, p),
    (x, z) => {
      if (z > 55 && z < 69 && x > -258 && x < -206) return true // the grove
      // The way off the south footbridge.
      if (z > 55 && z < 69 && Math.abs(x - footbridges(plan).x) < 6) return true
      if (z > 55 && z < 69) return Math.abs(x - interfacesAt(plan)) < 25
      if (z > 82 && z < 96) return Math.abs(x - MOTION_X) < 13
      return z < -108 && z > -134 && Math.abs(x - billboard) < 16
    },
    plan,
  )
  signs(k, p, plan)
  island(k, plan)
  railway(k, LOOP, LOOP_DECK, {
    every: 17,
    width: 9.2,
    skip: ([x, z]) =>
      (Math.abs(x) < 34 && z < 0) || onStreet(x, z) || Math.abs(z - 75) < 7,
  })
  railway(k, FAST, FAST_DECK, {
    every: 30,
    width: 11,
    fast: true,
  })
  if (!plan.stacked) signalTower(k, 159, -70.4, 66)
  else signalTower(k, 47, -70.4, 66)
  harbour(k)
  green(k, plan)
  country(k, plan)
  life(k)
  // Last, so the ground in front of it is already drawn.
  // It ends behind the hills, where the sky's own cobalt takes over.
  k.strip([-700, -90], [1000, -90], 700, -2.2, WATER)
}

/** Hinata Station from the air; the detailed one replaces it on arrival. */
export function buildStationShell(k: ModelKit, p: CityPrints) {
  k.at(STATION.x, 0, STATION.z, 0, () => {
    k.block(32.4, 8.4, 12, TOWN.paperHi, 'punched', -14.8, 0, -6, {
      seed: 0.3,
      lit: 0.8,
    })
    k.crate(32.8, 0.6, 12.4, concrete(TOWN.paperLo), -14.8, 8.4, -6)
    k.crate(32.5, 0.3, 0.2, paint('#3d53d6', 0.4), -14.8, 6.2, 0.1)
    k.print(p.board, 10.4, 4.7, -19.4, 3.5, 0.2, 0, 0.5)
    k.print(p.stationName, 8.6, 1.6, -4.2, 4.6, 1.4, 0, 0.9)
    k.crate(10, 0.5, 2.6, metal(TOWN.tangerine, 0.5), -4.2, 5.5, 0.6)
    k.crate(9, 3.2, 0.2, lamp(TOWN.paperHi, 0.5), -4.2, 0.2, 0.05)
    for (const s of [-1, 1])
      k.crate(76, 0.35, 4, paint(TOWN.leaf, 0.5), -14.8, 14.5, -19 + s * 5.9)
    for (let i = 0; i < 9; i++)
      for (const s of [-1, 1])
        k.crate(
          0.3,
          4.4,
          0.3,
          paint(TOWN.paperHi, 0.5),
          -50 + i * 8.8,
          10.2,
          -19 + s * 5.9,
        )
    // Both platforms, on their own columns.
    for (const s of [-1, 1]) {
      k.crate(76, 1, 3.2, concrete(TOWN.paper), -14.8, 9.7, -19 + s * 5.9)
      for (let i = 0; i < 6; i++)
        k.crate(
          1,
          9.8,
          1.2,
          concrete(TOWN.paperLo),
          -49 + i * 13.7,
          0,
          -19 + s * 5.9,
        )
    }
  })
}

export const loopLine = measure(LOOP)
export const fastLine = measure(FAST)

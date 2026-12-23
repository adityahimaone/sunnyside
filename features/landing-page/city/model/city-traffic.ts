import { measure } from './city-parts'
import { rand } from './parts'

/**
 * Who goes where. Traffic keeps left, stops at red and keeps its distance, so
 * no car drives through another or through the people on The Crossing.
 */

/** Centre line of the street along the south bank. */
export const QUAY = 50.4
const EAST_END = 257

type P2 = readonly [number, number]
type Line = ReturnType<typeof measure>

/** A corner taken as a curve. */
const turn = (a: P2, corner: P2, b: P2, r = 5): P2[] => {
  const toward = (p: P2): P2 => {
    const l = Math.hypot(p[0] - corner[0], p[1] - corner[1])
    return [
      corner[0] + ((p[0] - corner[0]) / l) * r,
      corner[1] + ((p[1] - corner[1]) / l) * r,
    ]
  }
  const [p, q] = [toward(a), toward(b)]
  const out: P2[] = [a]
  for (let i = 0; i <= 6; i++) {
    const t = i / 6
    out.push([
      (1 - t) ** 2 * p[0] + 2 * t * (1 - t) * corner[0] + t * t * q[0],
      (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * corner[1] + t * t * q[1],
    ])
  }
  return [...out, b]
}

export const ROUTES: readonly { path: readonly P2[]; platform?: boolean }[] = [
  {
    path: [
      [-420, -58.9],
      [EAST_END, -58.9],
    ],
    platform: true,
  },
  {
    path: [
      [EAST_END, -54.9],
      [-420, -54.9],
    ],
    platform: true,
  },
  {
    path: [
      [-420, 99.4],
      [EAST_END, 99.4],
    ],
  },
  {
    path: [
      [EAST_END, 104.6],
      [-420, 104.6],
    ],
  },
  ...[-140, 140].flatMap((x) => [
    {
      path: [
        [x - 2.4, 222],
        [x - 2.4, -176],
      ] as P2[],
    },
    {
      path: [
        [x + 2.4, -176],
        [x + 2.4, 222],
      ] as P2[],
    },
  ]),
  // The boulevard meets the quay in a T. Four ways through, none of them merge.
  { path: turn([-6.8, 222], [-6.8, QUAY + 2.1], [-420, QUAY + 2.1]) },
  { path: turn([-2.4, 222], [-2.4, QUAY - 2.1], [EAST_END, QUAY - 2.1]) },
  { path: turn([EAST_END, QUAY + 2.1], [6.8, QUAY + 2.1], [6.8, 222]) },
  { path: turn([-420, QUAY - 2.1], [2.4, QUAY - 2.1], [2.4, 222]) },
]

/* ── Signals ── */

const EW = 9
const CLEAR = 3.5
const NS = 8
const WALK = 11
const CYCLE = EW + CLEAR + NS + CLEAR + WALK + 1

type Junction = { x: number; z: number; hx: number; hz: number; late: number }
const JUNCTIONS: readonly Junction[] = [
  // The Crossing first: `late` is how far behind it the others run.
  { x: 0, z: 102, hx: 9, hz: 5, late: 0 },
  { x: 0, z: QUAY, hx: 9, hz: 4, late: 5 },
  ...[-140, 140].flatMap((x) => [
    { x, z: 102, hx: 5, hz: 5, late: 9 },
    { x, z: QUAY, hx: 5, hz: 4, late: 16 },
    { x, z: -56.9, hx: 5, hz: 4, late: 22 },
  ]),
]

const wrap = (v: number, by: number) => ((v % by) + by) % by
const green = (t: number, late: number, along: 'x' | 'z') => {
  const p = wrap(t - late, CYCLE)
  return along === 'x' ? p < EW : p >= EW + CLEAR && p < EW + CLEAR + NS
}

export type Car = {
  route: number
  /** Distance of its middle along the route. */
  d: number
  speed: number
  long: number
  bus: boolean
}

export function createTraffic(light: boolean) {
  const lines: Line[] = ROUTES.map(({ path }) => measure(path))
  const stops = lines.map((line) =>
    JUNCTIONS.flatMap(({ x, z, hx, hz, late }) => {
      for (let d = 0; d < line.length; d += 0.5) {
        const p = line.at(d)
        if (Math.abs(p.x - x) > hx || Math.abs(p.z - z) > hz) continue
        const along = Math.abs(Math.cos(p.ry)) > 0.7 ? 'x' : 'z'
        // Hold the line before the stripes where people cross.
        return [
          {
            d: d - (z === 102 ? 7.2 : 1.5),
            /** Past here it is out of everybody's way. */
            out: d + 2 * (along === 'x' ? hx : hz) + (z === 102 ? 7.2 : 1.5),
            late,
            along: along as 'x' | 'z',
          },
        ]
      }
      return []
    }),
  )
  const lanes: Car[][] = lines.map((line, route) => {
    const gap = light ? 72 : 48
    const lane: Car[] = []
    for (
      let d = line.length - 8 - rand(route) * gap;
      d > 8;
      d -= gap * (0.6 + rand(d + route) * 0.8)
    ) {
      const bus = rand(d * 1.7 + route) > 0.86
      lane.push({ route, d, speed: 7, long: bus ? 10.4 : 4.7, bus })
    }
    return lane
  })
  let clock = 0
  const step = (dt: number) => {
    clock += dt
    lanes.forEach((lane, r) => {
      const { length } = lines[r]
      lane.forEach((me, i) => {
        const ahead = lane[i ? i - 1 : lane.length - 1]
        let room =
          lane.length > 1
            ? ahead.d + (i ? 0 : length) - me.d - (ahead.long + me.long) / 2 - 2
            : 1e3
        for (const stop of stops[r]) {
          const left = stop.d - me.d - me.long / 2
          // Too close to stop in time: clear the junction instead.
          if (left < -0.4 || left < me.speed ** 2 / 18 - 0.3) continue
          // Never stop on a junction: wait until there is space behind it.
          const tail = ahead.d + (i ? 0 : length) - ahead.long / 2
          const full =
            ahead !== me &&
            tail > stop.d &&
            tail < stop.out + me.long + 2 &&
            ahead.speed < 4
          if (full || !green(clock, stop.late, stop.along))
            room = Math.min(room, left)
        }
        const want = Math.min(8.5, Math.sqrt(Math.max(0, room) * 7))
        me.speed += Math.max(-10 * dt, Math.min(3.2 * dt, want - me.speed))
        me.speed = Math.max(0, me.speed)
        me.d += Math.min(me.speed * dt, Math.max(0, room))
      })
      if (lane.length && lane[0].d > length) {
        const first = lane.shift()!
        first.d -= length
        lane.push(first)
      }
    })
  }
  // Settle into queues before anybody sees it.
  for (let i = 0; i < 500; i++) step(0.1)
  return {
    lines,
    /** Order in a lane changes, the list of cars does not. */
    cars: lanes.flat(),
    step,
    get clock() {
      return clock
    },
  }
}

/* ── People ── */

export type Pose = {
  x: number
  z: number
  ry: number
  y: number
  moving: boolean
}
export type Walker = {
  at: (t: number) => Pose
  pace: number
  /** Would stand in front of the lens at the Station Wall. */
  platform?: boolean
}

/** There and back between two points, turning round at each end. */
const stroll = (a: P2, b: P2, y: number, seed: number): Walker => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1])
  const pace = 1.5 + rand(seed + 2) * 0.9
  const from = rand(seed + 3) * l * 2
  const ry = -Math.atan2(b[1] - a[1], b[0] - a[0])
  return {
    pace,
    at: (t) => {
      const d = wrap(from + t * pace, l * 2)
      const u = (d < l ? d : l * 2 - d) / l
      return {
        x: a[0] + (b[0] - a[0]) * u,
        z: a[1] + (b[1] - a[1]) * u,
        ry: ry + (d < l ? 0 : Math.PI),
        y,
        moving: true,
      }
    },
  }
}

/** Waits on a corner of The Crossing and goes over when the cars have stopped. */
const crosser = (i: number): Walker => {
  const corner = (n: number): P2 => {
    const c = Math.floor(rand(i * 3.7 + n * 1.9) * 4)
    return [
      (c % 2 ? 1 : -1) * (10.2 + rand(i * 1.7 + 0.2) * 3.8),
      102 + (c < 2 ? -1 : 1) * (5.8 + rand(i * 2.9 + 0.6) * 3.8),
    ]
  }
  const start = EW + CLEAR + NS + CLEAR
  return {
    pace: 3,
    at: (t) => {
      const n = Math.floor(t / CYCLE)
      const [a, b] = [corner(n), corner(n + 1)]
      const l = Math.hypot(b[0] - a[0], b[1] - a[1])
      const late = rand(i + 7) * 1.2
      const u = Math.max(
        0,
        Math.min(1, (wrap(t, CYCLE) - start - late) / (WALK - 1.6)),
      )
      const moving = u > 0 && u < 1 && l > 1
      return {
        x: a[0] + (b[0] - a[0]) * u,
        z: a[1] + (b[1] - a[1]) * u,
        ry: moving
          ? -Math.atan2(b[1] - a[1], b[0] - a[0])
          : -Math.atan2(102 - (u ? b[1] : a[1]), -(u ? b[0] : a[0])),
        y: 0.12,
        moving,
      }
    },
  }
}

export function createWalkers(light: boolean, stacked: boolean): Walker[] {
  const out: Walker[] = []
  const some = (n: number) => Math.round(n * (light ? 0.5 : 1))
  const along = (
    n: number,
    x0: number,
    x1: number,
    z: number,
    wide: number,
    y = 0.05,
    platform = false,
  ) => {
    for (let i = 0; i < some(n); i++) {
      const s = x0 * 1.3 + z + i * 7.7
      const [mid, reach] = [x0 + rand(s) * (x1 - x0), 14 + rand(s + 1) * 26]
      const at = z + (rand(s + 4) - 0.5) * wide
      out.push({
        ...stroll(
          [Math.max(x0, mid - reach), at],
          [Math.min(x1, mid + reach), at],
          y,
          s,
        ),
        platform,
      })
    }
  }
  for (let i = 0; i < some(28); i++) out.push(crosser(i))
  // The island, under the letters.
  const reach = stacked ? 44 : 92
  along(34, -reach, reach, stacked ? 17.6 : 11.4, 5, 0.56)
  // The north bank, then both pavements of the shopping street.
  along(22, -120, 120, -48, 5, 0.05, true)
  for (const [x0, x1] of [
    [-131, -78],
    [-62, -17],
    [17, 62],
    [78, 131],
  ]) {
    along(5, x0, x1, 95.8, 0.3)
    along(5, x0, x1, 107.5, 0.4)
  }
  for (const x of [-13.4, 13.4])
    for (let i = 0; i < some(6); i++)
      out.push(stroll([x, 111], [x, 136], 0.05, i * 3.1 + x))
  return out
}

/* ── Boats ── */

const closed = (points: P2[]): P2[] => {
  const out: P2[] = []
  const n = points.length
  points.forEach((_, i) => {
    const [a, b, c, d] = [-1, 0, 1, 2].map((o) => points[(i + o + n) % n])
    for (let s = 0; s < 8; s++) {
      const t = s / 8
      const mix = (k: 0 | 1) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)
      out.push([mix(0), mix(1)])
    }
  })
  return [...out, out[0]]
}

/** Round trips in the open water, clear of the island and every bridge. */
export const courses = (stacked: boolean) => {
  const west = stacked ? -44 : -98
  const loop = (s: 1 | -1) =>
    closed(
      (
        [
          [west + 9, 28.6],
          [0, 29.4],
          [70, 28.4],
          [104, 23],
          [122, 21.5],
          [126, 29],
          [114, 36.5],
          [70, 38],
          [0, 38.4],
          [west + 9, 38],
          [west, 33.4],
        ] as P2[]
      ).map(([x, z]) => [x, z * s] as const),
    )
  return [
    { line: measure(loop(1)), boat: 'ferry', from: 0.1, speed: 5 },
    { line: measure(loop(1)), boat: 'lantern', from: 0.58, speed: 5 },
    { line: measure(loop(-1)), boat: 'lantern', from: 0.2, speed: 4.4 },
    { line: measure(loop(-1)), boat: 'ferry', from: 0.7, speed: 4.4 },
  ] as const
}

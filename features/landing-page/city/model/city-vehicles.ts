import * as THREE from 'three'

import {
  gloss,
  lamp,
  ModelKit,
  paint,
  type Skin,
  SURF,
  wood,
} from './model-kit'
import { TOWN } from './paper-town'

/**
 * Everything that moves through the city, each modelled once around its own
 * origin with its nose towards +x. `city-movers.ts` drives them.
 */

type P3 = readonly [number, number, number]

const DARK = paint(TOWN.ink, 0.8)
const GLASS = gloss(TOWN.slate)
/** Painted under a vehicle in place of a cast shadow. */
const SHADE = paint(TOWN.slateHi, 0.95)
/** Paint that takes the colour of its instance. */
const OWN = paint('#ffffff', 0.4)

/**
 * A skin stretched over cross-sections. Every strip along the length keeps a
 * crisp edge, both ends are closed, and all faces are made to look outwards.
 */
export function loft(
  k: ModelKit,
  rings: readonly (readonly P3[])[],
  s: Skin | readonly Skin[],
  cell?: (p: P3) => readonly [number, number],
) {
  const v = (p: P3) => new THREE.Vector3(...p)
  const middle = (points: readonly P3[]) =>
    points
      .reduce((sum, p) => sum.add(v(p)), new THREE.Vector3())
      .divideScalar(points.length)
  const count = rings[0].length
  const strip = (i: number) => (Array.isArray(s) ? s[i % s.length] : s) as Skin

  for (let i = 0; i < count - 1; i++) {
    const pos: number[] = []
    const nor: number[] = []
    const uv: number[] = []
    const index: number[] = []
    const faces = rings.slice(1).map((next, j) => {
      const here = rings[j]
      const [a, b, c, d] = [here[i], here[i + 1], next[i], next[i + 1]].map(v)
      const n = d.clone().sub(a).cross(b.clone().sub(c)).normalize()
      const out = middle([here[i], here[i + 1], next[i], next[i + 1]]).sub(
        middle([...here, ...next]),
      )
      return { n: n.dot(out) < 0 ? n.negate() : n }
    })
    rings.forEach((ring, j) => {
      const n = new THREE.Vector3()
      if (j) n.add(faces[j - 1].n)
      if (j < faces.length) n.add(faces[j].n)
      n.normalize()
      for (const p of [ring[i], ring[i + 1]]) {
        pos.push(...p)
        nor.push(n.x, n.y, n.z)
        uv.push(...(cell?.(p) ?? [0, 0]))
      }
    })
    faces.forEach(({ n }, j) => {
      const q = j * 2
      const [a, b, c] = [q, q + 1, q + 2].map((e) =>
        new THREE.Vector3().fromArray(pos, e * 3),
      )
      const right = b.sub(a).cross(c.sub(a)).dot(n) > 0
      index.push(
        ...(right
          ? [q, q + 1, q + 2, q + 1, q + 3, q + 2]
          : [q, q + 2, q + 1, q + 1, q + 2, q + 3]),
      )
    })
    k.surface(pos, nor, index, strip(i), uv)
  }

  for (const [end, way] of [
    [0, -1],
    [rings.length - 1, 1],
  ] as const) {
    const ring = rings[end]
    const pos = ring.flatMap((p) => [...p])
    const nor = ring.flatMap(() => [way, 0, 0])
    const index: number[] = []
    for (let i = 1; i < count - 1; i++) {
      const [a, b, c] = [ring[0], ring[i], ring[i + 1]].map(v)
      const facing = b.sub(a).cross(c.sub(a)).x * way
      if (Math.abs(facing) < 1e-6) continue
      index.push(...(facing > 0 ? [0, i, i + 1] : [0, i + 1, i]))
    }
    k.surface(
      pos,
      nor,
      index,
      strip(0),
      pos.flatMap((_, i) => (i % 3 ? [] : [0, 0])),
    )
  }
}

/* ── Trains ─────────────────────────────────────────────────────────────── */

const train = (c: string, fast: boolean): Skin => ({
  c,
  s: SURF.train,
  r: 0.32,
  m: fast ? 1 : 0,
  g: 0,
})

/** Train body: a closed section pulled along x, narrowing over `nose` metres. */
function body(
  k: ModelKit,
  length: number,
  nose: number,
  s: Skin,
  height: number,
) {
  const w = 1.5
  const section: [number, number][] = [
    [-w * 0.9, 0.75],
    [-w, 1.15],
    [-w, height - 0.75],
    [-w * 0.78, height - 0.18],
    [-w * 0.4, height],
    [w * 0.4, height],
    [w * 0.78, height - 0.18],
    [w, height - 0.75],
    [w, 1.15],
    [w * 0.9, 0.75],
    [-w * 0.9, 0.75],
  ]
  const long = nose > 2
  const from = length / 2 - nose
  const stations = [-length / 2]
  for (let i = 0; i <= (nose ? (long ? 10 : 4) : 0); i++)
    stations.push(nose ? from + (nose * i) / (long ? 10 : 4) : length / 2)
  loft(
    k,
    stations.map((x) => {
      const t = nose ? Math.max(0, (x - from) / nose) : 0
      const drop = long ? 1 - t ** 1.7 * 0.8 : 1 - t ** 3 * 0.1
      const slim = long ? 1 - t ** 2.4 * 0.62 : 1 - t ** 3 * 0.14
      return section.map(
        ([z, y]) => [x, 0.75 + (y - 0.75) * drop, z * slim] as const,
      )
    }),
    s,
    // The bullet's nose has no windows.
    ([x, y]) => [x, long && x > from + nose * 0.25 ? 1 : y],
  )
}

/** Two axles in a frame: what a train stands on. */
function bogie(k: ModelKit, x: number) {
  k.crate(2.9, 0.4, 2.1, DARK, x, 0.42, 0)
  for (const dx of [-0.95, 0.95])
    for (const s of [-1, 1])
      k.tube(0.42, 0.16, paint(TOWN.slate, 0.4), x + dx, 0.34, s * 0.74, {
        rx: Math.PI / 2,
        n: 10,
        ghost: true,
      })
}

export function commuter(head: boolean) {
  const k = new ModelKit()
  const top = 4.1
  body(k, 18.4, head ? 1.3 : 0, train(TOWN.paperHi, false), top)
  // Underframe, equipment and wheels close the gap to the rails.
  k.crate(16.4, 0.5, 2.5, paint(TOWN.slate, 0.7), -0.3, 0.45, 0)
  k.crate(4.6, 0.55, 2.7, DARK, 0, 0.2, 0)
  bogie(k, -6.3)
  bogie(k, 6.1)
  // Air conditioning, seated on the roof.
  for (const x of [-4.6, 4.2])
    k.box(3.6, 0.42, 1.7, paint(TOWN.paperLo, 0.6), x, top - 0.06, 0, {
      b: 0.12,
    })
  // The gangway between two cars.
  k.crate(0.8, 2.5, 1.9, DARK, -9.45, 0.9, 0)
  k.strip([-9.2, 0], [9.2, 0], 3.1, 0.02, SHADE)
  if (head) {
    k.crate(0.14, 1.2, 2.2, gloss(TOWN.ink), 9.2, 2.15, 0)
    k.crate(0.18, 0.3, 1.3, lamp('#ffd23f', 0.8), 9.2, 3.42, 0)
    k.crate(0.16, 0.72, 2.36, gloss(TOWN.tangerine), 9.2, 1.28, 0)
    for (const s of [-1, 1])
      k.crate(0.2, 0.28, 0.46, lamp('#fff5dc'), 9.24, 1.5, s * 0.82)
    k.crate(0.7, 0.4, 2.3, DARK, 8.9, 0.42, 0)
  } else {
    // A pantograph, folded up to the wire.
    k.crate(1.9, 0.14, 1.3, DARK, 0, top, 0)
    k.bar([-0.7, top + 0.1, 0], [0.6, top + 0.9, 0], 0.07, DARK, 4)
    k.bar([0.6, top + 0.9, 0], [-0.2, top + 1.7, 0], 0.07, DARK, 4)
    k.crate(0.2, 0.1, 1.7, DARK, -0.2, top + 1.7, 0)
  }
  return k.geometry()
}

export function bullet(nose: boolean) {
  const k = new ModelKit()
  body(k, 24.4, nose ? 10 : 0, train(TOWN.paperHi, true), 3.9)
  k.crate(
    nose ? 18 : 23.6,
    0.62,
    2.6,
    paint(TOWN.slateHi, 0.6),
    nose ? -2.6 : 0,
    0.2,
    0,
  )
  bogie(k, -8.6)
  bogie(k, nose ? 3.4 : 8.6)
  k.crate(1, 2.4, 2.1, DARK, -12.4, 0.9, 0)
  k.strip([-12.2, 0], [12, 0], 3.2, 0.02, SHADE)
  if (nose) {
    k.box(2.6, 0.5, 1.5, gloss(TOWN.ink), 5.1, 2.95, 0, { rz: -0.3, b: 0.2 })
    for (const s of [-1, 1])
      k.crate(0.6, 0.2, 0.4, lamp('#fff5dc'), 9.5, 1.75, s * 0.72, { rz: -0.5 })
  }
  return k.geometry()
}

/* ── Road ───────────────────────────────────────────────────────────────── */

const wheel = (k: ModelKit, x: number, z: number, r: number) =>
  k.tube(r, 0.26, DARK, x, r - 0.13, z, { rx: Math.PI / 2, n: 10, ghost: true })

export function car() {
  const k = new ModelKit()
  k.box(4.1, 0.72, 1.76, OWN, 0, 0.32, 0, { b: 0.2 })
  // Glasshouse: leaning screens under a painted roof.
  loft(
    k,
    [
      [-1.62, 0.7],
      [-1.1, 1],
      [0.42, 1],
      [1.05, 0.7],
    ].map(([x, t], i) => {
      const y = i % 3 ? 1.6 : 1.02
      return [
        [x, 1, -0.78],
        [x, y, -0.78 * t - 0.02],
        [x, y, 0.78 * t + 0.02],
        [x, 1, 0.78],
      ] as const
    }),
    GLASS,
  )
  k.box(1.62, 0.12, 1.46, OWN, -0.34, 1.54, 0, { b: 0.05 })
  for (const x of [-1.28, 1.28])
    for (const s of [-1, 1]) wheel(k, x, s * 0.8, 0.34)
  for (const s of [-1, 1]) {
    k.crate(0.08, 0.2, 0.36, lamp('#fff2d0'), 2.04, 0.68, s * 0.6)
    k.crate(0.08, 0.16, 0.36, lamp('#e02a18', 0.7), -2.04, 0.74, s * 0.6)
  }
  k.strip([-2.1, 0], [2.1, 0], 1.9, 0.02, SHADE)
  return k.geometry()
}

export function bus() {
  const k = new ModelKit()
  k.box(9.2, 1.1, 2.4, paint(TOWN.paperHi, 0.35), 0, 0.42, 0, { b: 0.14 })
  k.crate(9.22, 0.32, 2.42, paint(TOWN.tangerine, 0.4), 0, 0.92, 0)
  k.crate(9, 0.95, 2.3, GLASS, 0, 1.5, 0)
  for (const x of [-4.3, -2.15, 0, 2.15, 4.1])
    k.crate(0.26, 0.96, 2.42, paint(TOWN.paperHi, 0.4), x, 1.5, 0)
  k.box(9.2, 0.42, 2.4, paint(TOWN.paperHi, 0.35), 0, 2.44, 0, { b: 0.14 })
  k.crate(0.08, 0.3, 1.4, lamp('#ffd23f', 0.8), 4.6, 2.46, 0)
  for (const x of [-2.9, 2.9])
    for (const s of [-1, 1]) wheel(k, x, s * 1.1, 0.48)
  for (const s of [-1, 1]) {
    k.crate(0.08, 0.22, 0.4, lamp('#fff2d0'), 4.6, 0.6, s * 0.8)
    k.crate(0.08, 0.22, 0.3, lamp('#e02a18', 0.7), -4.6, 0.7, s * 0.9)
  }
  k.strip([-4.7, 0], [4.7, 0], 2.5, 0.02, SHADE)
  return k.geometry()
}

/* ── Water. The waterline is y = 0. ─────────────────────────────────────── */

/** A real hull: full amidships, a raked bow that rises, a square stern. */
function hull(
  k: ModelKit,
  length: number,
  beam: number,
  deck: number,
  top: Skin,
) {
  const at = [-1, -0.72, -0.3, 0.1, 0.4, 0.62, 0.8, 0.92, 1]
  const half = (t: number) =>
    (beam / 2) *
    (t < -0.7
      ? 0.86 + 0.14 * (1 - (-0.7 - t) / 0.3)
      : t > 0.2
        ? Math.max(0.03, 1 - ((t - 0.2) / 0.8) ** 2.3)
        : 1)
  const line = (t: number) => deck + 0.32 * deck * Math.max(0, t) ** 2
  const x = (t: number, y: number) =>
    (t * length) / 2 - Math.max(0, t - 0.5) * (1 - y / line(t)) * length * 0.09
  const ring = (t: number) => {
    const [b, y] = [half(t), line(t)]
    const side = (s: number) =>
      [
        [x(t, -0.5), -0.5, s * b * 0.6],
        [x(t, 0.28), 0.28, s * b * 0.9],
        [x(t, y * 0.72), y * 0.72, s * b],
        [x(t, y), y, s * b * 1.02],
      ] as P3[]
    return [...side(-1), ...side(1).reverse(), side(-1)[0]]
  }
  const boot = paint(TOWN.tangerine, 0.5)
  const rail = paint(TOWN.paperHi, 0.4)
  const planks = wood(TOWN.paperLo)
  loft(k, at.map(ring), [boot, top, rail, planks, rail, top, boot, DARK])
  return { half, line }
}

/** Foam: a bow wave and a wake that opens behind. */
function wake(k: ModelKit, length: number, beam: number) {
  const foam = paint(TOWN.paperHi, 0.9)
  for (const s of [-1, 1]) {
    k.strip(
      [length * 0.47, 0],
      [length * 0.18, s * beam * 0.72],
      0.5,
      0.12,
      foam,
    )
    k.strip(
      [-length * 0.48, s * beam * 0.3],
      [-length * 0.92, s * beam * 0.62],
      0.55,
      0.12,
      foam,
    )
  }
  k.strip(
    [-length * 0.5, 0],
    [-length * 0.78, 0],
    beam * 0.34,
    0.11,
    paint(TOWN.sky, 0.9),
  )
}

/** The river bus: long glass saloon, wheelhouse, funnel and rails. */
export function ferry(moving = true, k = new ModelKit()) {
  const [l, b, d] = [21, 5.6, 1.5]
  const white = paint(TOWN.paperHi, 0.4)
  const { half, line } = hull(k, l, b, d, paint(TOWN.cobalt, 0.4))
  k.box(12, 0.5, 4.3, white, -1.8, d - 0.05, 0, { b: 0.08 })
  k.crate(11.7, 1.25, 4.1, GLASS, -1.8, d + 0.4, 0)
  for (let i = 0; i <= 6; i++)
    k.crate(0.2, 1.26, 4.24, white, -7.6 + i * 1.94, d + 0.4, 0)
  k.box(12.8, 0.28, 4.7, white, -1.8, d + 1.62, 0, { b: 0.1 })
  // Wheelhouse, one step up and forward.
  k.box(2.9, 0.6, 3, white, 2.6, d + 1.88, 0, { b: 0.08 })
  k.crate(2.7, 0.75, 2.8, GLASS, 2.6, d + 2.46, 0)
  k.box(3.3, 0.22, 3.3, paint(TOWN.tangerine, 0.45), 2.5, d + 3.18, 0, {
    b: 0.08,
  })
  k.bar([1.8, d + 3.3, 0], [1.6, d + 5.2, 0], 0.08, white, 5)
  k.crate(0.1, 0.1, 1.5, white, 1.7, d + 4.5, 0)
  k.crate(0.24, 0.24, 0.24, lamp('#fff2d0'), 1.6, d + 5.15, 0)
  // Funnel with its band, seats on the top deck.
  k.tube(0.62, 1.7, paint(TOWN.tangerine, 0.45), -5.6, d + 1.88, 0, {
    n: 12,
    top: 0.54,
  })
  k.tube(0.66, 0.36, DARK, -5.6, d + 3.2, 0, { n: 12, ghost: true })
  for (const x of [-3.4, -2, -0.6])
    for (const s of [-1, 1])
      k.crate(0.5, 0.42, 1.5, paint(TOWN.butter, 0.6), x, d + 1.88, s * 1.15)
  // Rails round the bow and the open stern.
  const post = (t: number, s: number) =>
    [(t * l) / 2, line(t), s * half(t) * 0.94] as const
  for (const s of [-1, 1])
    for (const run of [
      [0.44, 0.6, 0.74, 0.86],
      [-0.97, -0.86, -0.76],
    ])
      run.forEach((t, i) => {
        const [x, y, z] = post(t, s)
        k.bar([x, y - 0.05, z], [x, y + 0.85, z], 0.05, white, 4)
        if (!i) return
        const [px, py, pz] = post(run[i - 1], s)
        k.bar([px, py + 0.85, pz], [x, y + 0.85, z], 0.05, white, 4)
      })
  for (const s of [-1, 1])
    k.tube(0.36, 0.12, paint(TOWN.tangerine, 0.5), 5, d + 0.7, s * 2.14, {
      rx: Math.PI / 2,
      n: 10,
      ghost: true,
    })
  if (moving) wake(k, l, b)
  return k
}

/** A yakatabune: a low party boat under a tiled roof, hung with lanterns. */
export function lanternBoat(moving = true, k = new ModelKit()) {
  const [l, b, d] = [17, 4.2, 1.05]
  const timber = wood(TOWN.wood)
  const { half, line } = hull(k, l, b, d, timber)
  k.crate(9.8, 0.6, 3.2, paint(TOWN.paperHi, 0.6), -1.2, d - 0.02, 0)
  k.crate(9.6, 0.85, 3.05, lamp('#ffe2b0', 0.35), -1.2, d + 0.5, 0)
  for (let i = 0; i <= 8; i++)
    k.crate(0.16, 1.5, 3.3, timber, -6.1 + i * 1.225, d, 0)
  // The roof is one closed ridge.
  loft(
    k,
    [-6.9, 4.5].map((x) => [
      [x, d + 1.42, -2.1],
      [x, d + 1.62, -2.1],
      [x, d + 2.35, -0.35],
      [x, d + 2.35, 0.35],
      [x, d + 1.62, 2.1],
      [x, d + 1.42, 2.1],
      [x, d + 1.42, -2.1],
    ]),
    paint(TOWN.leaf, 0.55),
  )
  k.crate(11.6, 0.18, 0.5, paint(TOWN.paperHi, 0.5), -1.2, d + 2.3, 0)
  for (let i = 0; i < 8; i++)
    for (const s of [-1, 1])
      k.tube(
        0.2,
        0.46,
        lamp('#ff6a2b', 0.9),
        -6.2 + i * 1.43,
        d + 0.98,
        s * 1.95,
        { n: 8, ghost: true },
      )
  // The boatman's oar rest and a bow post.
  k.crate(0.3, 0.9, 0.3, timber, (0.82 * l) / 2, line(0.82) - 0.05, 0)
  k.crate(
    0.7,
    0.5,
    half(-0.8) * 1.5,
    timber,
    -0.86 * (l / 2),
    line(-0.8) - 0.05,
    0,
  )
  if (moving) wake(k, l, b)
  return k
}

/* ── People ─────────────────────────────────────────────────────────────── */

/** Hip height: the legs hang from here. */
export const HIP = 0.92

/** Everything above the hip, in the instance's colour, facing +x. */
export function torso() {
  const k = new ModelKit()
  k.box(0.36, 0.78, 0.56, OWN, 0, HIP - 0.06, 0, { b: 0.12 })
  for (const s of [-1, 1])
    k.bar(
      [0, HIP + 0.6, s * 0.32],
      [0.1 * s, HIP + 0.02, s * 0.37],
      0.085,
      OWN,
      5,
    )
  k.box(0.3, 0.32, 0.28, paint(TOWN.paperLo, 0.7), 0.02, HIP + 0.76, 0, {
    b: 0.1,
  })
  k.box(0.34, 0.2, 0.34, DARK, -0.03, HIP + 0.95, 0, { b: 0.09 })
  return k.geometry()
}

export function leg() {
  const k = new ModelKit()
  k.box(0.22, HIP, 0.21, DARK, 0, -HIP, 0, { b: 0.06 })
  k.crate(0.34, 0.12, 0.2, DARK, 0.07, -HIP, 0)
  return k.geometry()
}

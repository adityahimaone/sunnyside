import * as THREE from 'three'

import { GLYPH } from './corner'
import {
  asphalt,
  concrete,
  crown,
  type FacadeStyle,
  FACADES,
  gloss,
  lamp,
  metal,
  type ModelKit,
  paint,
  panel,
  SHOP,
  type Skin,
  SURF,
  wood,
} from './model-kit'
import { TOWN } from './paper-town'
import { rand } from './parts'

/**
 * Light parts for the city seen from the air, where a metre is about five
 * pixels. Nothing here models what a pixel cannot show; the detailed parts in
 * `parts.ts` are for the Station Wall.
 */

type P2 = readonly [number, number]

const ROOF = concrete(TOWN.paperLo)
const PLANT = paint(TOWN.tangerine, 0.6)
const HUT = concrete(TOWN.paper)
const VENT = paint(TOWN.road, 0.6)

const PAPERS = [TOWN.paper, TOWN.paperLo, TOWN.paperHi, TOWN.paperLo] as const
/* The enamels of HIMA DISC and HIMA CAPSULE, and no others. */
const DEEP = [TOWN.cobalt, TOWN.cobalt, TOWN.sky, TOWN.mint] as const
const LOUD = [TOWN.butter, TOWN.tangerine, TOWN.pink] as const
const SKIES = [TOWN.sky, TOWN.skyHi, TOWN.skyHi] as const

/** Behind the Giant Name, where cream walls would swallow cream letters. */
const behindName = (x: number, z: number) =>
  z < -50 && z > -182 && x > -72 && x < 126

/** Seven in ten are paper, two are deep, one is loud. */
const wallColor = (x: number, z: number, kind: number, pick: number) => {
  const set = behindName(x, z)
    ? SKIES
    : kind > 0.92
      ? LOUD
      : kind > 0.72
        ? DEEP
        : PAPERS
  return set[Math.floor(pick * set.length)]
}

/** One building with a roof somebody uses. About 100 triangles. */
export function building(
  k: ModelKit,
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  seed: number,
  o: { shop?: boolean; style?: FacadeStyle; wall?: string; lit?: number } = {},
) {
  const r = (n: number) => rand(seed * 7.3 + n)
  const style =
    o.style ??
    (h > 34
      ? r(1) > 0.45
        ? 'ribbon'
        : 'glass'
      : r(1) > 0.62
        ? 'flats'
        : r(1) > 0.2
          ? 'punched'
          : 'ribbon')
  const floor = FACADES[style].floor
  const base = o.shop ? SHOP : 0.4
  const tall = base + Math.max(1, Math.round((h - base) / floor)) * floor
  const wall =
    o.wall ??
    wallColor(x, z, h > 34 ? Math.min(0.9, r(2) * 0.6 + 0.45) : r(2), r(3))
  k.block(w, tall, d, wall, style, x, 0, z, {
    seed: r(4),
    shop: o.shop,
    lit: o.lit ?? 0.34 + r(5) * 0.3,
  })
  k.plot('building', x, z, w, d, 0, tall)
  // A parapet you can see over, then the things that live on a roof.
  const edge = 0.35
  for (const s of [-1, 1]) {
    k.crate(w, 0.9, edge, ROOF, x, tall, z + s * (d / 2 - edge / 2), {
      ghost: true,
    })
    k.crate(edge, 0.9, d, ROOF, x + s * (w / 2 - edge / 2), tall, z, {
      ghost: true,
    })
  }
  if (w > 7 && d > 7) {
    const [px, pz] = [x + (r(6) - 0.5) * w * 0.4, z - d * (0.06 + r(7) * 0.16)]
    k.crate(w * 0.28, 2.6, d * 0.3, r(10) > 0.91 ? PLANT : HUT, px, tall, pz)
    const units = r(12) > 0.4 ? (h > 20 ? 2 : 1) : 0
    for (let i = 0; i < units; i++)
      k.crate(
        1.5,
        1.1,
        1,
        VENT,
        x - w * 0.34 + i * 2,
        tall,
        z + d * (0.16 + r(9) * 0.14),
        { ghost: true },
      )
    if (r(8) > 0.72)
      k.tube(1.2, 2.2, paint('#c8d3d6', 0.4), px, tall + 2.6, pz, { n: 10 })
  }
  if (o.shop) {
    // Shop light falls on the pavement in front.
    const pools = Math.max(1, Math.round(w / 8))
    for (let i = 0; i < pools; i++)
      k.pool(
        r(11 + i) > 0.5 ? '#ffd29a' : '#ffe6c4',
        x + ((i + 0.5) / pools - 0.5) * w,
        1.8,
        z + d / 2 + 0.6,
        11,
      )
  }
  return tall
}

/** A pitched-roof house for the front rows and the fields. */
export function house(
  k: ModelKit,
  x: number,
  z: number,
  w: number,
  d: number,
  seed: number,
) {
  const r = (n: number) => rand(seed * 3.1 + n)
  const h = 5.6 + Math.round(r(1)) * 1.2
  k.block(w, h, d, PAPERS[Math.floor(r(2) * 4)], 'punched', x, 0, z, {
    seed: r(3),
    lit: 0.6,
  })
  k.plot('house', x, z, w, d, 0, h)
  const tone = [TOWN.cobalt, TOWN.tangerine, TOWN.butter, TOWN.teal][
    Math.floor(r(4) * 4)
  ]
  const [a, b, rise] = [w / 2 + 0.6, d / 2 + 0.7, d * 0.28]
  const l = Math.hypot(b, rise)
  const [ny, nz] = [b / l, rise / l]
  const y = h - 0.1
  k.surface(
    [
      ...[x - a, y, z + b, x + a, y, z + b, x + a, y + rise, z],
      ...[x - a, y + rise, z],
      ...[x + a, y, z - b, x - a, y, z - b, x - a, y + rise, z],
      ...[x + a, y + rise, z],
      ...[x + a, y, z + b, x + a, y, z - b, x + a, y + rise, z],
      ...[x - a, y, z - b, x - a, y, z + b, x - a, y + rise, z],
    ],
    [
      ...[0, ny, nz, 0, ny, nz, 0, ny, nz, 0, ny, nz],
      ...[0, ny, -nz, 0, ny, -nz, 0, ny, -nz, 0, ny, -nz],
      ...[1, 0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0],
    ],
    [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 8, 9, 10, 11, 12, 13],
    { c: tone, s: SURF.ribbed, r: 0.55, m: 0.05, g: 0 },
  )
}

const GREENS = [TOWN.grass, TOWN.leaf, TOWN.grass, TOWN.teal] as const

/** A street tree: a trunk and one or two lumps of leaves. */
export function streetTree(
  k: ModelKit,
  x: number,
  y: number,
  z: number,
  h: number,
  seed: number,
  color?: string,
  two = false,
) {
  // Two crowns in one place are neither.
  const room = two ? 2.2 : 5
  if (
    k.plots.some(
      (p) =>
        p.kind === 'tree' &&
        Math.hypot((p.x0 + p.x1) / 2 - x, (p.z0 + p.z1) / 2 - z) < room,
    )
  )
    return
  k.plot('tree', x, z, 0.5, 0.5, y, y + h)
  const c = crown(color ?? GREENS[Math.floor(rand(seed) * 4)])
  k.crate(0.4, h * 0.55, 0.4, wood(TOWN.wood), x, y, z, { ghost: true })
  const r = h * 0.36
  k.lump(r, c, x, y + h * 0.66, z, rand(seed + 1))
  if (two)
    k.lump(r * 0.7, c, x + r * 0.65, y + h * 0.5, z + r * 0.35, rand(seed + 2))
  k.mass(r * 1.3, h * 0.5, r * 1.3, x, y + h * 0.4, z)
}

/** A concrete railway on columns, along any path. `y` is the deck. */
export function railway(
  k: ModelKit,
  path: readonly P2[],
  y: number,
  o: {
    every: number
    width: number
    fast?: boolean
    /** Where no column can stand: roads, water traffic, the station. */
    skip?: (p: P2) => boolean
  },
) {
  const w = o.width / 2
  const c = concrete(TOWN.paper)
  const leg = concrete(TOWN.paperLo)
  k.sweep(
    path,
    [
      [-w, y],
      [-w, y + 1.1],
      [-w + 0.35, y + 1.1],
      [-w + 0.35, y + 0.1],
      [w - 0.35, y + 0.1],
      [w - 0.35, y + 1.1],
      [w, y + 1.1],
      [w, y],
      [w * 0.55, y - 1.7],
      [-w * 0.55, y - 1.7],
    ].reverse() as [number, number][],
    c,
  )
  const bed = asphalt(TOWN.road)
  const steel = metal(TOWN.slate, 0.4)
  for (const t of [-w * 0.42, w * 0.42]) {
    const flat = (a: number, b: number, h: number, s: Skin) =>
      k.sweep(
        path,
        [
          [t + b, h],
          [t + a, h],
        ],
        s,
      )
    flat(-1.35, 1.35, y + 0.3, bed)
    for (const g of [-0.72, 0.72]) flat(g - 0.09, g + 0.09, y + 0.42, steel)
  }
  const line = measure(path)
  const count = Math.floor(line.length / o.every)
  for (let i = 0; i < count; i++) {
    const p = line.at((i + 0.5) * o.every)
    const legs = o.skip?.([p.x, p.z]) ? [] : o.fast ? [0] : [-1, 1]
    if (legs.length)
      k.crate(o.width * 0.72, 1.1, 1.7, leg, p.x, y - 2.8, p.z, {
        ry: p.ry + Math.PI / 2,
      })
    for (const s of legs) {
      k.plot(
        'column',
        p.x + Math.sin(p.ry) * s * w * 0.6,
        p.z + Math.cos(p.ry) * s * w * 0.6,
        1.5,
        1.5,
        -3,
        y,
      )
      k.crate(
        o.fast ? 2.4 : 1.5,
        y - 2.7 + 3,
        1.5,
        leg,
        p.x + Math.sin(p.ry) * s * w * 0.6,
        -3,
        p.z + Math.cos(p.ry) * s * w * 0.6,
        { ry: p.ry },
      )
    }
    // Overhead line portal on every other column.
    if (i % 4) continue
    const post = paint(TOWN.slateHi, 0.5)
    const g = { ghost: true, ry: p.ry }
    for (const s of [-1, 1])
      k.crate(
        0.28,
        6.4,
        0.28,
        post,
        p.x + Math.sin(p.ry) * s * (w - 0.2),
        y + 1,
        p.z + Math.cos(p.ry) * s * (w - 0.2),
        g,
      )
    k.crate(0.26, 0.3, o.width - 0.4, post, p.x, y + 7.1, p.z, g)
  }
  const spans = Math.ceil(line.length / 3)
  for (let i = 0; i < spans; i++) {
    const p = line.at(((i + 0.5) / spans) * line.length)
    k.plot('rail', p.x, p.z, o.width * 0.8, o.width * 0.8, y - 2.8, y + 7)
  }
  // Crease shading for the deck, in short boxes that follow the curve.
  const steps = Math.ceil(line.length / 8)
  for (let i = 0; i < steps; i++) {
    const p = line.at(((i + 0.5) / steps) * line.length)
    const [cx, sx] = [Math.abs(Math.cos(p.ry)), Math.abs(Math.sin(p.ry))]
    const l = line.length / steps
    k.mass(cx * l + sx * o.width, 2.4, sx * l + cx * o.width, p.x, y - 1.6, p.z)
  }
}

/** Distance along a polyline, for anything that runs on it. */
export function measure(path: readonly P2[]) {
  const sums = [0]
  for (let i = 1; i < path.length; i++)
    sums.push(
      sums[i - 1] +
        Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]),
    )
  const length = sums[sums.length - 1]
  return {
    length,
    at(distance: number) {
      const d = Math.min(length - 1e-4, Math.max(0, distance))
      let [lo, hi] = [0, sums.length - 1]
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1
        if (sums[m] <= d) lo = m
        else hi = m
      }
      const [a, b] = [path[lo], path[hi]]
      const t = (d - sums[lo]) / (sums[hi] - sums[lo])
      return {
        x: a[0] + (b[0] - a[0]) * t,
        z: a[1] + (b[1] - a[1]) * t,
        ry: -Math.atan2(b[1] - a[1], b[0] - a[0]),
      }
    },
  }
}

/** Rounded rectangle, running clockwise seen from above. */
export function ring(x: number, z0: number, z1: number, r: number, steps = 10) {
  const out: [number, number][] = []
  const turn = (cx: number, cz: number, from: number) => {
    for (let i = 0; i <= steps; i++) {
      const a = from + (i / steps) * (Math.PI / 2)
      out.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r])
    }
  }
  turn(x - r, z0 + r, -Math.PI / 2)
  turn(x - r, z1 - r, 0)
  turn(-x + r, z1 - r, Math.PI / 2)
  turn(-x + r, z0 + r, Math.PI)
  out.push(out[0])
  return out
}

/** Road bridge along z, with low arches that let the water through. */
export function bridge(
  k: ModelKit,
  x: number,
  z0: number,
  z1: number,
  w: number,
  color: string,
) {
  const c = concrete(TOWN.paper)
  const s = paint(color, 0.45)
  const [l, z] = [z1 - z0, (z0 + z1) / 2]
  k.plot('bridge', x, z, w, l, -4, 1)
  k.crate(w, 0.9, l, c, x, -0.95, z)
  for (const e of [-1, 1]) {
    k.crate(0.35, 1.1, l, s, x + e * (w / 2 - 0.2), 0, z, { ghost: true })
    for (let i = 0; i <= 4; i++)
      k.crate(0.7, 1.7, 0.7, c, x + e * (w / 2 - 0.2), 0, z0 + (l * i) / 4, {
        ghost: true,
      })
  }
  for (let i = 1; i < 4; i++)
    k.crate(w * 0.9, 4, 1.8, c, x, -4.6, z0 + (l * i) / 4)
}

/** Steel observation tower on four legs. */
export function signalTower(k: ModelKit, x: number, z: number, h: number) {
  const red = paint(TOWN.tangerine, 0.45)
  const white = paint(TOWN.paperHi, 0.5)
  const half = (t: number) => 7.1 * (1 - t) ** 1.7 + 1.6
  const levels = 8
  k.plot('tower', x, z, 17.4, 17.4, 0, h)
  for (let i = 0; i < levels; i++) {
    const [t0, t1] = [i / levels, (i + 1) / levels]
    const [y0, y1] = [t0 * h, t1 * h]
    const [a, b] = [half(t0), half(t1)]
    const s = i % 2 ? white : red
    const corner = (r: number, y: number, n: number) => {
      const [cx, cz] = [
        [1, 1],
        [-1, 1],
        [-1, -1],
        [1, -1],
      ][n % 4]
      return [x + cx * r, y, z + cz * r] as const
    }
    for (let n = 0; n < 4; n++) {
      k.bar(corner(a, y0, n), corner(b, y1, n), 0.42, s, 4)
      k.bar(corner(b, y1, n), corner(b, y1, n + 1), 0.22, s, 4)
      k.bar(corner(a, y0, n), corner(b, y1, n + 1), 0.18, s, 4)
      k.bar(corner(a, y0, n + 1), corner(b, y1, n), 0.18, s, 4)
    }
  }
  k.box(9, 3.4, 9, white, x, h * 0.62, z, { b: 0.5 })
  k.box(9.1, 1.4, 9.1, gloss(TOWN.cobalt), x, h * 0.62 + 1.1, z, { b: 0.4 })
  k.box(5, 2.6, 5, white, x, h, z, { b: 0.4 })
  k.tube(0.62, 11, red, x, h + 2.5, z, { n: 6, top: 0.3 })
  k.box(0.7, 0.7, 0.7, lamp('#ff4a2a'), x, h + 13.4, z, { ghost: true })
  k.pool('#ffb27a', x, h * 0.62 + 1, z + 6, 60)
}

/** Total width of a word set at cap height `h`. */
const setting = (word: string, h: number, gap: number) =>
  [...word].reduce((sum, ch) => sum + GLYPH[ch].w * h, 0) +
  gap * (word.length - 1)

/** The Giant Name: one row of letters as steel cans with a lit face. */
export function giantRow(
  k: ModelKit,
  word: string,
  h: number,
  x: number,
  y: number,
  z: number,
) {
  const gap = 0.2 * h
  const width = setting(word, h, gap)
  const deep = h * 0.2
  const can = paint(TOWN.cobaltInk, 0.5)
  let at = x - width / 2
  for (const ch of word) {
    const g = GLYPH[ch]
    const outline = () => {
      const s = g.make()
      const grow = (p: THREE.Vector2) => p.multiplyScalar(h)
      const out = new THREE.Shape(s.getPoints(16).map(grow))
      out.holes = s.holes.map(
        (hole) => new THREE.Path(hole.getPoints(16).map(grow)),
      )
      return out
    }
    k.cut(`giant-${ch}-${h}`, outline, deep, can, at, y, z, {
      b: h * 0.012,
      steps: 1,
    })
    k.cut(
      `giant-face-${ch}-${h}`,
      outline,
      h * 0.03,
      panel(TOWN.paperHi, 0.62),
      at,
      y,
      z + deep / 2 + h * 0.008,
      { b: h * 0.01, steps: 1, ghost: true },
    )
    const wide = g.w * h
    const cols = Math.max(1, Math.round(wide / 9))
    for (let i = 0; i < cols; i++)
      for (const up of [0.15, 0.5, 0.85])
        k.pool(
          '#ffdcae',
          at + ((i + 0.5) / cols) * wide,
          y + h * up,
          z + deep / 2 + 1.5,
          90,
        )
    // Feet and back stays: nothing this tall stands on its own.
    const steel = paint(TOWN.slateHi, 0.5)
    for (const f of wide > h * 0.4 ? [0.12, 0.88] : [0.5]) {
      const fx = at + wide * f
      k.bar(
        [fx, y + h * 0.62, z - deep / 2],
        [fx, y, z - h * 0.42],
        h * 0.012,
        steel,
        4,
      )
      k.crate(h * 0.07, h * 0.03, h * 0.07, concrete(), fx, y, z - h * 0.42, {
        ghost: true,
      })
    }
    at += wide + gap
  }
  return width
}

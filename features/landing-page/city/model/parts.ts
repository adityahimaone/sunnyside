import * as THREE from 'three'

import {
  asphalt,
  concrete,
  gloss,
  lamp,
  leaf,
  metal,
  type ModelKit,
  paint,
  ribbed,
  type Skin,
  wood,
} from './model-kit'
import type { Prints } from './print-sheet'

/** Deterministic noise: every visitor gets the same model. */
export const rand = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

export const INK = paint('#2b2c36', 0.55)
export const FRAME = paint('#3a3c46', 0.4)
export const STEEL = metal('#a9aeb6')
export const ZINC = metal('#8f959e', 0.45)
export const CREAM = paint('#e9e1d0', 0.6)

/* ── Building parts ── */

/** A window with a frame, sill and glass set back from the wall (+z). */
export function windowUnit(
  k: ModelKit,
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
  seed: number,
  o: {
    frame?: Skin
    split?: number
    room?: number
    lit?: number
    sill?: boolean
  } = {},
) {
  const f = o.frame ?? FRAME
  const t = 0.07
  k.pane(w, h, x, y + h / 2, z + 0.02, 0, seed, { room: o.room, lit: o.lit })
  k.box(w + t, t, 0.13, f, x, y + h - t / 2, z + 0.05, { b: 0.015 })
  k.box(w + t, t, 0.13, f, x, y - t / 2, z + 0.05, { b: 0.015 })
  for (const s of [-1, 1])
    k.box(t, h, 0.13, f, x + (s * w) / 2, y, z + 0.05, { b: 0.015 })
  const split = o.split ?? 2
  for (let i = 1; i < split; i++)
    k.box(0.05, h, 0.09, f, x - w / 2 + (w * i) / split, y, z + 0.05, {
      b: 0.01,
    })
  if (o.sill !== false)
    k.box(w + 0.24, 0.07, 0.24, concrete('#c9c2b4'), x, y - 0.13, z + 0.1, {
      b: 0.02,
    })
}

/** The outdoor unit on every Japanese balcony and roof. */
export function airUnit(
  k: ModelKit,
  x: number,
  y: number,
  z: number,
  ry = 0,
  s = 1,
) {
  k.at(x, y, z, ry, () => {
    k.box(0.82 * s, 0.62 * s, 0.34 * s, paint('#dcd8cc', 0.45), 0, 0.07, 0, {
      b: 0.05,
    })
    k.tube(0.24 * s, 0.03, INK, -0.12 * s, 0.38 * s, 0.17 * s, {
      rx: Math.PI / 2,
      n: 18,
      ghost: true,
    })
    k.tube(0.07 * s, 0.05, ZINC, -0.12 * s, 0.38 * s, 0.18 * s, {
      rx: Math.PI / 2,
      n: 10,
      ghost: true,
    })
    for (const a of [-0.3, 0.3])
      k.box(0.08, 0.08, 0.36 * s, INK, a * s, 0, 0, { b: 0.01, ghost: true })
  })
}

export function railing(
  k: ModelKit,
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
  s: Skin = FRAME,
  gap = 0.16,
) {
  k.box(w, 0.06, 0.07, s, x, y + h, z, { b: 0.02, ghost: true })
  k.box(w, 0.04, 0.04, s, x, y + 0.08, z, { b: 0.01, ghost: true })
  const n = Math.round(w / gap)
  for (let i = 0; i <= n; i++)
    k.bar(
      [x - w / 2 + (w * i) / n, y, z],
      [x - w / 2 + (w * i) / n, y + h, z],
      0.014,
      s,
      4,
    )
}

export function pipe(
  k: ModelKit,
  x: number,
  y0: number,
  y1: number,
  z: number,
  s: Skin = paint('#c8c2b5', 0.5),
) {
  k.bar([x, y0, z], [x, y1, z], 0.055, s, 8)
  for (let y = y0 + 0.6; y < y1; y += 1.9)
    k.box(0.16, 0.05, 0.12, ZINC, x, y, z - 0.03, { b: 0.01, ghost: true })
}

/** A lit box sign fixed out from the wall, readable from both sides. */
export function bladeSign(
  k: ModelKit,
  cell: Prints['blades'][number],
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
) {
  // Stands out along +z from a wall at `z`; faces look along ±x.
  const mid = z + 0.22 + w / 2
  k.box(0.26, h, w, FRAME, x, y, mid, { b: 0.03 })
  k.print(
    cell,
    w - 0.08,
    h - 0.08,
    x - 0.136,
    y + h / 2,
    mid,
    -Math.PI / 2,
    0.85,
  )
  k.print(
    cell,
    w - 0.08,
    h - 0.08,
    x + 0.136,
    y + h / 2,
    mid,
    Math.PI / 2,
    0.85,
  )
  for (const t of [0.14, 0.86])
    k.box(0.07, 0.07, 0.34, ZINC, x, y + h * t, z + 0.14, {
      b: 0.01,
      ghost: true,
    })
}

export function rooftopFrame(
  k: ModelKit,
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
  legs = 1.4,
) {
  const s = paint('#565a66', 0.5)
  const n = Math.max(2, Math.round(w / 2.2))
  for (let i = 0; i <= n; i++) {
    const px = x - w / 2 + 0.15 + ((w - 0.3) * i) / n
    k.bar([px, y, z], [px, y + legs + h - 0.2, z], 0.055, s)
    k.bar([px, y, z - 1.9], [px, y + legs + h * 0.75, z - 0.08], 0.045, s)
    k.bar([px, y + 0.1, z - 1.9], [px, y + 0.1, z], 0.04, s)
    if (i < n) {
      const qx = px + (w - 0.3) / n
      k.bar([px, y, z], [qx, y + legs, z], 0.03, s, 4)
      k.bar([qx, y, z], [px, y + legs, z], 0.03, s, 4)
    }
  }
  for (const t of [0, 0.5, 1])
    k.bar(
      [x - w / 2, y + legs + (h - 0.2) * t, z - 0.06],
      [x + w / 2, y + legs + (h - 0.2) * t, z - 0.06],
      0.05,
      s,
    )
}

export function waterTank(k: ModelKit, x: number, y: number, z: number) {
  for (const a of [-0.8, 0.8])
    for (const b of [-0.8, 0.8])
      k.box(0.14, 1.1, 0.14, ZINC, x + a, y, z + b, { b: 0.02, ghost: true })
  k.box(2, 0.12, 2, ZINC, x, y + 1.05, z)
  k.tube(1, 1.7, paint('#cfd6d8', 0.5), x, y + 1.17, z, { n: 28, b: 0.12 })
  k.tube(0.3, 0.16, paint('#cfd6d8', 0.5), x, y + 2.87, z, { n: 16 })
  for (const t of [0.4, 0.9, 1.4])
    k.tube(1.03, 0.05, ZINC, x, y + 1.17 + t, z, { n: 28, ghost: true })
}

/* ── Street parts ── */

export function lampPost(k: ModelKit, x: number, z: number, ry = 0) {
  k.at(x, 0.15, z, ry, () => {
    const s = paint('#30333d', 0.4)
    k.tube(0.15, 0.5, s, 0, 0, 0, { n: 14, top: 0.09 })
    k.tube(0.06, 5, s, 0, 0.4, 0, { n: 12, ghost: true })
    k.bar([0, 5.2, 0], [0, 5.75, 0.9], 0.045, s, 8)
    k.box(0.3, 0.12, 0.78, s, 0, 5.72, 1.2, { b: 0.05, ghost: true })
    k.box(0.2, 0.03, 0.56, lamp('#ffd9a0'), 0, 5.69, 1.2, {
      b: 0.01,
      ghost: true,
    })
    k.shine('#ffc988', 1, 1, 0, 5.4, 1.2, 0, 14, true)
  })
}

/** Concrete pole with everything a Japanese street hangs on it. */
export function utilityPole(k: ModelKit, x: number, z: number, h = 9.6) {
  const c = concrete('#a39d92')
  k.tube(0.19, h, c, x, 0, z, { n: 16, top: 0.13 })
  k.tube(0.2, 1.3, paint('#f0c22e', 0.6), x, 0.7, z, { n: 16, ghost: true })
  for (const t of [1.0, 1.35, 1.7])
    k.tube(0.204, 0.14, INK, x, t, z, { n: 16, ghost: true })
  for (const y of [h - 0.5, h - 1.5]) {
    k.box(0.1, 0.1, 2.1, ZINC, x, y, z, { b: 0.02, ghost: true })
    for (const d of [-0.9, -0.35, 0.35, 0.9])
      k.tube(0.06, 0.2, paint('#e8e4da', 0.25), x, y + 0.1, z + d, {
        n: 8,
        top: 0.035,
        ghost: true,
      })
  }
  k.tube(0.3, 0.9, paint('#8b9096', 0.45), x - 0.05, h - 3, z + 0.5, {
    n: 18,
    b: 0.06,
  })
  k.box(0.2, 0.12, 0.5, ZINC, x, h - 2.5, z + 0.25, { b: 0.02, ghost: true })
  k.box(0.34, 0.5, 0.22, paint('#c9ccc8', 0.5), x + 0.02, 3.2, z + 0.26, {
    ghost: true,
  })
  for (let i = 0; i < 8; i++)
    k.bar(
      [x - 0.28, 2.5 + i * 0.55, z],
      [x + 0.28, 2.5 + i * 0.55, z],
      0.014,
      ZINC,
      4,
    )
}

export function vendingMachine(
  k: ModelKit,
  cell: Prints['vending'][number],
  color: string,
  x: number,
  y: number,
  z: number,
) {
  k.box(1.04, 1.84, 0.74, paint(color, 0.35), x, y + 0.05, z, { b: 0.05 })
  k.print(cell, 0.94, 1.66, x, y + 0.98, z + 0.375, 0, 0.62)
}

export function trafficLight(k: ModelKit, x: number, z: number, ry: number) {
  k.at(x, 0.15, z, ry, () => {
    const s = metal('#9aa0a8', 0.42)
    k.tube(0.09, 5.6, s, 0, 0, 0, { n: 14 })
    k.bar([0, 5.3, 0], [2.6, 5.45, 0], 0.05, s, 8)
    k.box(1.42, 0.46, 0.22, paint('#4b5058', 0.4), 2.2, 5.1, 0.1, { b: 0.1 })
    const lights = [
      ['#26c997', 1],
      ['#7a6320', 0],
      ['#7a2620', 0],
    ] as const
    lights.forEach(([c, on], i) => {
      const px = 1.76 + i * 0.44
      k.tube(0.16, 0.03, on ? lamp(c, 0.9) : gloss(c), px, 5.315, 0.22, {
        rx: Math.PI / 2,
        n: 18,
        ghost: true,
      })
      k.box(0.38, 0.03, 0.22, paint('#3a3e46', 0.5), px, 5.5, 0.3, {
        b: 0.01,
        ghost: true,
      })
    })
    k.box(0.4, 0.9, 0.24, paint('#4b5058', 0.4), 0.02, 2.5, 0.22, { b: 0.06 })
    k.box(0.28, 0.32, 0.02, gloss('#5a201c'), 0.02, 2.98, 0.35, {
      b: 0,
      ghost: true,
    })
    k.box(0.28, 0.32, 0.02, lamp('#3fd6a4', 0.8), 0.02, 2.58, 0.35, {
      b: 0,
      ghost: true,
    })
  })
}

export function guardRail(
  k: ModelKit,
  x0: number,
  x1: number,
  z: number,
  y = 0.15,
) {
  const s = paint('#f0ece2', 0.4)
  const n = Math.max(1, Math.round((x1 - x0) / 2))
  for (let i = 0; i <= n; i++)
    k.tube(0.05, 0.85, s, x0 + ((x1 - x0) * i) / n, y, z, {
      n: 10,
      ghost: true,
    })
  for (const h of [0.38, 0.72])
    k.bar([x0, y + h, z], [x1, y + h, z], 0.038, s, 8)
}

export function bicycle(
  k: ModelKit,
  x: number,
  z: number,
  ry: number,
  color: string,
) {
  k.at(x, 0.15, z, ry, () => {
    const f = gloss(color)
    const ring = (cx: number) => {
      for (let i = 0; i < 16; i++) {
        const [a, b] = [(i / 16) * 6.2832, ((i + 1) / 16) * 6.2832]
        k.bar(
          [cx + Math.cos(a) * 0.32, 0.34 + Math.sin(a) * 0.32, 0],
          [cx + Math.cos(b) * 0.32, 0.34 + Math.sin(b) * 0.32, 0],
          0.024,
          INK,
          5,
        )
        if (i % 2)
          k.bar(
            [cx, 0.34, 0],
            [cx + Math.cos(a) * 0.31, 0.34 + Math.sin(a) * 0.31, 0],
            0.004,
            STEEL,
            3,
          )
      }
    }
    ring(-0.52)
    ring(0.52)
    k.bar([-0.52, 0.34, 0], [-0.1, 0.3, 0], 0.018, f)
    k.bar([-0.1, 0.3, 0], [-0.24, 0.82, 0], 0.02, f)
    k.bar([-0.1, 0.3, 0], [0.4, 0.74, 0], 0.024, f)
    k.bar([-0.52, 0.34, 0], [-0.22, 0.74, 0], 0.014, f)
    k.bar([0.52, 0.34, 0], [0.36, 0.98, 0], 0.02, f)
    k.bar([0.36, 0.98, -0.26], [0.36, 0.98, 0.26], 0.015, STEEL)
    k.box(0.26, 0.07, 0.15, INK, -0.26, 0.82, 0, { b: 0.03, ghost: true })
    // The front basket, without which it is not that bicycle.
    for (const s of [-1, 1]) {
      k.box(0.3, 0.22, 0.012, STEEL, 0.62, 0.76, s * 0.16, {
        b: 0,
        ghost: true,
      })
      k.box(0.012, 0.22, 0.32, STEEL, 0.62 + s * 0.15, 0.76, 0, {
        b: 0,
        ghost: true,
      })
    }
  })
}

/** A foliage-clump tree, the kind sold in bags for model railways. */
export function tree(
  k: ModelKit,
  x: number,
  y: number,
  z: number,
  h: number,
  color: string,
  seed: number,
) {
  const bark = wood('#6d5644')
  const top = h * 0.46
  k.tube(0.13, top, bark, x, y, z, { n: 10, top: 0.09 })
  const r = h * 0.27
  const centre = new THREE.Vector3(x, y + h * 0.66, z)
  // A full middle and top, then clumps spread evenly round an egg shape.
  const lobes: [THREE.Vector3, number][] = [
    [centre.clone(), r * 0.86],
    [centre.clone().setY(centre.y + r * 0.82), r * 0.5],
  ]
  const clumps = 13
  for (let i = 0; i < clumps; i++) {
    const a = i * 2.39996 + rand(seed + i) * 0.5
    const e = 0.86 - (i / (clumps - 1)) * 1.42 + rand(seed + i * 3.1) * 0.14
    const ring = Math.sqrt(Math.max(0.12, 1 - e * e * 0.86))
    lobes.push([
      new THREE.Vector3(
        centre.x + Math.cos(a) * r * 0.74 * ring,
        centre.y + e * r * 0.96,
        centre.z + Math.sin(a) * r * 0.74 * ring,
      ),
      r * (0.36 + rand(seed + i * 7.7) * 0.18),
    ])
    if (e < 0.1)
      k.bar(
        [x, y + top * 0.9, z],
        [
          centre.x + Math.cos(a) * r * 0.6,
          centre.y + e * r * 0.6,
          centre.z + Math.sin(a) * r * 0.6,
        ],
        0.035,
        bark,
        5,
      )
  }
  const dark = new THREE.Color(color).multiplyScalar(0.42)
  const inner = leaf(`#${dark.getHexString()}`)
  const n = new THREE.Vector3()
  const out = new THREE.Vector3()
  const p = new THREE.Vector3()
  const t = new THREE.Vector3()
  const b = new THREE.Vector3()
  lobes.forEach(([c, lr], li) => {
    k.ball(lr * 0.8, inner, c.x, c.y, c.z, { detail: 1 })
    const count = Math.round(620 * lr * lr)
    // Three tones per clump, so the crown is never one flat green.
    for (let tone = 0; tone < 3; tone++) {
      const pos: number[] = []
      const nor: number[] = []
      for (let i = tone; i < count; i += 3) {
        const s = seed * 13 + li * 101 + i
        const v = rand(s) * 2 - 1
        const a = rand(s + 0.5) * 6.2832
        const q = Math.sqrt(1 - v * v)
        n.set(q * Math.cos(a), v, q * Math.sin(a))
        p.copy(c).addScaledVector(n, lr * (0.8 + rand(s + 0.7) * 0.3))
        out.copy(p).sub(centre).normalize().lerp(n, 0.45).normalize()
        t.set(rand(s + 1.1) - 0.5, rand(s + 1.3) - 0.5, rand(s + 1.7) - 0.5)
          .cross(n)
          .normalize()
        const lift = (rand(s + 2.3) - 0.5) * 0.9
        b.crossVectors(n, t).addScaledVector(n, lift).normalize()
        const size = 0.055 + rand(s + 3.1) * 0.05
        const corner = (u: number, w: number) => {
          pos.push(
            p.x + (t.x * u + b.x * w) * size,
            p.y + (t.y * u + b.y * w) * size,
            p.z + (t.z * u + b.z * w) * size,
          )
          nor.push(out.x, out.y, out.z)
        }
        corner(-1, -0.6)
        corner(1, -0.5)
        corner(0.1, 1)
        corner(-1, -0.6)
        corner(0.1, 1)
        corner(-0.9, 0.7)
      }
      k.loose(pos, nor, leaf(color), 0.12 + tone * 0.42)
    }
  })
  // Solid enough to shade the pavement under it.
  k.solids.push([
    x - r * 0.9,
    y + h * 0.45,
    z - r * 0.9,
    x + r * 0.9,
    y + h * 0.95,
    z + r * 0.9,
    0.45,
  ])
}

/** A painted figure at model scale: posture over detail. */
export function figure(
  k: ModelKit,
  x: number,
  z: number,
  ry: number,
  coat: string,
  legs: string,
  hair: string,
  o: {
    y?: number
    stride?: number
    bag?: string
    /** Without legs, for a figure whose legs move on their own. */
    bust?: boolean
  } = {},
) {
  k.at(x, o.y ?? 0.15, z, ry, () => {
    const st = o.stride ?? 0.12
    const c = paint(coat, 0.75)
    const l = paint(legs, 0.8)
    const skinTone = paint('#d9a57f', 0.6)
    if (!o.bust) {
      k.bar([-0.09, 0.04, st], [-0.08, 0.82, 0], 0.075, l, 8)
      k.bar([0.09, 0.04, -st], [0.08, 0.82, 0], 0.075, l, 8)
      k.box(0.12, 0.08, 0.26, INK, -0.09, 0, st + 0.04, {
        b: 0.03,
        ghost: true,
      })
      k.box(0.12, 0.08, 0.26, INK, 0.09, 0, -st + 0.04, {
        b: 0.03,
        ghost: true,
      })
    }
    k.box(0.42, 0.64, 0.27, c, 0, 0.76, 0, { b: 0.11 })
    k.bar([-0.24, 1.32, 0], [-0.27, 0.82, -st * 0.9], 0.055, c, 8)
    k.bar([0.24, 1.32, 0], [0.27, 0.82, st * 0.9], 0.055, c, 8)
    k.tube(0.055, 0.12, skinTone, 0, 1.37, 0, { n: 8, ghost: true })
    k.ball(0.125, skinTone, 0, 1.55, 0.01, { sy: 1.15 })
    k.ball(0.138, paint(hair, 0.7), 0, 1.585, -0.025, { sy: 1.05 })
    if (o.bag)
      k.box(0.1, 0.28, 0.32, paint(o.bag, 0.6), 0.32, 0.6, st * 0.6, {
        b: 0.03,
        ghost: true,
      })
  })
}

/* ── Vehicles ── */

const shape = (points: readonly (readonly [number, number])[], r = 0.1) => {
  const s = new THREE.Shape()
  const n = points.length
  points.forEach((p, i) => {
    const a = points[(i - 1 + n) % n]
    const b = points[(i + 1) % n]
    const toward = (q: readonly [number, number]) => {
      const [dx, dy] = [q[0] - p[0], q[1] - p[1]]
      const l = Math.hypot(dx, dy)
      const t = Math.min(r, l * 0.45) / l
      return [p[0] + dx * t, p[1] + dy * t] as const
    }
    const [x0, y0] = toward(a)
    const [x1, y1] = toward(b)
    if (i) s.lineTo(x0, y0)
    else s.moveTo(x0, y0)
    s.quadraticCurveTo(p[0], p[1], x1, y1)
  })
  s.closePath()
  return s
}

function wheels(k: ModelKit, at: readonly number[], track: number, r = 0.29) {
  for (const x of at)
    for (const s of [-1, 1]) {
      const z = s * track
      k.tube(r, 0.2, paint('#22232a', 0.85), x, r - 0.1, z, {
        rx: Math.PI / 2,
        n: 22,
        b: 0.05,
      })
      k.tube(r * 0.6, 0.212, metal('#c5c9ce', 0.3), x, r - 0.106, z, {
        rx: Math.PI / 2,
        n: 16,
        b: 0.03,
        ghost: true,
      })
    }
}

/** A boxy kei car, nose towards +x. */
export function keiCar(
  k: ModelKit,
  x: number,
  z: number,
  ry: number,
  color: string,
  roof = color,
) {
  k.at(x, 0.02, z, ry, () => {
    const body = gloss(color)
    k.cut(
      'kei-body',
      () =>
        shape(
          [
            [-1.66, 0.3],
            [-1.68, 0.98],
            [1.02, 1.0],
            [1.62, 0.88],
            [1.69, 0.36],
          ],
          0.16,
        ),
      1.46,
      body,
      0,
      0,
      0,
      { b: 0.1, steps: 3 },
    )
    // Glasshouse, then the roof and pillars over it.
    k.cut(
      'kei-glass',
      () =>
        shape(
          [
            [-1.56, 0.94],
            [-1.5, 1.6],
            [0.52, 1.6],
            [1.02, 0.96],
          ],
          0.09,
        ),
      1.34,
      gloss('#1b242c'),
      0,
      0,
      0,
      { b: 0.05, ghost: true },
    )
    k.cut(
      'kei-roof',
      () =>
        shape(
          [
            [-1.6, 1.55],
            [-1.54, 1.7],
            [0.44, 1.7],
            [0.62, 1.56],
          ],
          0.06,
        ),
      1.4,
      gloss(roof),
      0,
      0,
      0,
      { b: 0.05 },
    )
    for (const s of [-1, 1]) {
      const w = s * 0.665
      k.bar([-1.55, 0.98, w], [-1.5, 1.6, w], 0.05, body)
      k.bar([-0.55, 0.98, w], [-0.55, 1.6, w], 0.045, body)
      k.bar([0.34, 0.98, w], [0.34, 1.6, w], 0.035, body)
      k.bar([1.04, 0.98, w], [0.54, 1.62, w], 0.04, body)
      // Door shuts, handles, mirror.
      for (const dx of [-0.55, 0.42])
        k.box(0.014, 0.6, 0.012, INK, dx, 0.38, s * 0.731, {
          b: 0,
          ghost: true,
        })
      for (const dx of [-0.35, 0.12])
        k.box(0.16, 0.035, 0.03, STEEL, dx, 0.84, s * 0.735, {
          b: 0.01,
          ghost: true,
        })
      k.box(0.1, 0.13, 0.16, body, 0.86, 1.02, s * 0.8, {
        b: 0.04,
        ghost: true,
      })
      k.tube(0.12, 0.03, lamp('#fff3d8', 0.8), 1.66, 0.62, s * 0.5, {
        rz: Math.PI / 2,
        n: 16,
        ghost: true,
      })
      k.box(0.03, 0.3, 0.13, lamp('#d5301f', 0.7), -1.685, 0.62, s * 0.6, {
        b: 0.01,
        ghost: true,
      })
    }
    k.box(0.03, 0.12, 0.62, INK, 1.675, 0.42, 0, { b: 0.01, ghost: true })
    k.box(0.02, 0.15, 0.32, paint('#f2cf3a', 0.5), 1.7, 0.4, 0, {
      b: 0,
      ghost: true,
    })
    k.box(0.02, 0.15, 0.32, paint('#f2cf3a', 0.5), -1.7, 0.5, 0, {
      b: 0,
      ghost: true,
    })
    k.box(2.9, 0.16, 1.24, INK, 0, 0.17, 0)
    wheels(k, [-1.12, 1.12], 0.62)
    k.shine('#fff0cc', 0.6, 0.3, 1.9, 0.6, 0, Math.PI / 2, 5)
  })
}

/** A kei truck: flat face, drop-side bed, and a load worth looking at. */
export function keiTruck(
  k: ModelKit,
  x: number,
  z: number,
  ry: number,
  color: string,
) {
  k.at(x, 0.02, z, ry, () => {
    const body = paint(color, 0.28)
    k.cut(
      'truck-cab',
      () =>
        shape(
          [
            [0.5, 0.36],
            [0.5, 1.78],
            [1.26, 1.78],
            [1.62, 1.02],
            [1.66, 0.36],
          ],
          0.12,
        ),
      1.46,
      body,
      0,
      0,
      0,
      { b: 0.08, steps: 3 },
    )
    k.box(0.02, 0.66, 1.2, gloss('#1b242c'), 1.455, 1.05, 0, {
      rz: 0.44,
      b: 0,
      ghost: true,
    })
    for (const s of [-1, 1]) {
      k.box(0.56, 0.5, 0.02, gloss('#1b242c'), 0.92, 1.12, s * 0.732, {
        b: 0.005,
        ghost: true,
      })
      k.tube(0.1, 0.03, lamp('#fff3d8', 0.8), 1.655, 0.64, s * 0.52, {
        rz: Math.PI / 2,
        n: 16,
        ghost: true,
      })
      k.box(1.96, 0.3, 0.05, body, -0.56, 0.72, s * 0.71)
      k.box(0.03, 0.12, 0.2, lamp('#d5301f', 0.7), -1.6, 0.48, s * 0.55, {
        b: 0.01,
        ghost: true,
      })
    }
    k.box(2, 0.08, 1.46, paint('#b9bcbf', 0.5), -0.56, 0.66, 0)
    k.box(0.05, 0.3, 1.42, body, -1.54, 0.72, 0)
    k.box(3, 0.18, 1, INK, 0, 0.36, 0)
    const crate = (
      cx: number,
      cy: number,
      cz: number,
      s: Skin,
      w = 0.52,
      h = 0.34,
    ) => k.box(w, h, 0.44, s, cx, cy, cz, { b: 0.03 })
    crate(-0.1, 0.74, -0.3, paint('#ff6a2b', 0.5))
    crate(-0.1, 0.74, 0.3, paint('#3d53d6', 0.5))
    crate(-0.1, 1.08, -0.28, paint('#ffd23f', 0.5))
    crate(-0.72, 0.74, 0.28, wood('#a97f52'), 0.6, 0.42)
    crate(-0.74, 0.74, -0.3, wood('#b48c5c'), 0.56, 0.5)
    crate(-1.24, 0.74, 0, paint('#3f9a72', 0.5), 0.4, 0.3)
    wheels(k, [-1.05, 1.1], 0.62, 0.27)
  })
}

/* ── Railway ── */

/** Twin-track viaduct running along x. `deck` is the top of the slab. */
export function viaduct(
  k: ModelKit,
  x0: number,
  x1: number,
  z: number,
  deck: number,
  piers: readonly number[],
) {
  const w = 9.2
  const c = concrete('#b1aa9c')
  const length = x1 - x0
  const x = (x0 + x1) / 2
  k.box(length, 0.7, w, c, x, deck - 0.7, z, { b: 0.06 })
  k.box(length, 0.9, 5.4, c, x, deck - 1.6, z, { b: 0.08 })
  for (const p of piers) {
    k.box(1.7, 1.2, 8, c, p, deck - 2.75, z, { b: 0.1 })
    for (const s of [-1, 1]) {
      k.box(1.5, deck - 2.7, 1.5, c, p, 0, z + s * 2.8, { b: 0.12 })
      k.box(2.1, 0.35, 2.1, concrete('#9c958a'), p, 0, z + s * 2.8, {
        b: 0.05,
      })
    }
    pipe(k, p + 0.95, 0.3, deck - 1.1, z + 3.4, ZINC)
  }
  // Parapets in cast panels, with a cable trough outside.
  const panels = Math.round(length / 2.5)
  for (let i = 0; i < panels; i++) {
    const px = x0 + (i + 0.5) * (length / panels)
    for (const s of [-1, 1])
      k.box(
        length / panels - 0.05,
        1.15,
        0.2,
        concrete('#c0b9ab'),
        px,
        deck,
        z + s * (w / 2 - 0.12),
      )
  }
  k.box(
    length,
    0.22,
    0.3,
    paint('#8c9196', 0.5),
    x,
    deck - 0.45,
    z + w / 2 + 0.14,
  )
  for (const t of [-1.9, 1.9]) {
    k.box(length, 0.26, 2.6, asphalt('#7d746a'), x, deck, z + t, { b: 0.09 })
    for (let sx = x0 + 0.4; sx < x1; sx += 0.75)
      k.box(0.24, 0.12, 2.1, concrete('#a59d90'), sx, deck + 0.22, z + t, {
        b: 0.02,
        ghost: true,
      })
    for (const g of [-0.6, 0.6])
      k.box(
        length,
        0.15,
        0.08,
        metal('#8d7a6c', 0.34),
        x,
        deck + 0.33,
        z + t + g,
        {
          b: 0.02,
          ghost: true,
        },
      )
  }
}

/** Overhead line portals and the wires between them. */
export function catenary(
  k: ModelKit,
  xs: readonly number[],
  z: number,
  deck: number,
) {
  const s = paint('#6a707c', 0.45)
  const half = 4.2
  for (const x of xs) {
    for (const d of [-1, 1]) {
      k.box(0.2, 6.5, 0.2, s, x, deck, z + d * half, { b: 0.02, ghost: true })
      k.bar([x, deck + 5, z + d * half], [x, deck + 6.2, z + d * 2.6], 0.04, s)
    }
    k.box(0.2, 0.24, half * 2, s, x, deck + 6.1, z, { b: 0.02, ghost: true })
    for (const t of [-1.9, 1.9]) {
      k.bar([x, deck + 6.1, z + t], [x, deck + 5.5, z + t], 0.03, s)
      k.tube(0.07, 0.22, paint('#c8743c', 0.3), x, deck + 5.72, z + t, {
        n: 10,
        ghost: true,
      })
    }
  }
  for (let i = 0; i < xs.length - 1; i++) {
    for (const t of [-1.9, 1.9]) {
      k.cable([xs[i], deck + 5.5, z + t], [xs[i + 1], deck + 5.5, z + t], 0.45)
      k.bar(
        [xs[i], deck + 4.72, z + t],
        [xs[i + 1], deck + 4.72, z + t],
        0.014,
        INK,
        4,
      )
    }
  }
}

/** One 19 m commuter car along x, wheels on y = 0. `nose` puts a cab at +x. */
export function trainCar(
  k: ModelKit,
  prints: Prints,
  x: number,
  nose: boolean,
) {
  const L = 19
  const W = 2.86
  const silver = metal('#d3d7dc', 0.34)
  const dark = gloss('#161a22')
  k.at(x, 0, 0, 0, () => {
    // Body: one rounded section, pulled along the track.
    k.cut(
      'car',
      () =>
        shape(
          [
            [-W / 2 + 0.05, 0.95],
            [-W / 2, 1.5],
            [-W / 2, 3.75],
            [-W / 2 + 0.55, 4.18],
            [W / 2 - 0.55, 4.18],
            [W / 2, 3.75],
            [W / 2, 1.5],
            [W / 2 - 0.05, 0.95],
          ],
          0.32,
        ),
      L,
      silver,
      0,
      0,
      0,
      { ry: Math.PI / 2, b: 0.16, steps: 3 },
    )
    for (const s of [-1, 1]) {
      const z = (s * W) / 2
      const ry = s > 0 ? 0 : Math.PI
      const out = (d: number) => z + s * d
      // Livery: tangerine over butter, the colours of a Hinata local.
      k.box(L - 0.5, 0.26, 0.02, gloss('#ff6a2b'), 0, 1.56, out(0.005), {
        b: 0,
        ghost: true,
      })
      k.box(L - 0.5, 0.09, 0.02, gloss('#ffd23f'), 0, 1.44, out(0.005), {
        b: 0,
        ghost: true,
      })
      k.box(L - 0.5, 0.14, 0.02, gloss('#ff6a2b'), 0, 3.34, out(0.005), {
        b: 0,
        ghost: true,
      })
      const doors = [-7, -2.35, 2.35, 7]
      for (const d of doors) {
        k.box(1.42, 2.16, 0.03, metal('#c2c7ce', 0.42), d, 1.14, out(0.012), {
          b: 0.01,
          ghost: true,
        })
        k.box(0.025, 2.1, 0.03, INK, d, 1.16, out(0.022), {
          b: 0,
          ghost: true,
        })
        for (const h of [-0.34, 0.34])
          k.pane(0.46, 0.98, d + h, 2.6, out(0.04), ry, rand(d + h + x), {
            room: 1.2,
            lit: 1,
            tint: '#8fa2aa',
          })
      }
      const gaps: [number, number][] = [
        [-4.68, 2.7],
        [0, 2.7],
        [4.68, 2.7],
        [-8.55, 0.9],
        [8.55, 0.9],
      ]
      for (const [cx, w] of gaps) {
        if (nose && cx > 8) {
          k.box(0.5, 0.86, 0.02, dark, 8.7, 2.1, out(0.01), {
            b: 0,
            ghost: true,
          })
          continue
        }
        k.box(w + 0.1, 1.06, 0.02, dark, cx, 2.06, out(0.006), {
          b: 0,
          ghost: true,
        })
        k.pane(w, 0.96, cx, 2.59, out(0.022), ry, rand(cx + x), {
          room: 1.4,
          lit: 1,
          tint: '#8fa2aa',
        })
        if (w > 2)
          k.box(0.05, 0.96, 0.03, silver, cx, 2.11, out(0.022), {
            b: 0,
            ghost: true,
          })
      }
      k.print(prints.destination, 1.1, 0.24, -4.68, 3.19, out(0.03), ry, 0)
    }
    // Roof kit.
    for (const rx of [-4.6, 4.6]) {
      k.box(3.3, 0.36, 1.9, paint('#bfc3c4', 0.5), rx, 4.12, 0, { b: 0.1 })
      for (const f of [-0.75, 0.75])
        k.tube(0.52, 0.05, INK, rx + f, 4.47, 0, { n: 22, ghost: true })
    }
    for (let i = -9; i <= 9; i += 1)
      if (Math.abs(Math.abs(i) - 4.6) > 1.9)
        k.box(0.05, 0.03, 1.9, ZINC, i, 4.17, 0, { b: 0, ghost: true })
    // Single-arm pantograph, up to the wire.
    k.box(0.9, 0.12, 1.3, ZINC, 0, 4.3, 0, { ghost: true })
    k.bar([-0.35, 4.4, 0], [0.75, 4.85, 0], 0.04, INK)
    k.bar([0.75, 4.85, 0], [-0.1, 5.18, 0], 0.03, INK)
    k.bar([-0.1, 5.18, -0.85], [-0.1, 5.18, 0.85], 0.035, INK)

    // Underframe and bogies.
    k.box(L - 1, 0.24, 2.3, INK, 0, 0.78, 0)
    for (const [ex, w] of [
      [-2.6, 2],
      [0, 1.7],
      [2.5, 2.2],
    ])
      for (const s of [-1, 1])
        k.box(w, 0.52, 0.7, paint('#4c5058', 0.6), ex, 0.36, s * 0.85, {
          b: 0.05,
        })
    for (const bx of [-6.6, 6.6]) {
      for (const s of [-1, 1]) {
        k.box(2.9, 0.26, 0.2, paint('#43464e', 0.6), bx, 0.44, s * 0.98, {
          b: 0.06,
        })
        k.box(0.5, 0.3, 0.3, paint('#5a5e66', 0.6), bx, 0.62, s * 1, {
          b: 0.06,
        })
        for (const wx of [-1.05, 1.05])
          k.tube(0.42, 0.13, metal('#7a7672', 0.4), bx + wx, 0.355, s * 0.68, {
            rx: Math.PI / 2,
            n: 22,
          })
      }
    }
    for (const s of [-1, 1])
      k.box(0.5, 0.22, 0.4, INK, s * (L / 2 + 0.16), 0.72, 0, { ghost: true })

    if (!nose) {
      k.box(0.3, 2.6, 1.3, ribbed('#4a4c55'), -L / 2 - 0.1, 1.1, 0)
      return
    }
    // The face.
    const f = L / 2
    k.box(0.05, 2.2, 2.4, gloss('#ff6a2b'), f - 0.005, 1.2, 0, { b: 0.02 })
    k.box(0.05, 1.42, 2.5, dark, f + 0.02, 2.02, 0, { b: 0.02 })
    k.pane(0.98, 1.02, f + 0.05, 2.6, -0.66, Math.PI / 2, 0.31, {
      room: 1.2,
      lit: 0.2,
    })
    k.pane(0.98, 1.02, f + 0.05, 2.6, 0.66, Math.PI / 2, 0.31, {
      room: 1.2,
      lit: 0.2,
    })
    k.box(0.06, 0.1, 2.5, gloss('#ffd23f'), f + 0.02, 1.88, 0, { b: 0.01 })
    k.print(prints.destination, 1.5, 0.28, f + 0.05, 3.3, 0, Math.PI / 2, 0.9)
    for (const s of [-1, 1]) {
      k.box(0.05, 0.2, 0.46, lamp('#fff5dc', 1), f + 0.03, 1.5, s * 0.86, {
        b: 0.02,
        ghost: true,
      })
      k.box(0.05, 0.08, 0.3, lamp('#c02818', 0.5), f + 0.03, 1.34, s * 0.86, {
        b: 0.01,
        ghost: true,
      })
    }
    k.box(0.3, 0.42, 2.3, paint('#4c5058', 0.6), f + 0.05, 0.42, 0, { b: 0.08 })
  })
}

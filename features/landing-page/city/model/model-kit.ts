import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

import { toTown } from './paper-town'

/**
 * The model kit: every static thing in the scale-model city is cut with this.
 *
 * Parts are appended to one vertex buffer, so a whole block is one draw call.
 * Edges are rounded at real size (metres), never scaled with the part, which is
 * what makes a tower and a vending machine look made by the same hands.
 */

/** Surface response, resolved in one shared shader (see `surface.ts`). */
export const SURF = {
  paint: 0,
  concrete: 1,
  tile: 2,
  metal: 3,
  glass: 4,
  asphalt: 5,
  leaf: 6,
  sign: 7,
  ribbed: 8,
  wood: 9,
  paving: 10,
  lamp: 11,
  /** Whole buildings: windows, balconies and shopfronts drawn on one box. */
  facade: 12,
  road: 13,
  water: 14,
  /** Enamelled panels of the Giant Name. */
  panel: 15,
  field: 16,
  crown: 17,
  mountain: 18,
  train: 19,
} as const

export type Skin = {
  c: string
  s: number
  /** Roughness. */
  r: number
  /** Metalness. */
  m: number
  /** Light given off at dusk, 0 to 1. */
  g: number
}

const skin = (c: string, s: number, r: number, m = 0, g = 0): Skin => ({
  c,
  s,
  r,
  m,
  g,
})

export const paint = (c: string, r = 0.5) => skin(c, SURF.paint, r)
export const gloss = (c: string) => skin(c, SURF.paint, 0.16)
export const concrete = (c = '#b3ada0') => skin(c, SURF.concrete, 0.88)
export const tile = (c: string) => skin(c, SURF.tile, 0.42)
export const metal = (c = '#aeb3ba', r = 0.36) => skin(c, SURF.metal, r, 0.75)
export const ribbed = (c: string) => skin(c, SURF.ribbed, 0.5, 0.2)
export const wood = (c = '#8a6242') => skin(c, SURF.wood, 0.7)
export const asphalt = (c = '#4a4a50') => skin(c, SURF.asphalt, 0.94)
export const paving = (c = '#b9b1a3') => skin(c, SURF.paving, 0.86)
export const leaf = (c: string) => skin(c, SURF.leaf, 0.78)
export const lamp = (c: string, g = 1) => skin(c, SURF.lamp, 0.4, 0, g)

export const crown = (c: string) => skin(c, SURF.crown, 0.85)
export const panel = (c: string, g = 0) => skin(c, SURF.panel, 0.34, 0, g)

/** Bay width and floor height in metres, matched in `surface.ts`. */
export const FACADES = {
  flats: { id: 0, bay: 3.6, floor: 3 },
  ribbon: { id: 1, bay: 1.5, floor: 3.6 },
  punched: { id: 2, bay: 2.4, floor: 3.2 },
  glass: { id: 3, bay: 1.6, floor: 3.6 },
} as const
export type FacadeStyle = keyof typeof FACADES
/** Height of a ground floor with shops. */
export const SHOP = 4.2

/** Something that throws light on its surroundings at dusk. */
export type Emitter = {
  p: readonly [number, number, number]
  n: readonly [number, number, number]
  c: THREE.Color
  /** Square metres times brightness. */
  power: number
}

/** World-space box and how much of it is solid, for the crease shading. */
export type Solid = readonly [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
]

export type Plot = {
  kind: string
  x0: number
  x1: number
  z0: number
  z1: number
  y0: number
  y1: number
}

export type Placement = {
  /** Edge radius in metres. */
  b?: number
  rx?: number
  ry?: number
  rz?: number
  /** Leave thin or see-through parts out of the crease shading. */
  ghost?: boolean
}

/* One rounded box topology, shared by every box in the city. */
const BOX_SIGNS: [number, number, number][] = []
for (const x of [-1, 1])
  for (const y of [-1, 1]) for (const z of [-1, 1]) BOX_SIGNS.push([x, y, z])

const boxCorner = (w: number, h: number, d: number, b: number) => {
  const pos: number[] = []
  const nor: number[] = []
  const size = [w / 2, h / 2, d / 2]
  for (const s of BOX_SIGNS) {
    for (let axis = 0; axis < 3; axis++) {
      for (let k = 0; k < 3; k++) {
        pos.push(s[k] * (size[k] - (k === axis ? 0 : b)))
        nor.push(k === axis ? s[k] : 0)
      }
    }
  }
  return { pos, nor }
}

const BOX_INDEX = (() => {
  const { pos } = boxCorner(2, 2, 2, 0.4)
  const at = (sx: number, sy: number, sz: number, axis: number) =>
    BOX_SIGNS.findIndex((s) => s[0] === sx && s[1] === sy && s[2] === sz) * 3 +
    axis
  const index: number[] = []
  const p = (i: number) =>
    new THREE.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2])
  const tri = (a: number, b: number, c: number) => {
    const [A, B, C] = [p(a), p(b), p(c)]
    const n = B.clone().sub(A).cross(C.clone().sub(A))
    if (n.dot(A.add(B).add(C)) < 0) index.push(a, c, b)
    else index.push(a, b, c)
  }
  const quad = (a: number, b: number, c: number, d: number) => {
    tri(a, b, c)
    tri(a, c, d)
  }
  const signs = (axis: number, own: number, u: number, v: number) => {
    const s = [0, 0, 0]
    s[axis] = own
    s[(axis + 1) % 3] = u
    s[(axis + 2) % 3] = v
    return s as [number, number, number]
  }
  for (let axis = 0; axis < 3; axis++) {
    for (const own of [-1, 1]) {
      quad(
        at(...signs(axis, own, -1, -1), axis),
        at(...signs(axis, own, 1, -1), axis),
        at(...signs(axis, own, 1, 1), axis),
        at(...signs(axis, own, -1, 1), axis),
      )
    }
    // Edges that run along this axis, between the other two.
    const b = (axis + 1) % 3
    const c = (axis + 2) % 3
    for (const u of [-1, 1]) {
      for (const v of [-1, 1]) {
        quad(
          at(...signs(axis, -1, u, v), b),
          at(...signs(axis, 1, u, v), b),
          at(...signs(axis, 1, u, v), c),
          at(...signs(axis, -1, u, v), c),
        )
      }
    }
  }
  for (const s of BOX_SIGNS) tri(at(...s, 0), at(...s, 1), at(...s, 2))
  return index
})()

/* Four sides and a top, unit size. */
const CRATE = (() => {
  const pos: number[] = []
  const nor: number[] = []
  const index: number[] = []
  const face = (n: number[], u: number[], w: number[]) => {
    const base = pos.length / 3
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      for (let k = 0; k < 3; k++) {
        pos.push(n[k] + u[k] * a + w[k] * b)
        nor.push(n[k])
      }
    index.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }
  face([0, 0, 1], [1, 0, 0], [0, 1, 0])
  face([0, 0, -1], [-1, 0, 0], [0, 1, 0])
  face([1, 0, 0], [0, 0, -1], [0, 1, 0])
  face([-1, 0, 0], [0, 0, 1], [0, 1, 0])
  face([0, 1, 0], [1, 0, 0], [0, 0, -1])
  return { pos, nor, index }
})()

const colorCache = new Map<string, readonly [number, number, number]>()
const bytes = (hex: string) => {
  let c = colorCache.get(hex)
  if (!c) {
    const n = parseInt(toTown(hex).slice(1), 16)
    c = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    colorCache.set(hex, c)
  }
  return c
}

type Soup = { pos: ArrayLike<number>; nor: ArrayLike<number>; index?: number[] }
const soups = new Map<string, Soup>()

const v = new THREE.Vector3()
const n = new THREE.Vector3()
const m4 = new THREE.Matrix4()
const world = new THREE.Matrix4()
const m3 = new THREE.Matrix3()
const quat = new THREE.Quaternion()
const euler = new THREE.Euler()
const at3 = new THREE.Vector3()
const one = new THREE.Vector3(1, 1, 1)
const UP = new THREE.Vector3(0, 1, 0)

export class ModelKit {
  private pos: number[] = []
  private nor: number[] = []
  private col: number[] = []
  private surf: number[] = []
  private uv: number[] = []
  private index: number[] = []
  private frame = new THREE.Matrix4()
  readonly emitters: Emitter[] = []
  readonly solids: Solid[] = []
  /** Ground plans of what stands in the city, for the collision test. */
  readonly plots: Plot[] = []

  /** Note that `kind` stands on this rectangle, from `y0` up to `y1`. */
  plot(
    kind: string,
    x: number,
    z: number,
    w: number,
    d: number,
    y0: number,
    y1: number,
  ) {
    this.plots.push({
      kind,
      x0: x - w / 2,
      x1: x + w / 2,
      z0: z - d / 2,
      z1: z + d / 2,
      y0,
      y1,
    })
    return this
  }

  get triangles() {
    return this.index.length / 3
  }

  /** Work in a moved and turned frame for the length of `cut`. */
  at(x: number, y: number, z: number, ry: number, cut: () => void) {
    const before = this.frame.clone()
    this.frame.multiply(
      m4.compose(at3.set(x, y, z), quat.setFromAxisAngle(UP, ry), one),
    )
    cut()
    this.frame.copy(before)
  }

  private matrix(x: number, y: number, z: number, o: Placement) {
    return m4.compose(
      at3.set(x, y, z),
      quat.setFromEuler(euler.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0, 'YXZ')),
      one,
    )
  }

  private add(
    { pos, nor, index }: Soup,
    s: Skin,
    m: THREE.Matrix4,
    uv?: readonly number[],
    seed = 0,
  ) {
    world.multiplyMatrices(this.frame, m)
    m3.getNormalMatrix(world)
    const base = this.pos.length / 3
    const count = pos.length / 3
    const [r, g, b] = bytes(s.c)
    for (let i = 0; i < count; i++) {
      v.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).applyMatrix4(world)
      n.set(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2])
        .applyMatrix3(m3)
        .normalize()
      this.pos.push(v.x, v.y, v.z)
      this.nor.push(n.x, n.y, n.z)
      this.col.push(r, g, b, Math.round(seed * 255))
      this.surf.push(s.s, s.r, s.m, s.g)
      this.uv.push(uv ? uv[i * 2] : 0, uv ? uv[i * 2 + 1] : 0)
    }
    if (index) for (const i of index) this.index.push(base + i)
    else for (let i = 0; i < count; i++) this.index.push(base + i)
  }

  /** Record a part's volume so its neighbours darken where they meet it. */
  private solid(w: number, h: number, d: number, m: THREE.Matrix4) {
    world.multiplyMatrices(this.frame, m)
    const e = world.elements
    const ex = Math.abs(e[0]) * w + Math.abs(e[4]) * h + Math.abs(e[8]) * d
    const ey = Math.abs(e[1]) * w + Math.abs(e[5]) * h + Math.abs(e[9]) * d
    const ez = Math.abs(e[2]) * w + Math.abs(e[6]) * h + Math.abs(e[10]) * d
    const fill = Math.min(1, (w * h * d) / Math.max(1e-6, ex * ey * ez))
    this.solids.push([
      e[12] - ex / 2,
      e[13] - ey / 2,
      e[14] - ez / 2,
      e[12] + ex / 2,
      e[13] + ey / 2,
      e[14] + ez / 2,
      fill,
    ])
  }

  /** A rounded box standing on `y`. */
  box(
    w: number,
    h: number,
    d: number,
    s: Skin,
    x: number,
    y: number,
    z: number,
    o: Placement = {},
  ) {
    const b = Math.min(o.b ?? 0.035, w * 0.45, h * 0.45, d * 0.45)
    const m = this.matrix(x, y + h / 2, z, o).clone()
    this.add({ ...boxCorner(w, h, d, b), index: BOX_INDEX }, s, m)
    if (!o.ghost) this.solid(w, h, d, m)
    return this
  }

  /** Twelve-edge box without bevels or a floor: for parts a few pixels wide. */
  crate(
    w: number,
    h: number,
    d: number,
    s: Skin,
    x: number,
    y: number,
    z: number,
    o: Placement = {},
  ) {
    const m = this.matrix(x, y + h / 2, z, o).clone()
    const pos = CRATE.pos.map((c, i) => (c * [w, h, d][i % 3]) / 2)
    this.add({ pos, nor: CRATE.nor, index: CRATE.index }, s, m)
    if (!o.ghost) this.solid(w, h, d, m)
    return this
  }

  /**
   * A whole building as one rounded box. The material draws its windows, so a
   * tower costs 44 triangles however many floors it has.
   */
  block(
    w: number,
    h: number,
    d: number,
    wall: string,
    style: FacadeStyle,
    x: number,
    y: number,
    z: number,
    o: { seed: number; lit?: number; shop?: boolean; ry?: number; b?: number },
  ) {
    const { id, bay } = FACADES[style]
    const soup = boxCorner(w, h, d, o.b ?? 0.14)
    const uv: number[] = []
    for (let i = 0; i < 24; i++) {
      const [px, py, pz] = soup.pos.slice(i * 3, i * 3 + 3)
      const axis = i % 3
      if (axis === 1) uv.push(px, pz)
      else {
        const [across, size] = axis ? [px, w] : [pz, d]
        const bays = Math.max(1, Math.round(size / bay))
        uv.push((across / size + 0.5) * bays * bay, py + h / 2)
      }
    }
    const m = this.matrix(x, y + h / 2, z, { ry: o.ry }).clone()
    this.add(
      { ...soup, index: BOX_INDEX },
      {
        c: wall,
        s: SURF.facade,
        r: id / 255,
        m: o.shop ? 1 : 0,
        g: o.lit ?? 0.45,
      },
      m,
      uv,
      o.seed,
    )
    this.solid(w, h, d, m)
    return this
  }

  /** A strip of road between two points; `across` metres wide. */
  strip(
    a: readonly [number, number],
    b: readonly [number, number],
    across: number,
    y: number,
    s: Skin,
  ) {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1])
    const [l, h] = [length / 2, across / 2]
    this.add(
      {
        pos: [-l, 0, h, l, 0, h, l, 0, -h, -l, 0, -h],
        nor: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
        index: [0, 1, 2, 0, 2, 3],
      },
      s,
      this.matrix((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, {
        ry: -Math.atan2(b[1] - a[1], b[0] - a[0]),
      }).clone(),
      [-l, -h, l, -h, l, h, -l, h],
    )
    return this
  }

  /** Pull a cross-section of [offset, height] points along a path. */
  sweep(
    path: readonly (readonly [number, number])[],
    section: readonly (readonly [number, number])[],
    s: Skin,
  ) {
    const count = path.length
    const closed =
      Math.hypot(
        path[0][0] - path[count - 1][0],
        path[0][1] - path[count - 1][1],
      ) < 0.01
    const side = path.map((_, i) => {
      const a = path[i ? i - 1 : closed ? count - 2 : 0]
      const b = path[i < count - 1 ? i + 1 : closed ? 1 : i]
      const l = Math.hypot(b[0] - a[0], b[1] - a[1])
      return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
    })
    const pos: number[] = []
    const nor: number[] = []
    const index: number[] = []
    for (let e = 0; e < section.length; e++) {
      const [o0, y0] = section[e]
      const [o1, y1] = section[(e + 1) % section.length]
      const l = Math.hypot(o1 - o0, y1 - y0)
      const [no, ny] = [(y1 - y0) / l, -(o1 - o0) / l]
      const base = pos.length / 3
      path.forEach(([x, z], i) => {
        const [sx, sz] = side[i]
        pos.push(x + sx * o0, y0, z + sz * o0, x + sx * o1, y1, z + sz * o1)
        nor.push(sx * no, ny, sz * no, sx * no, ny, sz * no)
        if (!i) return
        const q = base + i * 2
        index.push(q - 2, q - 1, q + 1, q - 2, q + 1, q)
      })
    }
    this.add({ pos, nor, index }, s, new THREE.Matrix4())
    return this
  }

  /** Any indexed surface, already in place. */
  surface(
    pos: number[],
    nor: number[],
    index: number[],
    s: Skin,
    uv?: number[],
  ) {
    this.add({ pos, nor, index }, s, new THREE.Matrix4(), uv)
    return this
  }

  /** Solid volume for the crease shading, without drawing anything. */
  mass(w: number, h: number, d: number, x: number, y: number, z: number) {
    this.solid(w, h, d, this.matrix(x, y + h / 2, z, {}).clone())
    return this
  }

  /** One lump of leaves, 80 triangles, in one of three shapes. */
  lump(r: number, s: Skin, x: number, y: number, z: number, seed: number) {
    const kind = Math.floor(seed * 3) % 3
    const key = `lump${kind}`
    let soup = soups.get(key)
    if (!soup) {
      const g = new THREE.IcosahedronGeometry(1, 1)
      const nor = Array.from(g.getAttribute('position').array)
      const pos = nor.map((c, i) => {
        const j = i - (i % 3)
        const [a, b, d] = [nor[j], nor[j + 1], nor[j + 2]]
        return c * (0.9 + 0.17 * Math.sin(a * 5 + kind * 2 + b * 4 - d * 6))
      })
      soup = { pos, nor }
      soups.set(key, soup)
      g.dispose()
    }
    this.add(
      soup,
      s,
      new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, z),
        new THREE.Quaternion().setFromAxisAngle(UP, seed * 40),
        new THREE.Vector3(r, r * 0.88, r),
      ),
      undefined,
      seed,
    )
    return this
  }

  /** One soft pool of light, for places too small to sample as an area. */
  pool(
    color: string,
    x: number,
    y: number,
    z: number,
    power: number,
    dir: readonly [number, number, number] = [0, 0, 1],
  ) {
    this.emitters.push({
      p: [x, y, z],
      n: dir,
      c: new THREE.Color(color),
      power,
    })
    return this
  }

  /** A turned part standing on `y`, along local y. `top` is the upper radius. */
  tube(
    r: number,
    h: number,
    s: Skin,
    x: number,
    y: number,
    z: number,
    o: Placement & { n?: number; top?: number } = {},
  ) {
    const sides = o.n ?? 16
    const top = o.top ?? r
    const b = Math.min(o.b ?? 0.025, h * 0.4, Math.max(r, top) * 0.4)
    const key = `t${sides}:${r}:${top}:${h}:${b}`
    let soup = soups.get(key)
    if (!soup) {
      const pos: number[] = []
      const nor: number[] = []
      const index: number[] = []
      const rings: [number, number, number, number][] = [
        [Math.max(0, r - b), -h / 2, 0, -1],
        [r, -h / 2 + b, 1, 0],
        [top, h / 2 - b, 1, 0],
        [Math.max(0, top - b), h / 2, 0, 1],
      ]
      for (const [radius, py, nr, ny] of rings) {
        for (let i = 0; i < sides; i++) {
          const a = (i / sides) * Math.PI * 2
          pos.push(Math.cos(a) * radius, py, Math.sin(a) * radius)
          nor.push(Math.cos(a) * nr, ny, Math.sin(a) * nr)
        }
      }
      for (let k = 0; k < 3; k++) {
        for (let i = 0; i < sides; i++) {
          const j = (i + 1) % sides
          const [a, c] = [k * sides, (k + 1) * sides]
          index.push(a + i, c + i, c + j, a + i, c + j, a + j)
        }
      }
      for (const [ring, up] of [
        [0, false],
        [3, true],
      ] as const) {
        const a = ring * sides
        for (let i = 1; i < sides - 1; i++) {
          if (up) index.push(a, a + i + 1, a + i)
          else index.push(a, a + i, a + i + 1)
        }
      }
      soup = { pos, nor, index }
      soups.set(key, soup)
    }
    const m = this.matrix(x, y + h / 2, z, o).clone()
    this.add(soup, s, m)
    if (!o.ghost) this.solid(r * 1.8, h, r * 1.8, m)
    return this
  }

  /** A round bar between two points. */
  bar(
    a: readonly [number, number, number],
    b: readonly [number, number, number],
    r: number,
    s: Skin,
    sides = 6,
  ) {
    const from = new THREE.Vector3(...a)
    const to = new THREE.Vector3(...b)
    const dir = to.clone().sub(from)
    const length = dir.length()
    const pos: number[] = []
    const nor: number[] = []
    const index: number[] = []
    for (const py of [0, length]) {
      for (let i = 0; i < sides; i++) {
        const t = (i / sides) * Math.PI * 2
        pos.push(Math.cos(t) * r, py, Math.sin(t) * r)
        nor.push(Math.cos(t), 0, Math.sin(t))
      }
    }
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides
      index.push(i, sides + i, sides + j, i, sides + j, j)
    }
    this.add(
      { pos, nor, index },
      s,
      new THREE.Matrix4().compose(
        from,
        new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize()),
        one,
      ),
    )
    return this
  }

  /** A hanging cable: `sag` metres of droop at the middle. */
  cable(
    a: readonly [number, number, number],
    b: readonly [number, number, number],
    sag: number,
    r = 0.024,
    s: Skin = paint('#24262e', 0.7),
  ) {
    const steps = 10
    const point = (k: number) => {
      const t = k / steps
      return [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t),
        a[2] + (b[2] - a[2]) * t,
      ] as const
    }
    for (let k = 0; k < steps; k++) this.bar(point(k), point(k + 1), r, s, 4)
    return this
  }

  /** A smooth ball; `sy` squashes it. */
  ball(
    r: number,
    s: Skin,
    x: number,
    y: number,
    z: number,
    o: { sy?: number; detail?: number } = {},
  ) {
    const key = `b${o.detail ?? 2}`
    let soup = soups.get(key)
    if (!soup) {
      const g = new THREE.IcosahedronGeometry(1, o.detail ?? 2)
      const pos = g.getAttribute('position').array
      soup = { pos, nor: pos }
      soups.set(key, soup)
      g.dispose()
    }
    this.add(
      soup,
      s,
      new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, z),
        new THREE.Quaternion(),
        new THREE.Vector3(r, r * (o.sy ?? 1), r),
      ),
    )
    return this
  }

  /** Any outline in local x/y, cut to a depth along z with rounded edges. */
  cut(
    key: string,
    outline: () => THREE.Shape,
    depth: number,
    s: Skin,
    x: number,
    y: number,
    z: number,
    o: Placement & { steps?: number; curve?: number } = {},
  ) {
    const b = o.b ?? 0.04
    const id = `c${key}:${depth}:${b}`
    let soup = soups.get(id)
    if (!soup) {
      const g = toCreasedNormals(
        new THREE.ExtrudeGeometry(outline(), {
          depth: Math.max(0.001, depth - b * 2),
          bevelEnabled: b > 0,
          bevelSize: b,
          bevelThickness: b,
          bevelOffset: -b,
          bevelSegments: o.steps ?? 2,
          curveSegments: o.curve ?? 10,
        }).translate(0, 0, -depth / 2 + b),
        0.95,
      )
      soup = {
        pos: g.getAttribute('position').array,
        nor: g.getAttribute('normal').array,
      }
      soups.set(id, soup)
    }
    const m = this.matrix(x, y, z, o).clone()
    this.add(soup, s, m)
    if (!o.ghost) {
      const g = new THREE.Box3().setFromArray(Array.from(soup.pos))
      const size = g.getSize(new THREE.Vector3())
      const mid = g.getCenter(new THREE.Vector3())
      m.multiply(new THREE.Matrix4().makeTranslation(mid))
      this.solid(size.x, size.y, size.z, m)
    }
    return this
  }

  private flat(
    w: number,
    h: number,
    s: Skin,
    x: number,
    y: number,
    z: number,
    ry: number,
    uv: readonly number[],
    seed = 0,
    rx = 0,
  ) {
    const [a, b] = [w / 2, h / 2]
    this.add(
      {
        pos: [-a, -b, 0, a, -b, 0, a, b, 0, -a, b, 0],
        nor: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1],
        index: [0, 1, 2, 0, 2, 3],
      },
      s,
      this.matrix(x, y, z, { ry, rx }).clone(),
      uv,
      seed,
    )
  }

  /**
   * A window, centred on x/y/z, looking into a small room. `room` is the
   * room's half width in metres, `lit` how likely someone is home at dusk.
   */
  pane(
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    ry: number,
    seed: number,
    o: { room?: number; lit?: number; tint?: string } = {},
  ) {
    const [a, b] = [w / 2, h / 2]
    this.flat(
      w,
      h,
      {
        c: o.tint ?? '#6f8791',
        s: SURF.glass,
        r: Math.min(1, (o.room ?? 1.6) / 8),
        m: 0,
        g: o.lit ?? 0.6,
      },
      x,
      y,
      z,
      ry,
      [-a, -b, a, -b, a, b, -a, b],
      seed,
    )
    return this
  }

  /** Print from the sign sheet, centred on x/y/z. */
  print(
    cell: { uv: readonly [number, number, number, number]; spill: string },
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    ry: number,
    glow = 0,
    o: { rx?: number; rough?: number; quiet?: boolean } = {},
  ) {
    const [u0, v0, u1, v1] = cell.uv
    this.flat(
      w,
      h,
      { c: '#ffffff', s: SURF.sign, r: o.rough ?? 0.45, m: 0, g: glow },
      x,
      y,
      z,
      ry,
      [u0, v0, u1, v0, u1, v1, u0, v1],
      0,
      o.rx ?? 0,
    )
    if (glow > 0.05 && !o.quiet) this.shine(cell.spill, w, h, x, y, z, ry, glow)
    return this
  }

  /** A round print facing +z, for clock faces. */
  disc(
    cell: { uv: readonly [number, number, number, number]; spill: string },
    r: number,
    x: number,
    y: number,
    z: number,
    glow = 0,
  ) {
    const [u0, v0, u1, v1] = cell.uv
    const pos = [0, 0, 0]
    const nor = [0, 0, 1]
    const uv = [(u0 + u1) / 2, (v0 + v1) / 2]
    const index: number[] = []
    const n = 48
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      const [c, s] = [Math.cos(a), Math.sin(a)]
      pos.push(c * r, s * r, 0)
      nor.push(0, 0, 1)
      uv.push(
        u0 + (u1 - u0) * (0.5 + c * 0.5),
        v0 + (v1 - v0) * (0.5 + s * 0.5),
      )
      index.push(0, i + 1, ((i + 1) % n) + 1)
    }
    this.add(
      { pos, nor, index },
      { c: '#ffffff', s: SURF.sign, r: 0.3, m: 0, g: glow },
      this.matrix(x, y, z, {}).clone(),
      uv,
    )
    if (glow) this.shine(cell.spill, r, r, x, y, z, 0, glow)
    return this
  }

  /** Throw a rectangle's worth of coloured light, without drawing anything. */
  shine(
    color: string,
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    ry: number,
    power: number,
    down = false,
  ) {
    const cols = Math.max(1, Math.round(w / 1.6))
    const rows = Math.max(1, Math.round(h / 1.6))
    const c = new THREE.Color(color)
    n.set(down ? 0 : Math.sin(ry), down ? -1 : 0, down ? 0 : Math.cos(ry))
      .transformDirection(this.frame)
      .normalize()
    const normal = [n.x, n.y, n.z] as const
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const u = ((i + 0.5) / cols - 0.5) * w
        const t = ((j + 0.5) / rows - 0.5) * h
        v.set(x + Math.cos(ry) * u, y + t, z - Math.sin(ry) * u).applyMatrix4(
          this.frame,
        )
        this.emitters.push({
          p: [v.x, v.y, v.z],
          n: normal,
          c,
          power: (power * w * h) / (cols * rows),
        })
      }
    }
    return this
  }

  /** Loose triangles with their own normals: foliage. */
  loose(pos: number[], nor: number[], s: Skin, seed = 0) {
    this.add({ pos, nor }, s, new THREE.Matrix4(), undefined, seed)
    return this
  }

  geometry() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3))
    const nor = new Int8Array((this.nor.length / 3) * 4)
    for (let i = 0; i < this.nor.length / 3; i++) {
      for (let k = 0; k < 3; k++)
        nor[i * 4 + k] = Math.round(this.nor[i * 3 + k] * 127)
    }
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true))
    g.setAttribute(
      'aPaint',
      new THREE.BufferAttribute(new Uint8Array(this.col), 4, true),
    )
    // x is the surface number itself; the rest are 0..1.
    const surf = new Uint8Array(this.surf.length)
    for (let i = 0; i < surf.length; i++)
      surf[i] = i % 4 ? Math.round(this.surf[i] * 255) : this.surf[i]
    g.setAttribute('aSurf', new THREE.BufferAttribute(surf, 4, false))
    g.setAttribute('aCell', new THREE.Float32BufferAttribute(this.uv, 2))
    g.setIndex(this.index)
    return g
  }
}

import * as THREE from 'three'

import {
  asphalt,
  concrete,
  lamp,
  metal,
  type ModelKit,
  paint,
  paving,
  ribbed,
  type Skin,
  tile,
  wood,
} from './model-kit'
import {
  airUnit,
  bicycle,
  bladeSign,
  catenary,
  CREAM,
  figure,
  FRAME,
  guardRail,
  INK,
  keiCar,
  keiTruck,
  lampPost,
  pipe,
  railing,
  rand,
  rooftopFrame,
  STEEL,
  trafficLight,
  tree,
  utilityPole,
  vendingMachine,
  viaduct,
  waterTank,
  windowUnit,
  ZINC,
} from './parts'
import { C, type Prints } from './print-sheet'

/**
 * The Look Test corner: Hinata Station's wall, one building of shops, a piece
 * of viaduct, and the street between them. One unit is one metre.
 */

export const DECK = 9.6
export const RAIL_Y = DECK + 0.48
export const RAIL_Z = -19.1

/** Capitals for the roof, 1 unit tall, cut as steel boxes. */
const poly = (points: readonly (readonly [number, number])[]) => () => {
  const s = new THREE.Shape()
  points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)))
  s.closePath()
  return s
}
const T = 0.2
export const GLYPH: Record<string, { w: number; make: () => THREE.Shape }> = {
  H: {
    w: 0.8,
    make: poly([
      [0, 0],
      [T, 0],
      [T, 0.4],
      [0.8 - T, 0.4],
      [0.8 - T, 0],
      [0.8, 0],
      [0.8, 1],
      [0.8 - T, 1],
      [0.8 - T, 0.6],
      [T, 0.6],
      [T, 1],
      [0, 1],
    ]),
  },
  I: {
    w: T,
    make: poly([
      [0, 0],
      [T, 0],
      [T, 1],
      [0, 1],
    ]),
  },
  M: {
    w: 1,
    make: poly([
      [0, 0],
      [T, 0],
      [T, 0.6],
      [0.5, 0.22],
      [1 - T, 0.6],
      [1 - T, 0],
      [1, 0],
      [1, 1],
      [0.84, 1],
      [0.5, 0.56],
      [0.16, 1],
      [0, 1],
    ]),
  },
  A: {
    w: 0.94,
    make: () => {
      const s = poly([
        [0, 0],
        [0.21, 0],
        [0.285, 0.2],
        [0.655, 0.2],
        [0.73, 0],
        [0.94, 0],
        [0.58, 1],
        [0.36, 1],
      ])()
      s.holes.push(
        poly([
          [0.35, 0.37],
          [0.47, 0.7],
          [0.59, 0.37],
        ])(),
      )
      return s
    },
  },
  O: {
    w: 0.98,
    make: () => {
      const s = new THREE.Shape()
      s.absellipse(0.49, 0.5, 0.49, 0.51, 0, Math.PI * 2, false, 0)
      const hole = new THREE.Path()
      hole.absellipse(0.49, 0.5, 0.28, 0.31, 0, Math.PI * 2, true, 0)
      s.holes.push(hole)
      return s
    },
  },
  N: {
    w: 0.82,
    make: poly([
      [0, 0],
      [T, 0],
      [T, 0.62],
      [0.6, 0],
      [0.82, 0],
      [0.82, 1],
      [0.82 - T, 1],
      [0.82 - T, 0.38],
      [0.22, 1],
      [0, 1],
    ]),
  },
  E: {
    w: 0.68,
    make: poly([
      [0, 0],
      [0.68, 0],
      [0.68, T - 0.01],
      [T, T - 0.01],
      [T, 0.41],
      [0.6, 0.41],
      [0.6, 0.6],
      [T, 0.6],
      [T, 0.81],
      [0.68, 0.81],
      [0.68, 1],
      [0, 1],
    ]),
  },
}

function rooftopName(k: ModelKit, x: number, y: number, z: number, h: number) {
  const gap = 0.24 * h
  const word = [...'HIMAONE']
  const width =
    word.reduce((sum, ch) => sum + GLYPH[ch].w * h, 0) + gap * (word.length - 1)
  rooftopFrame(k, width + 0.8, h, x, y, z - 0.5, 1.1)
  let at = x - width / 2
  for (const ch of word) {
    const g = GLYPH[ch]
    const scaled = () => {
      const s = g.make()
      const grow = (p: THREE.Vector2) => p.multiplyScalar(h)
      const out = new THREE.Shape(s.getPoints(28).map(grow))
      out.holes = s.holes.map(
        (hole) => new THREE.Path(hole.getPoints(28).map(grow)),
      )
      return out
    }
    k.cut(
      `name-${ch}-${h}`,
      scaled,
      0.42,
      paint('#c9471a', 0.4),
      at,
      y + 1.1,
      z,
      {
        b: 0.04,
      },
    )
    // The lit face sits just proud of its steel can.
    k.cut(
      `face-${ch}-${h}`,
      scaled,
      0.06,
      lamp('#fff3df', 0.55),
      at,
      y + 1.1,
      z + 0.22,
      { b: 0.02, steps: 1, ghost: true },
    )
    k.shine(
      '#ffd9a8',
      g.w * h,
      h,
      at + (g.w * h) / 2,
      y + 1.1 + h / 2,
      z + 0.3,
      0,
      0.5,
    )
    at += g.w * h + gap
  }
}

function ground(k: ModelKit, p: Prints) {
  const o = { b: 0.04 }
  k.box(190, 0.4, 150, asphalt('#5b5852'), 0, -0.4, -20, { b: 0 })
  // Kerbed pavements: station side, shop side, and this side of the road.
  const slab = (x0: number, x1: number, z0: number, z1: number) => {
    k.box(x1 - x0, 0.15, z1 - z0, paving(), (x0 + x1) / 2, 0, (z0 + z1) / 2, o)
    k.box(
      x1 - x0,
      0.17,
      0.2,
      concrete('#cfc8ba'),
      (x0 + x1) / 2,
      0,
      z1 - 0.1,
      o,
    )
  }
  slab(-70, 3.6, -60, 5)
  slab(12.4, 70, -60, 5)
  k.box(150, 0.15, 14, paving('#b3ab9f'), 0, 0, 20.2, o)
  k.box(150, 0.17, 0.2, concrete('#cfc8ba'), 0, 0, 13.3, o)

  // Tactile paving: the yellow line that runs through every station town.
  const yellow = paint('#e3b23a', 0.7)
  for (let x = -46; x < 3; x += 0.62)
    k.box(0.58, 0.02, 0.5, yellow, x, 0.15, 3.2, { b: 0.01, ghost: true })
  for (let x = 13.4; x < 46; x += 0.62)
    k.box(0.58, 0.02, 0.5, yellow, x, 0.15, 3.2, { b: 0.01, ghost: true })

  // Road paint.
  const white = paint('#e9e6de', 0.8)
  const line = (w: number, d: number, x: number, z: number) =>
    k.box(w, 0.014, d, white, x, 0, z, { b: 0, ghost: true })
  for (let i = 0; i < 9; i++) line(0.46, 3, 4.35 + i * 0.92, 2.9)
  for (let i = 0; i < 8; i++) line(3, 0.46, 0.7, 5.75 + i * 0.96)
  for (let x = -70; x < 70; x += 5)
    if (x < -4 || x > 15) line(2.6, 0.14, x, 9.1)
  line(0.34, 3.8, -2, 7.2)
  line(7.6, 0.34, 8, 0.6)
  line(0.12, 60, 8, -30)
  k.print(p.stop, 1.5, 3.8, 10.2, 0.02, -2, 0, 0, {
    rx: -Math.PI / 2,
    rough: 0.85,
  })
  k.tube(0.42, 0.02, metal('#55555b', 0.5), 6, 0, 7.4, { n: 28, ghost: true })
  k.print(p.manhole, 0.58, 0.58, 6, 0.024, 7.4, 0, 0, {
    rx: -Math.PI / 2,
    rough: 0.5,
  })
}

export function station(k: ModelKit, p: Prints, withName = true) {
  const [x0, x1] = [-31, 1.4]
  const x = (x0 + x1) / 2
  const w = x1 - x0
  const H = 8.2
  const wall = tile('#e4dac6')
  // The entrance is a real opening, so the wall is built round it.
  const [e0, e1] = [-9.4, -1.2]
  const depth = 12
  const back = -depth
  k.box(e0 - x0, H, 0.6, wall, (x0 + e0) / 2, 0.15, -0.3)
  k.box(x1 - e1, H, 0.6, wall, (e1 + x1) / 2, 0.15, -0.3)
  k.box(e1 - e0, H - 3.95, 0.6, wall, (e0 + e1) / 2, 4.1, -0.3, { b: 0 })
  for (const px of [x0 + 0.3, x1 - 0.3])
    k.box(0.6, H, depth - 0.6, wall, px, 0.15, back / 2 - 0.3)
  k.box(w, H, 0.4, wall, x, 0.15, back)
  // Base course, string course, parapet.
  const stone = concrete('#a7a094')
  k.box(e0 - x0 + 0.1, 0.75, 0.14, stone, (x0 + e0) / 2, 0.15, 0.06)
  k.box(x1 - e1 + 0.1, 0.75, 0.14, stone, (e1 + x1) / 2, 0.15, 0.06)
  k.box(
    w + 0.5,
    0.35,
    depth + 0.6,
    concrete('#c9c1b2'),
    x,
    H - 0.05,
    back / 2,
    {
      b: 0.06,
    },
  )
  k.box(w + 0.3, 0.7, 0.24, wall, x, H + 0.3, 0.05)
  k.box(w + 0.44, 0.1, 0.4, stone, x, H + 1, 0.05, { b: 0.03 })
  k.box(
    w - 0.6,
    0.12,
    depth - 0.8,
    concrete('#8d877d'),
    x,
    H + 0.3,
    back / 2 - 0.2,
  )
  k.box(w + 0.02, 0.24, 0.1, paint('#3d53d6', 0.35), x, 6.0, 0.03)

  // Concourse: ticket gates under strip lights.
  const mid = (e0 + e1) / 2
  k.box(e1 - e0, 0.06, 9, tile('#cfc7b8'), mid, 0.12, -5, { b: 0 })
  k.box(e1 - e0, 3.95, 0.2, tile('#efe7d6'), mid, 0.15, -8.4, { b: 0 })
  for (const px of [e0 - 0.1, e1 + 0.1])
    k.box(0.2, 3.95, 8, tile('#efe7d6'), px, 0.15, -4.4, { b: 0 })
  k.box(e1 - e0, 0.1, 8.4, paint('#efe9dc', 0.8), mid, 4.02, -4.4, { b: 0 })
  for (const lz of [-1.8, -4.2, -6.6]) {
    k.box(6.4, 0.06, 0.22, lamp('#fff3da', 0.9), mid, 3.95, lz, {
      b: 0.01,
      ghost: true,
    })
    k.shine('#ffe3b4', 6, 1, mid, 3.7, lz, 0, 3.2, true)
  }
  for (let i = 0; i < 5; i++) {
    const gx = e0 + 1.3 + i * 1.35
    k.box(0.26, 1.02, 1.7, paint('#cdd2d6', 0.35), gx, 0.17, -4.2, { b: 0.08 })
    k.box(0.27, 0.05, 1.1, paint('#ff6a2b', 0.4), gx, 1.17, -4.1, { b: 0.02 })
    k.box(0.18, 0.02, 0.2, lamp('#7fd4ff', 0.8), gx, 1.23, -3.6, {
      b: 0,
      ghost: true,
    })
    if (i < 4)
      k.box(0.5, 0.5, 0.04, paint('#e95f3a', 0.4), gx + 0.4, 0.5, -4.6, {
        b: 0.01,
        ghost: true,
      })
  }
  k.print(p.posters[1], 1.2, 1.7, mid - 2.2, 2.1, -8.28, 0, 0)
  k.print(p.posters[2], 1.2, 1.7, mid + 2.2, 2.1, -8.28, 0, 0)

  // Entrance canopy with the station's name on its edge.
  k.box(e1 - e0 + 1.8, 0.2, 3.1, paint('#e8e4da', 0.4), mid, 4.35, 1.4, {
    b: 0.05,
  })
  k.box(e1 - e0 + 1.6, 0.05, 2.9, wood('#a87c52'), mid, 4.31, 1.4, { b: 0.01 })
  k.box(e1 - e0 + 1.9, 1.32, 0.26, FRAME, mid, 4.28, 2.95, { b: 0.04 })
  k.print(p.stationName, 6.3, 1.2, mid, 4.94, 3.09, 0, 0.6)
  for (const s of [-1, 1]) {
    k.bar([mid + s * 4.4, 4.5, 2.6], [mid + s * 4.4, 6.6, 0.1], 0.04, STEEL)
    k.tube(0.11, 4.2, paint('#3d53d6', 0.35), mid + s * 4.55, 0.15, 2.5, {
      n: 16,
    })
  }
  for (const dx of [-3, 0, 3]) {
    k.tube(0.13, 0.05, lamp('#fff0cf', 1), mid + dx, 4.27, 1.5, {
      n: 14,
      ghost: true,
    })
    k.shine('#ffdca4', 1, 1, mid + dx, 4, 1.5, 0, 3, true)
  }

  // The departures board: a steel case hung on the wall under its own hood.
  const bx = -18.6
  const [bw, bh] = [9.8, 4.41]
  const by = 1.35
  k.box(bw + 0.5, bh + 0.5, 0.32, FRAME, bx, by - 0.25, 0.16, { b: 0.07 })
  k.box(
    bw + 0.24,
    bh + 0.24,
    0.06,
    metal('#c3b083', 0.35),
    bx,
    by - 0.12,
    0.32,
    {
      b: 0.02,
    },
  )
  k.print(p.board, bw, bh, bx, by + bh / 2, 0.356, 0, 0.62, { rough: 0.24 })
  k.box(
    bw + 0.9,
    0.14,
    0.95,
    paint('#3d53d6', 0.35),
    bx,
    by + bh + 0.32,
    0.48,
    {
      b: 0.04,
    },
  )
  for (let i = -2; i <= 2; i++)
    k.box(
      0.9,
      0.05,
      0.12,
      lamp('#fff0cf', 1),
      bx + i * 1.9,
      by + bh + 0.27,
      0.8,
      {
        b: 0.01,
        ghost: true,
      },
    )
  k.shine('#ffdca4', 9, 1, bx, by + bh + 0.2, 0.9, 0, 1.4, true)

  // Clock, posters, a bench, machines.
  k.tube(0.86, 0.26, INK, -11.55, 5.04, 0.16, {
    rx: Math.PI / 2,
    n: 40,
    b: 0.06,
  })
  k.disc(p.clock, 0.78, -11.55, 5.17, 0.295, 0.5)
  p.posters.slice(0, 2).forEach((cell, i) => {
    const px = -12.3 + i * 1.5
    k.box(1.34, 1.86, 0.08, STEEL, px, 1.5, 0.05, { b: 0.02 })
    k.print(cell, 1.2, 1.7, px, 2.43, 0.096, 0, 0)
  })
  k.box(1.34, 1.86, 0.08, STEEL, -24.9, 1.5, 0.05, { b: 0.02 })
  k.print(p.posters[3], 1.2, 1.7, -24.9, 2.43, 0.096, 0, 0)
  const colors = [C.tangerine, C.paper, C.cobalt]
  p.vending.forEach((cell, i) =>
    vendingMachine(k, cell, colors[i], -29.6 + i * 1.12, 0.15, 0.5),
  )
  for (const bz of [-20.8, -16.4]) {
    for (let i = 0; i < 3; i++)
      k.box(2.2, 0.06, 0.13, wood('#a87c52'), bz, 0.58, 0.75 + i * 0.16, {
        b: 0.02,
        ghost: true,
      })
    for (const s of [-0.85, 0.85])
      k.box(0.08, 0.44, 0.5, INK, bz + s, 0.15, 0.9, { b: 0.02 })
  }
  k.box(0.9, 1.7, 0.4, paint('#d5d9dc', 0.35), 0.15, 0.15, 0.2, { b: 0.05 })
  k.print(p.tickets, 1.9, 0.44, 0.1, 2.45, 0.07, 0, 0.6)
  k.pane(0.6, 0.45, 0.15, 1.4, 0.41, 0, 0.4, { room: 0.5, lit: 1 })

  // Upper windows.
  for (let i = 0; i < 9; i++) {
    const wx = x0 + 2.2 + i * 3.3
    windowUnit(k, 2.3, 1.05, wx, 6.55, 0, rand(i + 3), {
      split: 3,
      room: 1.6,
      lit: 0.7,
    })
  }
  pipe(k, x1 - 0.5, 0.3, 8, 0.1)
  pipe(k, x0 + 0.5, 0.3, 8, 0.1)

  // Roof.
  if (withName) rooftopName(k, x + 1.4, H + 0.4, -1.6, 3.5)
  for (const [ax, az] of [
    [-27, -6],
    [-25.6, -6],
    [-24.2, -6],
    [-3, -8],
  ])
    airUnit(k, ax, H + 0.42, az, 0, 1.5)
  k.box(3.2, 2.3, 3, concrete('#bdb5a6'), -8, H + 0.4, -8)
  k.box(3.5, 0.16, 3.3, concrete('#a49d90'), -8, H + 2.7, -8)

  // Platform canopies up on the viaduct, behind the name.
  for (const cz of [-14.6, -23.4]) {
    k.box(38, 0.9, 1.9, concrete('#b9b2a4'), -21, DECK + 0.1, cz)
    k.box(
      38,
      0.05,
      0.3,
      paint('#e3b23a', 0.7),
      -21,
      DECK + 1,
      cz - Math.sign(cz + 19) * 0.6,
      {
        b: 0,
      },
    )
    k.box(38, 0.18, 3.6, ribbed('#5f7f92'), -21, DECK + 5.3, cz, { rx: 0.05 })
    for (let cx = -38; cx < -3; cx += 5)
      k.box(0.2, 4.3, 0.2, CREAM, cx, DECK + 1, cz, { b: 0.02 })
    k.box(36, 0.05, 0.16, lamp('#fff0d0', 0.9), -21, DECK + 5.1, cz, {
      b: 0,
      ghost: true,
    })
    k.shine('#ffe2b0', 34, 1, -21, DECK + 4.8, cz, 0, 1.6, true)
  }
}

/** The building of small shops, one tenant a floor. */
function shops(k: ModelKit, p: Prints) {
  const [x0, x1] = [14.4, 25.6]
  const x = (x0 + x1) / 2
  const w = x1 - x0
  const F = 3.25
  const floors = 5
  const H = F * floors + 0.6
  const d = 11.5
  const z = 1.2 - d / 2
  const front = 1.2
  const wall = tile('#a9583f')
  const trim = concrete('#cfc6b6')
  const upper = H - 3.7
  k.box(w, upper, d, wall, x, 3.85, z, { b: 0.05 })
  // Ground floor is set back between piers.
  k.box(w - 0.6, 3.6, d - 1.6, paint('#d9cfbd', 0.7), x, 0.15, z - 0.7, {
    b: 0,
  })
  for (const px of [x0 + 0.35, x - 0.2, x1 - 0.35])
    k.box(0.7, 3.75, 0.7, wall, px, 0.15, front - 0.4)
  k.box(0.7, 3.75, 0.7, wall, x0 + 0.35, 0.15, front - d + 0.5)

  for (let f = 1; f < floors; f++) {
    const y = 0.6 + f * F
    k.box(w + 0.24, 0.2, d + 0.24, trim, x, y - 0.12, z, { b: 0.04 })
    // Front: a wide shop window under a tenant band.
    k.print(p.bands[f - 1], 8.8, 0.92, x + 0.75, y + 0.6, front + 0.15, 0, 0.72)
    k.box(9, 1.06, 0.14, FRAME, x + 0.75, y + 0.07, front + 0.07, { b: 0.03 })
    windowUnit(k, 8.6, 1.5, x + 0.75, y + 1.3, front, rand(f * 5 + 1), {
      split: 5,
      room: 2.2,
      lit: 0.86,
    })
    // Street side: smaller windows, air units on brackets, pipes.
    k.at(x0, 0, z, -Math.PI / 2, () => {
      for (const [i, sx] of [-3.6, -0.4, 2.9].entries()) {
        windowUnit(k, 1.7, 1.35, sx, y + 0.95, 0, rand(f * 7 + i), {
          room: 1.5,
          lit: 0.6,
        })
        if ((f + i) % 2) {
          airUnit(k, sx + 1.4, y + 0.5, 0.3)
          k.box(1, 0.06, 0.5, ZINC, sx + 1.4, y + 0.48, 0.25, {
            b: 0.01,
            ghost: true,
          })
          k.bar(
            [sx + 1.05, y + 0.7, 0.08],
            [sx + 1.05, 4.2, 0.08],
            0.025,
            CREAM,
          )
        }
      }
    })
  }
  k.at(x0, 0, z, -Math.PI / 2, () => {
    pipe(k, 1.3, 0.3, H, 0.1)
    pipe(k, -5, 0.3, H, 0.1)
    // Side door, meters, a fire hydrant box.
    k.box(1.1, 2.3, 0.08, paint('#3f6f63', 0.45), -3.4, 0.15, 0.02)
    k.tube(0.05, 0.05, STEEL, -3, 1.2, 0.09, { rx: Math.PI / 2, ghost: true })
    for (let i = 0; i < 4; i++)
      k.box(
        0.26,
        0.42,
        0.16,
        paint('#c7cac6', 0.5),
        -1.9 + i * 0.36,
        1.3,
        0.06,
        {
          b: 0.03,
        },
      )
    k.print(p.posters[2], 0.95, 1.34, 3.1, 1.75, 0.03, 0, 0)
    k.print(p.posters[0], 0.95, 1.34, 4.25, 1.72, 0.03, 0, 0)
    k.box(0.5, 1.2, 0.3, paint('#d23b25', 0.4), 2.1, 0.15, 0.18, { b: 0.05 })
  })

  // Left shop: ramen, with a curtain, lanterns and a counter behind glass.
  const lx = (x0 + 0.7 + x - 0.55) / 2
  k.pane(4.3, 2.5, lx, 1.65, front - 1.2, 0, 0.62, { room: 2.2, lit: 1 })
  k.box(4.5, 0.12, 0.2, wood('#7a5030'), lx, 2.95, front - 1.15)
  for (const s of [-1.1, 0.05, 1.2])
    k.box(0.09, 2.7, 0.12, wood('#7a5030'), lx + s, 0.2, front - 1.12)
  k.bar(
    [lx - 2.2, 3.12, front - 0.1],
    [lx + 2.2, 3.12, front - 0.1],
    0.035,
    wood(),
  )
  k.print(p.curtain, 3.3, 1.13, lx + 0.1, 2.53, front - 0.08, 0, 0.25)
  k.box(4.7, 0.16, 1.5, wood('#6b4529'), lx, 3.45, front + 0.35, { rx: 0.16 })
  for (const s of [-2.3, 2.1]) {
    k.tube(0.26, 0.74, paint('#d63c22', 0.6), lx + s, 2.35, front + 0.55, {
      n: 20,
      b: 0.12,
    })
    k.print(p.lantern, 0.42, 0.56, lx + s, 2.72, front + 0.815, 0, 0.9)
    k.print(
      p.lantern,
      0.42,
      0.56,
      lx + s - 0.262,
      2.72,
      front + 0.55,
      -Math.PI / 2,
      0.9,
    )
    k.tube(0.14, 0.06, INK, lx + s, 3.08, front + 0.55, { n: 14, ghost: true })
    k.shine('#ff8a4a', 0.6, 0.6, lx + s, 2.7, front + 0.7, 0, 9)
  }
  for (const s of [-1, 0, 1])
    k.tube(0.2, 0.55, wood('#9b6c43'), lx + s * 0.9, 0.15, front + 0.35, {
      n: 16,
    })

  // Right shop: HIMA MART.
  const rx = (x + 0.15 + x1 - 0.7) / 2
  k.pane(4.4, 2.5, rx, 1.55, front - 0.5, 0, 0.2, { room: 2.3, lit: 1 })
  for (const s of [-2.2, -0.75, 0.75, 2.2])
    k.box(0.08, 2.6, 0.14, STEEL, rx + s, 0.2, front - 0.45)
  k.box(4.9, 0.95, 0.4, FRAME, rx, 2.86, front + 0.05, { b: 0.05 })
  k.print(p.mart, 4.75, 0.8, rx, 3.33, front + 0.26, 0, 0.9)
  k.shine('#fff0d2', 4, 1.6, rx, 1.6, front - 0.2, 0, 2.4)
  k.shine('#ffca8a', 4, 1.6, lx, 1.6, front - 0.6, 0, 1.7)
  k.box(1.5, 0.5, 0.6, wood('#a97f52'), rx - 1.3, 0.15, front + 0.2)
  for (let i = 0; i < 12; i++)
    k.ball(
      0.1,
      paint(i % 3 ? '#e8862e' : '#7fae4a', 0.45),
      rx - 1.85 + (i % 6) * 0.22,
      0.72,
      front + 0.08 + Math.floor(i / 6) * 0.22,
      { detail: 1 },
    )

  // Blade signs up the corner.
  const blade: [number, number, number][] = [
    [0, 1.0, 3.7],
    [1, 1.15, 4.0],
    [2, 0.9, 3.4],
  ]
  let by = 3.95
  for (const [i, bw, bh] of blade) {
    bladeSign(k, p.blades[i], bw, bh, x0 + 0.36, by, front)
    by += bh + 0.22
  }
  bladeSign(k, p.blades[4], 0.85, 3.2, x1 - 0.3, 5.2, front)

  // Roof: parapet, plant, tank, and the Key Sign on its frame.
  k.box(w + 0.3, 0.6, 0.3, wall, x, H, front - 0.1)
  k.box(0.3, 0.6, d, wall, x0 + 0.1, H, z)
  k.box(w + 0.4, 0.1, 0.44, trim, x, H + 0.6, front - 0.1, { b: 0.03 })
  k.box(0.44, 0.1, d + 0.2, trim, x0 + 0.1, H + 0.6, z, { b: 0.03 })
  k.box(3, 2.5, 3.2, concrete('#c1b9ab'), x + 3.2, H, z - 2.8)
  waterTank(k, x + 3.2, H + 2.5, z - 2.8)
  for (const [i, a] of [-4, -2.8, -1.6].entries())
    airUnit(k, x + a, H + 0.05, z - 3.4 + (i % 2) * 0.3, 0.05, 1.25)
  const [sw, sh] = [10.2, 4.216]
  rooftopFrame(k, sw, sh, x, H + 0.3, front - 0.9, 1.3)
  k.box(sw + 0.3, sh + 0.3, 0.3, FRAME, x, H + 1.5, front - 0.7, { b: 0.05 })
  k.print(p.billboard, sw, sh, x, H + 1.65 + sh / 2, front - 0.54, 0, 0.5)
  for (let i = -2; i <= 2; i++) {
    const px = x + i * 2.2
    k.bar([px, H + 1.5, front - 0.6], [px, H + 1.25, front + 0.5], 0.03, INK)
    k.box(0.34, 0.12, 0.2, INK, px, H + 1.22, front + 0.55, {
      rx: 0.5,
      ghost: true,
    })
  }
}

/** A plain neighbour: balconies, laundry, the city going on. */
function flats(
  k: ModelKit,
  x: number,
  z: number,
  w: number,
  d: number,
  floors: number,
  wall: Skin,
  seed: number,
) {
  const F = 3
  const H = floors * F
  k.box(w, H, d, wall, x, 0.1, z)
  k.box(w + 0.3, 0.5, d + 0.3, concrete('#bdb5a7'), x, H + 0.1, z)
  const front = z + d / 2
  const n = Math.max(1, Math.round(w / 3.2))
  for (let f = 0; f < floors; f++) {
    const y = 0.3 + f * F
    for (let i = 0; i < n; i++) {
      const cx = x - w / 2 + (w * (i + 0.5)) / n
      const s = seed + f * 11 + i * 3.7
      windowUnit(k, 1.9, 1.95, cx, y + 0.15, front, rand(s), {
        room: 1.5,
        lit: 0.55,
        sill: false,
      })
      if (f) {
        k.box(
          w / n - 0.12,
          0.16,
          1.2,
          concrete('#c7bfb0'),
          cx,
          y - 0.08,
          front + 0.55,
        )
        if (rand(s + 1) > 0.45)
          k.box(w / n - 0.2, 0.95, 0.08, wall, cx, y + 0.08, front + 1.1)
        else railing(k, w / n - 0.2, 1, cx, y + 0.08, front + 1.1)
        if (rand(s + 2) > 0.5)
          airUnit(k, cx + 0.8, y + 0.08, front + 0.45, 0, 0.9)
        if (rand(s + 3) > 0.6) {
          k.bar(
            [cx - 1.2, y + 2.2, front + 0.9],
            [cx + 0.7, y + 2.2, front + 0.9],
            0.02,
            STEEL,
          )
          ;['#ffb6e1', '#fffaf1', '#a9c8ff', '#ffd23f'].forEach((c, q) =>
            k.box(
              0.34,
              0.5 + rand(s + q) * 0.3,
              0.03,
              paint(c, 0.85),
              cx - 0.95 + q * 0.42,
              y + 1.45,
              front + 0.9,
              {
                b: 0.01,
                ghost: true,
              },
            ),
          )
        }
      }
    }
    for (let i = 0; i < Math.round(d / 4); i++)
      k.at(x - w / 2, 0, z, -Math.PI / 2, () =>
        windowUnit(
          k,
          1.2,
          1.2,
          -d / 2 + 2 + i * 4,
          y + 0.9,
          0,
          rand(seed + f + i * 9),
          {
            lit: 0.5,
          },
        ),
      )
  }
  k.box(2.6, 2, 2.6, concrete('#b5ad9f'), x + w * 0.2, H + 0.5, z - d * 0.15)
}

/** Office blocks for the distance: ribbon windows, no small parts. */
function office(
  k: ModelKit,
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  wall: Skin,
  seed: number,
) {
  k.box(w, h, d, wall, x, 0, z, { b: 0.1 })
  const rows = Math.floor((h - 3) / 3.4)
  for (let r = 0; r < rows; r++) {
    const y = 4 + r * 3.4
    const bays = Math.round(w / 2.6)
    for (let i = 0; i < bays; i++)
      k.pane(
        w / bays - 0.3,
        2,
        x - w / 2 + (w * (i + 0.5)) / bays,
        y,
        z + d / 2 + 0.02,
        0,
        rand(seed + r * 13 + i),
        {
          room: 1.4,
          lit: 0.5,
        },
      )
    const side = Math.round(d / 2.6)
    for (let i = 0; i < side; i++)
      k.pane(
        d / side - 0.3,
        2,
        x - w / 2 - 0.02,
        y,
        z - d / 2 + (d * (i + 0.5)) / side,
        -Math.PI / 2,
        rand(seed + r * 17 + i + 0.4),
        {
          room: 1.4,
          lit: 0.5,
        },
      )
    k.box(w + 0.3, 0.3, d + 0.3, wall, x, y - 1.7, z, { b: 0.05 })
  }
  k.box(w + 0.3, 0.8, d + 0.3, concrete('#b9b2a5'), x, h, z)
  k.box(w * 0.4, 2.4, d * 0.4, concrete('#a8a195'), x, h + 0.6, z)
  k.bar([x, h + 3, z], [x, h + 7, z], 0.07, ZINC)
}

function street(k: ModelKit) {
  utilityPole(k, 3, 0.9)
  utilityPole(k, -34, 4.2)
  utilityPole(k, 13.2, -30, 9.6)
  utilityPole(k, 27.2, 4.2)
  utilityPole(k, 54, 4.2)
  for (const [y, dz] of [
    [9.3, -0.9],
    [9.3, -0.35],
    [9.3, 0.35],
    [9.3, 0.9],
    [8.3, 0.35],
  ]) {
    k.cable([-34, y, 4.2 + dz], [3, y, 0.9 + dz], 0.8)
    k.cable([3, y, 0.9 + dz], [27.2, y, 4.2 + dz], 0.6)
    k.cable([27.2, y, 4.2 + dz], [54, y, 4.2 + dz], 0.7)
  }
  k.cable([3, 7.4, 0.9], [14.4, 8.2, -4], 0.4)
  k.cable([3, 7.2, 0.9], [1.2, 7.4, 0.1], 0.1)

  lampPost(k, -10.4, 4.3)
  lampPost(k, 24.6, 4.3)
  lampPost(k, 33.6, 4.3)
  trafficLight(k, 2.9, 4.3, 0)
  trafficLight(k, 12.9, 0.4, Math.PI / 2)
  guardRail(k, -29, -17, 4.6)
  guardRail(k, 15.5, 25, 4.6)

  tree(k, -26, 0.15, 3.5, 5, '#e8a3bd', 8)
  tree(k, 30.4, 0.15, 3.3, 5.4, '#dfb243', 5)
  tree(k, -37.5, 0.15, 3.3, 5.8, '#7fae4e', 3)
  tree(k, 41, 0.15, 3.3, 5.4, '#7fae4e', 31)
  for (const [tx, tz] of [
    [-26, 3.5],
    [30.4, 3.3],
    [-37.5, 3.3],
    [41, 3.3],
  ])
    k.box(1.3, 0.05, 1.3, metal('#5f6068', 0.5), tx, 0.14, tz, { b: 0.02 })

  bicycle(k, -7.6 - 5.4, 1.4, Math.PI / 2 - 0.15, '#3d53d6')
  bicycle(k, -12.3, 1.45, Math.PI / 2 - 0.1, '#ff6a2b')
  bicycle(k, -11.6, 1.4, Math.PI / 2 - 0.22, '#2f8f73')

  keiCar(k, -8.4, 7.1, 0, '#ffd23f', '#fffaf1')
  keiTruck(k, 20.5, 11.2, Math.PI, '#eef0ee')
  keiCar(k, 9.9, -6.6, -Math.PI / 2, '#8fc7b4')
  keiCar(k, -27, 11.2, Math.PI, '#dfe3ea')
  keiCar(k, 31, 7, 0, '#c9543a')
  keiCar(k, -1, 11.3, Math.PI, '#a9c8ff', '#fffaf1')

  figure(k, -5.6, 1.6, 0.5, '#3d53d6', '#2a2c3a', '#2a211d', { bag: '#c98b4a' })
  figure(k, -3.2, 3.4, -0.9, '#e9e1d0', '#5a4634', '#1f1a18')
  figure(k, 0.6, 7.6, 0.1, '#ff6a2b', '#2f3550', '#2a211d', {
    y: 0.02,
    stride: 0.24,
    bag: '#2b2c36',
  })
  figure(k, 1.4, 9.8, Math.PI, '#ffb6e1', '#e9e1d0', '#5a3a26', {
    y: 0.02,
    stride: 0.22,
  })
  figure(k, 7.2, 3, Math.PI / 2, '#2f8f73', '#2a2c3a', '#1f1a18', {
    y: 0.02,
    stride: 0.24,
  })
  figure(k, 17.4, 2.7, Math.PI, '#2b2c36', '#2b2c36', '#1f1a18', {
    bag: '#ffd23f',
  })
  figure(k, 22.6, 3, -2.2, '#a9c8ff', '#4a4038', '#2a211d')
  figure(k, -19.4, 2.3, Math.PI, '#c33d24', '#2f3550', '#1f1a18', {
    stride: 0.04,
  })
  figure(k, -18.5, 2.4, Math.PI + 0.3, '#ffd23f', '#4a5578', '#3a2a20', {
    stride: 0.04,
  })
}

export function buildCorner(k: ModelKit, p: Prints) {
  ground(k, p)
  station(k, p)
  shops(k, p)
  viaduct(k, -62, 74, -19, DECK, [-47, -36, -25, -14, 1.6, 14.4, 27, 39, 51])
  catenary(k, [-42, -22, -2, 18, 38, 58], -19, DECK)
  street(k)

  flats(k, 32.4, -5.4, 11, 11, 4, tile('#d8cfbf'), 21)
  flats(k, 47, -6, 14, 12, 6, tile('#9fb0ae'), 55)
  flats(k, -40, -7, 13, 13, 5, tile('#cdb79b'), 77)
  const [a, b, c] = [
    concrete('#c4bcae'),
    paint('#8b97b4', 0.5),
    tile('#b8a28c'),
  ]
  office(k, -34, -42, 15, 13, 27, a, 1)
  office(k, -15, -46, 13, 13, 36, b, 2)
  office(k, 0, -40, 8, 10, 21, c, 3)
  office(k, 20, -42, 14, 13, 31, a, 4)
  office(k, 37, -46, 15, 14, 41, c, 5)
  office(k, 55, -40, 14, 14, 25, b, 6)
  office(k, -55, -44, 16, 14, 33, c, 7)
  office(k, 12, -72, 22, 12, 46, b, 8)
  tree(k, 13.4, 0.15, -11.5, 5.2, '#6f9f4a', 13)
  tree(k, 2.6, 0.15, -26, 5, '#8db552', 19)
}

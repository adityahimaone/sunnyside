import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

import { melt, type Stage } from '../../machines/model/stage'
import type { PartId } from '../letter'

/**
 * The hard parts, about 0.2 m high and standing on y = 0. Each has the form it
 * has at night, and the one it is found in the next morning.
 */
const C = {
  ink: '#191a2e',
  cream: '#fffaf1',
  tangerine: '#ff6a2b',
  butter: '#ffd23f',
  cobalt: '#3d53d6',
  mint: '#b7e4c7',
  pink: '#ffb6e1',
  sky: '#a9c8ff',
}
type P3 = readonly [number, number, number]

/** One colour for a whole piece, carried in its corners: one draw for all. */
export const painted = (g: THREE.BufferGeometry, color: string) => {
  const flat = g.index ? g.toNonIndexed() : g
  if (flat !== g) g.dispose()
  const c = new THREE.Color(color)
  const n = flat.getAttribute('position').count
  const data = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) data.set([c.r, c.g, c.b], i * 3)
  flat.setAttribute('color', new THREE.BufferAttribute(data, 3))
  return flat
}
const block = (
  w: number,
  h: number,
  d: number,
  [x, y, z]: P3,
  color: string,
  turn: P3 = [0, 0, 0],
  r = 0.012,
) =>
  painted(
    new RoundedBoxGeometry(w, h, d, 3, r)
      .rotateX(turn[0])
      .rotateY(turn[1])
      .rotateZ(turn[2])
      .translate(x, y, z),
    color,
  )
const tube = (
  points: readonly P3[],
  r: number,
  color: string,
  steps: number,
  closed = false,
  sharp = false,
) => {
  const at = points.map((p) => new THREE.Vector3(...p))
  let curve: THREE.Curve<THREE.Vector3>
  if (sharp) {
    const path = new THREE.CurvePath<THREE.Vector3>()
    for (let i = 1; i < at.length; i++)
      path.add(new THREE.LineCurve3(at[i - 1], at[i]))
    curve = path
  } else curve = new THREE.CatmullRomCurve3(at, closed)
  return painted(
    new THREE.TubeGeometry(curve, steps, r, sharp ? 6 : 9, closed),
    color,
  )
}
const helix = (
  turns: number,
  r: number,
  y0: number,
  y1: number,
  bend: (t: number) => number = () => 0,
): P3[] => {
  const steps = Math.round(turns * 14)
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps
    const a = t * turns * Math.PI * 2
    return [
      Math.cos(a) * r + bend(t),
      y0 + (y1 - y0) * t,
      Math.sin(a) * r,
    ] as const
  })
}

/** Where the cube is cracked: on its front, its right side and its top. */
const S = 0.176
const H = S / 2 + 0.0006
const CRACKS: readonly (readonly P3[])[] = [
  [
    [-0.045, S, H],
    [-0.018, S * 0.76, H],
    [-0.046, S * 0.52, H],
    [-0.006, S * 0.34, H],
    [-0.026, 0.002, H],
  ],
  [
    [-0.018, S * 0.76, H],
    [0.034, S * 0.66, H],
    [0.05, S * 0.44, H],
    [H, S * 0.38, H],
  ],
  [
    [H, S * 0.38, H],
    [H, S * 0.5, 0.03],
    [H, S * 0.3, 0.004],
    [H, S * 0.42, -0.05],
  ],
  [
    [-0.045, S + 0.0006, H],
    [-0.012, S + 0.0006, 0.036],
    [-0.034, S + 0.0006, -0.002],
    [0.02, S + 0.0006, -0.05],
  ],
]

const facets = (
  triangles: readonly (readonly [P3, P3, P3])[],
  color: string,
) => {
  const g = new THREE.BufferGeometry()
  g.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(triangles.flat(2), 3),
  )
  g.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute(
      new Array(triangles.length * 6).fill(0),
      2,
    ),
  )
  g.computeVertexNormals()
  return painted(g, color)
}

const SHAPES: Record<PartId, (solved: boolean) => THREE.BufferGeometry[]> = {
  data(solved) {
    if (solved)
      return [
        tube(helix(5, 0.082, 0.016, 0.142), 0.0155, C.tangerine, 190),
        block(0.04, 0.166, 0.012, [0, 0.08, 0.1], C.butter),
        block(0.04, 0.166, 0.012, [0, 0.08, -0.1], C.butter),
        block(0.04, 0.012, 0.212, [0, 0.163, 0], C.butter),
      ]
    // The same cable, after a year in a drawer.
    const knot: P3[] = Array.from({ length: 17 }, (_, i) => {
      const a = i * 2.399
      const y = 1 - (((i * 7) % 17) / 16) * 2
      const r = Math.sqrt(Math.max(0, 1 - y * y))
      const k = 0.082 + ((i * 5) % 7) * 0.0035
      return [Math.cos(a) * r * k, 0.104 + y * 0.084, Math.sin(a) * r * k]
    })
    return [
      tube(knot, 0.0135, C.tangerine, 230, true),
      tube(
        [
          [0.05, 0.09, 0.06],
          [0.1, 0.03, 0.08],
          [0.125, 0.014, 0.03],
        ],
        0.0135,
        C.tangerine,
        14,
      ),
      block(
        0.03,
        0.022,
        0.022,
        [0.13, 0.016, 0.014],
        C.ink,
        [0, 0.9, 0],
        0.005,
      ),
    ]
  },
  system: (solved) =>
    solved
      ? [
          block(0.09, 0.09, 0.18, [-0.045, 0.045, 0], C.cobalt),
          block(0.09, 0.09, 0.18, [0.045, 0.045, 0], C.pink),
          block(0.09, 0.09, 0.18, [-0.045, 0.135, 0], C.butter),
          block(0.09, 0.09, 0.18, [0.045, 0.135, 0], C.mint),
        ]
      : [
          block(0.1, 0.09, 0.1, [-0.058, 0.047, 0.01], C.cobalt, [0, 0.35, 0]),
          block(0.076, 0.07, 0.076, [0.06, 0.037, 0.03], C.pink, [0, -0.5, 0]),
          block(
            0.098,
            0.075,
            0.09,
            [0.004, 0.13, 0.008],
            C.butter,
            [0.12, 0.7, 0.3],
          ),
          block(0.05, 0.05, 0.05, [0.085, 0.026, -0.05], C.mint, [0, 0.4, 0]),
        ],
  motion: (solved) => [
    tube(
      helix(6.5, 0.062, 0.012, 0.205, (t) =>
        solved ? 0 : Math.sin(t * 4.4) * 0.036 + t * t * 0.03,
      ),
      0.0098,
      C.sky,
      210,
    ),
    painted(
      new THREE.CylinderGeometry(0.076, 0.08, 0.014, 32).translate(0, 0.007, 0),
      C.cobalt,
    ),
    painted(
      new THREE.CylinderGeometry(0.07, 0.07, 0.014, 32)
        .rotateZ(solved ? 0 : -0.42)
        .translate(solved ? 0 : -0.006, 0.212, 0),
      C.cobalt,
    ),
  ],
  rescue: (solved) => [
    block(S, S, S, [0, S / 2, 0], C.cream, [0, 0, 0], 0.01),
    ...CRACKS.map((line) =>
      tube(
        line,
        solved ? 0.0056 : 0.0036,
        solved ? '#f2ac1d' : C.ink,
        (line.length - 1) * 2,
        false,
        true,
      ),
    ),
  ],
  hi(solved) {
    if (!solved)
      return [
        block(0.23, 0.15, 0.012, [0, 0.078, 0], C.cream, [0, 0, 0], 0.005),
        tube(
          [
            [-0.11, 0.146, 0.0075],
            [0, 0.07, 0.0075],
            [0.11, 0.146, 0.0075],
          ],
          0.003,
          C.ink,
          4,
          false,
          true,
        ),
        block(0.034, 0.034, 0.004, [0, 0.074, 0.009], C.tangerine),
      ]
    // A paper crane: body, two wings, a neck with a beak, a tail.
    const top: P3 = [0, 0.1, 0]
    return [
      facets(
        [
          [[-0.05, 0.05, 0.03], [0.05, 0.05, 0.03], top],
          [[0.05, 0.05, -0.03], [-0.05, 0.05, -0.03], top],
          [
            [-0.05, 0.05, 0.03],
            [0, 0, 0],
            [0.05, 0.05, 0.03],
          ],
          [
            [0.05, 0.05, -0.03],
            [0, 0, 0],
            [-0.05, 0.05, -0.03],
          ],
          [
            [-0.05, 0.05, 0.03],
            [-0.135, 0.19, 0],
            [-0.03, 0.03, 0],
          ],
          [
            [-0.05, 0.05, -0.03],
            [-0.03, 0.03, 0],
            [-0.135, 0.19, 0],
          ],
          [
            [0.05, 0.05, 0.03],
            [0.03, 0.03, 0],
            [0.12, 0.18, 0],
          ],
          [
            [0.05, 0.05, -0.03],
            [0.12, 0.18, 0],
            [0.03, 0.03, 0],
          ],
        ],
        C.cream,
      ),
      facets(
        [
          [
            [0.03, 0.07, 0.01],
            [-0.03, 0.07, 0.01],
            [0.01, 0.16, 0.15],
          ],
          [
            [-0.03, 0.07, -0.01],
            [0.03, 0.07, -0.01],
            [-0.01, 0.16, -0.15],
          ],
          [
            [0.12, 0.18, 0],
            [0.165, 0.15, 0],
            [0.112, 0.16, 0.006],
          ],
          [
            [0.12, 0.18, 0],
            [0.112, 0.16, -0.006],
            [0.165, 0.15, 0],
          ],
        ],
        C.pink,
      ),
    ]
  },
}

/** Paint for everything here: the enamel of the machines. */
export const enamel = (stage: Stage, roughness = 0.4) =>
  stage.keep(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness,
      side: THREE.DoubleSide,
    }),
  )

export function buildPart(
  stage: Stage,
  paint: THREE.Material,
  id: PartId,
  solved: boolean,
) {
  const mesh = new THREE.Mesh(stage.keep(melt(SHAPES[id](solved))), paint)
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}

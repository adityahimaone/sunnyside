import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {
  mergeGeometries,
  toCreasedNormals,
} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

import { clamp, mix } from '../../obi/maths'
import { QUARTER, TURN } from '../handle'
import { createPile } from './pile'
import { canvas, type Faces } from './print'
import {
  CAPSULE_PARTS,
  CAPSULE_PRINT,
  printCapsuleMachine,
  printSlip,
  type Series,
} from './print-capsule'
import {
  box as anyBox,
  cut,
  drum,
  melt,
  rounded,
  type Rect,
  type Stage,
} from './stage'

/**
 * HIMA CAPSULE, in metres: four gachapon, two by two, on one low metal stand.
 * A unit is 0.27 wide, 0.585 high and 0.36 deep, with its front at z = 0. All
 * four are drawn as one: only handles, doors and capsules move by themselves.
 */
const W = 0.27
const BACK = -0.36
const NECK = 0.302
const CAP = 0.515
const TOP = 0.585
const STAND = 0.2
const DIAL = { x: -0.018, y: 0.2, r: 0.07 }
const OUT = { x0: 0.002, x1: 0.112, y0: 0.026, y1: 0.106 }
/** A real capsule is about 50 mm across. */
const R = 0.0262
const PILE = 36
const REST = new THREE.Vector3(0.057, OUT.y0 + R + 0.002, -0.04)

/** The units, from the top left: across and up from the first one's feet. */
const UNITS = [
  [-0.141, TOP + 0.004],
  [0.141, TOP + 0.004],
  [-0.141, 0],
  [0.141, 0],
] as const
export type CapsuleMachine = {
  /** Drag a handle by an angle. It only goes one way. */
  turnBy: (unit: number, angle: number) => void
  /** Let go: it falls back to the last click. */
  release: (unit: number) => void
  /** Turn it for the reader, to the end. */
  crank: (unit: number) => void
  /** Out of the door, into the hand, and twisted open. */
  take: (opened: () => void) => Promise<Rect>
  hide: () => void
  clear: () => void
  places: () => { handles: Rect[]; doors: Rect[] }
  print: (f: Faces) => void
}

export function buildCapsuleMachine(
  stage: Stage,
  /** Where the first unit's feet are. The stand is below. */
  [ox, oy, oz]: readonly [number, number, number],
  start: {
    series: readonly Series[]
    counts: readonly number[]
    tones: readonly string[]
  },
  on: {
    /** Quarters turned so far in this go, 0 to 4. */
    quarter: (unit: number, n: number) => void
    /** It lies behind the door. This is its colour. */
    dropped: (unit: number, tone: string) => void
  },
): CapsuleMachine {
  const { camera, keep, play, wake, toScreen } = stage
  const scene = new THREE.Group()
  scene.position.set(ox, oy, oz)
  stage.scene.add(scene)
  const glow = new THREE.PointLight('#ffd23f', 0, 0.5, 1.6)
  scene.add(glow)

  /* ── Shapes ── */
  const box = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    r = 0.004,
  ) => anyBox(w, h, d, x, y, z, r, r > 0.006)
  const painted = (g: THREE.BufferGeometry, color: string) => {
    const flat = g.index ? g.toNonIndexed() : g
    const c = new THREE.Color(color)
    const n = flat.getAttribute('position').count
    const data = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) data.set([c.r, c.g, c.b], i * 3)
    flat.setAttribute('color', new THREE.BufferAttribute(data, 3))
    return flat
  }
  const add = (
    parts: THREE.BufferGeometry[],
    material: THREE.Material,
    cast = true,
  ) => {
    const mesh = new THREE.Mesh(keep(melt(parts)), material)
    mesh.castShadow = cast
    mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }
  /** The same shape in all four units. `change` makes one its own. */
  const four = (
    shape: THREE.BufferGeometry,
    change?: (g: THREE.BufferGeometry, unit: number) => void,
  ) => {
    const all = UNITS.map(([x, y], i) => {
      const g = shape.clone()
      change?.(g, i)
      return g.translate(x, y, 0)
    })
    shape.dispose()
    return all
  }
  /** A side view, pulled out to the machine's full width. */
  const across = (side: THREE.Shape, width: number, bevel: number) =>
    toCreasedNormals(
      new THREE.ExtrudeGeometry(side, {
        depth: width - bevel * 2,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelSegments: 4,
        curveSegments: 14,
      })
        .translate(0, 0, -(width - bevel * 2) / 2)
        .rotateY(-Math.PI / 2),
      0.7,
    )
  /* ── The body: cream like the real ones, with the series on top ── */
  const CREAM = '#f3e9d8'
  const INK = '#191a2e'
  const SLATE = '#34385e'
  const matte = keep(
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42 }),
  )
  const front = rounded(
    new THREE.Shape(),
    -W / 2 + 0.008,
    0.008,
    W / 2 - 0.008,
    NECK - 0.008,
    0.014,
  ) as THREE.Shape
  front.holes.push(
    rounded(
      new THREE.Path(),
      OUT.x0 - 0.006,
      OUT.y0 - 0.006,
      OUT.x1 + 0.006,
      OUT.y1 + 0.006,
      0.022,
    ),
  )
  const plate = new THREE.ExtrudeGeometry(front, {
    depth: 0.018,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 4,
    curveSegments: 10,
  }).translate(0, 0, -0.026)
  const deep = -BACK - 0.02
  const mid = BACK + deep / 2
  const body = melt([
    painted(plate, CREAM),
    painted(
      box(0.02, NECK - 0.004, deep, -W / 2 + 0.01, NECK / 2, mid, 0.007),
      CREAM,
    ),
    painted(
      box(0.02, NECK - 0.004, deep, W / 2 - 0.01, NECK / 2, mid, 0.007),
      CREAM,
    ),
    painted(box(W - 0.02, NECK, 0.012, 0, NECK / 2, BACK + 0.006), CREAM),
    // Floor and back of the clear box.
    painted(box(W - 0.012, 0.012, deep, 0, NECK, mid), CREAM),
    painted(
      box(W - 0.016, CAP - NECK, 0.012, 0, (CAP + NECK) / 2, -0.19),
      CREAM,
    ),
    painted(
      box(
        W - 0.016,
        CAP - NECK,
        0.16,
        0,
        (CAP + NECK) / 2,
        BACK + 0.084,
        0.007,
      ),
      CREAM,
    ),
    // The hollow behind the door, and the lip a capsule rests on.
    painted(box(0.13, 0.006, 0.09, 0.057, OUT.y0 - 0.004, -0.06), SLATE),
    painted(box(0.13, 0.1, 0.006, 0.057, 0.066, -0.106), SLATE),
    painted(box(0.006, 0.1, 0.09, -0.008, 0.066, -0.062), SLATE),
    painted(box(0.006, 0.1, 0.09, 0.122, 0.066, -0.062), SLATE),
    painted(box(0.13, 0.006, 0.09, 0.057, 0.116, -0.062), SLATE),
    painted(box(0.134, 0.016, 0.034, 0.057, 0.014, 0.008, 0.0075), CREAM),
    // Slot for the coin, and the plate it is cut in.
    painted(box(0.034, 0.05, 0.008, 0.1, 0.236, 0.003, 0.0035), SLATE),
    painted(box(0.0045, 0.028, 0.004, 0.1, 0.24, 0.0074, 0.001), INK),
    painted(drum(0.0085, 0.01, 0.1, 0.174, 0.004), '#ffd23f'),
    painted(drum(DIAL.r + 0.004, 0.006, DIAL.x, DIAL.y, 0.002), INK),
    // Feet.
    ...[-1, 1].flatMap((x) =>
      [-0.05, BACK + 0.05].map((z) =>
        painted(
          new THREE.CylinderGeometry(0.014, 0.016, 0.012, 16).translate(
            x * 0.1,
            -0.004,
            z,
          ),
          INK,
        ),
      ),
    ),
  ])

  const lid = new THREE.Shape()
  lid.moveTo(BACK + 0.01, CAP + 0.006)
  lid.lineTo(0.008, CAP + 0.006)
  lid.lineTo(0.008, CAP + 0.034)
  lid.quadraticCurveTo(0.006, TOP - 0.006, -0.07, TOP - 0.006)
  lid.lineTo(BACK + 0.01, TOP - 0.006)
  lid.closePath()
  // The top and the collar are in the colour of the series.
  const accent = melt([
    across(lid, W + 0.008, 0.006),
    box(W + 0.006, 0.014, 0.05, 0, NECK + 0.002, -0.014, 0.006),
    box(W + 0.006, 0.014, 0.33, 0, NECK + 0.002, -0.19, 0.006),
  ])
  add(
    [
      ...four(body),
      ...four(accent, (g, i) => void painted(g, start.series[i].color)),
    ],
    matte,
  )

  /* ── Metal: the stand, the lock, two screws ── */
  const steel = keep(
    new THREE.MeshStandardMaterial({
      color: '#c4cae6',
      roughness: 0.3,
      metalness: 0.7,
    }),
  )
  const rod = (x: number, z: number) =>
    new THREE.CylinderGeometry(0.009, 0.009, STAND - 0.03, 14).translate(
      x,
      -STAND / 2,
      z,
    )
  const [sx, sz0, sz1] = [W + 0.008, -0.02, BACK + 0.02]
  add(
    [
      ...[-sx, sx].flatMap((x) => [rod(x, sz0), rod(x, sz1)]),
      ...[-sx, sx].flatMap((x) =>
        [-0.018, -0.13].map((y) =>
          box(0.014, 0.014, sz0 - sz1, x, y, (sz0 + sz1) / 2),
        ),
      ),
      ...[sz0, sz1].map((z) => box(sx * 2, 0.014, 0.014, 0, -0.018, z)),
      box(sx * 2, 0.012, 0.012, 0, -0.13, sz1),
      box(sx * 2, 0.012, 0.012, 0, -0.13, sz0),
      ...[
        drum(0.009, 0.008, -0.108, 0.036, 0.003),
        drum(0.0036, 0.004, -0.118, 0.288, 0.0015, 0.0036, 14),
        drum(0.0036, 0.004, 0.118, 0.288, 0.0015, 0.0036, 14),
      ].flatMap((g) => four(g)),
    ],
    steel,
  )
  add(
    [-sx, sx].flatMap((x) =>
      [sz0, sz1].map((z) =>
        new THREE.CylinderGeometry(0.018, 0.018, 0.014, 20)
          .rotateZ(Math.PI / 2)
          .translate(x, -STAND + 0.018, z),
      ),
    ),
    keep(new THREE.MeshStandardMaterial({ color: INK, roughness: 0.7 })),
  )

  /* ── Print ── */
  const [PW, PH] = CAPSULE_PRINT
  const sheet = canvas(PW * 2, PH * 2)
  const print = keep(new THREE.CanvasTexture(sheet))
  print.colorSpace = THREE.SRGBColorSpace
  print.anisotropy = 8
  const decal = (
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    part: readonly [number, number, number, number],
  ) => cut(w, h, x, y, z, part, [PW * 2, PH * 2])
  const P = CAPSULE_PARTS
  const paper = keep(
    new THREE.MeshStandardMaterial({
      map: print,
      roughness: 0.85,
      envMapIntensity: 0.5,
      transparent: true,
      alphaTest: 0.02,
      emissive: '#fff',
      emissiveMap: print,
      emissiveIntensity: 0.14,
    }),
  )
  add(
    [
      decal(0.222, 0.026, 0, CAP + 0.021, 0.0148, P.cap),
      decal(0.232, 0.0906, 0, CAP - 0.05, 0.001, P.card),
      decal(DIAL.r * 2, DIAL.r * 2, DIAL.x, DIAL.y, 0.0056, P.dial),
      decal(0.04, 0.0267, 0.1, 0.2, 0.0006, P.price),
      decal(0.066, 0.066, 0, 0, 0, P.turn)
        .rotateZ(0.2)
        .translate(-0.078, 0.082, 0.0006),
      decal(0.052, 0.016, 0.057, 0.121, 0.0006, P.outlet),
    ].flatMap((g) =>
      // Each unit reads its own quarter of the sheet.
      four(g, (shape, unit) => {
        const uv = shape.getAttribute('uv') as THREE.BufferAttribute
        for (let n = 0; n < uv.count; n++)
          uv.setXY(
            n,
            uv.getX(n) + (unit % 2) / 2,
            uv.getY(n) - Math.floor(unit / 2) / 2,
          )
      }),
    ),
    paper,
    false,
  )

  /* ── The handle: a thick disc with a bar to grip ── */
  const spike = (a: number) =>
    box(0.007, 0.012, 0.016, 0, 0.0445, 0.018, 0.002).rotateZ(a)
  const knob = melt([
    painted(drum(0.0455, 0.02, 0, 0, 0.016, 0.0435, 56), CREAM),
    ...Array.from({ length: 20 }, (_, i) =>
      painted(spike((i / 20) * Math.PI * 2), CREAM),
    ),
    painted(drum(0.034, 0.006, 0, 0, 0.0275, 0.032, 48), CREAM),
    painted(box(0.024, 0.082, 0.034, 0, 0, 0.038, 0.0095), '#ff6a2b'),
    painted(box(0.005, 0.022, 0.003, 0, 0.024, 0.0555, 0.001), INK),
  ])
  const handles = keep(new THREE.InstancedMesh(keep(knob), matte, 4))
  handles.castShadow = handles.receiveShadow = true
  handles.frustumCulled = false
  scene.add(handles)

  /* ── Capsules: a coloured half, a cream half and a lip between them ── */
  const half = (up: boolean, wide: number, high: number, hollow = false) => {
    const s = up ? 1 : -1
    const dome = new THREE.SphereGeometry(
      R,
      wide,
      high,
      0,
      Math.PI * 2,
      up ? 0 : Math.PI / 2,
      Math.PI / 2,
    )
    const lip = new THREE.CylinderGeometry(
      R * 1.035,
      R * 1.035,
      R * 0.09,
      wide,
      1,
      true,
    ).translate(0, s * R * 0.05, 0)
    // The one you open has a thickness: a flat edge round a hollow.
    const edge = new THREE.RingGeometry(R * 0.93, R * 1.035, wide).rotateX(
      up ? Math.PI / 2 : -Math.PI / 2,
    )
    const parts = hollow ? [dome, lip, edge] : [dome, lip]
    const g = mergeGeometries(parts.map((p) => p.toNonIndexed()))!
    for (const p of [dome, lip, edge]) p.dispose()
    return keep(g)
  }
  const units = UNITS.map(([x, y], unit) => {
    const pile = createPile(
      PILE,
      R,
      {
        x0: -W / 2 + 0.012,
        x1: W / 2 - 0.012,
        y0: NECK + 0.008,
        y1: CAP,
        z0: -0.182,
        z1: -0.004,
      },
      77 + unit * 1311,
    )
    pile.settle()
    return {
      x,
      y,
      pile,
      /** What the handle wants, and where it is. */
      wanted: 0,
      turned: 0,
      quarters: 0,
      auto: false,
      dirty: true,
    }
  })
  const shell = () =>
    keep(
      new THREE.MeshPhysicalMaterial({
        roughness: 0.3,
        clearcoat: 0.6,
        clearcoatRoughness: 0.15,
        envMapIntensity: 0.9,
      }),
    )
  const lows = keep(
    new THREE.InstancedMesh(half(false, 14, 4), shell(), PILE * 4),
  )
  const tops = keep(
    new THREE.InstancedMesh(half(true, 14, 4), shell(), PILE * 4),
  )
  lows.frustumCulled = tops.frustumCulled = false
  scene.add(lows, tops)
  const toneAt = (unit: number, i: number) =>
    start.tones[(i * 5 + 2 + unit) % start.tones.length]

  // The one that comes out, round enough to be held up close.
  const loose = new THREE.Group()
  const lowMat = shell()
  const topMat = shell()
  topMat.color.set(CREAM)
  lowMat.side = topMat.side = THREE.DoubleSide
  const low = new THREE.Mesh(half(false, 48, 14, true), lowMat)
  const top = new THREE.Mesh(half(true, 48, 14, true), topMat)
  low.castShadow = top.castShadow = true
  const slipArt = canvas(384, 256)
  const slipMap = keep(new THREE.CanvasTexture(slipArt))
  slipMap.colorSpace = THREE.SRGBColorSpace
  slipMap.anisotropy = 8
  const slip = new THREE.Mesh(
    keep(new THREE.BoxGeometry(0.036, 0.024, 0.002)),
    keep(
      new THREE.MeshStandardMaterial({
        map: slipMap,
        roughness: 0.9,
        emissive: '#fff',
        emissiveMap: slipMap,
        emissiveIntensity: 0.25,
      }),
    ),
  )
  slip.visible = false
  loose.add(low, top, slip)
  loose.visible = false
  scene.add(loose)

  /* ── The sun is the coin ── */
  const coin = new THREE.Mesh(
    keep(new THREE.CylinderGeometry(0.0125, 0.0125, 0.0025, 36)),
    keep(
      new THREE.MeshStandardMaterial({
        color: '#ffd23f',
        roughness: 0.3,
        metalness: 0.35,
      }),
    ),
  )
  coin.visible = false
  scene.add(coin)

  /* ── Clear parts ── */
  const pane = new THREE.Shape()
  pane.moveTo(-0.17, NECK + 0.01)
  pane.lineTo(0.002, NECK + 0.01)
  pane.quadraticCurveTo(0.018, (NECK + CAP) / 2, 0.002, CAP)
  pane.lineTo(-0.17, CAP)
  pane.closePath()
  const clear = keep(
    new THREE.MeshPhysicalMaterial({
      color: '#dfe6ff',
      roughness: 0.06,
      transparent: true,
      opacity: 0.13,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: 2.2,
      depthWrite: false,
    }),
  )
  // Clear plastic is clearest face on and shows at its edges.
  clear.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      `#include <normal_fragment_maps>
      float side = 1.0 - abs(dot(normalize(vViewPosition), normal));
      diffuseColor.a = mix(0.07, 0.62, pow(side, 2.2));`,
    )
  }
  const globe = add(four(across(pane, W - 0.002, 0.006)), clear, false)
  globe.receiveShadow = false
  globe.renderOrder = 3
  const streak = new THREE.Shape()
  streak.moveTo(-0.112, NECK + 0.02)
  streak.lineTo(-0.098, NECK + 0.02)
  streak.lineTo(-0.082, CAP - 0.012)
  streak.lineTo(-0.112, CAP - 0.012)
  const gleam = add(
    four(new THREE.ShapeGeometry(streak).translate(0, 0, 0.0185)),
    keep(
      new THREE.MeshBasicMaterial({
        color: '#fff',
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
      }),
    ),
    false,
  )
  gleam.renderOrder = 4
  const doors = keep(
    new THREE.InstancedMesh(
      keep(
        new RoundedBoxGeometry(
          OUT.x1 - OUT.x0 + 0.006,
          OUT.y1 - OUT.y0 + 0.006,
          0.003,
          2,
          0.0014,
        ).translate(0, -(OUT.y1 - OUT.y0 + 0.006) / 2, 0),
      ),
      keep(
        new THREE.MeshPhysicalMaterial({
          color: '#a9c8ff',
          roughness: 0.08,
          transparent: true,
          opacity: 0.24,
          clearcoat: 1,
          depthWrite: false,
        }),
      ),
      4,
    ),
  )
  doors.renderOrder = 5
  doors.frustumCulled = false
  scene.add(doors)

  /* ── State ── */
  /** The one that is out, if any. */
  let out: { unit: number; i: number } | null = null
  /** How far its door is pushed. */
  let ajar = 0
  let doorsDirty = true
  let type: Faces | null = null

  const v = new THREE.Vector3()
  const q = new THREE.Quaternion()
  const m = new THREE.Matrix4()
  const one = new THREE.Vector3(1, 1, 1)
  const none = new THREE.Vector3(0, 0, 0)
  const tint = new THREE.Color()
  const creamy = new THREE.Color(CREAM)
  const axis = new THREE.Vector3(0, 0, 1)
  const hinge = new THREE.Vector3(1, 0, 0)
  const place = (unit: number) => {
    const { pile, x, y } = units[unit]
    for (let i = 0; i < PILE; i++) {
      v.fromArray(pile.at, i * 3)
      q.fromArray(pile.turn, i * 4)
      // Darker deep in the pile, where less light gets in.
      const shade =
        mix(0.62, 1, clamp((v.z + 0.16) / 0.13)) *
        mix(0.86, 1, clamp((v.y - NECK) / 0.12))
      v.x += x
      v.y += y
      m.compose(v, q, pile.gone[i] ? none : one)
      const n = unit * PILE + i
      lows.setMatrixAt(n, m)
      tops.setMatrixAt(n, m)
      lows.setColorAt(n, tint.set(toneAt(unit, i)).multiplyScalar(shade))
      tops.setColorAt(n, tint.copy(creamy).multiplyScalar(shade))
    }
    for (const mesh of [lows, tops]) {
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
  }
  const hang = () => {
    units.forEach((unit, i) => {
      m.compose(
        v.set(unit.x + 0.057, unit.y + OUT.y1 + 0.003, -0.004),
        q.setFromAxisAngle(hinge, out?.unit === i ? ajar : 0),
        one,
      )
      doors.setMatrixAt(i, m)
    })
    doors.instanceMatrix.needsUpdate = true
  }

  const pay = ({ x, y }: { x: number; y: number }) => {
    coin.visible = true
    void play(240, (t) => {
      coin.position.set(
        x + mix(0.2, 0.1, t),
        y + mix(0.33, 0.24, t * t),
        mix(0.12, 0.012, t),
      )
      coin.rotation.set(0, mix(1.4, 0, t), Math.PI / 2)
      coin.scale.setScalar(t > 0.88 ? 1 - (t - 0.88) * 8 : 1)
      if (t === 1) coin.visible = false
    })
  }

  /** One full turn done: the lowest capsule goes down the chute. */
  const drop = async (unit: number) => {
    const { pile, x, y } = units[unit]
    const base = new THREE.Vector3(x, y, 0)
    const i = pile.lowest(0.05, -0.05)
    out = { unit, i }
    const tone = toneAt(unit, i)
    if (type) {
      printSlip(slipArt.getContext('2d')!, start.series[unit], type)
      slipMap.needsUpdate = true
    }
    const from = new THREE.Vector3().fromArray(pile.at, i * 3).add(base)
    const spin = new THREE.Quaternion().fromArray(pile.turn, i * 4)
    pile.remove(i)
    lowMat.color.set(tone)
    low.position.set(0, 0, 0)
    top.position.set(0, 0, 0)
    top.rotation.set(0, 0, 0)
    slip.visible = false
    loose.scale.setScalar(1)
    loose.quaternion.copy(spin)
    loose.position.copy(from)
    loose.visible = true
    glow.position.set(x + 0.057, y + 0.09, 0.05)
    stage.ask({
      x: ox + x + 0.01,
      y: oy + y + 0.15,
      z: oz - 0.04,
      w: 0.31,
      h: 0.46,
      yaw: 0.1,
      pitch: 0.18,
      sx: 0,
      sy: 0,
    })
    const mouth = new THREE.Vector3(0.036, 0.1, -0.078).add(base)
    const rest = REST.clone().add(base)
    await play(210, (t) => loose.position.lerpVectors(from, mouth, t * t))
    // Out of the chute, along the tray, against the door.
    const flat = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(0.3, 0, 0.3),
    )
    await play(260, (t) => {
      loose.position.set(
        mix(mouth.x, rest.x + 0.02, t),
        mix(mouth.y, rest.y, Math.min(1, t * t * 1.7)),
        mix(mouth.z, rest.z, t),
      )
      loose.quaternion.slerpQuaternions(spin, flat, t)
    })
    on.dropped(unit, tone)
    const rock = new THREE.Quaternion()
    await play(620, (t) => {
      const swing = Math.cos(t * Math.PI * 3.5) * (1 - t) ** 1.6
      loose.position.x = rest.x + 0.02 * swing
      loose.position.y =
        rest.y + Math.abs(Math.sin(Math.min(1, t * 3) * Math.PI)) * 0.006
      loose.quaternion
        .copy(flat)
        .premultiply(rock.setFromAxisAngle(axis, 0.76 * (1 - swing)))
      ajar = Math.sin(clamp(t * 3) * Math.PI) * -0.1
      doorsDirty = true
      glow.intensity = t * 0.03
    })
  }

  /** The handle follows the hand, stiffly, and clicks at every quarter. */
  const crankOn = (unit: number, dt: number) => {
    const u = units[unit]
    if (u.auto) u.wanted = Math.min(TURN, u.wanted + dt * 7.2)
    const before = u.turned
    u.turned = mix(u.turned, u.wanted, 1 - Math.exp(-dt * (u.auto ? 26 : 20)))
    if (u.wanted >= TURN && TURN - u.turned < 0.02) u.turned = TURN
    const by = u.turned - before
    if (by > 0.0004) u.pile.stir(by)
    const now = Math.floor(u.turned / QUARTER + 0.0001)
    if (now > u.quarters) {
      u.quarters = now
      u.pile.knock(now === 4 ? 1.5 : 1)
      on.quarter(unit, now)
      if (now >= 4) {
        u.auto = false
        void drop(unit)
      }
    }
    return Math.abs(u.wanted - u.turned) > 0.002 || u.auto
  }
  const grip = (unit: number) => {
    const { x, y, turned } = units[unit]
    // It sticks a little just before each click.
    const part = (turned / QUARTER) % 1
    const angle =
      turned - Math.sin(part * Math.PI * 2) * (turned < TURN ? 0.1 : 0)
    m.compose(
      v.set(x + DIAL.x, y + DIAL.y, 0),
      q.setFromAxisAngle(axis, -angle),
      one,
    )
    handles.setMatrixAt(unit, m)
    handles.instanceMatrix.needsUpdate = true
  }

  stage.each((dt) => {
    let busy = false
    units.forEach((u, i) => {
      let moved = u.dirty
      if (!out && crankOn(i, dt)) moved = true
      if (moved) grip(i)
      const rolling = u.pile.step(dt)
      if (rolling || u.dirty) place(i)
      u.dirty = false
      if (moved || rolling) busy = true
    })
    if (doorsDirty) hang()
    doorsDirty = false
    return busy
  })

  const free = (unit: number) => !out && !units[unit].auto

  return {
    turnBy(unit, angle) {
      const u = units[unit]
      if (!free(unit)) return
      if (u.wanted === 0 && angle > 0) pay(u)
      // No going back past the last click.
      u.wanted = clamp(u.wanted + angle, u.quarters * QUARTER, TURN)
      wake()
    },
    release(unit) {
      const u = units[unit]
      if (!free(unit)) return
      const next = Math.round(u.wanted / QUARTER)
      u.wanted = Math.max(u.quarters, next) * QUARTER
      wake()
    },
    crank(unit) {
      const u = units[unit]
      if (!free(unit)) return
      if (u.wanted === 0) pay(u)
      u.auto = true
      wake()
    },
    async take(opened) {
      const from = loose.position.clone()
      const spin = loose.quaternion.clone()
      stage.ask(null)
      void play(420, (t) => {
        ajar = -Math.sin(Math.min(1, t * 1.15) * Math.PI) * 1.3
        doorsDirty = true
        glow.intensity = 0.03 * (1 - t)
      })
      const to = new THREE.Vector3()
      const held = new THREE.Quaternion()
      const lean = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(0.22, 0, -0.16),
      )
      const hold = () => {
        to.set(0, 0, -stage.reach(R * 2, 0.42))
          .applyQuaternion(camera.quaternion)
          .add(camera.position)
          .sub(scene.position)
        held.copy(camera.quaternion).multiply(lean)
      }
      await play(560, (t) => {
        const k = t * t * (3 - 2 * t)
        hold()
        loose.position.lerpVectors(from, to, k)
        loose.position.z += Math.sin(k * Math.PI) * 0.07
        loose.quaternion.slerpQuaternions(spin, held, k)
      })
      // A twist, a crack, and the halves come apart round the paper.
      await play(230, (t) => {
        hold()
        loose.position.copy(to)
        loose.quaternion.copy(held)
        top.rotation.y = t * t * 1.5
        low.rotation.y = -t * t * 0.5
      })
      opened()
      slip.visible = true
      await play(330, (t) => {
        hold()
        loose.position.copy(to)
        loose.quaternion.copy(held)
        const k = 1 - (1 - t) ** 3
        top.position.set(k * 0.012, k * R * 1.25, 0)
        low.position.set(-k * 0.008, -k * R * 1.15, 0)
        top.rotation.z = -k * 0.5
        low.rotation.z = k * 0.16
        slip.position.z = k * R * 0.6
        slip.scale.setScalar(mix(0.5, 1.25, k))
        slip.quaternion.copy(lean).invert()
      })
      slip.updateWorldMatrix(true, false)
      const corner = (a: number, b: number) => {
        const p = new THREE.Vector3(a * 0.018, b * 0.012, 0.001).applyMatrix4(
          slip.matrixWorld,
        )
        return toScreen(p.x, p.y, p.z)
      }
      const [l, t] = corner(-1, 1)
      const [r, b] = corner(1, -1)
      return { x: l, y: t, w: r - l, h: b - t }
    },
    hide() {
      loose.visible = false
      stage.refresh()
    },
    clear() {
      if (!out) return
      const u = units[out.unit]
      u.pile.refill(out.i)
      u.wanted = u.turned = u.quarters = 0
      u.dirty = true
      out = null
      loose.visible = false
      low.rotation.set(0, 0, 0)
      glow.intensity = 0
      stage.ask(null)
      stage.refresh()
    },
    places: () => ({
      handles: units.map(({ x, y }) =>
        stage.rect(
          ox + x + DIAL.x,
          oy + y + DIAL.y,
          oz + 0.02,
          DIAL.r * 2,
          DIAL.r * 2,
        ),
      ),
      doors: units.map(({ x, y }) =>
        stage.rect(
          ox + x + 0.057,
          oy + y + (OUT.y0 + OUT.y1) / 2,
          oz,
          OUT.x1 - OUT.x0 + 0.02,
          OUT.y1 - OUT.y0 + 0.02,
        ),
      ),
    }),
    print(f) {
      type = f
      const c = sheet.getContext('2d')!
      start.series.forEach((series, i) => {
        c.save()
        c.translate((i % 2) * PW, Math.floor(i / 2) * PH)
        printCapsuleMachine(c, series, start.counts[i], f)
        c.restore()
      })
      print.needsUpdate = true
      printSlip(slipArt.getContext('2d')!, start.series[0], f)
      slipMap.needsUpdate = true
      stage.prepare(slipMap)
      wake()
    },
  }
}

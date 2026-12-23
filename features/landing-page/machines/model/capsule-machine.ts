import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {
  mergeGeometries,
  toCreasedNormals,
} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

import { clamp, mix } from '../../obi/maths'
import { QUARTER, TURN } from '../handle'
import type { Rect } from './disc-machine'
import { createPile } from './pile'
import { canvas, faces, type Faces } from './print'
import {
  CAPSULE_PARTS,
  CAPSULE_PRINT,
  printCapsuleMachine,
  printSlip,
  type Series,
} from './print-capsule'

/**
 * HIMA CAPSULE, in metres: one gachapon unit, 0.27 wide, 0.585 high and 0.36
 * deep. Its front is at z = 0 and its base at y = 0, on a low metal stand.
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
const PILE = 44
const REST = new THREE.Vector3(0.057, OUT.y0 + R + 0.002, -0.04)

export type CapsuleShot = 'whole' | 'near' | 'outlet'
export type CapsuleMachine = {
  /** Drag the handle by an angle. It only goes one way. */
  turnBy: (angle: number) => void
  /** Let go: it falls back to the last click. */
  release: () => void
  /** Turn it for the reader, to the end. */
  crank: () => void
  /** Out of the door, into the hand, and twisted open. */
  take: (opened: () => void) => Promise<Rect>
  hide: () => void
  clear: () => void
  show: (series: Series, count: number) => void
  look: (shot: CapsuleShot) => void
  setLive: (live: boolean) => void
  dispose: () => void
}

const SHOTS: Record<
  CapsuleShot,
  {
    at: [number, number, number]
    w: number
    h: number
    yaw: number
    pitch: number
  }
> = {
  whole: { at: [0, 0.196, -0.14], w: 0.46, h: 0.96, yaw: 0.42, pitch: 0.12 },
  near: { at: [0, 0.3, -0.06], w: 0.33, h: 0.67, yaw: 0.2, pitch: 0.1 },
  outlet: { at: [0.01, 0.15, -0.04], w: 0.31, h: 0.42, yaw: 0.1, pitch: 0.2 },
}

export function mountCapsuleMachine(
  host: HTMLElement,
  start: { series: Series; count: number; tones: readonly string[] },
  on: {
    ready: () => void
    lost: () => void
    layout: (handle: Rect, door: Rect) => void
    /** Quarters turned so far in this go, 0 to 4. */
    quarter: (n: number) => void
    /** It lies behind the door. This is its colour. */
    dropped: (tone: string) => void
  },
): CapsuleMachine | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
  } catch {
    return null
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.toneMapping = THREE.NoToneMapping
  host.replaceChildren(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(26, 1, 0.05, 20)
  const rubbish: { dispose: () => void }[] = []
  const keep = <T extends { dispose: () => void }>(thing: T) => {
    rubbish.push(thing)
    return thing
  }

  /* ── The same studio light as HIMA DISC ── */
  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = keep(pmrem.fromScene(new RoomEnvironment(), 0.05))
  pmrem.dispose()
  scene.environment = room.texture
  scene.environmentIntensity = 0.42
  const key = new THREE.DirectionalLight('#fff8ee', 1.45)
  key.position.set(-1.1, 1.9, 1.8)
  key.target.position.set(0, 0.2, -0.1)
  key.castShadow = true
  key.shadow.mapSize.setScalar(1024)
  key.shadow.radius = 4
  key.shadow.normalBias = 0.004
  Object.assign(key.shadow.camera, {
    left: -0.62,
    right: 0.62,
    top: 0.62,
    bottom: -0.62,
    near: 0.5,
    far: 5,
  })
  const glow = new THREE.PointLight('#ffd23f', 0, 0.5, 1.6)
  glow.position.set(0.057, 0.09, 0.05)
  scene.add(key, key.target, glow)

  /* ── Shapes ── */
  const box = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    r = 0.004,
  ) =>
    new RoundedBoxGeometry(
      w,
      h,
      d,
      r > 0.006 ? 3 : 1,
      Math.min(r, w / 2.1, h / 2.1, d / 2.1),
    ).translate(x, y, z)
  const drum = (
    r: number,
    d: number,
    x: number,
    y: number,
    z: number,
    r2 = r,
    sides = 40,
  ) =>
    new THREE.CylinderGeometry(r2, r, d, sides)
      .rotateX(Math.PI / 2)
      .translate(x, y, z)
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
    into: THREE.Object3D = scene,
  ) => {
    const plain = parts.map((g) => (g.index ? g.toNonIndexed() : g))
    const mesh = new THREE.Mesh(keep(mergeGeometries(plain)!), material)
    for (const g of [...parts, ...plain]) g.dispose()
    mesh.castShadow = cast
    mesh.receiveShadow = true
    into.add(mesh)
    return mesh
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
  const rounded = (
    path: THREE.Path,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    r: number,
  ) => {
    path.moveTo(x0 + r, y0)
    path.lineTo(x1 - r, y0)
    path.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false)
    path.lineTo(x1, y1 - r)
    path.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false)
    path.lineTo(x0 + r, y1)
    path.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false)
    path.lineTo(x0, y0 + r)
    path.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false)
    return path
  }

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
  add(
    [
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
    ],
    matte,
  )

  const lid = new THREE.Shape()
  lid.moveTo(BACK + 0.01, CAP + 0.006)
  lid.lineTo(0.008, CAP + 0.006)
  lid.lineTo(0.008, CAP + 0.034)
  lid.quadraticCurveTo(0.006, TOP - 0.006, -0.07, TOP - 0.006)
  lid.lineTo(BACK + 0.01, TOP - 0.006)
  lid.closePath()
  const accent = keep(
    new THREE.MeshStandardMaterial({
      color: start.series.color,
      roughness: 0.38,
    }),
  )
  add(
    [
      across(lid, W + 0.008, 0.006),
      box(W + 0.006, 0.014, 0.05, 0, NECK + 0.002, -0.014, 0.006),
      box(W + 0.006, 0.014, 0.33, 0, NECK + 0.002, -0.19, 0.006),
    ],
    accent,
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
  const [sx, sz0, sz1] = [W / 2 - 0.016, -0.02, BACK + 0.02]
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
      drum(0.009, 0.008, -0.108, 0.036, 0.003),
      drum(0.0036, 0.004, -0.118, 0.288, 0.0015, 0.0036, 14),
      drum(0.0036, 0.004, 0.118, 0.288, 0.0015, 0.0036, 14),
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
  const sheet = canvas(...CAPSULE_PRINT)
  const print = keep(new THREE.CanvasTexture(sheet))
  print.colorSpace = THREE.SRGBColorSpace
  print.anisotropy = 8
  const decal = (
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    [bx, by, bw, bh]: readonly [number, number, number, number],
  ) => {
    const g = new THREE.PlaneGeometry(w, h).translate(x, y, z)
    const uv = g.getAttribute('uv') as THREE.BufferAttribute
    for (let i = 0; i < 4; i++)
      uv.setXY(
        i,
        (bx + uv.getX(i) * bw) / CAPSULE_PRINT[0],
        1 - (by + (1 - uv.getY(i)) * bh) / CAPSULE_PRINT[1],
      )
    return g
  }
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
    ],
    paper,
    false,
  )

  /* ── The handle: a thick disc with a bar to grip ── */
  const handle = new THREE.Group()
  handle.position.set(DIAL.x, DIAL.y, 0)
  scene.add(handle)
  const spike = (a: number) =>
    box(0.007, 0.012, 0.016, 0, 0.0445, 0.018, 0.002).rotateZ(a)
  add(
    [
      painted(drum(0.0455, 0.02, 0, 0, 0.016, 0.0435, 56), CREAM),
      ...Array.from({ length: 20 }, (_, i) =>
        painted(spike((i / 20) * Math.PI * 2), CREAM),
      ),
      painted(drum(0.034, 0.006, 0, 0, 0.0275, 0.032, 48), CREAM),
      painted(box(0.024, 0.082, 0.034, 0, 0, 0.038, 0.0095), '#ff6a2b'),
      painted(box(0.005, 0.022, 0.003, 0, 0.024, 0.0555, 0.001), INK),
    ],
    matte,
    true,
    handle,
  )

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
  const pile = createPile(PILE, R, {
    x0: -W / 2 + 0.012,
    x1: W / 2 - 0.012,
    y0: NECK + 0.008,
    y1: CAP,
    z0: -0.182,
    z1: -0.004,
  })
  pile.settle()
  const shell = () =>
    keep(
      new THREE.MeshPhysicalMaterial({
        roughness: 0.3,
        clearcoat: 0.6,
        clearcoatRoughness: 0.15,
        envMapIntensity: 0.9,
      }),
    )
  const lows = new THREE.InstancedMesh(half(false, 16, 5), shell(), PILE)
  const tops = new THREE.InstancedMesh(half(true, 16, 5), shell(), PILE)
  lows.frustumCulled = tops.frustumCulled = false
  scene.add(lows, tops)
  const toneAt = (i: number) => start.tones[(i * 5 + 2) % start.tones.length]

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
  const globe = add([across(pane, W - 0.002, 0.006)], clear, false)
  globe.receiveShadow = false
  globe.renderOrder = 3
  const streak = new THREE.Shape()
  streak.moveTo(-0.112, NECK + 0.02)
  streak.lineTo(-0.098, NECK + 0.02)
  streak.lineTo(-0.082, CAP - 0.012)
  streak.lineTo(-0.112, CAP - 0.012)
  const gleam = add(
    [new THREE.ShapeGeometry(streak).translate(0, 0, 0.0185)],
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
  const door = new THREE.Mesh(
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
  )
  door.position.set(0.057, OUT.y1 + 0.003, -0.004)
  door.renderOrder = 5
  scene.add(door)

  const floor = new THREE.Mesh(
    keep(
      new THREE.PlaneGeometry(3, 2).rotateX(-Math.PI / 2).translate(0, 0, 0),
    ),
    keep(new THREE.ShadowMaterial({ color: '#0c1036', opacity: 0.42 })),
  )
  floor.position.y = -STAND
  floor.receiveShadow = true
  scene.add(floor)

  /* ── State ── */
  type Tween = {
    from: number
    ms: number
    step: (t: number) => void
    done: () => void
  }
  const tweens = new Set<Tween>()
  const play = (ms: number, step: (t: number) => void, wait = 0) =>
    new Promise<void>((done) => {
      tweens.add({ from: performance.now() + wait, ms, step, done })
      wake()
    })
  let type: Faces | null = null
  let { series, count } = start
  let base: CapsuleShot = 'whole'
  let shot: CapsuleShot = 'whole'
  let ready = false
  let live = true
  let gone = false
  let raf = 0
  let last = 0
  let dragX = 0
  let dragY = 0
  let first = true
  let restless = false
  /** What the handle wants, and where it is. */
  let wanted = 0
  let turned = 0
  let quarters = 0
  let auto = false
  let out = -1
  const eye = { x: 0, y: 0, z: 0, w: 1, h: 1, yaw: 0, pitch: 0 }

  const v = new THREE.Vector3()
  const q = new THREE.Quaternion()
  const m = new THREE.Matrix4()
  const one = new THREE.Vector3(1, 1, 1)
  const none = new THREE.Vector3(0, 0, 0)
  const tint = new THREE.Color()
  const creamy = new THREE.Color(CREAM)
  const place = () => {
    for (let i = 0; i < PILE; i++) {
      v.fromArray(pile.at, i * 3)
      q.fromArray(pile.turn, i * 4)
      // Darker deep in the pile, where less light gets in.
      const shade =
        mix(0.62, 1, clamp((v.z + 0.16) / 0.13)) *
        mix(0.86, 1, clamp((v.y - NECK) / 0.12))
      m.compose(v, q, pile.gone[i] ? none : one)
      lows.setMatrixAt(i, m)
      tops.setMatrixAt(i, m)
      lows.setColorAt(i, tint.set(toneAt(i)).multiplyScalar(shade))
      tops.setColorAt(i, tint.copy(creamy).multiplyScalar(shade))
    }
    for (const mesh of [lows, tops]) {
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
  }
  place()

  const toScreen = (x: number, y: number, z: number) => {
    v.set(x, y, z).project(camera)
    return [
      ((v.x + 1) / 2) * host.clientWidth,
      ((1 - v.y) / 2) * host.clientHeight,
    ] as const
  }
  const rect = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
  ): Rect => {
    const points = [-1, 1].flatMap((a) =>
      [-1, 1].map((b) => toScreen(x + (a * w) / 2, y + (b * h) / 2, z)),
    )
    const xs = points.map((p) => p[0])
    const ys = points.map((p) => p[1])
    const [l, t] = [Math.min(...xs), Math.min(...ys)]
    return { x: l, y: t, w: Math.max(...xs) - l, h: Math.max(...ys) - t }
  }

  const frame = (dt: number) => {
    const s = SHOTS[shot]
    const pull = first ? 1 : 1 - Math.exp(-dt * 5.2)
    const to = {
      x: s.at[0],
      y: s.at[1],
      z: s.at[2],
      // On a tall screen, room above for the word on the wall.
      w: s.w * (camera.aspect < 0.8 && shot === 'whole' ? 1.2 : 1),
      h: s.h,
      yaw: s.yaw + dragX * 0.16,
      pitch: s.pitch + dragY * 0.05,
    }
    let far = 0
    for (const k of Object.keys(eye) as (keyof typeof eye)[]) {
      far += Math.abs(to[k] - eye[k])
      eye[k] = mix(eye[k], to[k], pull)
    }
    const tan = Math.tan((camera.fov * Math.PI) / 360)
    const d = Math.max(eye.h / 2 / tan, eye.w / 2 / tan / camera.aspect)
    camera.position.set(
      eye.x + Math.sin(eye.yaw) * Math.cos(eye.pitch) * d,
      eye.y + Math.sin(eye.pitch) * d,
      eye.z + Math.cos(eye.yaw) * Math.cos(eye.pitch) * d,
    )
    camera.lookAt(eye.x, eye.y, eye.z)
    camera.updateMatrixWorld()
    first = false
    return far > 0.0006
  }

  const pay = () => {
    coin.visible = true
    void play(240, (t) => {
      coin.position.set(
        mix(0.2, 0.1, t),
        mix(0.33, 0.24, t * t),
        mix(0.12, 0.012, t),
      )
      coin.rotation.set(0, mix(1.4, 0, t), Math.PI / 2)
      coin.scale.setScalar(t > 0.88 ? 1 - (t - 0.88) * 8 : 1)
      if (t === 1) coin.visible = false
    })
  }

  /** One full turn done: the lowest capsule goes down the chute. */
  const drop = async () => {
    const i = pile.lowest(0.05, -0.05)
    out = i
    const from = new THREE.Vector3().fromArray(pile.at, i * 3)
    const spin = new THREE.Quaternion().fromArray(pile.turn, i * 4)
    pile.remove(i)
    lowMat.color.set(toneAt(i))
    low.position.set(0, 0, 0)
    top.position.set(0, 0, 0)
    top.rotation.set(0, 0, 0)
    slip.visible = false
    loose.scale.setScalar(1)
    loose.quaternion.copy(spin)
    loose.position.copy(from)
    loose.visible = true
    shot = 'outlet'
    const mouth = new THREE.Vector3(0.036, 0.1, -0.078)
    await play(210, (t) => loose.position.lerpVectors(from, mouth, t * t))
    // Out of the chute, along the tray, against the door.
    const flat = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(0.3, 0, 0.3),
    )
    await play(260, (t) => {
      loose.position.set(
        mix(mouth.x, REST.x + 0.02, t),
        mix(mouth.y, REST.y, Math.min(1, t * t * 1.7)),
        mix(mouth.z, REST.z, t),
      )
      loose.quaternion.slerpQuaternions(spin, flat, t)
    })
    on.dropped(toneAt(i))
    const rock = new THREE.Quaternion()
    const axis = new THREE.Vector3(0, 0, 1)
    await play(620, (t) => {
      const swing = Math.cos(t * Math.PI * 3.5) * (1 - t) ** 1.6
      loose.position.x = REST.x + 0.02 * swing
      loose.position.y =
        REST.y + Math.abs(Math.sin(Math.min(1, t * 3) * Math.PI)) * 0.006
      loose.quaternion
        .copy(flat)
        .premultiply(rock.setFromAxisAngle(axis, 0.76 * (1 - swing)))
      door.rotation.x = Math.sin(clamp(t * 3) * Math.PI) * -0.1
      glow.intensity = t * 0.03
    })
  }

  /** The handle follows the hand, stiffly, and clicks at every quarter. */
  const crankOn = (dt: number) => {
    if (auto) wanted = Math.min(TURN, wanted + dt * 7.2)
    const before = turned
    turned = mix(turned, wanted, 1 - Math.exp(-dt * (auto ? 26 : 20)))
    if (wanted >= TURN && TURN - turned < 0.02) turned = TURN
    // It sticks a little just before each click.
    const step = turned / QUARTER
    const part = step - Math.floor(step)
    handle.rotation.z = -(
      turned -
      Math.sin(part * Math.PI * 2) * (turned < TURN ? 0.1 : 0)
    )
    const by = turned - before
    if (by > 0.0004) pile.stir(by)
    const now = Math.floor(step + 0.0001)
    if (now > quarters) {
      quarters = now
      pile.knock(now === 4 ? 1.5 : 1)
      on.quarter(now)
      if (now >= 4) {
        auto = false
        void drop()
      }
    }
    return Math.abs(wanted - turned) > 0.002 || auto
  }

  const tick = (now: number) => {
    raf = 0
    if (gone || !live) return
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016)
    last = now
    let busy = false
    for (const t of tweens) {
      const k = clamp((now - t.from) / t.ms)
      if (now >= t.from) t.step(k)
      if (k >= 1) {
        tweens.delete(t)
        t.done()
      } else busy = true
    }
    if (out < 0 && crankOn(dt)) busy = true
    if (pile.step(dt)) {
      busy = true
      place()
    }
    const moving = frame(dt)
    if (moving || !ready)
      on.layout(
        rect(DIAL.x, DIAL.y, 0.02, DIAL.r * 2, DIAL.r * 2),
        rect(
          0.057,
          (OUT.y0 + OUT.y1) / 2,
          0,
          OUT.x1 - OUT.x0 + 0.02,
          OUT.y1 - OUT.y0 + 0.02,
        ),
      )
    if (busy || restless || !ready) renderer.shadowMap.needsUpdate = true
    restless = busy
    renderer.render(scene, camera)
    if (!ready) {
      ready = true
      renderer.compile(scene, camera)
      renderer.initTexture(slipMap)
      on.ready()
    }
    if (busy || moving) wake()
    else last = 0
  }
  function wake() {
    if (!raf && !gone && live) raf = requestAnimationFrame(tick)
  }

  const size = new ResizeObserver(() => {
    const [w, h] = [host.clientWidth || 1, host.clientHeight || 1]
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    first = true
    eye.w += 0.01
    wake()
  })
  const onMove = (event: PointerEvent) => {
    // Hold the view still while someone holds the handle.
    if (event.pointerType !== 'mouse' || event.buttons) return
    const b = host.getBoundingClientRect()
    dragX = clamp((event.clientX - b.left) / b.width) * 2 - 1
    dragY = clamp((event.clientY - b.top) / b.height) * 2 - 1
    wake()
  }
  const onLost = (event: Event) => {
    event.preventDefault()
    gone = true
    on.lost()
  }
  renderer.domElement.addEventListener('webglcontextlost', onLost)
  host.parentElement?.addEventListener('pointermove', onMove)

  const reprint = () => {
    if (!type) return
    accent.color.set(series.color)
    printCapsuleMachine(sheet.getContext('2d')!, series, count, type)
    printSlip(slipArt.getContext('2d')!, series, type)
    print.needsUpdate = slipMap.needsUpdate = true
    wake()
  }
  void faces().then((f) => {
    if (gone) return
    type = f
    reprint()
    size.observe(host)
  })

  return {
    turnBy(angle) {
      if (out >= 0 || auto) return
      if (wanted === 0 && angle > 0) pay()
      // No going back past the last click.
      wanted = clamp(wanted + angle, quarters * QUARTER, TURN)
      wake()
    },
    release() {
      if (out >= 0 || auto) return
      const next = Math.round(wanted / QUARTER)
      wanted = Math.max(quarters, next) * QUARTER
      wake()
    },
    crank() {
      if (out >= 0 || auto) return
      if (wanted === 0) pay()
      auto = true
      wake()
    },
    async take(opened) {
      const from = loose.position.clone()
      const spin = loose.quaternion.clone()
      const tan = Math.tan((camera.fov * Math.PI) / 360)
      shot = base
      void play(420, (t) => {
        door.rotation.x = -Math.sin(Math.min(1, t * 1.15) * Math.PI) * 1.3
        glow.intensity = 0.03 * (1 - t)
      })
      const to = new THREE.Vector3()
      const held = new THREE.Quaternion()
      const lean = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(0.22, 0, -0.16),
      )
      const hold = () => {
        const span = Math.min(0.42, 0.62 * camera.aspect)
        const d = (R * 2) / (span * 2 * tan)
        to.set(0, 0, -d).applyQuaternion(camera.quaternion).add(camera.position)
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
      restless = true
      wake()
    },
    clear() {
      if (out < 0) return
      pile.refill(out)
      out = -1
      wanted = turned = quarters = 0
      loose.visible = false
      low.rotation.set(0, 0, 0)
      glow.intensity = 0
      shot = base
      restless = true
      wake()
    },
    show(next, n) {
      series = next
      count = n
      pile.knock(2.4)
      reprint()
    },
    look(next) {
      base = next
      if (out < 0) shot = next
      wake()
    },
    setLive(next) {
      live = next
      last = 0
      wake()
    },
    dispose() {
      gone = true
      cancelAnimationFrame(raf)
      size.disconnect()
      renderer.domElement.removeEventListener('webglcontextlost', onLost)
      host.parentElement?.removeEventListener('pointermove', onMove)
      lows.dispose()
      tops.dispose()
      rubbish.forEach((thing) => thing.dispose())
      renderer.dispose()
      host.replaceChildren()
    },
  }
}

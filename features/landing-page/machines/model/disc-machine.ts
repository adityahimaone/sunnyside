import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

import { clamp, mix } from '../../obi/maths'
import {
  ACROSS,
  canvas,
  CELL,
  type Disc,
  type Faces,
  PARTS,
  PRINT,
  printDiscs,
  printDisplay,
  printMachine,
} from './print'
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
 * HIMA DISC, in metres: 1.185 wide, 1.83 high, 0.741 deep, standing on y = 0
 * with its front at z = 0. Laid out like the real thing: lit window on top, a
 * band with the coin and card parts, and a wide low outlet.
 */
const W = 1.185
const TOP = 1.83
const DEEP = 0.741
const WINDOW = { x: 0.53, y0: 0.745, y1: 1.665 }
const OUTLET = { x: 0.4, y0: 0.2, y1: 0.36 }
/** A jewel case, 142 × 125 × 10, shown larger so its picture reads. */
const CASE = { w: 0.207, h: 0.182, d: 0.016 }
const PITCH = { x: 0.258, y: 0.23 }
const REST_Z = -0.155
const CHUTE_Z = -0.052
const LEAN = -0.09

export type DiscMachine = {
  /** Lean this one out and light its button. -1 for none. */
  hover: (index: number) => void
  /** Coin, button, pusher, fall. Resolves when it lands. */
  drop: (
    index: number,
    heard: (what: 'press' | 'coin' | 'land') => void,
  ) => Promise<void>
  /** Through the flap and up to the reader's hand. Resolves with where it is. */
  take: () => Promise<Rect>
  /** The pop-up has it now: stop drawing the 3D one. */
  hide: () => void
  /** The hand is empty again. */
  clear: () => void
  display: (text: string) => void
  /** Where every CD and the flap are on the screen. */
  places: () => { cds: Rect[]; flap: Rect }
  print: (f: Faces) => void
}

const spot = (i: number) => ({
  x: ((i % ACROSS) - (ACROSS - 1) / 2) * PITCH.x,
  y: WINDOW.y1 - (Math.floor(i / ACROSS) + 1) * PITCH.y + 0.046 + CASE.h / 2,
})

export function buildDiscMachine(
  stage: Stage,
  /** Where it stands. */
  [ox, oy, oz]: readonly [number, number, number],
  discs: readonly Disc[],
): DiscMachine {
  const { camera, keep, play, wake, toScreen } = stage
  // Everything below is measured from the machine's own feet.
  const scene = new THREE.Group()
  scene.position.set(ox, oy, oz)
  stage.scene.add(scene)

  const lamp = new THREE.PointLight('#fffaf1', 0.07, 1.8, 1)
  lamp.position.set(0, 1.62, 0.02)
  const glow = new THREE.PointLight('#ffd23f', 0, 1.2, 1.6)
  glow.position.set(0, 0.3, 0.12)
  scene.add(lamp, glow)

  /* ── Paint ── */
  const paint = (
    color: string,
    rough = 0.42,
    metal = 0,
    extra: THREE.MeshStandardMaterialParameters = {},
  ) =>
    keep(
      new THREE.MeshStandardMaterial({
        color,
        roughness: rough,
        metalness: metal,
        ...extra,
      }),
    )
  const cobalt = paint('#3d53d6', 0.34)
  const cream = paint('#fffaf1', 0.6, 0, {
    emissive: '#fffaf1',
    emissiveIntensity: 0.16,
  })
  const slate = paint('#34385e', 0.5)
  const ink = paint('#191a2e', 0.55)
  const steel = paint('#cfd4ea', 0.28, 0.75)
  const lit = keep(new THREE.MeshBasicMaterial({ color: '#fffdf6' }))
  const butter = paint('#ffd23f', 0.36, 0.1)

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
  const box = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    r = 0.008,
  ) => anyBox(w, h, d, x, y, z, r, r > 0.012)

  /* ── The door: one pressed panel with two openings and a soft edge ── */
  const face = rounded(
    new THREE.Shape(),
    -W / 2 + 0.01,
    0.115,
    W / 2 - 0.01,
    TOP - 0.01,
    0.045,
  ) as THREE.Shape
  face.holes.push(
    rounded(new THREE.Path(), -WINDOW.x, WINDOW.y0, WINDOW.x, WINDOW.y1, 0.022),
    rounded(new THREE.Path(), -OUTLET.x, OUTLET.y0, OUTLET.x, OUTLET.y1, 0.02),
  )
  const door = new THREE.ExtrudeGeometry(face, {
    depth: 0.036,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 4,
    curveSegments: 10,
  }).translate(0, 0, -0.046)

  /* ── Body, as plates, so the window looks into a real space ── */
  add(
    [
      door,
      box(
        0.04,
        TOP - 0.11,
        DEEP - 0.06,
        -W / 2 + 0.02,
        0.11 + (TOP - 0.11) / 2,
        -0.06 - (DEEP - 0.06) / 2,
        0.016,
      ),
      box(
        0.04,
        TOP - 0.11,
        DEEP - 0.06,
        W / 2 - 0.02,
        0.11 + (TOP - 0.11) / 2,
        -0.06 - (DEEP - 0.06) / 2,
        0.016,
      ),
      box(
        W,
        0.045,
        DEEP - 0.06,
        0,
        TOP - 0.0225,
        -0.06 - (DEEP - 0.06) / 2,
        0.016,
      ),
      box(W - 0.02, 0.6, 0.02, 0, 0.42, -0.46),
      box(W - 0.02, TOP - 0.13, 0.02, 0, 0.11 + (TOP - 0.13) / 2, -DEEP + 0.02),
      box(W - 0.02, 0.05, DEEP - 0.1, 0, 0.14, -0.4),
    ],
    cobalt,
  )
  const shelfY = (row: number) => WINDOW.y1 - (row + 1) * PITCH.y + 0.046
  const rows = Math.ceil(discs.length / ACROSS)
  add(
    [
      box(1.1, 0.99, 0.02, 0, 1.2, -0.3),
      box(0.02, 0.99, 0.26, -0.55, 1.2, -0.17),
      box(0.02, 0.99, 0.26, 0.55, 1.2, -0.17),
      box(1.1, 0.02, 0.26, 0, 1.685, -0.17),
      ...Array.from({ length: rows }, (_, r) =>
        box(1.08, 0.008, 0.2, 0, shelfY(r) - 0.004, -0.19, 0.003),
      ),
      // The sill under the window, and the frame's inner lip.
      box(1.08, 0.014, 0.03, 0, WINDOW.y0 - 0.004, -0.03),
    ],
    cream,
    false,
  )
  // Rails that hold the price tags, the payment panel and the outlet's lip.
  add(
    [
      ...Array.from({ length: rows }, (_, r) =>
        box(1.08, 0.04, 0.012, 0, shelfY(r) - 0.022, -0.088, 0.004),
      ),
      box(W - 0.09, 0.27, 0.014, 0, 0.55, 0.004, 0.02),
      box(0.86, 0.016, 0.034, 0, OUTLET.y1 + 0.012, 0.01, 0.006),
      box(0.86, 0.016, 0.034, 0, OUTLET.y0 - 0.012, 0.01, 0.006),
    ],
    steel,
  )
  add(
    [
      box(0.4, 0.21, 0.01, 0.31, 0.55, 0.012, 0.014),
      // Outlet box: floor, back and sides, dark so the CD shows.
      box(0.84, 0.012, 0.22, 0, OUTLET.y0 - 0.004, -0.15),
      box(0.84, 0.3, 0.012, 0, 0.3, -0.26),
      box(0.012, 0.3, 0.22, -0.415, 0.3, -0.15),
      box(0.012, 0.3, 0.22, 0.415, 0.3, -0.15),
    ],
    slate,
  )
  add(
    [
      box(W - 0.05, 0.085, DEEP - 0.08, 0, 0.068, -0.4, 0.01),
      ...[-1, 1].flatMap((x) =>
        [-0.09, -0.66].map((z) =>
          new THREE.CylinderGeometry(0.03, 0.036, 0.03, 20).translate(
            x * 0.5,
            0.015,
            z,
          ),
        ),
      ),
      // Coin slot, return lever's slot, note slot, hinges, handle.
      box(0.008, 0.04, 0.01, 0.425, 0.6, 0.03, 0.003),
      box(0.13, 0.01, 0.012, 0.205, 0.528, 0.018, 0.004),
      box(0.012, 0.07, 0.02, -W / 2 - 0.004, 1.55, -0.05, 0.004),
      box(0.012, 0.07, 0.02, -W / 2 - 0.004, 0.42, -0.05, 0.004),
      box(0.016, 0.055, 0.02, W / 2 - 0.045, 0.96, 0.008, 0.005),
    ],
    ink,
  )
  add(
    [
      drum(0.034, 0.014, 0.425, 0.6, 0.022),
      drum(0.014, 0.022, 0.47, 0.508, 0.022),
    ],
    butter,
  )
  // Lamps: a tube under the roof and a thin one behind each rail.
  add(
    [
      box(1.02, 0.014, 0.024, 0, 1.655, -0.075, 0.005),
      ...Array.from({ length: rows - 1 }, (_, r) =>
        box(1.02, 0.004, 0.01, 0, shelfY(r) - 0.044, -0.1, 0.002),
      ),
    ],
    lit,
    false,
  )

  /* ── Everything printed, on one sheet ── */
  const sheet = canvas(...PRINT)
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
  ) => cut(w, h, x, y, z, part, PRINT)
  const [lx, ly, lw, lh] = PARTS.label
  const smile = decal(0.085, 0.085, 0, 0, 0, PARTS.smile)
    .rotateZ(-0.24)
    .translate(-0.5, 0.28, 0.0042)
  add(
    [
      decal(1.1, 0.12, 0, 1.748, 0.0035, PARTS.header),
      decal(0.47, 0.209, -0.285, 0.55, 0.0125, PARTS.poster),
      decal(0.3, 0.046, 0, 0.402, 0.0035, PARTS.outlet),
      decal(0.072, 0.072, 0.29, 0.6, 0.0178, PARTS.reader),
      decal(0.13, 0.037, 0.5, 0.28, 0.0035, PARTS.plate),
      decal(0.07, 0.03, 0.425, 0.555, 0.0178, PARTS.coins),
      smile,
      ...discs.map((_, i) => {
        const { x } = spot(i)
        return decal(
          0.118,
          0.034,
          x + 0.03,
          shelfY(Math.floor(i / ACROSS)) - 0.022,
          -0.0815,
          [lx + (i % 8) * lw, ly + Math.floor(i / 8) * lh, lw, lh],
        )
      }),
    ],
    keep(
      new THREE.MeshStandardMaterial({
        map: print,
        roughness: 0.85,
        envMapIntensity: 0.4,
        transparent: true,
        alphaTest: 0.02,
        emissiveMap: print,
        emissive: '#fff',
        emissiveIntensity: 0.12,
      }),
    ),
    false,
  )
  const board = canvas(512, 96)
  const shown = keep(new THREE.CanvasTexture(board))
  shown.colorSpace = THREE.SRGBColorSpace
  const led = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(0.2, 0.0375).translate(0.24, 0.479, 0.0178)),
    keep(new THREE.MeshBasicMaterial({ map: shown })),
  )
  scene.add(led)

  /* ── Buttons ── */
  const buttons = keep(
    new THREE.InstancedMesh(
      keep(new RoundedBoxGeometry(0.05, 0.026, 0.014, 2, 0.007)),
      paint('#ffffff', 0.35, 0, {
        emissive: '#ffffff',
        emissiveIntensity: 0.12,
      }),
      discs.length,
    ),
  )
  scene.add(buttons)

  /* ── The CDs: a clear case, and a printed front, 16 at a time ── */
  const covers = canvas(CELL[0] * ACROSS, CELL[1] * Math.max(4, rows))
  const art = keep(new THREE.CanvasTexture(covers))
  art.colorSpace = THREE.SRGBColorSpace
  art.anisotropy = 8
  const cell = (i: number) =>
    [(i % ACROSS) * CELL[0], Math.floor(i / ACROSS) * CELL[1]].map(
      (v, n) => v / (n ? covers.height : covers.width),
    ) as [number, number]
  const front = () => {
    const g = new THREE.PlaneGeometry(CASE.w - 0.008, CASE.h - 0.008).translate(
      0,
      0,
      CASE.d / 2 + 0.0004,
    )
    const uv = g.getAttribute('uv') as THREE.BufferAttribute
    for (let i = 0; i < 4; i++)
      uv.setXY(
        i,
        uv.getX(i) * (CELL[0] / covers.width),
        uv.getY(i) * (CELL[1] / covers.height),
      )
    return keep(g)
  }
  const place = (g: THREE.BufferGeometry, count: number) => {
    const at = new THREE.InstancedBufferAttribute(
      new Float32Array(count * 2),
      2,
    )
    g.setAttribute('aCell', at)
    return at
  }
  const fronts = front()
  const cells = place(fronts, discs.length)
  discs.forEach((_, i) => {
    const [u, v] = cell(i)
    cells.setXY(i, u, 1 - v - CELL[1] / covers.height)
  })
  const sleeve = keep(
    new THREE.MeshPhysicalMaterial({
      map: art,
      roughness: 0.8,
      specularIntensity: 0.2,
      clearcoat: 0.12,
      clearcoatRoughness: 0.3,
      envMapIntensity: 0.4,
      emissive: '#ffffff',
      emissiveMap: art,
      emissiveIntensity: 0.3,
    }),
  )
  sleeve.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aCell;')
      .replace(
        '#include <uv_vertex>',
        '#include <uv_vertex>\nvMapUv += aCell;\nvEmissiveMapUv += aCell;',
      )
  }
  const shell = keep(new RoundedBoxGeometry(CASE.w, CASE.h, CASE.d, 1, 0.0025))
  const plastic = paint('#e9ecfb', 0.16, 0, { envMapIntensity: 1.1 })
  const shells = keep(new THREE.InstancedMesh(shell, plastic, discs.length))
  const sleeves = keep(new THREE.InstancedMesh(fronts, sleeve, discs.length))
  shells.castShadow = true
  shells.receiveShadow = sleeves.receiveShadow = true
  scene.add(shells, sleeves)
  // The one that has left its shelf.
  const loose = new THREE.Group()
  const looseFront = front()
  const looseCell = place(looseFront, 1)
  const looseArt = keep(new THREE.InstancedMesh(looseFront, sleeve, 1))
  looseArt.setMatrixAt(0, new THREE.Matrix4())
  const looseShell = new THREE.Mesh(shell, keep(plastic.clone()))
  looseShell.castShadow = true
  loose.add(looseShell, looseArt)
  loose.visible = false
  looseArt.frustumCulled = shells.frustumCulled = sleeves.frustumCulled = false
  scene.add(loose)

  /* ── The coin is the sun ── */
  const coinFace = canvas(128, 128)
  const sun = keep(new THREE.CanvasTexture(coinFace))
  sun.colorSpace = THREE.SRGBColorSpace
  const coin = new THREE.Mesh(
    keep(new THREE.CylinderGeometry(0.03, 0.03, 0.006, 40)),
    [
      paint('#e0a92a', 0.3, 0.6),
      keep(
        new THREE.MeshStandardMaterial({
          map: sun,
          roughness: 0.32,
          metalness: 0.25,
        }),
      ),
      paint('#ffd23f', 0.3, 0.4),
    ],
  )
  coin.visible = false
  scene.add(coin)

  /* ── Glass and flap ── */
  const shine = canvas(256, 256)
  {
    const c = shine.getContext('2d')!
    c.fillStyle = 'rgba(255,255,255,.02)'
    c.fillRect(0, 0, 256, 256)
    c.fillStyle = 'rgba(255,255,255,.11)'
    c.beginPath()
    c.moveTo(150, 0)
    c.lineTo(196, 0)
    c.lineTo(76, 256)
    c.lineTo(30, 256)
    c.fill()
    c.fillStyle = 'rgba(255,255,255,.06)'
    c.beginPath()
    c.moveTo(208, 0)
    c.lineTo(220, 0)
    c.lineTo(100, 256)
    c.lineTo(88, 256)
    c.fill()
  }
  const gleam = keep(new THREE.CanvasTexture(shine))
  const glass = new THREE.Mesh(
    keep(
      new THREE.PlaneGeometry(WINDOW.x * 2, WINDOW.y1 - WINDOW.y0).translate(
        0,
        (WINDOW.y0 + WINDOW.y1) / 2,
        -0.018,
      ),
    ),
    keep(
      new THREE.MeshBasicMaterial({
        map: gleam,
        transparent: true,
        depthWrite: false,
      }),
    ),
  )
  glass.renderOrder = 3
  const flap = new THREE.Mesh(
    keep(
      new RoundedBoxGeometry(
        OUTLET.x * 2 - 0.012,
        OUTLET.y1 - OUTLET.y0 - 0.01,
        0.008,
        2,
        0.003,
      ).translate(0, -(OUTLET.y1 - OUTLET.y0) / 2, 0),
    ),
    keep(
      new THREE.MeshPhysicalMaterial({
        color: '#8e9ad8',
        roughness: 0.12,
        transparent: true,
        opacity: 0.34,
        clearcoat: 1,
        depthWrite: false,
      }),
    ),
  )
  flap.position.set(0, OUTLET.y1 - 0.004, -0.022)
  flap.renderOrder = 4
  scene.add(glass, flap)

  /* ── State ── */
  const lean = new Float32Array(discs.length)
  const pushed = new Float32Array(discs.length)
  const out = new Uint8Array(discs.length)
  let hovered = -1
  let type: Faces | null = null
  let text = ''
  let dirty = true

  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const e = new THREE.Euler()
  const v = new THREE.Vector3()
  const one = new THREE.Vector3(1, 1, 1)
  const tint = new THREE.Color()
  const settle = () => {
    for (let i = 0; i < discs.length; i++) {
      const { x, y } = spot(i)
      const k = lean[i]
      q.setFromEuler(e.set(LEAN + k * 0.16, k * -0.1, 0))
      m.compose(
        v.set(x, y + k * 0.006, REST_Z + k * 0.028),
        q,
        out[i] ? v.clone().set(0, 0, 0) : one,
      )
      shells.setMatrixAt(i, m)
      sleeves.setMatrixAt(i, m)
      m.makeTranslation(
        x - 0.068,
        shelfY(Math.floor(i / ACROSS)) - 0.022,
        -0.078 - pushed[i] * 0.007,
      )
      buttons.setMatrixAt(i, m)
      buttons.setColorAt(
        i,
        tint.set(i === hovered || pushed[i] > 0 ? '#ffd23f' : '#9fb2ff'),
      )
    }
    shells.instanceMatrix.needsUpdate =
      sleeves.instanceMatrix.needsUpdate =
      buttons.instanceMatrix.needsUpdate =
        true
    if (buttons.instanceColor) buttons.instanceColor.needsUpdate = true
  }

  const rect = (x: number, y: number, z: number, w: number, h: number) =>
    stage.rect(x + ox, y + oy, z + oz, w, h)

  stage.each((dt) => {
    let busy = false
    for (let i = 0; i < lean.length; i++) {
      const to = i === hovered && !out[i] ? 1 : 0
      if (Math.abs(to - lean[i]) > 0.003) {
        lean[i] = mix(lean[i], to, 1 - Math.exp(-dt * 16))
        busy = true
      } else lean[i] = to
    }
    if (busy || dirty) settle()
    dirty = busy
    return busy
  })

  const print3d = (f: Faces) => {
    type = f
    printMachine(sheet.getContext('2d')!, discs, f)
    print.needsUpdate = true
    printDisplay(board.getContext('2d')!, text || 'press a button', f)
    shown.needsUpdate = true
    const c = coinFace.getContext('2d')!
    c.fillStyle = '#ffd23f'
    c.fillRect(0, 0, 128, 128)
    c.strokeStyle = c.fillStyle = '#191a2e'
    c.lineWidth = 7
    c.lineCap = 'round'
    for (const x of [48, 80]) {
      c.beginPath()
      c.ellipse(x, 54, 5, 8, 0, 0, 7)
      c.fill()
    }
    c.beginPath()
    c.arc(64, 64, 24, 0.4, Math.PI - 0.4)
    c.stroke()
    sun.needsUpdate = true
    stage.prepare(sun)
    void printDiscs(covers.getContext('2d')!, discs, f, () => {
      if (stage.gone) return
      art.needsUpdate = true
      wake()
    })
  }

  let held = -1
  return {
    hover(index) {
      if (hovered === index) return
      hovered = index
      dirty = true
      wake()
    },
    async drop(index, heard) {
      const { x, y } = spot(index)
      const [u, w] = cell(index)
      held = index
      heard('coin')
      coin.visible = true
      void play(240, (t) => {
        const k = t * t
        coin.position.set(
          mix(0.66, 0.425, t),
          mix(0.86, 0.6, k),
          mix(0.36, 0.035, t),
        )
        coin.rotation.set(Math.PI / 2, mix(-1.2, 0, t), mix(3, Math.PI / 2, t))
        coin.scale.setScalar(t > 0.9 ? 1 - (t - 0.9) * 8 : 1)
        if (t === 1) coin.visible = false
      })
      await play(
        130,
        (t) => {
          pushed[index] = Math.sin(t * Math.PI * 0.5)
          dirty = true
        },
        130,
      )
      heard('press')
      void play(
        200,
        (t) => {
          pushed[index] = 1 - t
          dirty = true
        },
        260,
      )
      looseCell.setXY(0, u, 1 - w - CELL[1] / covers.height)
      looseCell.needsUpdate = true
      out[index] = 1
      loose.visible = true
      loose.scale.setScalar(1)
      const start = lean[index]
      await play(210, (t) => {
        const k = t * t * (3 - 2 * t)
        loose.position.set(
          x,
          y + start * 0.006 * (1 - k),
          mix(REST_Z + start * 0.028, CHUTE_Z, k),
        )
        loose.rotation.set(
          mix(LEAN + start * 0.16, 0.07, k),
          mix(start * -0.1, 0, k),
          0,
        )
      })
      stage.ask({
        x: ox,
        y: oy + 0.42,
        z: oz - 0.1,
        w: 1.25,
        h: 1,
        yaw: 0.16,
        pitch: 0.14,
        sx: 0,
        sy: 0,
      })
      // Real gravity over the real drop, then one short bounce.
      const land = OUTLET.y0 + CASE.h * 0.36
      const fall = Math.sqrt((2 * (y - land)) / 9.8) * 1000
      const spin = index % 2 ? 1 : -1
      const lx2 = clamp(x, -0.26, 0.26)
      await play(fall * 1.12, (t) => {
        loose.position.set(
          mix(x, lx2, t),
          mix(y, land, t * t),
          mix(CHUTE_Z, -0.105, t * t),
        )
        loose.rotation.set(mix(0.07, -0.5, t * t), 0, spin * t * t * 0.32)
      })
      heard('land')
      await play(170, (t) => {
        loose.position.y = land + Math.sin(t * Math.PI) * 0.022
        loose.rotation.z = spin * mix(0.32, 0.11, t)
        flap.rotation.x = Math.sin(t * Math.PI) * -0.16
        glow.intensity = t * 0.5
      })
    },
    async take() {
      const from = loose.position.clone()
      const turn = loose.quaternion.clone()
      // An arm's length away, square to the reader.
      stage.ask(null)
      void play(420, (t) => {
        flap.rotation.x = Math.sin(Math.min(1, t * 1.15) * Math.PI) * -1.25
        glow.intensity = 0.5 * (1 - t)
      })
      const to = new THREE.Vector3()
      await play(620, (t) => {
        const k = t * t * (3 - 2 * t)
        to.set(0, 0, -stage.reach(CASE.h, 0.46))
          .applyQuaternion(camera.quaternion)
          .add(camera.position)
          .sub(scene.position)
        loose.position.lerpVectors(from, to, k)
        // Out through the flap first, then up.
        loose.position.z += Math.sin(k * Math.PI) * 0.22
        loose.quaternion.slerpQuaternions(turn, camera.quaternion, k)
      })
      loose.updateMatrixWorld()
      const corner = (a: number, b: number) => {
        const p = new THREE.Vector3(
          (a * CASE.w) / 2,
          (b * CASE.h) / 2,
          CASE.d / 2,
        ).applyMatrix4(loose.matrixWorld)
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
      if (held < 0) return
      const index = held
      held = -1
      stage.ask(null)
      loose.visible = false
      glow.intensity = 0
      out[index] = 0
      // The next one on that shelf slides forward.
      lean[index] = -1.6
      dirty = true
      stage.refresh()
    },
    display(next) {
      text = next
      if (!type) return
      printDisplay(board.getContext('2d')!, next, type)
      shown.needsUpdate = true
      wake()
    },
    places: () => ({
      cds: discs.map((_, i) => {
        const { x, y } = spot(i)
        return rect(x, y - 0.018, REST_Z + 0.02, CASE.w, CASE.h + 0.04)
      }),
      flap: rect(
        0,
        (OUTLET.y0 + OUTLET.y1) / 2,
        0,
        OUTLET.x * 2,
        OUTLET.y1 - OUTLET.y0,
      ),
    }),
    print: print3d,
  }
}

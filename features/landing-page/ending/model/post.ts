import * as THREE from 'three'

import { between, mix } from '../../obi/maths'
import {
  canvas,
  face,
  faces,
  pattern,
  shrink,
  type Faces,
} from '../../machines/model/print'
import {
  box,
  createStage,
  cut,
  drum,
  melt,
  type Rect,
  type View,
} from '../../machines/model/stage'
import { HARD_PARTS, type PartId } from '../letter'
import { buildPart, enamel, painted } from './hard-parts'

/**
 * HIMA POST, in metres: a counter 1.96 wide with a back panel 1.06 high. Left
 * to right it is read like a sentence: pick, weigh, post.
 */
const W = 1.96
const TOP = 0.43
const FRONT = 0.25
const PANEL = -0.128
const HOMES = [-0.82, -0.55, -0.28, -0.01] as const
const SCALE = { x: 0.33, y: 0.492 }
const SLOT = { x: 0.74, y: 0.655 }
const DIAL = { x: 0.33, y: 0.2, r: 0.098 }
const HEAVY: Record<PartId, number> = {
  data: 0.1,
  system: 0.3,
  motion: -0.2,
  rescue: 0.95,
  hi: -1,
}

const MINT = '#b0e0c2'
const CREAM = '#fff6e8'
const INK = '#191a2e'
const PRINT = [2048, 1024] as const
const P = {
  header: [0, 0, 2048, 190],
  dial: [0, 200, 420, 420],
  display: [440, 200, 480, 120],
  slot: [440, 340, 560, 90],
  plate: [440, 450, 560, 70],
} as const

const ALL: View = {
  x: 0,
  y: 0.94,
  z: 0,
  w: 2.7,
  h: 2.46,
  yaw: 0.07,
  pitch: 0.09,
  sx: 0,
  sy: 0.012,
}
const WRITE: View = {
  ...ALL,
  x: 0,
  y: 0.8,
  w: 3,
  h: 2.16,
  yaw: 0.1,
  sx: -0.165,
}
const TALL: View = {
  ...ALL,
  x: -0.3,
  y: 0.5,
  w: 1.42,
  h: 1.5,
  yaw: 0.04,
  sy: -0.03,
}
const TALL_WRITE: View = { ...TALL, x: 0.42, w: 1.24, sy: 0.22 }

export type PostScene = {
  /** Lift one onto the scale. Done when it has been weighed. */
  pick: (id: PartId, dial: string) => Promise<void>
  /** Back to its place. */
  back: () => void
  /** Into the slot. */
  post: () => Promise<void>
  look: (id: PartId | null) => void
  /** Something heavy landed on it. */
  jolt: () => void
  /** Stand aside for the slip, or come back. */
  write: (on: boolean) => void
  setLive: (on: boolean) => void
  dispose: () => void
}

function print(c: CanvasRenderingContext2D, f: Faces) {
  c.clearRect(0, 0, ...PRINT)
  c.textBaseline = 'middle'
  {
    const [x, y, w, h] = P.header
    c.fillStyle = '#ffd23f'
    c.fillRect(x, y, w, h)
    pattern(c, 'ray', [x + w - 500, y, 500, h], 2)
    c.fillStyle = INK
    c.fillRect(x + w - 508, y, 8, h)
    face(c, x + 118, y + h / 2, 62)
    c.fillStyle = INK
    c.textAlign = 'left'
    c.font = `800 100px ${f.syne}`
    c.fillText('HIMA POST', x + 222, y + h / 2 + 7)
    const end = x + 222 + c.measureText('HIMA POST').width
    c.font = `400 100px ${f.ja}`
    c.fillText('便り', end + 56, y + h / 2 + 2)
  }
  {
    const [x, y, w] = P.dial
    const [cx, cy] = [x + w / 2, y + w / 2]
    c.fillStyle = INK
    c.beginPath()
    c.arc(cx, cy, w / 2 - 2, 0, 7)
    c.fill()
    c.fillStyle = '#fffaf1'
    c.beginPath()
    c.arc(cx, cy, w / 2 - 14, 0, 7)
    c.fill()
    // The far end is where it gets serious.
    c.strokeStyle = '#ff6a2b'
    c.lineWidth = 26
    c.beginPath()
    c.arc(cx, cy, w / 2 - 44, -0.62, 0.42)
    c.stroke()
    c.strokeStyle = INK
    for (let i = 0; i < 13; i++) {
      const a = -Math.PI / 2 + (i / 12 - 0.5) * 4
      const long = i % 3 ? 20 : 38
      c.lineWidth = i % 3 ? 6 : 11
      c.beginPath()
      c.moveTo(cx + Math.cos(a) * (w / 2 - 28), cy + Math.sin(a) * (w / 2 - 28))
      c.lineTo(
        cx + Math.cos(a) * (w / 2 - 28 - long),
        cy + Math.sin(a) * (w / 2 - 28 - long),
      )
      c.stroke()
    }
  }
  {
    const [x, y, w, h] = P.slot
    c.fillStyle = INK
    c.textAlign = 'center'
    c.font = `500 46px ${f.mono}`
    c.fillText('PUT IT IN HERE', x + w / 2, y + h / 2)
  }
  {
    const [x, y, , h] = P.plate
    c.textAlign = 'left'
    c.font = `500 34px ${f.mono}`
    c.fillText('Side A, Jakarta', x + 8, y + h / 2)
  }
}
function printDial(c: CanvasRenderingContext2D, f: Faces, text: string) {
  const [x, y, w, h] = P.display
  c.fillStyle = INK
  c.fillRect(x, y, w, h)
  c.fillStyle = '#ffd23f'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  shrink(c, text, (px) => `500 ${px}px ${f.mono}`, 62, w - 40)
  c.fillText(text, x + w / 2, y + h / 2 + 4)
}

export async function mountPost(
  host: HTMLElement,
  on: {
    ready: () => void
    lost: () => void
    /** Where the four parts stand, on the screen. */
    moved: (places: Rect[]) => void
  },
): Promise<PostScene | null> {
  const tall = () => host.clientWidth < host.clientHeight * 0.8
  let writing = false
  const view = () =>
    tall() ? (writing ? TALL_WRITE : TALL) : writing ? WRITE : ALL
  let ready = false
  let wanted = true
  const made = createStage(host, view(), {
    ready: () => {
      ready = true
      stage.setLive(wanted)
      on.ready()
    },
    lost: on.lost,
    moved: () => places(),
  })
  if (!made) return null
  const stage = made
  const { keep, play, wake } = stage
  const body = new THREE.Group()
  stage.scene.add(body)
  const paint = enamel(stage)
  const add = (
    parts: THREE.BufferGeometry[],
    to: THREE.Object3D = body,
    material: THREE.Material = paint,
  ) => {
    const mesh = new THREE.Mesh(keep(melt(parts)), material)
    mesh.castShadow = mesh.receiveShadow = true
    to.add(mesh)
    return mesh
  }

  /* ── The body, in one draw ── */
  add([
    painted(box(W, 0.42, 0.5, 0, 0.225, 0, 0.05, true), MINT),
    painted(box(W - 0.05, 1.0, 0.15, 0, 0.575, -0.2, 0.05, true), MINT),
    // A slightly deeper mat for what stands on the counter.
    painted(
      box(1.16, 0.012, 0.3, -0.415, TOP + 0.006, 0.045, 0.005, true),
      CREAM,
    ),
    painted(box(W - 0.14, 0.03, 0.44, 0, 0.014, -0.01, 0.01, false), INK),
    // The scale's foot, and the dial's rim.
    painted(
      new THREE.CylinderGeometry(0.036, 0.05, 0.03, 28).translate(
        SCALE.x,
        TOP + 0.02,
        0.02,
      ),
      '#ff6a2b',
    ),
    painted(drum(DIAL.r + 0.014, 0.022, DIAL.x, DIAL.y, FRONT + 0.004), CREAM),
    painted(box(0.25, 0.066, 0.016, DIAL.x, 0.372, FRONT, 0.008, true), INK),
    // The hatch, and the dark behind it.
    painted(
      box(0.4, 0.25, 0.05, SLOT.x, 0.63, PANEL + 0.012, 0.022, true),
      CREAM,
    ),
    painted(
      box(0.31, 0.088, 0.012, SLOT.x, 0.605, PANEL + 0.037, 0.006, true),
      INK,
    ),
    // The printer's mouth.
    painted(
      box(0.4, 0.07, 0.04, SLOT.x, 0.272, FRONT + 0.004, 0.016, true),
      INK,
    ),
    painted(box(0.4, 0.02, 0.03, SLOT.x, 0.32, FRONT, 0.008, true), '#ff6a2b'),
  ])

  /* ── The scale ── */
  const platter = new THREE.Group()
  platter.position.set(SCALE.x, SCALE.y, 0.02)
  body.add(platter)
  add(
    [
      painted(
        new THREE.CylinderGeometry(0.15, 0.135, 0.018, 48).translate(
          0,
          -0.012,
          0,
        ),
        CREAM,
      ),
      painted(
        new THREE.TorusGeometry(0.15, 0.008, 10, 48)
          .rotateX(Math.PI / 2)
          .translate(0, -0.004, 0),
        CREAM,
      ),
      painted(
        new THREE.CylinderGeometry(0.03, 0.03, 0.05, 20).translate(0, -0.04, 0),
        '#ff6a2b',
      ),
    ],
    platter,
  )
  const needle = new THREE.Group()
  needle.position.set(DIAL.x, DIAL.y, FRONT + 0.022)
  body.add(needle)
  add(
    [
      painted(box(0.011, 0.082, 0.006, 0, 0.03, 0, 0.003, false), '#ff6a2b'),
      painted(drum(0.014, 0.012, 0, 0, 0), INK),
    ],
    needle,
  )
  /** Both hang on springs: where, how fast, and where to. */
  const dip = { v: 0, s: 0, to: 0 }
  const swing = { v: -1.75, s: 0, to: -1.75 }
  const squash = { v: 0, s: 0, to: 0 }
  const spring = (
    it: { v: number; s: number; to: number },
    dt: number,
    k: number,
    c: number,
  ) => {
    it.s += ((it.to - it.v) * k - it.s * c) * dt
    it.v += it.s * dt
    const busy = Math.abs(it.s) > 0.004 || Math.abs(it.to - it.v) > 0.0006
    if (!busy) [it.v, it.s] = [it.to, 0]
    return busy
  }

  /* ── Print ── */
  const sheet = canvas(...PRINT)
  const c = sheet.getContext('2d')!
  const texture = keep(new THREE.CanvasTexture(sheet))
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  const label = keep(
    new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.8,
      transparent: true,
      alphaTest: 0.02,
      emissive: '#fff',
      emissiveMap: texture,
      emissiveIntensity: 0.12,
    }),
  )
  const labels = new THREE.Mesh(
    keep(
      melt([
        cut(W - 0.14, 0.17, 0, 0.945, -0.1235, P.header, PRINT),
        cut(
          DIAL.r * 2,
          DIAL.r * 2,
          DIAL.x,
          DIAL.y,
          FRONT + 0.0162,
          P.dial,
          PRINT,
        ),
        cut(0.22, 0.055, DIAL.x, 0.372, FRONT + 0.0092, P.display, PRINT),
        cut(0.31, 0.05, SLOT.x, 0.7, PANEL + 0.0385, P.slot, PRINT),
      ]),
    ),
    label,
  )
  labels.receiveShadow = true
  body.add(labels)

  /* ── The paper ── */
  const paper = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(0.31, 0.2).translate(0, -0.1, 0)),
    keep(
      new THREE.MeshStandardMaterial({
        color: CREAM,
        roughness: 0.9,
        side: THREE.DoubleSide,
      }),
    ),
  )
  paper.position.set(SLOT.x, 0.25, FRONT + 0.03)
  paper.rotation.x = -0.12
  paper.scale.y = 0.001
  paper.castShadow = true
  body.add(paper)
  const feed = (to: number, ms: number) => {
    const from = paper.scale.y
    return play(ms, (t) => {
      // In little steps, the way a printer does it.
      const k = to > from ? Math.floor(t * 7 + 0.001) / 7 : t
      paper.scale.y = Math.max(0.001, mix(from, to, k))
    })
  }

  /* ── The hard parts ── */
  const parts = new Map<PartId, THREE.Mesh>()
  const homeOf = (id: PartId) => {
    const i = HARD_PARTS.findIndex((part) => part.id === id)
    return i < 0
      ? new THREE.Vector3(SCALE.x, 2.1, 0.02)
      : new THREE.Vector3(HOMES[i], TOP + 0.012, 0.05)
  }
  for (const { id } of HARD_PARTS)
    parts.set(id, buildPart(stage, paint, id, false))
  parts.set('hi', buildPart(stage, paint, 'hi', false))
  for (const [id, mesh] of parts) {
    mesh.position.copy(homeOf(id))
    mesh.rotation.y = id === 'rescue' ? -0.42 : -0.2
    mesh.visible = id !== 'hi'
    body.add(mesh)
  }
  let picked: PartId | null = null
  let turnOf = 0
  let looked: PartId | null = null
  /** Every one on its way gives this up when it is sent somewhere else. */
  const trip = new Map<PartId, number>()

  const travel = (id: PartId, to: THREE.Vector3, high: number, ms: number) => {
    const mesh = parts.get(id)!
    const from = mesh.position.clone()
    const mine = (trip.get(id) ?? 0) + 1
    trip.set(id, mine)
    mesh.visible = true
    return play(ms, (t) => {
      if (trip.get(id) !== mine) return
      const k = between(t, 0, 1)
      mesh.position.lerpVectors(from, to, k)
      mesh.position.y += Math.sin(t * Math.PI) * high
      mesh.rotation.z = Math.sin(t * Math.PI * 2) * 0.22
    }).then(() => trip.get(id) === mine)
  }
  const goHome = (id: PartId) => {
    const mesh = parts.get(id)!
    if (mesh.parent !== body) {
      body.attach(mesh)
      mesh.scale.setScalar(1)
    }
    void travel(id, homeOf(id), 0.24, 520).then((there) => {
      if (there && id === 'hi') mesh.visible = false
      stage.refresh()
    })
  }

  stage.each((dt) => {
    let busy = spring(dip, dt, 420, 9)
    busy = spring(swing, dt, 90, 5.4) || busy
    busy = spring(squash, dt, 520, 13) || busy
    platter.position.y = SCALE.y - dip.v
    needle.rotation.z = -swing.v
    body.scale.set(1 + squash.v * 0.5, 1 - squash.v, 1 + squash.v * 0.5)
    for (const [id, mesh] of parts) {
      if (id === picked) continue
      const up = looked === id ? 1 : 0
      const lift = (mesh.userData.lift as number | undefined) ?? 0
      const next = mix(lift, up, 1 - Math.exp(-dt * 11))
      if (Math.abs(up - lift) > 0.002) {
        mesh.userData.lift = next
        mesh.position.y += (next - lift) * 0.05
        busy = true
      }
      if (up) {
        mesh.rotation.y += dt * 1.5
        busy = true
      }
    }
    return busy
  })

  const inPlace = new THREE.Vector3()
  function places() {
    body.updateWorldMatrix(true, false)
    on.moved(
      HOMES.map((x) => {
        inPlace.set(x, 0.4, 0.2).applyMatrix4(body.matrixWorld)
        return stage.rect(inPlace.x, inPlace.y, inPlace.z, 0.255, 0.5)
      }),
    )
  }

  let f: Faces | null = null
  const say = (text: string) => {
    if (!f) return
    printDial(c, f, text)
    texture.needsUpdate = true
    wake()
  }
  const build = async () => {
    f = await faces()
    await document.fonts.load("40px 'Dela Obi'", '便り').catch(() => {})
    if (stage.gone) return
    print(c, f)
    say('what is it?')
    stage.prepare(texture)
    await stage.compile()
    if (stage.gone) return
    stage.view(view())
    stage.start()
  }
  await build()
  const resized = new ResizeObserver(() => stage.view(view()))
  resized.observe(host)

  return {
    async pick(id, dial) {
      const mine = ++turnOf
      if (picked === id && parts.get(id)!.parent === platter) return
      if (picked && picked !== id) {
        goHome(picked)
        dip.to = 0
        swing.to = -1.75
        void feed(0.001, 160)
      }
      picked = id
      looked = null
      const mesh = parts.get(id)!
      if (mesh.parent !== body) body.attach(mesh)
      mesh.scale.setScalar(1)
      mesh.userData.lift = 0
      if (id === 'hi') mesh.position.copy(homeOf('hi'))
      const there = await travel(
        id,
        new THREE.Vector3(SCALE.x, SCALE.y, 0.02),
        id === 'hi' ? 0 : 0.3,
        id === 'hi' ? 460 : 620,
      )
      if (!there || mine !== turnOf) return
      platter.attach(mesh)
      mesh.position.set(0, 0, 0)
      mesh.rotation.z = 0
      dip.to = 0.012 + (HEAVY[id] + 1) * 0.004
      dip.s = 0.5
      swing.to = HEAVY[id] * 1.75
      squash.s = 0.18
      say(dial)
      stage.refresh()
      await feed(1, 480)
    },
    back() {
      turnOf++
      if (!picked) return
      goHome(picked)
      picked = null
      dip.to = 0
      swing.to = -1.75
      say('what is it?')
      void feed(0.001, 200)
    },
    async post() {
      if (!picked) return
      const id = picked
      const mesh = parts.get(id)!
      if (mesh.parent !== platter) return
      body.attach(mesh)
      dip.to = 0
      dip.s = -0.35
      swing.to = -1.75
      const going = travel(
        id,
        new THREE.Vector3(SLOT.x, SLOT.y - 0.12, 0.02),
        0.2,
        560,
      )
      void play(260, (t) => mesh.scale.setScalar(mix(1, 0.34, t)), 300)
      if (!(await going)) return
      mesh.visible = false
      squash.s = 0.35
      say('on its way')
      stage.refresh()
      // A new one takes its place, for whoever has two.
      picked = null
      mesh.position.copy(homeOf(id))
      mesh.scale.setScalar(0.001)
      await play(420, () => {}, 500)
      if (id === 'hi') {
        mesh.scale.setScalar(1)
        return
      }
      mesh.visible = true
      await play(320, (t) =>
        mesh.scale.setScalar(Math.max(0.001, 1 - (1 - t) ** 3)),
      )
      stage.refresh()
    },
    look(id) {
      looked = id
      wake()
    },
    jolt() {
      squash.s = 1.5
      dip.s = 0.4
      swing.s = 9
      wake()
    },
    write(next) {
      writing = next
      stage.view(view())
    },
    setLive(next) {
      wanted = next
      if (ready) stage.setLive(next)
    },
    dispose() {
      resized.disconnect()
      stage.dispose()
    },
  }
}

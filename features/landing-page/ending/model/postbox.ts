import * as THREE from 'three'

import { canvas, faces } from '../../machines/model/print'
import { createStage, drum, melt, type View } from '../../machines/model/stage'
import { mix } from '../../obi/maths'

/**
 * The round postbox, in metres: 1.36 high, a little stout, tangerine enamel.
 * The card that goes into it starts exactly where the written one lay.
 */
const R = 0.235
const SLOT = 0.935
const C = {
  body: '#ff6a2b',
  dark: '#e2561b',
  cream: '#fff6e8',
  ink: '#191a2e',
  butter: '#ffd23f',
}
export type PostboxScene = {
  /** The written card, from its place on the screen into the slot. */
  post: (from: DOMRect, tilt: number, words: Words) => Promise<void>
  /** Something heavy landed beside it. */
  jolt: () => void
  /** A key was pressed. */
  tap: () => void
  /** 0 shut, 1 open: the door the letter leaves by. */
  door: (open: number) => void
  /** Where the letter comes out, on the page. */
  exit: () => { x: number; y: number }
  setLive: (on: boolean) => void
  dispose: () => void
}
export type Words = { lines: readonly string[]; name: string }

const painted = (g: THREE.BufferGeometry, color: string) => {
  const flat = g.index ? g.toNonIndexed() : g
  if (flat !== g) g.dispose()
  const c = new THREE.Color(color)
  const n = flat.getAttribute('position').count
  const data = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) data.set([c.r, c.g, c.b], i * 3)
  flat.setAttribute('color', new THREE.BufferAttribute(data, 3))
  return flat
}

/** The card as it was written, for the moment it leaves the page. */
function printCard(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  { lines, name }: Words,
) {
  c.fillStyle = '#fffaf1'
  c.fillRect(0, 0, w, h)
  c.strokeStyle = C.ink
  c.lineWidth = 6
  c.strokeRect(3, 3, w - 6, h - 6)
  c.lineWidth = 3
  c.beginPath()
  c.moveTo(w * 0.62, 34)
  c.lineTo(w * 0.62, h - 34)
  c.stroke()
  c.strokeStyle = '#e8404e'
  for (let i = 0; i < 7; i++)
    c.strokeRect(w * 0.66 + i * 36 + (i > 2 ? 10 : 0), 34, 28, 40)
  c.globalAlpha = 0.24
  c.strokeStyle = C.ink
  for (let y = 100; y < h - 30; y += 56) {
    c.beginPath()
    c.moveTo(40, y)
    c.lineTo(w * 0.58, y)
    c.stroke()
  }
  c.globalAlpha = 1
  c.fillStyle = C.ink
  c.font = `500 34px ${getComputedStyle(document.body).fontFamily}`
  lines.slice(0, 9).forEach((line, i) => c.fillText(line, 42, 88 + i * 56))
  c.fillText(name, w * 0.66, h * 0.62)
  const [x, y] = [w * 0.66, 100]
  c.fillStyle = '#fff'
  c.fillRect(x, y, 140, 140)
  c.setLineDash([9, 7])
  c.strokeRect(x, y, 140, 140)
  c.setLineDash([])
  c.fillStyle = C.butter
  c.beginPath()
  c.arc(x + 70, y + 70, 46, 0, 7)
  c.fill()
  c.stroke()
  c.lineWidth = 5
  for (const r of [66, 48]) {
    c.beginPath()
    c.arc(x + 150, y + 96, r, 0, 7)
    c.stroke()
  }
  for (let i = 0; i < 4; i++) {
    c.beginPath()
    for (let k = 0; k <= 30; k++)
      c.lineTo(x + 216 + k * 6, y + 70 + i * 18 + Math.sin(k * 0.6) * 5)
    c.stroke()
  }
}

export async function mountPostbox(
  host: HTMLElement,
  on: { ready: () => void; lost: () => void },
): Promise<PostboxScene | null> {
  const tall = () => host.clientWidth <= 760
  const view = (): View => {
    if (!tall())
      return {
        x: 0,
        y: 0.7,
        z: 0,
        w: 0.8,
        h: 1.86,
        yaw: 0,
        pitch: 0.05,
        sx: 0.335,
        sy: -0.012,
      }
    // It looks over the top of the card.
    return {
      x: 0,
      y: 0.7,
      z: 0,
      w: 0.9,
      h: 2.75,
      yaw: 0,
      pitch: 0.04,
      sx: 0.22,
      sy: 0.005,
    }
  }
  let ready = false
  let wanted = true
  const made = createStage(host, view(), {
    ready: () => {
      ready = true
      card.visible = false
      stage.setLive(wanted)
      on.ready()
    },
    lost: on.lost,
    moved: () => {},
  })
  if (!made) return null
  const stage = made
  const { camera, keep, play, wake } = stage
  const paint = keep(
    new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.36,
      clearcoat: 0.6,
      clearcoatRoughness: 0.2,
      side: THREE.DoubleSide,
    }),
  )
  const body = new THREE.Group()
  // Turned a little, towards the card.
  body.rotation.y = -0.3
  stage.scene.add(body)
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
  const spun = (
    points: readonly (readonly [number, number])[],
    color: string,
  ) =>
    painted(
      new THREE.LatheGeometry(
        points.map(([x, y]) => new THREE.Vector2(x, y)),
        56,
      ),
      color,
    )
  /** An arc, for a lathe: from one angle to another. */
  const arc = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    a: number,
    b: number,
    n = 10,
  ) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = a + ((b - a) * i) / n
      return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry] as const
    })
  const Q = Math.PI / 2
  /** A piece of the round wall, standing out from it by `off`. */
  const curved = (
    wide: number,
    high: number,
    y: number,
    off: number,
    thick: number,
    color: string,
  ) => {
    const span = wide / R
    const shape = new THREE.Shape()
    shape.absarc(0, 0, R + off + thick, -span / 2, span / 2, false)
    shape.absarc(0, 0, R + off, span / 2, -span / 2, true)
    return painted(
      new THREE.ExtrudeGeometry(shape, {
        depth: high - 0.012,
        bevelSize: 0.005,
        bevelThickness: 0.006,
        bevelSegments: 3,
        curveSegments: 18,
      })
        .translate(0, 0, -(high - 0.012) / 2)
        // Laid down, then stood up with its middle to the front.
        .rotateX(-Q)
        .rotateY(-Q)
        .translate(0, y, 0),
      color,
    )
  }

  add([
    // Foot, wall, brim, dome and knob: one profile, spun.
    spun(
      [
        [0, 0],
        ...arc(R + 0.04, 0.012, 0.014, 0.012, -Q, 0, 4),
        [R + 0.054, 0.05],
        ...arc(R + 0.03, 0.05, 0.024, 0.02, 0, Q, 5),
        [R + 0.02, 0.074],
        ...arc(R + 0.02, 0.094, 0.02, 0.02, -Q, -2 * Q, 5),
        [R, 1.08],
      ],
      C.body,
    ),
    spun(
      [
        [R - 0.01, 1.066],
        ...arc(R + 0.046, 1.078, 0.012, 0.012, -Q, 0, 4),
        [R + 0.058, 1.104],
        ...arc(R + 0.044, 1.104, 0.014, 0.014, 0, Q, 4),
        [R + 0.028, 1.12],
      ],
      C.dark,
    ),
    spun([...arc(0, 1.116, R + 0.03, 0.2, 0, Q, 22), [0.0001, 1.316]], C.body),
    painted(
      new THREE.SphereGeometry(0.03, 24, 16).translate(0, 1.335, 0),
      C.body,
    ),
    // The hood over the slot, and the dark of the slot.
    curved(0.27, 0.036, SLOT + 0.062, 0, 0.05, C.dark),
    curved(0.27, 0.12, SLOT, -0.004, 0.014, C.body),
    curved(0.215, 0.05, SLOT, 0.004, 0.0085, C.ink),
    // A cream plate, and the dark behind the door.
    curved(0.15, 0.27, 0.7, -0.003, 0.012, C.cream),
    curved(0.215, 0.24, 0.37, -0.012, 0.014, C.ink),
  ])

  /* ── Flap ── */
  const flap = new THREE.Group()
  flap.position.set(0, SLOT + 0.026, 0)
  body.add(flap)
  add([curved(0.21, 0.05, -0.026, 0.012, 0.006, C.dark)], flap)
  /* ── Door, on its left edge ── */
  const angle = 0.24 / R / 2
  const door = new THREE.Group()
  door.position.set(-Math.sin(angle) * R, 0.37, Math.cos(angle) * R)
  body.add(door)
  const leaf = add(
    [
      curved(0.236, 0.262, 0, 0.0, 0.012, C.dark),
      painted(drum(0.012, 0.012, 0.072, 0, R + 0.008, 0.012, 20), C.butter),
    ],
    door,
  )
  leaf.position.copy(door.position).multiplyScalar(-1).setY(0)

  /* ── 便り on the plate ── */
  const sheet = canvas(256, 460)
  const c = sheet.getContext('2d')!
  const texture = keep(new THREE.CanvasTexture(sheet))
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  const span = 0.13 / R
  const plate = new THREE.Mesh(
    keep(
      new THREE.CylinderGeometry(
        R + 0.0145,
        R + 0.0145,
        0.234,
        16,
        1,
        true,
        -span / 2,
        span,
      ),
    ),
    keep(
      new THREE.MeshStandardMaterial({
        map: texture,
        transparent: true,
        roughness: 0.7,
      }),
    ),
  )
  plate.position.y = 0.7
  body.add(plate)

  /* ── The card ── */
  const front = canvas(1080, 706)
  const cardInk = front.getContext('2d')!
  const cardMap = keep(new THREE.CanvasTexture(front))
  cardMap.colorSpace = THREE.SRGBColorSpace
  cardMap.anisotropy = 8
  const card = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(1, 706 / 1080)),
    keep(
      new THREE.MeshStandardMaterial({
        map: cardMap,
        roughness: 0.9,
        side: THREE.DoubleSide,
        emissive: '#fff',
        emissiveMap: cardMap,
        emissiveIntensity: 0.3,
      }),
    ),
  )
  card.castShadow = true
  stage.scene.add(card)

  /* ── Springs ── */
  const lift = { v: 0, s: 0, to: 0 }
  const squash = { v: 0, s: 0, to: 0 }
  const lean = { v: 0, s: 0, to: 0 }
  let ajar = 0
  let want = 0
  stage.each((dt) => {
    let busy = false
    for (const [it, k, d] of [
      [lift, 300, 15],
      [squash, 480, 12],
      [lean, 120, 9],
    ] as const) {
      it.s += ((it.to - it.v) * k - it.s * d) * dt
      it.v += it.s * dt
      if (Math.abs(it.s) > 0.004 || Math.abs(it.to - it.v) > 0.0008) busy = true
      else [it.v, it.s] = [it.to, 0]
    }
    if (Math.abs(want - ajar) > 0.002) {
      ajar = mix(ajar, want, 1 - Math.exp(-dt * 9))
      busy = true
    }
    flap.rotation.x = -Math.max(0, lift.v) * 1.1
    flap.position.z = Math.max(0, lift.v) * 0.012
    door.rotation.y = -ajar * 1.9
    body.scale.set(1 + squash.v * 0.5, 1 - squash.v, 1 + squash.v * 0.5)
    body.rotation.z = lean.v
    return busy
  })

  /* It notices a hand near the slot. */
  const at = new THREE.Vector3()
  const slotAt = () =>
    body.localToWorld(at.set(0, SLOT, R + 0.01)) && at.clone()
  let posting = false
  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || posting || !ready) return
    const b = host.getBoundingClientRect()
    const p = slotAt()
    const [x, y] = stage.toScreen(p.x, p.y, p.z)
    const near =
      Math.hypot(event.clientX - b.x - x, event.clientY - b.y - y) <
      b.height * 0.2
    if (near !== lift.to > 0) {
      lift.to = near ? 0.4 : 0
      wake()
    }
  }
  window.addEventListener('pointermove', onMove, { passive: true })

  /** The spot on the plane through z that lies under a pixel of the page. */
  const ray = new THREE.Raycaster()
  const under = (x: number, y: number, z: number) => {
    const b = host.getBoundingClientRect()
    ray.setFromCamera(
      new THREE.Vector2(
        ((x - b.x) / b.width) * 2 - 1,
        1 - ((y - b.y) / b.height) * 2,
      ),
      camera,
    )
    const { origin, direction } = ray.ray
    return origin
      .clone()
      .addScaledVector(direction, (z - origin.z) / direction.z)
  }

  const f = await faces()
  await document.fonts.load("40px 'Dela Obi'", '便り').catch(() => {})
  if (stage.gone) return null
  c.fillStyle = C.ink
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = `400 190px ${f.ja}`
  c.fillText('便', 128, 128)
  c.fillText('り', 128, 338)
  texture.needsUpdate = true
  await stage.compile()
  if (stage.gone) return null
  stage.start()
  const resized = new ResizeObserver(() => stage.view(view()))
  resized.observe(host)

  return {
    async post(from, tilt, words) {
      posting = true
      printCard(cardInk, front.width, front.height, words)
      cardMap.needsUpdate = true
      const Z = 0.42
      const middle = under(from.x + from.width / 2, from.y + from.height / 2, Z)
      const edge = under(from.x, from.y + from.height / 2, Z)
      const wide = middle.distanceTo(edge) * 2
      const spin = -(tilt * Math.PI) / 180
      card.visible = true
      const goal = slotAt()
      const out = goal
        .clone()
        .add(new THREE.Vector3(-0.3, 0, 1).normalize().multiplyScalar(0.2))
      const side = body.rotation.y
      lift.to = 1
      await play(780, (t) => {
        const k = t * t * (3 - 2 * t)
        card.position.lerpVectors(middle, out, k)
        card.position.y += Math.sin(t * Math.PI) * 0.16
        card.position.z += Math.sin(t * Math.PI) * 0.1
        card.scale.setScalar(mix(wide, 0.185, k))
        // It lies down on its way, to fit the slot.
        card.rotation.set(
          -k * 1.45,
          side * k,
          spin * (1 - k) + Math.sin(t * Math.PI) * 0.3,
        )
      })
      const inside = goal
        .clone()
        .add(new THREE.Vector3(0.3, 0, -1).normalize().multiplyScalar(0.14))
      await play(230, (t) => card.position.lerpVectors(out, inside, t * t))
      card.visible = false
      lift.to = 0
      lift.s = -9
      squash.s = 0.7
      lean.s = 0.35
      stage.refresh()
      posting = false
    },
    jolt() {
      squash.s = 1.1
      lift.s = 6
      wake()
    },
    tap() {
      lean.s += 0.045 * (lean.v > 0 ? -1 : 1)
      lift.s += 0.7
      wake()
    },
    door(open) {
      if (want === open) return
      want = open
      wake()
    },
    exit() {
      const b = host.getBoundingClientRect()
      const p = body.localToWorld(at.set(0, 0.37, R))
      const [x, y] = stage.toScreen(p.x, p.y, p.z)
      return { x: b.x + x, y: b.y + y }
    },
    setLive(next) {
      wanted = next
      if (ready) stage.setLive(next)
    },
    dispose() {
      window.removeEventListener('pointermove', onMove)
      resized.disconnect()
      stage.dispose()
    },
  }
}

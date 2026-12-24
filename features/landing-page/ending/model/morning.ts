import * as THREE from 'three'

import {
  createStage,
  melt,
  type Rect,
  type View,
} from '../../machines/model/stage'
import type { HaulItem } from '../../night/haul'
import { mix } from '../../obi/maths'
import type { PartId } from '../letter'
import { buildPart, enamel, painted } from './hard-parts'
import { createMorningPile } from './morning-pile'
import { lettering, strokes, wallOf, type Setting } from './script-letters'

/**
 * Capsule morning, in metres. The name stands on the ground at z = 0, thick
 * enough to walk behind, and everything else falls round it.
 */
type Spot = Pick<Rect, 'x' | 'y'>
export type MorningScene = {
  /** The parcel drops in and it all begins. */
  fall: (part: PartId, items: readonly HaulItem[]) => void
  /** As it is when it is over. */
  settle: (part: PartId, items: readonly HaulItem[]) => void
  /** Cleared away again, under the pink sheet. */
  sleep: () => void
  /** The solved part answers a press. */
  nudge: () => void
  setLive: (on: boolean) => void
  dispose: () => void
}

const TONES = ['#ff6a2b', '#ffd23f', '#a9c8ff', '#ffb6e1', '#b7e4c7', '#3d53d6']
const CREAM = '#fff6e8'
const CARD = '#d49a5c'
/** Places kept for what was taken from the machines. */
const TAKEN = 6
const PARTS: readonly PartId[] = ['data', 'system', 'motion', 'rescue', 'hi']

export async function mountMorning(
  host: HTMLElement,
  on: {
    ready: () => void
    lost: () => void
    landed: () => void
    /** Where the solved part and the taken things are on the screen. */
    moved: (solved: Spot, taken: Spot[]) => void
  },
): Promise<MorningScene | null> {
  const tall = host.clientWidth < host.clientHeight * 0.9
  const aspect = host.clientWidth / Math.max(1, host.clientHeight)
  const view: View = tall
    ? { x: 0, y: 1.06, z: 0, w: 1.8, h: 2.3, yaw: 0, pitch: 0.09, sx: 0, sy: 0 }
    : { x: 0, y: 0.93, z: 0, w: 3.9, h: 2.12, yaw: 0, pitch: 0.1, sx: 0, sy: 0 }
  const seen = Math.max(view.h, view.w / aspect)
  // The ground is just above the line of links, however tall the window is.
  view.y = seen / 2 - (tall ? 0.1 : 0.13)
  const half = Math.min(3, (seen * aspect) / 2 - 0.01)
  const R = tall ? 0.062 : 0.074
  const settings: Setting[] = tall
    ? [
        { text: 'hima', wide: 1.55, x: 0, y: 0.62 },
        { text: 'one', wide: 1.14, x: -0.2, y: 0 },
      ]
    : [{ text: 'himaone', wide: 3.45, x: 0, y: 0 }]

  let ready = false
  let wanted = true
  const made = createStage(host, view, {
    ready: () => {
      // The first picture has everything in it, unseen, so nothing has to be
      // made ready later in the middle of the fall.
      ready = true
      clear()
      stage.setLive(wanted)
      on.ready()
    },
    lost: on.lost,
    moved: () => report(),
  })
  if (!made) return null
  const stage = made
  const { scene, camera, keep, play, wake } = stage
  const breathe = () => new Promise((done) => setTimeout(done, 30))
  const paint = enamel(stage, 0.32)

  // The ground ends a little behind the name: past it is sky.
  scene.traverse((it) => {
    if (it instanceof THREE.Mesh && it.material instanceof THREE.ShadowMaterial)
      it.scale.z = 0.24
  })

  /* ── The name ── */
  const lines = strokes(settings, R)
  const name = new THREE.Mesh(
    // Deeper than it is wide: a sign, not a wire.
    keep(melt(lettering(lines, R)).scale(1, 1, 1.35)),
    keep(
      new THREE.MeshPhysicalMaterial({
        color: CREAM,
        roughness: 0.3,
        clearcoat: 0.5,
        clearcoatRoughness: 0.25,
      }),
    ),
  )
  name.castShadow = name.receiveShadow = true
  scene.add(name)
  await breathe()
  if (stage.gone) return null

  /* ── The pile: 0 is the solved part, then what was taken, then the rest ── */
  const many = tall ? 28 : 72
  const radii = Array.from({ length: 1 + TAKEN + many }, (_, i) =>
    i === 0
      ? 0.125
      : i <= TAKEN
        ? 0.115
        : (tall ? 0.076 : 0.087) * (1 - ((i * 7) % 5) * 0.035),
  )
  const isDisc = (i: number) => i > TAKEN && i % 6 === 2
  const room = { x: half, top: 1.7, z0: -0.42, z1: 0.46 }
  const pile = createMorningPile(radii, room, { points: wallOf(lines), r: R })
  const HOME = tall
    ? new THREE.Vector3(0.58, 0, 0.32)
    : new THREE.Vector3(0.97, 0, 0.32)

  /** A capsule: a half in colour, a half in cream, and the lip between. */
  const dome = (up: boolean) => {
    const g = melt([
      new THREE.SphereGeometry(
        1,
        18,
        5,
        0,
        Math.PI * 2,
        up ? 0 : Math.PI / 2,
        Math.PI / 2,
      ),
      new THREE.CylinderGeometry(1.03, 1.03, 0.07, 18, 1, true).translate(
        0,
        up ? 0.036 : -0.036,
        0,
      ),
    ])
    return keep(g)
  }
  const shell = (color = '#fff') =>
    keep(
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.22,
        side: THREE.DoubleSide,
      }),
    )
  const total = radii.length
  const lows = new THREE.InstancedMesh(dome(false), shell(), total)
  const tops = new THREE.InstancedMesh(dome(true), shell(), total)
  /** A CD, thin, with its colour in the middle. */
  const plate = new THREE.InstancedMesh(
    keep(melt([new THREE.CylinderGeometry(1.16, 1.16, 0.07, 28)])),
    keep(
      new THREE.MeshPhysicalMaterial({
        color: '#dfe6ff',
        roughness: 0.16,
        metalness: 0.35,
        iridescence: 0.7,
        iridescenceIOR: 1.6,
      }),
    ),
    total,
  )
  const heart = new THREE.InstancedMesh(
    keep(new THREE.CylinderGeometry(0.52, 0.52, 0.1, 20)),
    shell(),
    total,
  )
  for (const mesh of [lows, tops, plate, heart]) {
    mesh.castShadow = mesh.receiveShadow = true
    mesh.frustumCulled = false
    scene.add(keep(mesh))
  }
  /** The two colours of each, or the middle of a CD. */
  const low = radii.map((_, i) => new THREE.Color(TONES[(i * 5 + 1) % 6]))
  const high = radii.map(
    (_, i) =>
      // One in three has a cream half, the others two colours.
      new THREE.Color(
        i % 3 === 1 || i <= TAKEN ? CREAM : TONES[(i * 5 + 3) % 6],
      ),
  )
  /** Which of the taken ones are CDs. */
  const kinds = new Array<boolean>(TAKEN + 1).fill(false)
  let shown = 0

  const m4 = new THREE.Matrix4()
  const p = new THREE.Vector3()
  const q = new THREE.Quaternion()
  const s = new THREE.Vector3()
  /** Only what is there is drawn: each kind is packed from the front. */
  const draw = () => {
    let round = 0
    let flat = 0
    for (let i = 1; i < total; i++) {
      if (!pile.state[i]) continue
      p.fromArray(pile.at, i * 3)
      q.fromArray(pile.turn, i * 4)
      m4.compose(p, q, s.setScalar(radii[i]))
      if (i <= TAKEN ? kinds[i] : isDisc(i)) {
        plate.setMatrixAt(flat, m4)
        heart.setMatrixAt(flat, m4)
        heart.setColorAt(flat++, low[i])
      } else {
        lows.setMatrixAt(round, m4)
        tops.setMatrixAt(round, m4)
        lows.setColorAt(round, low[i])
        tops.setColorAt(round++, high[i])
      }
    }
    lows.count = tops.count = round
    plate.count = heart.count = flat
    for (const mesh of [lows, tops, plate, heart]) {
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
  }
  await breathe()
  if (stage.gone) return null

  /* ── The solved parts, and the parcel they come in ── */
  const solved = new Map(
    PARTS.map((id) => {
      const mesh = buildPart(stage, paint, id, true)
      mesh.visible = false
      scene.add(mesh)
      return [id, mesh] as const
    }),
  )
  let mine: THREE.Mesh = solved.get('rescue')!
  const SIZE = tall ? 1.15 : 1.42
  const parcel = new THREE.Group()
  scene.add(parcel)
  const side = 0.36
  const board = (w: number, h: number, tape: boolean) => {
    const parts = [
      painted(new THREE.BoxGeometry(w, h, 0.012).translate(0, h / 2, 0), CARD),
    ]
    if (tape)
      parts.push(
        painted(
          new THREE.BoxGeometry(0.07, h, 0.015).translate(0, h / 2, 0),
          '#ffd23f',
        ),
      )
    const mesh = new THREE.Mesh(keep(melt(parts)), paint)
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  }
  /** Four sides on hinges along the bottom, and a lid on the back one. */
  const flaps = [0, 1, 2, 3].map((i) => {
    const hinge = new THREE.Group()
    hinge.rotation.y = (i * Math.PI) / 2
    const flap = board(side, side * 0.84, i % 2 === 0)
    const at = new THREE.Group()
    at.position.z = side / 2
    at.add(flap)
    hinge.add(at)
    parcel.add(hinge)
    return at
  })
  const lid = board(side, side, true)
  lid.position.y = side * 0.84
  lid.rotation.x = -Math.PI / 2
  flaps[2].add(lid)
  const bottom = new THREE.Mesh(
    keep(
      painted(
        new THREE.BoxGeometry(side, 0.012, side).translate(0, 0.006, 0),
        CARD,
      ),
    ),
    paint,
  )
  parcel.add(bottom)
  lid.rotation.x = -Math.PI / 2
  lid.rotation.y = 0
  const shut = () => {
    for (const flap of flaps) flap.rotation.x = 0
    lid.rotation.x = -Math.PI / 2
    parcel.scale.setScalar(1)
  }
  parcel.visible = false

  /* ── Time ── */
  let run = 0
  /** 0 lying flat in the ground, 1 standing. */
  const stand = { v: 0, s: 0, to: 0 }
  const hop = { v: 0, s: 0, to: 0 }
  stage.each((dt) => {
    let busy = pile.step(dt)
    if (busy) draw()
    for (const [it, k, c] of [
      [stand, 150, 13],
      [hop, 260, 9],
    ] as const) {
      it.s += ((it.to - it.v) * k - it.s * c) * dt
      it.v += it.s * dt
      if (Math.abs(it.s) > 0.004 || Math.abs(it.to - it.v) > 0.001) busy = true
      else [it.v, it.s] = [it.to, 0]
    }
    name.scale.y = Math.max(0.0001, stand.v)
    name.visible = stand.v > 0.004
    mine.position.y = Math.max(0, hop.v)
    if (busy) report()
    return busy
  })
  const zero = { x: -999, y: -999 }
  function report() {
    if (!mine.visible) return on.moved(zero, [])
    const [x, y] = stage.toScreen(HOME.x, mine.position.y + 0.33, HOME.z)
    on.moved(
      { x, y },
      Array.from({ length: shown }, (_, i) => {
        if (!pile.state[i + 1]) return zero
        const n = (i + 1) * 3
        const [tx, ty] = stage.toScreen(
          pile.at[n],
          pile.at[n + 1],
          pile.at[n + 2] + radii[i + 1],
        )
        return { x: tx, y: ty }
      }),
    )
  }

  const dress = (part: PartId, items: readonly HaulItem[]) => {
    for (const mesh of solved.values()) mesh.visible = false
    mine = solved.get(part)!
    mine.position.copy(HOME)
    mine.rotation.y = part === 'rescue' ? -0.5 : -0.24
    mine.scale.setScalar(SIZE)
    shown = Math.min(TAKEN, items.length)
    items.slice(0, TAKEN).forEach((item, i) => {
      kinds[i + 1] = item.kind === 'project'
      low[i + 1].set(item.color)
    })
  }
  const pour = (i: number, up: number) => {
    // Left, right, left: they arrive all over, not in a heap.
    const across = ((i * 0.618) % 1) * 2 - 1
    pile.drop(i, across * (half - 0.12), up, [-0.26, 0.28, 0.08, 0.34][i % 4])
  }
  const clear = () => {
    run++
    pile.clear()
    shut()
    parcel.visible = false
    for (const mesh of solved.values()) mesh.visible = false
    Object.assign(stand, { v: 0, s: 0, to: 0 })
    Object.assign(hop, { v: 0, s: 0, to: 0 })
    pile.solid(false)
    draw()
    stage.refresh()
  }
  const wait = (ms: number) => play(ms, () => {})

  const scenes = {
    fall(part: PartId, items: readonly HaulItem[]) {
      clear()
      dress(part, items)
      const me = run
      const on_ = () => me === run && !stage.gone
      const go = async () => {
        const high = view.y + seen / 2 + 0.25
        parcel.visible = true
        await play(760, (t) => {
          if (!on_()) return
          parcel.position.set(
            mix(HOME.x - 0.34, HOME.x, t),
            mix(high, 0, t * t),
            HOME.z,
          )
          parcel.rotation.set(
            (1 - t) * 3.1,
            (1 - t) * 1.7 - 0.24,
            (1 - t) * -2.2,
          )
        })
        if (!on_()) return
        on.landed()
        parcel.rotation.set(0, -0.24, 0)
        mine.visible = true
        hop.s = 3.3
        pile.solid(true)
        pile.stand(0, HOME.x, radii[0], HOME.z)
        stand.to = 1
        void play(330, (t) => {
          if (!on_()) return
          const k = 1 - (1 - t) ** 3
          for (const flap of flaps) flap.rotation.x = k * 1.56
          lid.rotation.x = -Math.PI / 2 + k * 1.45
        }).then(async () => {
          await wait(520)
          await play(260, (t) => {
            if (on_()) parcel.scale.setScalar(Math.max(0.001, 1 - t * t))
          })
          if (on_()) parcel.visible = false
        })
        await wait(380)
        for (let i = TAKEN + 1; i < total; i++) {
          if (!on_()) return
          pour(i, high + (i % 3) * 0.12)
          if (i % 3 === 0) await wait(46)
        }
        for (let i = 1; i <= shown; i++) {
          await wait(150)
          if (!on_()) return
          pour(i, high)
        }
      }
      void go()
      wake()
    },
    settle(part: PartId, items: readonly HaulItem[]) {
      clear()
      dress(part, items)
      Object.assign(stand, { v: 1, s: 0, to: 1 })
      pile.solid(true)
      pile.stand(0, HOME.x, radii[0], HOME.z)
      for (let i = TAKEN + 1; i < total; i++) pour(i, 0.9 + (i / total) * 2.6)
      for (let i = 1; i <= shown; i++) pour(i, 3.7 + i * 0.25)
      pile.settle()
      mine.visible = true
      draw()
      report()
      stage.refresh()
    },
    sleep: clear,
    nudge() {
      hop.s = 2.4
      pile.knock(HOME.x, 0.8)
      wake()
    },
  }

  /* ── Hands ── */
  const ray = new THREE.Raycaster()
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.24)
  const hit = new THREE.Vector3()
  const spot = (event: PointerEvent) => {
    const b = host.getBoundingClientRect()
    ray.setFromCamera(
      new THREE.Vector2(
        ((event.clientX - b.left) / b.width) * 2 - 1,
        1 - ((event.clientY - b.top) / b.height) * 2,
      ),
      camera,
    )
    return ray.ray.intersectPlane(plane, hit)
  }
  let last: { x: number; y: number; at: number } | null = null
  let holding = false
  const speed = (x: number, y: number, now: number) => {
    const dt = last ? Math.max(4, now - last.at) : 16
    const v = last
      ? ([((x - last.x) / dt) * 8.3, ((y - last.y) / dt) * 8.3] as const)
      : ([0, 0] as const)
    last = { x, y, at: now }
    return v
  }
  let hand = [0, 0]
  const onDown = (event: PointerEvent) => {
    const at = spot(event)
    if (!at || !stand.to) return
    last = { x: at.x, y: at.y, at: event.timeStamp }
    const i = pile.find(at.x, at.y)
    if (i > 0 && event.pointerType !== 'touch') {
      holding = true
      host.setPointerCapture(event.pointerId)
      pile.hold(i, at.x, at.y)
      held = i
    } else pile.knock(at.x, 0.9)
    wake()
  }
  let held = -1
  const onMove = (event: PointerEvent) => {
    const at = spot(event)
    if (!at || !stand.to) return
    const [vx, vy] = speed(at.x, at.y, event.timeStamp)
    hand = [vx, vy]
    if (holding) {
      pile.hold(held, at.x, Math.max(0.05, at.y))
      wake()
    } else if (
      Math.abs(vx) + Math.abs(vy) > 0.004 &&
      pile.sweep(
        at.x,
        at.y,
        Math.max(-0.05, Math.min(0.05, vx)),
        Math.max(-0.05, Math.min(0.05, vy)),
        0.1,
      )
    )
      wake()
  }
  const onUp = () => {
    if (holding) pile.release(hand[0] * 0.8, hand[1] * 0.8)
    holding = false
    held = -1
    last = null
    wake()
  }
  host.addEventListener('pointerdown', onDown)
  host.addEventListener('pointermove', onMove)
  host.addEventListener('pointerup', onUp)
  host.addEventListener('pointercancel', onUp)
  host.addEventListener('pointerleave', () => {
    if (!holding) last = null
  })

  for (const mesh of solved.values()) mesh.visible = true
  parcel.visible = true
  Object.assign(stand, { v: 1, s: 0, to: 1 })
  for (let i = 1; i < total; i++) pour(i, 1)
  kinds[1] = true
  draw()
  await stage.compile()
  if (stage.gone) return null
  stage.start()
  return {
    ...scenes,
    setLive(next) {
      wanted = next
      if (ready) stage.setLive(next)
    },
    dispose() {
      host.removeEventListener('pointerdown', onDown)
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerup', onUp)
      host.removeEventListener('pointercancel', onUp)
      stage.dispose()
    },
  }
}

import * as THREE from 'three'

import {
  createStage,
  melt,
  type Rect,
  type View,
} from '../../machines/model/stage'
import type { HaulItem } from '../../night/haul'
import { growMeadow, type Meadow } from './meadow'
import { createMorningPile } from './morning-pile'
import { strokes, wallOf, type Setting } from './script-letters'
import { even, pour } from './smooth-letters'

/**
 * The 3D part of the morning, in metres: the name, poured in one piece, and a
 * small pile at each end of it. The paper city stands behind, in HTML.
 */
type Spot = Pick<Rect, 'x' | 'y'>
export type MorningScene = {
  /** The name rises letter by letter, and the pile rolls in. */
  rise: (items: readonly HaulItem[]) => void
  /** As it is when it is over. */
  settle: (items: readonly HaulItem[]) => void
  /** Cleared away again, under the pink sheet. */
  sleep: () => void
  /** 0 before dawn, 1 in the sun. */
  light: (dawn: number) => void
  setLive: (on: boolean) => void
  dispose: () => void
}

const TONES = ['#ff6a2b', '#ffd23f', '#a9c8ff', '#ffb6e1', '#b7e4c7', '#3d53d6']
const CREAM = '#fff6e8'
/** Places kept for what was taken from the machines. */
const TAKEN = 6

export async function mountMorning(
  host: HTMLElement,
  on: {
    ready: () => void
    lost: () => void
    /** Where the taken things are on the screen. */
    moved: (taken: Spot[]) => void
  },
): Promise<MorningScene | null> {
  const tall = host.clientWidth < host.clientHeight * 0.9
  const aspect = host.clientWidth / Math.max(1, host.clientHeight)
  const view: View = tall
    ? { x: 0, y: 1, z: 0, w: 1.8, h: 2.3, yaw: 0, pitch: 0.07, sx: 0, sy: 0 }
    : { x: 0, y: 0.9, z: 0, w: 3.9, h: 2.16, yaw: 0, pitch: 0.08, sx: 0, sy: 0 }
  const seen = Math.max(view.h, view.w / aspect)
  // The ground is just above the line of links, however tall the window is.
  view.y = seen / 2 - (tall ? 0.1 : 0.12)
  const half = Math.min(3, (seen * aspect) / 2 - 0.01)
  const R = tall ? 0.047 : 0.0585
  const DEEP = 1.35
  const settings: Setting[] = tall
    ? [
        { text: 'hima', wide: 1.52, x: 0, y: 0.6 },
        { text: 'one', wide: 1.16, x: 0, y: 0 },
      ]
    : [{ text: 'himaone', wide: 3.3, x: 0, y: 0 }]

  let ready = false
  let wanted = true
  const made = createStage(host, view, {
    ready: () => {
      // The first picture has everything in it, unseen, so nothing has to be
      // made ready later in the middle of the move.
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
  let since = performance.now()
  /** Give the page a frame whenever this has worked for a while. */
  const breathe = async () => {
    if (performance.now() - since < 7) return
    await new Promise((done) => setTimeout(done))
    since = performance.now()
  }

  // This scene brings its own ground.
  scene.traverse((it) => {
    if (it instanceof THREE.Mesh && it.material instanceof THREE.ShadowMaterial)
      it.visible = false
  })
  // Sunrise, low from the right and behind.
  const dawn = new THREE.DirectionalLight('#ffa36b', 0.55)
  dawn.position.set(3, 1.6, -1.6)
  scene.add(dawn)

  /* ── The name ── */
  const lines = strokes(settings, R)
  const skin = await pour(
    even(lines.map((line) => line.map((p) => [p.x, p.y] as const))),
    R,
    DEEP,
    tall ? 0.0165 : 0.0205,
    breathe,
  )
  if (stage.gone) return null
  const shape = keep(new THREE.BufferGeometry())
  shape.setAttribute('position', new THREE.BufferAttribute(skin.position, 3))
  shape.setAttribute('normal', new THREE.BufferAttribute(skin.normal, 3))
  shape.setIndex(new THREE.BufferAttribute(skin.index, 1))
  const up = { value: 1 }
  /** Letters stand up from left to right, a little too far, then back. */
  const rising = (shader: { uniforms: object; vertexShader: string }) => {
    Object.assign(shader.uniforms, { uUp: up })
    shader.vertexShader = `uniform float uUp;\n${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       float late = clamp(uUp * 1.75 - (position.x + 1.7) * 0.22, 0.0, 1.0) - 1.0;
       transformed.y *= max(0.0, 1.0 + late * late * (2.9 * late + 1.9));`,
    )
  }
  const enamel = keep(
    new THREE.MeshPhysicalMaterial({
      color: CREAM,
      roughness: 0.34,
      clearcoat: 0.75,
      clearcoatRoughness: 0.16,
    }),
  )
  enamel.onBeforeCompile = (shader) => {
    rising(shader)
    // The grass is mirrored in the lowest part of it.
    shader.vertexShader =
      `varying float vFoot;\n${shader.vertexShader}`.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvFoot = position.y;',
      )
    shader.fragmentShader =
      `varying float vFoot;\n${shader.fragmentShader}`.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         diffuseColor.rgb *= mix(vec3(0.60, 0.80, 0.62), vec3(1.0), smoothstep(-0.02, 0.2, vFoot));`,
      )
  }
  const name = new THREE.Mesh(shape, enamel)
  const shade = keep(new THREE.MeshDepthMaterial())
  shade.onBeforeCompile = rising
  name.customDepthMaterial = shade
  name.castShadow = name.receiveShadow = true
  name.frustumCulled = false
  scene.add(name)
  await breathe()

  /* ── The pile: what was taken comes first, then the rest ── */
  const many = tall ? 10 : 20
  const total = TAKEN + many
  const radii = Array.from({ length: total }, (_, i) =>
    i < TAKEN
      ? tall
        ? 0.085
        : 0.11
      : (tall ? 0.062 : 0.084) * (1 - ((i * 7) % 5) * 0.05),
  )
  const isDisc = (i: number) => i % 5 === 2
  const pile = createMorningPile(
    radii,
    { x: half, top: 1.7, z0: -0.2, z1: 0.42, lean: 1.1 },
    { points: wallOf(lines), r: R * 1.05 },
  )
  /** A capsule: a half in colour, another half, and the lip between. */
  const dome = (top: boolean) =>
    keep(
      melt([
        new THREE.SphereGeometry(
          1,
          26,
          9,
          0,
          Math.PI * 2,
          top ? 0 : Math.PI / 2,
          Math.PI / 2,
        ),
        new THREE.CylinderGeometry(1.03, 1.03, 0.07, 26, 1, true).translate(
          0,
          top ? 0.036 : -0.036,
          0,
        ),
      ]),
    )
  const shell = () =>
    keep(
      new THREE.MeshStandardMaterial({
        roughness: 0.22,
        side: THREE.DoubleSide,
      }),
    )
  const lows = new THREE.InstancedMesh(dome(false), shell(), total)
  const tops = new THREE.InstancedMesh(dome(true), shell(), total)
  const plate = new THREE.InstancedMesh(
    keep(new THREE.CylinderGeometry(1.16, 1.16, 0.07, 40)),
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
    keep(new THREE.CylinderGeometry(0.52, 0.52, 0.1, 28)),
    shell(),
    total,
  )
  for (const mesh of [lows, tops, plate, heart]) {
    mesh.castShadow = mesh.receiveShadow = true
    mesh.frustumCulled = false
    scene.add(keep(mesh))
  }
  const low = radii.map((_, i) => new THREE.Color(TONES[(i * 5 + 1) % 6]))
  const high = radii.map(
    (_, i) =>
      new THREE.Color(
        i % 3 === 1 || i < TAKEN ? CREAM : TONES[(i * 5 + 3) % 6],
      ),
  )
  /** Which of the taken ones are CDs. */
  const kinds = new Array<boolean>(TAKEN).fill(false)
  let shown = 0

  const m4 = new THREE.Matrix4()
  const p = new THREE.Vector3()
  const q = new THREE.Quaternion()
  const s = new THREE.Vector3()
  /** Only what is there is drawn: each kind is packed from the front. */
  const draw = () => {
    let round = 0
    let flat = 0
    for (let i = 0; i < total; i++) {
      if (!pile.state[i]) continue
      p.fromArray(pile.at, i * 3)
      q.fromArray(pile.turn, i * 4)
      m4.compose(p, q, s.setScalar(radii[i]))
      if (i < TAKEN ? kinds[i] : isDisc(i)) {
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

  const meadow: Meadow = growMeadow(stage, {
    half,
    small: tall,
    letters: wallOf(lines),
    pile,
  })
  await breathe()
  if (stage.gone) return null

  let run = 0
  stage.each((dt) => {
    const busy = pile.step(dt)
    if (busy) {
      draw()
      report()
    }
    return busy
  })
  function report() {
    on.moved(
      Array.from({ length: shown }, (_, i) => {
        if (!pile.state[i]) return { x: -999, y: -999 }
        const n = i * 3
        const [x, y] = stage.toScreen(
          pile.at[n],
          pile.at[n + 1],
          pile.at[n + 2] + radii[i],
        )
        return { x, y }
      }),
    )
  }

  const dress = (items: readonly HaulItem[]) => {
    shown = Math.min(TAKEN, items.length)
    items.slice(0, TAKEN).forEach((item, i) => {
      kinds[i] = item.kind === 'project'
      low[i].set(item.color)
    })
  }
  /** Every other one to the other end. */
  const drop = (i: number, height: number) => {
    const side = i % 2 ? 1 : -1
    pile.drop(
      i,
      side * (half - 0.1 - ((i * 0.618) % 1) * (tall ? 0.3 : 0.5)),
      height,
      [0.06, 0.3, 0.18, 0.34][(i >> 1) % 4],
    )
  }
  const clear = () => {
    run++
    pile.clear()
    up.value = 0
    name.visible = false
    pile.solid(false)
    draw()
    stage.refresh()
  }
  const wait = (ms: number) => play(ms, () => {})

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
  let held = -1
  let hand = [0, 0]
  const limit = (v: number) => Math.max(-0.05, Math.min(0.05, v))
  const onDown = (event: PointerEvent) => {
    const at = spot(event)
    if (!at || !name.visible) return
    last = { x: at.x, y: at.y, at: event.timeStamp }
    const i = pile.find(at.x, at.y)
    if (i >= 0 && event.pointerType !== 'touch') {
      held = i
      host.setPointerCapture(event.pointerId)
      pile.hold(i, at.x, at.y)
    } else pile.knock(at.x, 0.9)
    wake()
  }
  const onMove = (event: PointerEvent) => {
    const at = spot(event)
    // Over the grass, not over the sky.
    if (at) meadow.hand(at.y < 0.5 ? at.x : null, Math.max(-0.4, 0.42 - at.y))
    if (!at || !name.visible) return
    const dt = last ? Math.max(4, event.timeStamp - last.at) : 16
    hand = last
      ? [((at.x - last.x) / dt) * 8.3, ((at.y - last.y) / dt) * 8.3]
      : [0, 0]
    last = { x: at.x, y: at.y, at: event.timeStamp }
    if (held >= 0) {
      pile.hold(held, at.x, Math.max(0.05, at.y))
      wake()
    } else if (
      Math.abs(hand[0]) + Math.abs(hand[1]) > 0.004 &&
      pile.sweep(at.x, at.y, limit(hand[0]), limit(hand[1]), 0.1)
    )
      wake()
  }
  const onUp = () => {
    if (held >= 0) pile.release(hand[0] * 0.8, hand[1] * 0.8)
    meadow.hand(null)
    held = -1
    last = null
    wake()
  }
  const onLeave = () => {
    meadow.hand(null)
    if (held < 0) last = null
  }
  const hands = [
    ['pointerdown', onDown],
    ['pointermove', onMove],
    ['pointerup', onUp],
    ['pointercancel', onUp],
    ['pointerleave', onLeave],
  ] as const
  for (const [kind, does] of hands) host.addEventListener(kind, does)

  for (let i = 0; i < total; i++) drop(i, 1)
  kinds[1] = true
  draw()
  await stage.compile()
  if (stage.gone) return null
  meadow.light(0)
  stage.start()

  return {
    rise(items) {
      clear()
      dress(items)
      const me = run
      const mine = () => me === run && !stage.gone
      name.visible = true
      const go = async () => {
        void play(1700, (t) => {
          if (mine()) up.value = t
        })
        await wait(900)
        if (!mine()) return
        pile.solid(true)
        for (let i = TAKEN; i < total; i++) {
          if (!mine()) return
          drop(i, seen + 0.2)
          if (i % 2) await wait(70)
        }
        for (let i = 0; i < shown; i++) {
          await wait(160)
          if (!mine()) return
          drop(i, seen + 0.2)
        }
      }
      void go()
      wake()
    },
    settle(items) {
      clear()
      dress(items)
      up.value = 1
      name.visible = true
      pile.solid(true)
      for (let i = TAKEN; i < total; i++) drop(i, 0.4 + (i / total) * 2.2)
      for (let i = 0; i < shown; i++) drop(i, 2.9 + i * 0.25)
      pile.settle()
      draw()
      report()
      stage.refresh()
    },
    sleep: clear,
    light: meadow.light,
    setLive(next) {
      wanted = next
      if (ready) stage.setLive(next)
    },
    dispose() {
      for (const [kind, does] of hands) host.removeEventListener(kind, does)
      meadow.dispose()
      stage.dispose()
    },
  }
}

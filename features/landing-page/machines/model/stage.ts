import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

import { clamp, mix } from '../../obi/maths'

export type Rect = { x: number; y: number; w: number; h: number }
/** What the camera looks at, and the least it must show, in metres. */
export type View = {
  x: number
  y: number
  z: number
  w: number
  h: number
  yaw: number
  pitch: number
  /** Move the picture right or up by a share of the screen. */
  sx: number
  sy: number
}
type Tween = {
  from: number
  ms: number
  step: (t: number) => void
  done: () => void
}

/** One canvas, one camera and one set of lights, for both machines. */
export function createStage(
  host: HTMLElement,
  first: View,
  on: { ready: () => void; lost: () => void; moved: () => void },
) {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
  } catch {
    return null
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  // Redrawn only while something moves, not while the camera does.
  renderer.shadowMap.autoUpdate = false
  renderer.toneMapping = THREE.NoToneMapping
  host.replaceChildren(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(26, 1, 0.05, 30)
  const tan = Math.tan((camera.fov * Math.PI) / 360)
  const rubbish: { dispose: () => void }[] = []
  const keep = <T extends { dispose: () => void }>(thing: T) => {
    rubbish.push(thing)
    return thing
  }

  /* A quiet studio, and one warm key light. */
  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = keep(pmrem.fromScene(new RoomEnvironment(), 0.05))
  pmrem.dispose()
  scene.environment = room.texture
  scene.environmentIntensity = 0.37
  const key = new THREE.DirectionalLight('#fff6e9', 1.55)
  key.position.set(-1.9, 3.4, 3.2)
  key.target.position.set(0, 0.8, -0.3)
  key.castShadow = true
  key.shadow.mapSize.setScalar(2048)
  key.shadow.radius = 4
  key.shadow.normalBias = 0.008
  Object.assign(key.shadow.camera, {
    left: -2.1,
    right: 2.1,
    top: 1.8,
    bottom: -1.8,
    near: 1,
    far: 9,
  })
  scene.add(key, key.target)
  const floor = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(12, 6).rotateX(-Math.PI / 2)),
    keep(new THREE.ShadowMaterial({ color: '#0c1036', opacity: 0.42 })),
  )
  floor.receiveShadow = true
  scene.add(floor)

  /* ── Time ── */
  const tweens = new Set<Tween>()
  const parts: ((dt: number) => boolean | 'calm')[] = []
  let ready = false
  let live = true
  let gone = false
  let started = false
  let raf = 0
  let last = 0
  let snap = true
  let restless = false
  let dragX = 0
  let dragY = 0
  let target = first
  /** A machine can ask for the camera while something falls. */
  let asked: View | null = null
  const eye = { ...first }

  const frame = (dt: number) => {
    const to = asked ?? target
    const pull = snap ? 1 : 1 - Math.exp(-dt * (asked ? 5.4 : 9))
    let far = 0
    for (const k of Object.keys(eye) as (keyof View)[]) {
      const goal =
        to[k] + (k === 'yaw' ? dragX * 0.1 : k === 'pitch' ? dragY * 0.04 : 0)
      far += Math.abs(goal - eye[k])
      eye[k] = mix(eye[k], goal, pull)
    }
    const d = Math.max(eye.h / 2 / tan, eye.w / 2 / tan / camera.aspect)
    const right = -eye.sx * 2 * d * tan * camera.aspect
    const up = -eye.sy * 2 * d * tan
    const [cos, sin] = [Math.cos(eye.yaw), Math.sin(eye.yaw)]
    const x = eye.x + right * cos
    const y = eye.y + up
    const z = eye.z - right * sin
    camera.position.set(
      x + sin * Math.cos(eye.pitch) * d,
      y + Math.sin(eye.pitch) * d,
      z + cos * Math.cos(eye.pitch) * d,
    )
    camera.lookAt(x, y, z)
    camera.updateMatrixWorld()
    snap = false
    return far > 0.0012
  }

  const tick = (now: number) => {
    raf = 0
    if (gone || !live || !started) return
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
    let calm = false
    for (const part of parts) {
      const moved = part(dt)
      if (moved === 'calm') calm = true
      else if (moved) busy = true
    }
    const moving = frame(dt)
    if (moving || !ready) on.moved()
    if (busy || restless || !ready) renderer.shadowMap.needsUpdate = true
    restless = busy
    renderer.render(scene, camera)
    if (!ready) {
      ready = true
      // Parts that first show during a sale: prepare them now.
      renderer.compile(scene, camera)
      on.ready()
    }
    if (busy || moving || calm) wake()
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
    snap = true
    eye.w += 0.01
    wake()
  })
  const onMove = (event: PointerEvent) => {
    // Hold the view still while someone holds a handle.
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

  const v = new THREE.Vector3()
  const toScreen = (x: number, y: number, z: number) => {
    v.set(x, y, z).project(camera)
    return [
      ((v.x + 1) / 2) * host.clientWidth,
      ((1 - v.y) / 2) * host.clientHeight,
    ] as const
  }

  return {
    scene,
    camera,
    keep,
    toScreen,
    wake,
    /**
     * Run `part` every frame. It says whether it still moves; `calm` means it
     * does, but the shadows can stay as they are.
     */
    each: (part: (dt: number) => boolean | 'calm') => void parts.push(part),
    play: (ms: number, step: (t: number) => void, wait = 0) =>
      new Promise<void>((done) => {
        tweens.add({ from: performance.now() + wait, ms, step, done })
        wake()
      }),
    /** Draw the shadows once more. */
    refresh() {
      restless = true
      wake()
    },
    /** Everything is printed: start drawing. */
    start() {
      started = true
      size.observe(host)
    },
    /** Shaders, made by the driver in the background where it can. */
    compile: () => renderer.compileAsync(scene, camera),
    prepare: (texture: THREE.Texture) => renderer.initTexture(texture),
    view(next: View) {
      target = next
      wake()
    },
    ask(next: View | null) {
      asked = next
      wake()
    },
    asking: () => asked !== null,
    /** How far away a thing `tall` metres high fills `share` of the screen. */
    reach: (tall: number, share: number) =>
      tall / (Math.min(share, 0.62 * camera.aspect) * 2 * tan),
    /** Where a flat, upright rectangle in the scene is on the screen. */
    rect(x: number, y: number, z: number, w: number, h: number): Rect {
      let [l, t, r, b] = [Infinity, Infinity, -Infinity, -Infinity]
      for (const a of [-0.5, 0.5])
        for (const c of [-0.5, 0.5]) {
          const [px, py] = toScreen(x + a * w, y + c * h, z)
          l = Math.min(l, px)
          r = Math.max(r, px)
          t = Math.min(t, py)
          b = Math.max(b, py)
        }
      return { x: l, y: t, w: r - l, h: b - t }
    },
    setLive(next: boolean) {
      live = next
      last = 0
      wake()
    },
    get gone() {
      return gone
    },
    dispose() {
      gone = true
      cancelAnimationFrame(raf)
      size.disconnect()
      renderer.domElement.removeEventListener('webglcontextlost', onLost)
      host.parentElement?.removeEventListener('pointermove', onMove)
      rubbish.forEach((thing) => thing.dispose())
      renderer.dispose()
      host.replaceChildren()
    },
  }
}
export type Stage = NonNullable<ReturnType<typeof createStage>>

/* ── Shapes both machines are made of ── */

export const box = (
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  r: number,
  smooth: boolean,
) =>
  new RoundedBoxGeometry(
    w,
    h,
    d,
    smooth ? 3 : 1,
    Math.min(r, w / 2.1, h / 2.1, d / 2.1),
  ).translate(x, y, z)

export const drum = (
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

export const rounded = (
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

/** Many shapes as one, and the small ones let go. */
export const melt = (parts: THREE.BufferGeometry[]) => {
  const plain = parts.map((g) => (g.index ? g.toNonIndexed() : g))
  const merged = mergeGeometries(plain)!
  for (const g of [...parts, ...plain]) g.dispose()
  return merged
}

/** A flat piece of print, cut from a sheet. */
export const cut = (
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
  [bx, by, bw, bh]: readonly [number, number, number, number],
  [sw, sh]: readonly [number, number],
) => {
  const g = new THREE.PlaneGeometry(w, h).translate(x, y, z)
  const uv = g.getAttribute('uv') as THREE.BufferAttribute
  for (let i = 0; i < 4; i++)
    uv.setXY(
      i,
      (bx + uv.getX(i) * bw) / sw,
      1 - (by + (1 - uv.getY(i)) * bh) / sh,
    )
  return g
}

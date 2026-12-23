import * as THREE from 'three'

import { buildCorner, RAIL_Y, RAIL_Z } from './corner'
import { createLens } from './lens'
import { ModelKit } from './model-kit'
import { trainCar } from './parts'
import { printCorner, PrintSheet } from './print-sheet'
import { createDaylight, createPace } from './stage'
import { createNoise, createSurface } from './surface'
import { bakeGlow, bakeShade, type Bounds } from './volumes'

export type ShotId = 'corner' | 'wall' | 'shops' | 'train'

type Shot = {
  t: readonly [number, number, number]
  az: number
  el: number
  /** Metres that must fit across; `h` is what must fit down. */
  w: number
  h: number
  /** Metres either side of the subject that stay sharp. */
  focus: number
}

const SHOTS: Record<ShotId, Shot> = {
  corner: { t: [-0.5, 9.2, -4], az: -27, el: 16, w: 62, h: 34, focus: 21 },
  wall: { t: [-14.6, 3.9, 0], az: 0, el: 5, w: 25, h: 9.5, focus: 9 },
  shops: { t: [19.2, 7.2, 0], az: -30, el: 9, w: 24, h: 17.5, focus: 10 },
  train: { t: [0.6, 12, -17], az: 27, el: 7, w: 18, h: 9.6, focus: 8 },
}

const BOUNDS: Bounds = { min: [-64, -1, -54], size: [128, 40, 76] }
const RAD = Math.PI / 180
const FOV = 22

export type LookTest = {
  setDusk: (dusk: boolean) => void
  setShot: (shot: ShotId) => void
  dispose: () => void
}

const ease = (t: number) => t * t * (3 - 2 * t)

export function mountLookTest(
  host: HTMLElement,
  projects: readonly { title: string; genre: string }[],
  start: { dusk: boolean; shot: ShotId; reduced: boolean },
  onReady: () => void,
): LookTest | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: 'high-performance',
    })
  } catch {
    return null
  }
  const compact = window.matchMedia('(max-width: 768px)').matches
  const sharp = Math.min(window.devicePixelRatio || 1, 1.5)
  renderer.setPixelRatio(sharp)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.info.autoReset = false
  host.replaceChildren(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 20, 320)
  const lens = createLens(4)

  /* ── Print, cut, bake ── */
  const timing: Record<string, number> = {}
  let mark = performance.now()
  const lap = (name: string) => {
    const now = performance.now()
    timing[name] = Math.round(now - mark)
    mark = now
  }
  const sheet = new PrintSheet(compact ? 0.5 : 1)
  const prints = printCorner(sheet, projects)
  const kit = new ModelKit()
  buildCorner(kit, prints)
  lap('model')
  const noise = createNoise()
  lap('noise')
  const { material, uniforms } = createSurface(noise, sheet.texture, BOUNDS)
  const shade = bakeShade(kit.solids, BOUNDS)
  lap('shade')
  const glow = bakeGlow(kit.emitters, BOUNDS)
  lap('glow')
  uniforms.uShade.value = shade
  uniforms.uGlow.value = glow

  const city = new THREE.Mesh(kit.geometry(), material)
  city.castShadow = city.receiveShadow = true
  const trainKit = new ModelKit()
  trainCar(trainKit, prints, 0, true)
  trainCar(trainKit, prints, -20, false)
  trainCar(trainKit, prints, -40, false)
  const train = new THREE.Mesh(trainKit.geometry(), material)
  train.castShadow = train.receiveShadow = true
  train.frustumCulled = false
  scene.add(city, train)
  lap('upload')

  /* ── Light ── */
  const toSun = new THREE.Vector3(-0.42, 0.62, 0.62).normalize()
  const daylight = createDaylight(renderer, scene, toSun, [uniforms], lens)
  const { sun, fog } = daylight
  sun.position
    .copy(toSun)
    .multiplyScalar(110)
    .add(new THREE.Vector3(4, 0, -12))
  sun.target.position.set(4, 0, -12)
  sun.shadow.mapSize.setScalar(compact ? 2048 : 4096)
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.05
  sun.shadow.radius = 2.4
  Object.assign(sun.shadow.camera, {
    left: -52,
    right: 52,
    top: 44,
    bottom: -40,
    near: 20,
    far: 210,
  })

  /* ── State ── */
  let dusk = start.dusk ? 1 : 0
  let duskTo = dusk
  let from = SHOTS[start.shot]
  let to = from
  let move = 1
  let shotNow = start.shot
  let dragX = 0
  let dragY = 0
  let lookX = 0
  let lookY = 0
  let clock = 0
  let last = 0
  let raf = 0
  let gone = false
  let ready = false
  let frozen = false
  let odd = false

  const size = new THREE.Vector2()
  const resize = () => {
    const [w, h] = [host.clientWidth || 1, host.clientHeight || 1]
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    renderer.getDrawingBufferSize(size)
    lens.setSize(size.x, size.y)
  }

  const pace = createPace(renderer, sharp, resize)

  const lerp = (a: number, b: number, t: number) => a + (b - a) * t
  const frame = () => {
    const e = ease(move)
    const at = (k: 'az' | 'el' | 'w' | 'h' | 'focus') => lerp(from[k], to[k], e)
    // A tall screen crops the sides instead of shrinking the street.
    const crop = camera.aspect < 0.8 ? 0.78 : 1
    const span = Math.max(at('h'), (at('w') * crop) / camera.aspect)
    const d = span / 2 / Math.tan((FOV * RAD) / 2)
    const az = (at('az') + lookX) * RAD
    const el = Math.max(1.5, at('el') + lookY) * RAD
    const [x, y, z] = [0, 1, 2].map((i) => lerp(from.t[i], to.t[i], e))
    camera.position.set(
      x + Math.sin(az) * Math.cos(el) * d,
      y + Math.sin(el) * d,
      z + Math.cos(az) * Math.cos(el) * d,
    )
    camera.near = Math.max(1, d - 60)
    camera.far = d + 520
    camera.lookAt(x, y, z)
    camera.updateProjectionMatrix()
    fog.near = d + 30
    fog.far = d + 190
    uniforms.uFocus.value = d
    uniforms.uRange.value = at('focus')
  }

  /** The local waits in the gap, leaves, and the next one pulls in. */
  const trainAt = (t: number) => {
    const c = t % 26
    if (c < 9) return 0
    if (c < 17) return ((c - 9) / 8) ** 2 * 130
    const k = 1 - (c - 17) / 9
    return -150 * k * k
  }

  const tick = (now: number) => {
    raf = 0
    if (gone || document.hidden) return
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016)
    if (ready && move === 1) pace(last ? now - last : 0)
    last = now
    if (start.reduced) {
      dusk = duskTo
      move = 1
    } else {
      clock += dt
      const step = dt / 2.2
      dusk = Math.min(1, Math.max(0, dusk + Math.sign(duskTo - dusk) * step))
      if (Math.abs(duskTo - dusk) < step) dusk = duskTo
      move = Math.min(1, move + dt / 1.8)
    }
    lookX += (dragX - lookX) * Math.min(1, dt * 7)
    lookY += (dragY - lookY) * Math.min(1, dt * 7)
    const x = -5.2 + trainAt(clock)
    if ((!frozen && train.position.x !== x) || !ready) {
      train.position.set(x, RAIL_Y, RAIL_Z + 1.98)
      // Shadows of a moving train are redrawn every other frame.
      odd = !odd
      if (odd || !ready) renderer.shadowMap.needsUpdate = true
    }
    daylight.set(dusk)
    frame()
    renderer.info.reset()
    lens.render(renderer, scene, camera)
    if (!ready) {
      ready = true
      lap('first frame')
      onReady()
    }
    wake()
  }
  const wake = () => {
    if (!raf && !gone && !document.hidden) raf = requestAnimationFrame(tick)
  }

  /* ── Look around, a little ── */
  let held: [number, number, number, number] | null = null
  const canvas = renderer.domElement
  const onDown = (e: PointerEvent) => {
    held = [e.clientX, e.clientY, dragX, dragY]
    canvas.setPointerCapture(e.pointerId)
  }
  const onMove = (e: PointerEvent) => {
    if (!held) return
    dragX = Math.max(-34, Math.min(34, held[2] - (e.clientX - held[0]) * 0.1))
    dragY = Math.max(-9, Math.min(26, held[3] + (e.clientY - held[1]) * 0.08))
  }
  const onUp = () => (held = null)
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onUp)
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  const onVisible = () => {
    last = 0
    wake()
  }
  document.addEventListener('visibilitychange', onVisible)
  resize()

  void sheet.paint().then(() => {
    if (!gone) wake()
  })

  if (process.env.NODE_ENV !== 'production') {
    Object.assign(window, {
      __look: {
        renderer,
        camera,
        scene,
        timing,
        triangles: kit.triangles + trainKit.triangles,
        emitters: kit.emitters.length,
        solids: kit.solids.length,
        material,
        lens,
        toSize: (dpr: number) => {
          renderer.setPixelRatio(dpr)
          resize()
        },
        still: (v: boolean) => {
          frozen = v
        },
        jump: (shot: ShotId, t: number) => {
          from = to = SHOTS[shot]
          move = 1
          dusk = duskTo = t
          dragX = dragY = lookX = lookY = 0
        },
      },
    })
  }

  return {
    setDusk: (next) => {
      duskTo = next ? 1 : 0
    },
    setShot: (next) => {
      if (next === shotNow) return
      // Always have a train to look at: it is just pulling in.
      if (next === 'train') clock = start.reduced ? 0 : 20
      from = SHOTS[shotNow]
      to = SHOTS[next]
      shotNow = next
      move = 0
      dragX = dragY = 0
    },
    dispose: () => {
      gone = true
      cancelAnimationFrame(raf)
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisible)
      city.geometry.dispose()
      train.geometry.dispose()
      material.dispose()
      noise.dispose()
      sheet.texture.dispose()
      shade.dispose()
      glow.dispose()
      daylight.dispose()
      lens.dispose()
      renderer.dispose()
      host.replaceChildren()
    },
  }
}

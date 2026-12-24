import * as THREE from 'three'

import { createBirds } from './city-birds'
import { buildCity, buildStationShell, STATION } from './city-map'
import { createMovers } from './city-movers'
import { createPlatform } from './city-platform'
import { station } from './corner'
import { createLens } from './lens'
import { ModelKit, paint, paving } from './model-kit'
import { TOWN } from './paper-town'
import { keiCar, lampPost, tree } from './parts'
import { printCity, PrintSheet } from './print-sheet'
import { type SpotId, SPOTS, spotViews } from './spots'
import { createDaylight, createPace } from './stage'
import { createNoise, createSurface } from './surface'
import { bakeGlow, bakeShade, type Bounds } from './volumes'

export type CityShot = 'city' | 'wall'
/** Where the wall's board lands on the screen, in CSS pixels. */
export type BoardFrame = { x: number; y: number; width: number }
/** A place's outline on the screen: SVG points in CSS pixels, and its box. */
export type SpotMark = {
  id: SpotId
  points: string
  box: readonly [number, number, number, number]
}
export type City = {
  /** 0 is the whole city in late-morning sun, 1 the Station Wall at dusk. */
  setRide: (progress: number) => void
  /** 0 day, 1 sunset, 2 night. `null` gives the hour back to the scroll. */
  setHour: (hour: number | null) => void
  setShot: (shot: CityShot) => void
  /** A step closer (1) or further (-1), within a small range. */
  zoom: (step: number) => void
  /** A step higher (1) or lower (-1), down to the front railway. */
  tilt: (step: number) => void
  /** Fly to a place, or `null` to come back to the whole city. */
  visit: (spot: SpotId | null) => void
  /** Stand the town up out of the clouds, over this many seconds. */
  open: (seconds: number) => void
  /** Hold the trains. The camera still answers the scroll. */
  setPaused: (paused: boolean) => void
  /** Draw nothing while the reader is somewhere else on the page. */
  setVisible: (visible: boolean) => void
  dispose: () => void
}

const RAD = Math.PI / 180
const FOV = 30
/** The air over the city, and the finer air around the Station Wall. */
const CITY: Bounds = { min: [-300, -4, -270], size: [600, 96, 480] }
const NEAR: Bounds = { min: [-34, -1, -96], size: [70, 24, 54] }

type Dot = readonly [number, number, ...number[]]
/** The outline round a set of points: the monotone chain. */
function hull(points: readonly Dot[]): Dot[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const turn = (o: Dot, a: Dot, b: Dot) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const half = (list: Dot[]) => {
    const out: Dot[] = []
    for (const p of list) {
      while (out.length > 1 && turn(out.at(-2)!, out.at(-1)!, p) <= 0) out.pop()
      out.push(p)
    }
    return out.slice(0, -1)
  }
  return [...half(sorted), ...half(sorted.reverse())]
}

const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)

/** Screens taller than this get the word in two rows. */
export const isStacked = (w: number, h: number) => w / h < 0.85

export function mountCity(
  host: HTMLElement,
  projects: readonly { title: string; genre: string }[],
  start: {
    /** An hour the reader has already picked. */
    hour: number | null
    shot: CityShot
    reduced: boolean
    /** Wait under the clouds until `open` is called. */
    folded?: boolean
  },
  on: {
    ready: () => void
    lost?: () => void
    board?: (frame: BoardFrame) => void
    /** `null` while there is nothing to press. */
    spots?: (marks: SpotMark[] | null) => void
  },
): City | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: 'high-performance',
    })
  } catch {
    return null
  }
  const light = window.matchMedia('(max-width: 768px)').matches
  const stacked = isStacked(host.clientWidth || 1, host.clientHeight || 1)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.info.autoReset = false
  host.replaceChildren(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 1600)
  const lens = createLens(4)

  const timing: Record<string, number> = {}
  const weight: Record<string, number> = {}
  let mark = performance.now()
  const lap = (name: string) => {
    const now = performance.now()
    timing[name] = Math.round(now - mark)
    mark = now
  }

  /* ── Print, cut, bake ── */
  const sheet = new PrintSheet(light ? 0.5 : 0.75)
  const prints = printCity(sheet, projects)
  const cityKit = new ModelKit()
  buildCity(cityKit, prints, { stacked, light })
  lap('city')
  const shellKit = new ModelKit()
  buildStationShell(shellKit, prints)
  const wallKit = new ModelKit()
  wallKit.at(STATION.x, 0.05, STATION.z, 0, () => {
    wallKit.crate(66, 0.12, 24, paving(), -14.8, 0, -7)
    station(wallKit, prints, false)
    lampPost(wallKit, -10.4, 4.3)
    tree(wallKit, -26, 0.15, 3.5, 5, TOWN.pink, 8)
    keiCar(wallKit, -5.4, 7.1, 0, '#ffd23f', '#fffaf1')
    wallKit.crate(66, 0.02, 0.5, paint('#e3b23a', 0.7), -14.8, 0.15, 3.2)
  })
  lap('station')
  const noise = createNoise()
  const cell = light ? 3 : 2
  const far = createSurface(noise, sheet.texture, CITY, cell)
  const near = createSurface(noise, sheet.texture, NEAR, 0.5)
  lap('noise')
  const bakes = [
    bakeShade([...cityKit.solids, ...shellKit.solids], CITY, cell),
    bakeGlow(
      [...cityKit.emitters, ...shellKit.emitters],
      CITY,
      light ? 4 : 3,
      40,
    ),
    bakeShade(wallKit.solids, NEAR, 0.5),
    bakeGlow(wallKit.emitters, NEAR, 1),
  ]
  far.uniforms.uShade.value = bakes[0]
  far.uniforms.uGlow.value = bakes[1]
  near.uniforms.uShade.value = bakes[2]
  near.uniforms.uGlow.value = bakes[3]
  const [nx, ny, nz] = stacked ? [48, 50, 14] : [102, 34, 5]
  far.uniforms.uNameMin.value.set(-nx, 1.5, -nz)
  far.uniforms.uNameMax.value.set(nx, ny, nz)
  lap('bake')

  const mask = far.shadow.clone()
  mask.onBeforeCompile = far.shadow.onBeforeCompile
  mask.colorWrite = false
  mask.polygonOffset = true
  mask.polygonOffsetFactor = 1
  mask.polygonOffsetUnits = 2
  const solid = (
    kit: ModelKit,
    { material, shadow }: ReturnType<typeof createSurface>,
  ) => {
    const mesh = new THREE.Mesh(kit.geometry(), material)
    mesh.customDepthMaterial = shadow
    mesh.castShadow = mesh.receiveShadow = true
    mesh.matrixAutoUpdate = false
    scene.add(mesh)
    // Depth first: the dear surface shader then runs once a pixel, however
    // many buildings stand behind each other.
    const veil = new THREE.Mesh(mesh.geometry, mask)
    veil.renderOrder = -1
    mesh.add(veil)
    return mesh
  }
  const city = solid(cityKit, far)
  const shell = solid(shellKit, far)
  const wall = solid(wallKit, near)
  Object.assign(weight, {
    city: cityKit.triangles,
    shell: shellKit.triangles,
    wall: wallKit.triangles,
  })
  const people = createPlatform(near.material)
  scene.add(people.group)
  const movers = createMovers(far.material, light, stacked)
  scene.add(movers.group)
  const birds = createBirds(far.material, light, stacked)
  scene.add(birds.group)
  lap('upload')

  /* ── Light ── */
  const toSun = new THREE.Vector3(-0.46, 0.6, 0.58).normalize()
  const daylight = createDaylight(
    renderer,
    scene,
    toSun,
    [far.uniforms, near.uniforms],
    lens,
  )
  const { sun, fog } = daylight
  sun.target.position.set(0, 0, -30)
  sun.position.copy(toSun).multiplyScalar(420).add(sun.target.position)
  sun.shadow.mapSize.setScalar(light ? 2048 : 4096)
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.35
  sun.shadow.radius = 1.6
  Object.assign(sun.shadow.camera, {
    left: -270,
    right: 270,
    top: 200,
    bottom: -190,
    near: 60,
    far: 800,
  })

  /* ── The flight: two views and two points between them ── */
  let picked = start.hour
  let dusk = picked ?? 0
  let duskTo = dusk
  /** Where the scroll would have the sun. */
  let scrolled = 0
  let along = start.shot === 'wall' ? 1 : 0
  let alongTo = along
  let dragX = 0
  /** -1 low behind the front railway, 0 the opening view, 1 high. */
  let dragT = 0
  /** -1 pulled back, 1 closer. */
  let dragZ = 0
  let lookX = 0
  let lookT = 0
  let lookZ = 0
  let clock = 0
  let last = 0
  let raf = 0
  let gone = false
  let ready = false
  let frames = 0
  let closeUp: boolean | null = null
  let paused = false
  let visible = true
  let lost = false
  /** 0 folded under the clouds, 1 standing. */
  let rise = start.folded && !start.reduced ? 0 : 1
  let riseFor = 0
  let lagging = 0

  /* ── A place being visited ── */
  const views = spotViews(stacked)
  const spotEye = new THREE.Vector3()
  const spotAim = new THREE.Vector3()
  let zoom = 0
  let zoomTo = 0
  let visiting: SpotId | null = null
  let said = ''
  const marked = new THREE.Vector3()
  const report = () => {
    if (!on.spots) return
    const open =
      ready && rise === 1 && !visiting && zoom === 0 && alongTo < 0.02
    camera.updateMatrixWorld()
    const marks = open
      ? SPOTS.flatMap(({ id }) => {
          const on = views[id].shape.map((p) => {
            marked.fromArray(p).project(camera)
            return [
              Math.round(((marked.x + 1) / 2) * host.clientWidth),
              Math.round(((1 - marked.y) / 2) * host.clientHeight),
              marked.z,
            ] as const
          })
          if (on.some(([, , z]) => z > 1)) return []
          const ring = hull(on)
          const xs = ring.map((p) => p[0])
          const ys = ring.map((p) => p[1])
          const [x0, y0] = [Math.min(...xs), Math.min(...ys)]
          const [x1, y1] = [Math.max(...xs), Math.max(...ys)]
          if (x1 < 0 || y1 < 0 || x0 > host.clientWidth) return []
          if (y0 > host.clientHeight) return []
          const box = [x0, y0, x1 - x0, y1 - y0] as const
          return [
            { id, box, points: ring.map((p) => `${p[0]},${p[1]}`).join(' ') },
          ]
        })
      : null
    const next = JSON.stringify(marks)
    if (next === said) return
    said = next
    on.spots(marks)
  }
  /* Low and back, behind the Loop's near side: its trains cross the front of
     the picture with the whole town behind them. */
  const railEye = new THREE.Vector3(
    ...(stacked ? [-12, 62, 348] : [-26, 34, 236]),
  )
  const railAim = new THREE.Vector3(0, stacked ? 4 : -5, 0)
  const aimAt = (id: SpotId) => {
    const v = views[id]
    spotAim.fromArray(v.at)
    if (v.eye) spotEye.fromArray(v.eye)
    else spotEye.copy(shot(v.at, v.az!, v.el!, v.w!, v.h!)[0])
  }

  const eye = new THREE.CatmullRomCurve3()
  const aim = new THREE.CatmullRomCurve3()
  const size = new THREE.Vector2()
  /** Distance at which `w` by `h` metres fill the frame. */
  const reach = (w: number, h: number) =>
    Math.max(h, w / camera.aspect) / 2 / Math.tan((FOV * RAD) / 2)
  const shot = (
    t: readonly [number, number, number],
    az: number,
    el: number,
    w: number,
    h: number,
  ) => {
    const d = reach(w, h)
    return [
      new THREE.Vector3(
        t[0] + Math.sin(az * RAD) * Math.cos(el * RAD) * d,
        t[1] + Math.sin(el * RAD) * d,
        t[2] + Math.cos(az * RAD) * Math.cos(el * RAD) * d,
      ),
      new THREE.Vector3(...t),
    ] as const
  }
  const plot = () => {
    const [e0, a0] = stacked
      ? shot([0, 26, -6], -9, 17, 118, 200)
      : shot([0, 13, 0], -10, 16.5, 262, 146)
    const [e1, a1] = stacked
      ? shot([STATION.x - 18.6, 3.6, STATION.z], 0, 4, 11.8, 9.5)
      : shot([STATION.x - 16.4, 4, STATION.z], 0, 4, 20, 9.5)
    eye.points = [
      e0,
      new THREE.Vector3(e0.x * 0.35, stacked ? 84 : 66, 84),
      new THREE.Vector3(STATION.x * 0.3, stacked ? 62 : 42, 2),
      e1,
    ]
    aim.points = [
      a0,
      new THREE.Vector3(0, 22, -20),
      new THREE.Vector3(0, 6, -72),
      a1,
    ]
    // The wall's board, seen from where the camera will stop.
    const { near: n0, far: f0 } = camera
    camera.near = 1
    camera.far = 1500
    camera.position.copy(e1)
    camera.lookAt(a1)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    const mark = (x: number, y: number) => {
      const p = new THREE.Vector3(STATION.x + x, y, STATION.z + 0.36)
      p.project(camera)
      return [
        ((p.x + 1) / 2) * host.clientWidth,
        ((1 - p.y) / 2) * host.clientHeight,
      ]
    }
    const [left, top] = mark(-18.6 - 5.15, 6.1)
    const [right, bottom] = mark(-18.6 + 5.15, 1.15)
    on.board?.({
      x: (left + right) / 2,
      y: (top + bottom) / 2,
      width: right - left,
    })
    camera.near = n0
    camera.far = f0
  }
  const resize = () => {
    const [w, h] = [host.clientWidth || 1, host.clientHeight || 1]
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    renderer.getDrawingBufferSize(size)
    lens.setSize(size.x, size.y)
    plot()
    if (visiting) aimAt(visiting)
    if (ready) wake()
  }
  const pace = createPace(
    renderer,
    // A big window gets fewer pixels a point, never more work.
    Math.max(
      0.75,
      Math.min(
        window.devicePixelRatio || 1,
        light ? 1.75 : 1.25,
        Math.sqrt(
          (light ? 2_000_000 : 2_300_000) /
            (host.clientWidth * host.clientHeight || 1),
        ),
      ),
    ),
    resize,
  )

  const target = new THREE.Vector3()
  const offset = new THREE.Vector3()
  const turn = new THREE.Spherical()
  const frame = () => {
    const e = ease(along)
    eye.getPoint(e, camera.position)
    aim.getPoint(e, target)
    if (lookT < 0) {
      camera.position.lerp(railEye, -lookT * (1 - e))
      target.lerp(railAim, -lookT * (1 - e))
    }
    if (zoom > 0) {
      const z = ease(zoom)
      camera.position.lerp(spotEye, z)
      target.lerp(spotAim, z)
    }
    offset.copy(camera.position).sub(target)
    const range = offset.length()
    turn.setFromVector3(offset)
    turn.theta += lookX * RAD
    turn.phi = Math.max(
      0.35,
      Math.min(1.53, turn.phi - Math.max(0, lookT) * 16 * RAD),
    )
    turn.radius *= 1 - lookZ * (lookZ > 0 ? 0.2 : 0.14)
    camera.position.setFromSpherical(turn).add(target)
    // One crane shot: it starts in the clouds and comes down, so the clouds go
    // up the screen and the town comes up after them.
    const crane = (1 - rise) ** 3
    camera.position.y += range * 0.14 * crane
    target.y += range * 0.86 * crane
    camera.lookAt(target)
    const d = range
    camera.near = Math.max(1, d * 0.12)
    camera.far = 1500
    camera.updateProjectionMatrix()
    fog.near = d * 1.5
    fog.far = Math.max(420, d * 9)
    for (const { uniforms } of [far, near]) {
      uniforms.uFocus.value = d
      // A wide field in focus from the air, a shallow one at the wall.
      uniforms.uRange.value = 9 + (1 - e) * 900
    }
    if (far.uniforms.uRise.value !== rise) {
      far.uniforms.uRise.value = rise
      // Shadows may lag the pop-up by a frame or two; nobody sees it, and
      // they are the dearest thing in the picture.
      if (rise === 1 || ++lagging % 3 === 0)
        renderer.shadowMap.needsUpdate = true
    }
    const close = e > 0.42
    if (close !== closeUp) {
      closeUp = close
      wall.visible = close
      shell.visible = !close
      renderer.shadowMap.needsUpdate = true
    }
  }

  /** Dev only: a camera anywhere, to look closely. */
  let view: [number[], number[], number] | null = null

  const tick = (now: number) => {
    raf = 0
    if (gone || lost || !visible || document.hidden) return
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016)
    if (ready && rise === 1 && along === alongTo && ++frames > 20)
      pace(last ? now - last : 0)
    last = now
    if (start.reduced) {
      dusk = duskTo
      along = alongTo
      zoom = zoomTo
    } else {
      if (!paused) clock += dt
      if (riseFor && rise < 1) rise = Math.min(1, rise + dt / riseFor)
      const near01 = (from: number, to: number, step: number) =>
        Math.abs(to - from) <= step ? to : from + Math.sign(to - from) * step
      dusk = near01(
        dusk,
        duskTo,
        (dt / 2.4) * Math.max(1, Math.abs(duskTo - dusk)),
      )
      // Follows the scroll with a little weight behind it.
      const pull = (alongTo - along) * (1 - Math.exp(-dt * 7))
      along =
        Math.abs(alongTo - along) < 0.0004
          ? alongTo
          : along + Math.max(-dt * 0.8, Math.min(dt * 0.8, pull))
      zoom = near01(zoom, zoomTo, dt / 1.3)
    }
    lookX += (dragX - lookX) * Math.min(1, dt * 7)
    lookT += (dragT - lookT) * Math.min(1, dt * 7)
    lookZ += (dragZ - lookZ) * Math.min(1, dt * 7)
    daylight.set(dusk)
    frame()
    if (view) {
      camera.position.fromArray(view[0])
      camera.lookAt(new THREE.Vector3().fromArray(view[1]))
      camera.near = 1
      camera.fov = view[2]
      camera.updateProjectionMatrix()
    }
    report()
    movers.set(clock, Boolean(closeUp))
    people.set(clock, Boolean(closeUp))
    birds.set(clock)
    renderer.info.reset()
    lens.render(renderer, scene, camera)
    if (!ready) {
      ready = true
      lap('first frame')
      on.ready()
    }
    // Paused, or with reduced motion, the city is a picture: draw it only when it changes.
    const folded = rise === 0 && !riseFor
    const still =
      folded ||
      ((start.reduced || paused) &&
        rise === 1 &&
        Math.abs(dragX - lookX) < 0.01 &&
        Math.abs(dragT - lookT) + Math.abs(dragZ - lookZ) < 0.002 &&
        along === alongTo &&
        zoom === zoomTo &&
        dusk === duskTo)
    if (!still) wake()
  }
  const wake = () => {
    if (!raf && !gone && !lost && visible && !document.hidden)
      raf = requestAnimationFrame(tick)
  }

  /* ── Look around ── */
  // Narrow on purpose: from further round, the town behind the name is bare.
  const swing = (degrees: number) => Math.max(-24, Math.min(24, degrees))
  const within = (v: number) => Math.max(-1, Math.min(1, v))
  let wasLow = false
  const nudge = () => {
    // Right down at the railway there should be a train to see.
    const low = dragT <= -0.5
    if (low && !wasLow) movers.local(clock, start.reduced || paused)
    wasLow = low
    if (start.reduced) {
      lookT = dragT
      lookZ = dragZ
    }
    wake()
  }
  /** The picture and the outlines laid over it. */
  const scenery = host.parentElement ?? host
  let held: [number, number, number, number] | null = null
  const canvas = renderer.domElement
  // A finger moving up or down still scrolls the page.
  canvas.style.touchAction = 'pan-y'
  const onLost = (e: Event) => {
    e.preventDefault()
    lost = true
    on.lost?.()
  }
  canvas.addEventListener('webglcontextlost', onLost)
  const onDown = (e: PointerEvent) => {
    const on = e.target as Element
    if (alongTo > 0.3 || (on !== canvas && !on.closest('[data-spot]'))) return
    held = [e.clientX, e.clientY, dragX, dragT]
  }
  const onMove = (e: PointerEvent) => {
    if (!held) return
    const [mx, my] = [e.clientX - held[0], e.clientY - held[1]]
    // A press that never travels is a click, and stays with what was pressed.
    if (!canvas.hasPointerCapture(e.pointerId)) {
      if (Math.hypot(mx, my) < 6) return
      canvas.setPointerCapture(e.pointerId)
    }
    dragX = swing(held[2] - mx * 0.08)
    dragT = within(held[3] + my / 240)
    nudge()
  }
  const onUp = () => (held = null)
  scenery.addEventListener('pointerdown', onDown as EventListener)
  scenery.addEventListener('pointermove', onMove as EventListener)
  scenery.addEventListener('pointerup', onUp as EventListener)
  scenery.addEventListener('pointercancel', onUp as EventListener)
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
        lens,
        timing,
        weight,
        cars: movers.count,
        plots: cityKit.plots,
        look: (p: number[], at: number[], fov = FOV) => {
          view = [p, at, fov]
          wake()
        },
        emitters: cityKit.emitters.length,
        solids: cityKit.solids.length,
        toSize: (dpr: number) => {
          renderer.setPixelRatio(dpr)
          resize()
        },
        jump: (at: number, t: number) => {
          along = alongTo = at
          dusk = duskTo = t
          dragX = dragT = dragZ = lookX = lookT = lookZ = 0
          wake()
        },
      },
    })
  }

  return {
    setRide: (progress) => {
      const t = Math.max(0, Math.min(1, progress))
      alongTo = t
      const s = Math.max(0, Math.min(1, (t - 0.12) / 0.6))
      scrolled = s * s * (3 - 2 * s)
      duskTo = picked ?? scrolled
      if (t > 0.02) {
        dragX = dragT = dragZ = 0
        zoomTo = 0
        visiting = null
        movers.express(null)
      }
      wake()
    },
    zoom: (step) => {
      if (alongTo > 0.3) return
      dragZ = within(dragZ + step * 0.5)
      nudge()
    },
    tilt: (step) => {
      if (alongTo > 0.3) return
      dragT = within(dragT + step * 0.5)
      nudge()
    },
    visit: (spot) => {
      visiting = spot
      zoomTo = spot ? 1 : 0
      dragX = dragT = dragZ = 0
      if (start.reduced) lookX = lookT = lookZ = 0
      movers.express(spot === 'fuji' ? clock : null)
      if (spot) aimAt(spot)
      wake()
    },
    open: (seconds) => {
      riseFor = Math.max(0.05, seconds)
      last = 0
      wake()
    },
    setPaused: (next) => {
      paused = next
      wake()
    },
    setVisible: (next) => {
      if (visible === next) return
      visible = next
      last = 0
      wake()
    },
    setHour: (next) => {
      picked = next
      duskTo = picked ?? scrolled
      wake()
    },
    setShot: (next) => {
      alongTo = next === 'wall' ? 1 : 0
      dragX = dragT = dragZ = 0
      wake()
    },
    dispose: () => {
      gone = true
      cancelAnimationFrame(raf)
      observer.disconnect()
      scenery.removeEventListener('pointerdown', onDown as EventListener)
      scenery.removeEventListener('pointermove', onMove as EventListener)
      scenery.removeEventListener('pointerup', onUp)
      scenery.removeEventListener('pointercancel', onUp)
      document.removeEventListener('visibilitychange', onVisible)
      for (const mesh of [city, shell, wall]) mesh.geometry.dispose()
      movers.dispose()
      birds.dispose()
      people.dispose()
      for (const s of [far, near]) {
        s.material.dispose()
        s.shadow.dispose()
      }
      mask.dispose()
      noise.dispose()
      sheet.texture.dispose()
      for (const bake of bakes) bake.dispose()
      daylight.dispose()
      lens.dispose()
      canvas.removeEventListener('webglcontextlost', onLost)
      renderer.dispose()
      host.replaceChildren()
    },
  }
}

import * as THREE from 'three'

import { commuter } from '../../city/model/city-vehicles'
import { createLens } from '../../city/model/lens'
import {
  lamp,
  metal,
  ModelKit,
  paint,
  paving,
  wood,
} from '../../city/model/model-kit'
import { TOWN } from '../../city/model/paper-town'
import { bicycle, figure, lampPost, rand, tree } from '../../city/model/parts'
import { PrintSheet } from '../../city/model/print-sheet'
import { createDaylight, createPace } from '../../city/model/stage'
import { createNoise, createSurface } from '../../city/model/surface'
import { bakeGlow, bakeShade, type Bounds } from '../../city/model/volumes'
import { DOORS, GACHA, MACHINE, ORIGIN, UNIT, type Shot } from '../layout'

export type MartScene = {
  /** Frame the same design point, at the same size, as the HTML. */
  view: (shot: Shot, vw: number, vh: number) => void
  setDoors: (open: boolean) => void
  setLive: (live: boolean) => void
  dispose: () => void
}

const FOV = 30
/** Design pixels to metres. */
const X = (dx: number) => (dx - ORIGIN.x) / UNIT
const Y = (dy: number) => (ORIGIN.y - dy) / UNIT
const BOUNDS: Bounds = { min: [-9, -0.5, -7], size: [18, 9, 10] }
/** The shop's front wall. */
const FRONT = -0.9

function prints(sheet: PrintSheet) {
  const sign = sheet.add(1700, 150, '#fff4dc', (c, w, h, f) => {
    c.fillStyle = TOWN.paperHi
    c.fillRect(0, 0, w, h)
    c.fillStyle = TOWN.ink
    c.textBaseline = 'middle'
    c.textAlign = 'left'
    c.font = `800 88px ${f.display}`
    c.fillText('HIMA MART', 236, h / 2 + 4)
    const end = 236 + c.measureText('HIMA MART').width
    c.fillStyle = TOWN.cobalt
    c.font = `800 92px ${f.ja}`
    c.fillText('暇', end + 24, h / 2 + 4)
    c.textAlign = 'right'
    c.fillStyle = TOWN.tangerine
    c.font = `800 92px ${f.display}`
    c.fillText('24', w - 40, h / 2 + 4)
    // Placed off the measured "24", so the two can never touch.
    const before = w - 40 - c.measureText('24').width - 36
    const room = before - (end + 150)
    if (room > 180) {
      c.fillStyle = TOWN.ink
      c.font = `500 36px ${f.ja}`
      c.fillText('深夜営業', before, h / 2 + 4, room)
    }
    c.fillStyle = TOWN.butter
    c.beginPath()
    c.arc(140, h / 2, 48, 0, 7)
    c.fill()
    c.strokeStyle = TOWN.ink
    c.lineWidth = 7
    c.stroke()
    c.beginPath()
    c.arc(140, h / 2 + 6, 22, 0.25, Math.PI - 0.25)
    c.stroke()
    for (const dx of [-15, 15]) {
      c.fillStyle = TOWN.ink
      c.beginPath()
      c.arc(140 + dx, h / 2 - 10, 6, 0, 7)
      c.fill()
    }
  })
  const poster = (head: string, sub: string, ground: string, ink: string) =>
    sheet.add(300, 420, ground, (c, w, h, f) => {
      c.fillStyle = ground
      c.fillRect(0, 0, w, h)
      c.fillStyle = ink
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = `800 92px ${f.ja}`
      c.fillText(head, w / 2, h * 0.4)
      c.font = `600 34px ${f.sans}`
      c.fillText(sub, w / 2, h * 0.72)
      c.strokeStyle = ink
      c.lineWidth = 10
      c.strokeRect(14, 14, w - 28, h - 28)
    })
  return {
    sign,
    oden: poster('おでん', 'warm, all night', TOWN.tangerine, TOWN.paperHi),
    bun: poster('肉まん', 'one sun each', TOWN.butter, TOWN.ink),
    atm: poster('暇つぶし', 'kill time here', TOWN.cobalt, TOWN.paperHi),
  }
}

/** Everything that stands still. */
function build(k: ModelKit, p: ReturnType<typeof prints>) {
  const wall = paint(TOWN.paper, 0.7)
  const [left, right, top] = [X(420), X(2120), Y(60)]
  const [doorL, doorR, doorT] = [X(DOORS.x), X(DOORS.x + DOORS.w), Y(DOORS.y)]
  const span = (
    x0: number,
    x1: number,
    y0: number,
    y1: number,
    s = wall,
    z = FRONT - 0.12,
    d = 0.24,
  ) => k.crate(x1 - x0, y1 - y0, d, s, (x0 + x1) / 2, y0, z)

  // The front, with the doorway left open.
  span(left, doorL, 0, top)
  span(doorR, right, 0, top)
  span(doorL, doorR, doorT, top)
  span(
    left - 0.2,
    right + 0.2,
    top,
    top + 0.22,
    paint(TOWN.slate, 0.6),
    -2.2,
    3,
  )
  span(left, left + 0.2, 0, top, wall, -2.3, 2.6)
  span(right - 0.2, right, 0, top, wall, -2.3, 2.6)
  // Sign band and the shop's three stripes.
  const signY = Y(105)
  k.crate(
    right - left,
    0.58,
    0.12,
    paint(TOWN.paperHi, 0.5),
    (left + right) / 2,
    signY - 0.29,
    FRONT + 0.07,
  )
  k.print(p.sign, 6.5, 0.57, (left + right) / 2, signY, FRONT + 0.14, 0, 0.4)
  for (const [y, c] of [
    [signY + 0.29, TOWN.cobalt],
    [signY - 0.39, TOWN.tangerine],
  ] as const)
    k.crate(
      right - left,
      0.1,
      0.16,
      paint(c, 0.4),
      (left + right) / 2,
      y,
      FRONT + 0.09,
    )
  // Awning over the door.
  k.crate(
    doorR - doorL + 0.4,
    0.09,
    0.7,
    paint(TOWN.cobalt, 0.5),
    (doorL + doorR) / 2,
    doorT + 0.05,
    FRONT + 0.3,
  )
  k.print(p.oden, 0.5, 0.7, doorR + 0.3, 1.9, FRONT + 0.02, 0, 0.6)
  k.print(p.bun, 0.5, 0.7, doorL - 0.3, 1.9, FRONT + 0.02, 0, 0.6)
  k.print(p.atm, 0.55, 0.77, right - 0.45, 3.1, FRONT + 0.02, 0, 0.6)

  // Inside: a warm back wall, three shelves of small colours, a counter.
  const mid = (doorL + doorR) / 2
  k.crate(doorR - doorL + 1.4, 3, 0.12, lamp('#ffe6b0', 0.34), mid, 0, -3.3)
  k.crate(doorR - doorL + 1.4, 0.05, 2.4, paving(TOWN.paperLo), mid, 0, -2.1)
  const goods = [TOWN.tangerine, TOWN.cobalt, TOWN.butter, TOWN.pink, TOWN.teal]
  for (let row = 0; row < 3; row++) {
    const y = 0.55 + row * 0.55
    k.crate(1.5, 0.05, 0.3, metal('#dfe4fb'), mid + 0.2, y, -3.05)
    for (let i = 0; i < 11; i++) {
      const n = row * 13 + i
      k.box(
        0.09,
        0.14 + rand(n) * 0.2,
        0.12,
        paint(goods[n % goods.length], 0.5),
        mid - 0.45 + i * 0.13,
        y + 0.05,
        -3.05,
      )
    }
  }
  k.box(0.9, 0.85, 0.4, wood('#8a5a33'), doorL + 0.45, 0.05, -2.2)
  figure(k, doorL + 0.45, -2.55, 0, TOWN.teal, TOWN.slate, TOWN.ink)
  for (const x of [doorL + 0.5, doorR - 0.5])
    k.crate(0.7, 0.05, 0.2, lamp(TOWN.paperHi), x, 2.75, -1.8)
  k.pool('#ffd9a0', mid, 2.6, -1.7, 18, [0, -1, 0])
  k.pool('#ffd9a0', mid, 1.6, FRONT + 0.1, 16)

  // The two cabinets the HTML stands on.
  for (const [box, tone] of [
    [MACHINE, TOWN.cobaltInk],
    [GACHA, TOWN.tangerine],
  ] as const) {
    const w = box.w / UNIT - 0.06
    const h = box.h / UNIT - 0.06
    k.box(w, h, 0.8, paint(tone, 0.35), X(box.x + box.w / 2), 0, FRONT + 0.42, {
      b: 0.08,
    })
  }
  k.pool('#a9c8ff', X(MACHINE.x + MACHINE.w / 2), 1.8, 0.3, 12)
  k.pool('#ffb27a', X(GACHA.x + GACHA.w / 2), 1.5, 0.3, 7)

  // The cat has found the warmest machine.
  const cat = paint(TOWN.ink, 0.8)
  const [cx, cy] = [X(GACHA.x + 110), Y(GACHA.y) - 0.01]
  k.box(0.36, 0.17, 0.2, cat, cx, cy, -0.3, { b: 0.07 })
  k.box(0.17, 0.16, 0.16, cat, cx + 0.2, cy + 0.11, -0.26, { b: 0.06 })
  for (const s of [-1, 1])
    k.box(0.045, 0.07, 0.04, cat, cx + 0.2 + s * 0.05, cy + 0.26, -0.26)
  k.bar([cx - 0.17, cy + 0.1, -0.3], [cx - 0.36, cy + 0.3, -0.3], 0.028, cat, 5)

  // Street.
  k.crate(40, 0.2, 2.4, paving(TOWN.paperLo), 0, -0.2, 0.3)
  k.crate(40, 0.2, 6, paint(TOWN.slate, 0.9), 0, -0.24, 4.5)
  k.crate(60, 0.2, 40, paint(TOWN.cobaltInk, 0.9), 0, -0.26, -21)
  for (let i = -9; i <= 9; i++)
    k.crate(0.9, 0.01, 0.1, paint(TOWN.paperHi, 0.6), i * 2.2, -0.035, 3.6)
  lampPost(k, X(250), -0.4)
  k.pool('#ffc988', X(250), 5.4, 0.8, 60, [0, -1, 0])
  bicycle(k, X(2300), 0.1, 0.12, TOWN.tangerine)
  tree(k, X(20), 0, -2.2, 3.4, TOWN.leaf, 3)
  tree(k, X(2600), 0, -2, 3.8, TOWN.teal, 9)

  // The city, asleep behind: most windows out.
  for (let i = 0; i < 22; i++) {
    const x = -30 + i * 2.9 + rand(i) * 1.2
    const h = 4 + rand(i + 0.5) * 7
    k.block(
      2.2 + rand(i + 1) * 1.2,
      h,
      2,
      i % 3 ? TOWN.slateHi : TOWN.slate,
      i % 2 ? 'punched' : 'ribbon',
      x,
      0,
      -22 - rand(i + 2) * 12,
      {
        seed: rand(i + 3),
        lit: 0.16 + rand(i + 4) * 0.2,
      },
    )
  }
  // The viaduct for the last train.
  k.crate(70, 0.4, 2, paint(TOWN.slateHi, 0.8), 0, 7.4, -17)
  for (let i = -8; i <= 8; i++)
    k.crate(0.45, 7.4, 0.6, paint(TOWN.slate, 0.8), i * 4.2, 0, -17)
}

export function mountMart(
  host: HTMLElement,
  lost: () => void,
): MartScene | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: 'high-performance',
    })
  } catch {
    return null
  }
  const small = window.matchMedia('(max-width: 768px)').matches
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  host.replaceChildren(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 1500)
  const lens = createLens(4)
  const sheet = new PrintSheet(0.5)
  const kit = new ModelKit()
  build(kit, prints(sheet))
  const noise = createNoise()
  const surface = createSurface(noise, sheet.texture, BOUNDS, 0.25)
  const shade = bakeShade(kit.solids, BOUNDS, 0.25)
  const glow = bakeGlow(kit.emitters, BOUNDS, 0.5, 6)
  surface.uniforms.uShade.value = shade
  surface.uniforms.uGlow.value = glow
  surface.uniforms.uNameMin.value.set(99, 99, 99)
  surface.uniforms.uNameMax.value.set(99, 99, 99)
  surface.uniforms.uRange.value = 900

  const mesh = (geometry: THREE.BufferGeometry, shadows = true) => {
    const m = new THREE.Mesh(geometry, surface.material)
    m.customDepthMaterial = surface.shadow
    m.receiveShadow = true
    m.castShadow = shadows
    scene.add(m)
    return m
  }
  mesh(kit.geometry())

  /* Doors: open frames, so the shop shows through. */
  const doorW = DOORS.w / UNIT / 2
  const doorH = DOORS.h / UNIT
  const doors = [-1, 1].map((side) => {
    const k = new ModelKit()
    const frame = metal('#dfe4fb', 0.3)
    for (const x of [-doorW / 2 + 0.03, doorW / 2 - 0.03])
      k.crate(0.06, doorH, 0.05, frame, x, 0, 0, { ghost: true })
    for (const y of [0, doorH - 0.08, doorH * 0.34])
      k.crate(doorW, 0.08, 0.05, frame, 0, y, 0, { ghost: true })
    k.crate(
      0.05,
      0.6,
      0.08,
      paint(TOWN.ink, 0.4),
      -side * (doorW / 2 - 0.14),
      doorH * 0.45,
      0.03,
      { ghost: true },
    )
    const door = mesh(k.geometry(), false)
    const home = X(DOORS.x + DOORS.w / 2) + side * (doorW / 2)
    door.position.set(home, 0, FRONT - 0.02)
    return { door, side, home }
  })

  /* The last train, far off. */
  const cars = Array.from({ length: 5 }, (_, i) => {
    const car = mesh(commuter(i === 0 || i === 4), false)
    car.scale.setScalar(0.22)
    car.rotation.y = i === 4 ? Math.PI : 0
    return car
  })

  /* Moths round the lamp. */
  const mothKit = new ModelKit()
  mothKit.crate(0.05, 0.02, 0.03, lamp(TOWN.paperHi), 0, 0, 0, { ghost: true })
  const mothShape = mothKit.geometry()
  const moths = [0, 1, 2].map(() => mesh(mothShape, false))

  const toSun = new THREE.Vector3(-0.4, 0.65, 0.65).normalize()
  const daylight = createDaylight(
    renderer,
    scene,
    toSun,
    [surface.uniforms],
    lens,
  )
  daylight.set(2)
  daylight.fog.near = 30
  daylight.fog.far = 110
  const { sun } = daylight
  sun.position.copy(toSun).multiplyScalar(30)
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048)
  sun.shadow.bias = -0.0005
  sun.shadow.normalBias = 0.03
  Object.assign(sun.shadow.camera, {
    left: -10,
    right: 10,
    top: 10,
    bottom: -6,
    near: 5,
    far: 70,
  })
  renderer.shadowMap.needsUpdate = true

  let width = 0
  let height = 0
  let live = false
  let painted = false
  let gone = false
  let raf = 0
  let last = 0
  let open = 0
  let openTo = 0
  let framed = ''
  const size = new THREE.Vector2()
  const resize = () => {
    renderer.setSize(width, height, false)
    renderer.getDrawingBufferSize(size)
    lens.setSize(size.x, size.y)
  }
  const pace = createPace(
    renderer,
    // A backdrop behind sharp HTML: one pixel a point is enough.
    Math.max(0.75, Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1)),
    () => width && resize(),
  )

  const draw = (now: number) => {
    const t = now / 1000
    open += (openTo - open) * 0.14
    for (const { door, side, home } of doors)
      door.position.x = home + side * open * doorW * 0.92
    cars.forEach((car, i) => {
      car.position.set(((t * 3.2 + 30) % 70) - 35 - i * 4.05, 7.82, -17)
    })
    moths.forEach((moth, i) => {
      const a = t * (2.3 + i * 0.7) + i * 2
      moth.position.set(
        X(250) + Math.cos(a) * (0.25 + i * 0.09),
        5.62 + Math.sin(a * 1.7) * 0.16,
        0.8 + Math.sin(a) * 0.25,
      )
      moth.rotation.z = Math.sin(t * 40 + i) * 0.7
    })
    lens.render(renderer, scene, camera)
  }
  const tick = (now: number) => {
    raf = 0
    if (gone || !live || document.hidden) return
    // Thirty frames a second is plenty for moths and a far train.
    if (now - last > 31) {
      pace(last && now - last < 60 ? (now - last) / 2 : 0)
      last = now
      if (painted) draw(now)
    }
    raf = requestAnimationFrame(tick)
  }
  const wake = () => {
    if (!raf && live && !gone) raf = requestAnimationFrame(tick)
  }
  const onVisible = () => wake()
  document.addEventListener('visibilitychange', onVisible)
  const onLost = (event: Event) => {
    event.preventDefault()
    live = false
    lost()
  }
  renderer.domElement.addEventListener('webglcontextlost', onLost)
  void sheet.paint().then(async () => {
    if (gone) return
    // Compile the shaders and upload everything before the shop is in view.
    await renderer.compileAsync(scene, camera)
    if (gone) return
    painted = true
    if (width) draw(performance.now())
    wake()
  })

  return {
    view(shot, vw, vh) {
      // Holding still costs nothing extra: the clock below draws the moths.
      const key = `${shot.x} ${shot.y} ${shot.s} ${vw} ${vh}`
      if (key === framed) return
      framed = key
      if (vw !== width || vh !== height) {
        width = vw
        height = vh
        camera.aspect = vw / vh
        camera.updateProjectionMatrix()
        resize()
      }
      const f = vh / 2 / Math.tan((FOV * Math.PI) / 360)
      const distance = f / (shot.s * UNIT)
      camera.position.set(X(shot.x), Y(shot.y), distance)
      surface.uniforms.uFocus.value = distance
      // Scrolling redraws at once, so the 3D never trails the HTML, and the
      // moths' own clock waits its turn.
      if (painted && live) {
        last = performance.now()
        draw(last)
      }
    },
    setDoors(next) {
      openTo = next ? 1 : 0
    },
    setLive(next) {
      live = next
      last = 0
      wake()
    },
    dispose() {
      gone = true
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', onVisible)
      renderer.domElement.removeEventListener('webglcontextlost', onLost)
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) object.geometry.dispose()
      })
      surface.material.dispose()
      surface.shadow.dispose()
      noise.dispose()
      shade.dispose()
      glow.dispose()
      sheet.texture.dispose()
      daylight.dispose()
      lens.dispose()
      renderer.dispose()
      host.replaceChildren()
    },
  }
}

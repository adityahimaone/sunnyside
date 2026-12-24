import * as THREE from 'three'

import { FAST_DECK, fastLine, LOOP_DECK, loopLine } from './city-map'
import { courses, createTraffic, createWalkers, ROUTES } from './city-traffic'
import {
  bullet,
  bus,
  car,
  commuter,
  ferry,
  HIP,
  lanternBoat,
  leg,
  torso,
} from './city-vehicles'
import { TOWN } from './paper-town'
import { rand } from './parts'

/**
 * Trains, traffic, boats and people. Each kind is one instanced draw call. They
 * carry a painted shadow instead of casting one, so the city's shadow map is
 * drawn once.
 */

const PAINTS = [
  TOWN.paperHi,
  TOWN.paperHi,
  TOWN.paperLo,
  TOWN.cobalt,
  TOWN.butter,
  TOWN.tangerine,
] as const
const COATS = [
  TOWN.cobalt,
  TOWN.tangerine,
  TOWN.butter,
  TOWN.paperHi,
  TOWN.pink,
  TOWN.teal,
] as const

/** The water's surface. */
const WATERLINE = -2.2
const GONE = -60
/** People are cut a little large, as in any model town. */
const TALL = 1.2

const q = new THREE.Quaternion()
const e = new THREE.Euler()
const m = new THREE.Matrix4()
const at = new THREE.Vector3()
const scale = new THREE.Vector3()

export function createMovers(
  material: THREE.Material,
  light: boolean,
  stacked: boolean,
) {
  const group = new THREE.Group()
  const meshes: THREE.InstancedMesh[] = []
  const make = (
    g: THREE.BufferGeometry,
    count: number,
    paint?: (i: number) => string,
  ) => {
    const mesh = new THREE.InstancedMesh(g, material, Math.max(1, count))
    mesh.receiveShadow = true
    mesh.frustumCulled = false
    if (paint) {
      const colors = new Float32Array(Math.max(1, count) * 3)
      for (let i = 0; i < count; i++) {
        const n = parseInt(paint(i).slice(1), 16)
        colors.set(
          [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255],
          i * 3,
        )
      }
      mesh.instanceColor = new THREE.InstancedBufferAttribute(colors, 3)
    }
    group.add(mesh)
    meshes.push(mesh)
    return mesh
  }
  const put = (
    mesh: THREE.InstancedMesh,
    i: number,
    x: number,
    y: number,
    z: number,
    ry: number,
    size = 1,
    rz = 0,
  ) => {
    m.compose(
      at.set(x, y, z),
      q.setFromEuler(e.set(0, ry, rz, 'YXZ')),
      scale.setScalar(size),
    )
    mesh.setMatrixAt(i, m)
  }
  const wrap = (v: number, by: number) => ((v % by) + by) % by
  /** Middle and direction of something with its wheels `half` apart. */
  const ride = (
    line: typeof loopLine,
    d: number,
    half: number,
    loop = false,
  ) => {
    const on = (v: number) => line.at(loop ? wrap(v, line.length) : v)
    const [a, b] = [on(d - half), on(d + half)]
    return {
      x: (a.x + b.x) / 2,
      z: (a.z + b.z) / 2,
      ry: -Math.atan2(b.z - a.z, b.x - a.x),
    }
  }

  /* ── Loop Line: two trains each way ── */
  const CARS = light ? 4 : 5
  const trains = [
    { side: -1.95, dir: 1, from: 0.93 },
    { side: 1.95, dir: -1, from: 0.79 },
    { side: -1.95, dir: 1, from: 0.42 },
    { side: 1.95, dir: -1, from: 0.33 },
  ]
  // One enamel a train; its line is chosen to match in `surface.ts`.
  const ENAMEL = [TOWN.cobalt, TOWN.tangerine, TOWN.butter, TOWN.mint]
  const middles = make(
    commuter(false),
    trains.length * (CARS - 2),
    (i) => ENAMEL[Math.floor(i / (CARS - 2))],
  )
  const heads = make(
    commuter(true),
    trains.length * 2,
    (i) => ENAMEL[Math.floor(i / 2)],
  )

  /* ── Shinkansen ── */
  const FAST_CARS = light ? 6 : 10
  const fastMid = make(bullet(false), FAST_CARS - 2)
  const fastEnd = make(bullet(true), 2)

  /* ── Road ── */
  const traffic = createTraffic(light)
  const small = traffic.cars.filter((c) => !c.bus)
  const large = traffic.cars.filter((c) => c.bus)
  const carMesh = make(
    car(),
    small.length,
    (i) => PAINTS[Math.floor(rand(i * 3.3) * PAINTS.length)],
  )
  const busMesh = make(bus(), large.length)

  /* ── Water ── */
  const trips = courses(stacked).slice(0, light ? 3 : 4)
  const ferries = trips.filter((t) => t.boat === 'ferry')
  const lanterns = trips.filter((t) => t.boat === 'lantern')
  const ferryMesh = make(ferry().geometry(), ferries.length)
  const lanternMesh = make(lanternBoat().geometry(), lanterns.length)

  /* ── People ── */
  const walkers = createWalkers(light, stacked)
  const bodies = make(
    torso(),
    walkers.length,
    (i) => COATS[Math.floor(rand(i * 2.7) * COATS.length)],
  )
  const legs = make(leg(), walkers.length * 2)

  /** The middle of the Loop's near side, and which way `d` runs there. */
  const front = (() => {
    let best = 0
    let score = Infinity
    for (let d = 0; d < loopLine.length; d += 2) {
      const p = loopLine.at(d)
      const off = Math.abs(p.x) - p.z
      if (off < score) [best, score] = [d, off]
    }
    const east = loopLine.at(best + 2).x > loopLine.at(best).x ? 1 : -1
    return { d: best, east }
  })()

  let before = 0
  /** When the Shinkansen was last called, so one passes the reader. */
  let called: number | null = null
  return {
    /** Keep a Shinkansen coming past the near stretch, or stop doing so. */
    /**
     * Send one train each way towards the near side, from off the picture.
     * With the clock held they are simply there.
     */
    local(t: number, still: boolean) {
      trains.slice(0, 2).forEach((train, i) => {
        const short = still ? -40 - i * 30 : 70 + i * 45
        const want = front.d - train.dir * short
        train.from = (want - train.dir * t * 13) / loopLine.length
      })
    },
    express(at: number | null) {
      called = at
    },
    group,
    count: traffic.cars.length,
    /** `near` clears the street and the quay in front of the station. */
    set(t: number, near: boolean) {
      const dt = Math.max(0, Math.min(0.1, t - before))
      before = t
      if (dt) traffic.step(dt)

      let mid = 0
      let end = 0
      trains.forEach(({ side, dir, from }) => {
        const start = from * loopLine.length + dir * t * 13
        for (let c = 0; c < CARS; c++) {
          const p = ride(loopLine, start - dir * c * 18.9, 6.2, true)
          const tail = c === CARS - 1
          const turn = p.ry + (dir > 0 ? 0 : Math.PI) + (tail ? Math.PI : 0)
          put(
            c === 0 || tail ? heads : middles,
            c === 0 || tail ? end++ : mid++,
            p.x + Math.sin(p.ry) * side,
            LOOP_DECK + 0.42,
            p.z + Math.cos(p.ry) * side,
            turn,
          )
        }
      })

      // Called, it runs the near stretch again and again, never out of sight
      // for long. A still picture shows it already there.
      const lead =
        called === null
          ? wrap(t * 62 + 560, fastLine.length + 900)
          : 560 + wrap((t - called) * 55 + 80, 400)
      let b = 0
      let f = 0
      for (let c = 0; c < FAST_CARS; c++) {
        const d = lead - c * 25
        const p = fastLine.at(d)
        const tail = c === FAST_CARS - 1
        const gone = d < 0 || d > fastLine.length
        put(
          c === 0 || tail ? fastEnd : fastMid,
          c === 0 || tail ? f++ : b++,
          p.x + Math.sin(p.ry) * 2.3,
          gone ? GONE : FAST_DECK + 0.42,
          p.z + Math.cos(p.ry) * 2.3,
          p.ry + (tail ? Math.PI : 0),
        )
      }

      for (const [mesh, set] of [
        [carMesh, small],
        [busMesh, large],
      ] as const)
        set.forEach((c, i) => {
          const line = traffic.lines[c.route]
          const p = ride(line, c.d, c.long * 0.3)
          // Grows in and out at the ends of its street.
          const edge = Math.min(c.d, line.length - c.d)
          put(
            mesh,
            i,
            p.x,
            near && ROUTES[c.route].platform ? GONE : 0.16,
            p.z,
            p.ry,
            1.12 * Math.max(0.01, Math.min(1, edge / 7)),
          )
        })

      for (const [mesh, set] of [
        [ferryMesh, ferries],
        [lanternMesh, lanterns],
      ] as const)
        set.forEach(({ line, from, speed }, i) => {
          const p = ride(line, from * line.length + t * speed, 5, true)
          put(
            mesh,
            i,
            p.x,
            WATERLINE + Math.sin(t * 1.1 + i * 2) * 0.09,
            p.z,
            p.ry,
            1,
            Math.sin(t * 0.8 + i) * 0.012,
          )
        })

      walkers.forEach((w, i) => {
        const p = w.at(traffic.clock)
        const hide = near && w.platform
        // One stride is two steps of the pace it walks at.
        const phase = traffic.clock * w.pace * 2.4 + i
        const swing = p.moving ? Math.sin(phase) * 0.55 : 0
        const y = hide
          ? GONE
          : p.y + (p.moving ? Math.abs(Math.cos(phase)) * 0.07 : 0)
        put(bodies, i, p.x, y, p.z, p.ry, TALL)
        for (const s of [0, 1]) {
          const side = (s ? 1 : -1) * 0.14 * TALL
          put(
            legs,
            i * 2 + s,
            p.x + Math.sin(p.ry) * side,
            y + HIP * TALL,
            p.z + Math.cos(p.ry) * side,
            p.ry,
            TALL,
            s ? swing : -swing,
          )
        }
      })
      for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true
    },
    dispose() {
      for (const mesh of meshes) {
        mesh.geometry.dispose()
        mesh.dispose()
      }
    },
  }
}

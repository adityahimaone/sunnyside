import * as THREE from 'three'

import { ModelKit, paint } from './model-kit'
import { TOWN } from './paper-town'
import { rand } from './parts'

/**
 * Paper birds: a skein of red-crowned cranes crossing before the mountain and
 * gulls wheeling over the water. One instanced body and two instanced wings,
 * so the whole sky costs three draw calls.
 */

/** A flat paper shape seen from both sides. `y` follows the point's own lift. */
function sheet(
  k: ModelKit,
  c: string,
  points: readonly (readonly [number, number, number])[],
) {
  const pos = points.flatMap((p) => [...p])
  const n = points.length
  for (const up of [1, -1]) {
    const index: number[] = []
    for (let i = 1; i < n - 1; i++)
      index.push(...(up > 0 ? [0, i, i + 1] : [0, i + 1, i]))
    const a = new THREE.Vector3(...points[0])
    const normal = new THREE.Vector3(...points[1])
      .sub(a)
      .cross(new THREE.Vector3(...points[2]).sub(a))
      .normalize()
    if (normal.y * up < 0) normal.negate()
    // Wind each face so that it looks the way its normal points.
    const first = new THREE.Vector3(...points[index[1]])
      .sub(a)
      .cross(new THREE.Vector3(...points[index[2]]).sub(a))
    if (first.dot(normal) < 0)
      for (let i = 0; i < index.length; i += 3)
        [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]]
    k.surface(
      pos,
      Array.from({ length: n }, () => normal.toArray()).flat(),
      index,
      paint(c, 0.85),
    )
  }
}

/** Head along +x, about two metres from bill to tail. */
function body() {
  const k = new ModelKit()
  const white = TOWN.paperHi
  // A folded keel: back, belly and two flanks.
  for (const s of [-1, 1]) {
    sheet(k, white, [
      [0.75, 0.05, 0],
      [0.1, 0.16, s * 0.2],
      [-0.75, 0.04, 0],
      [-0.1, -0.16, 0],
    ])
  }
  // Neck, head with its red crown, and the legs trailing behind.
  k.bar([0.6, 0.05, 0], [1.12, 0.14, 0], 0.075, paint(white, 0.85), 4)
  k.crate(0.17, 0.11, 0.11, paint(white, 0.85), 1.16, 0.09, 0)
  k.crate(0.09, 0.05, 0.12, paint(TOWN.tangerine, 0.7), 1.17, 0.2, 0)
  k.bar([1.23, 0.14, 0], [1.42, 0.11, 0], 0.025, paint(TOWN.slate, 0.7), 3)
  k.bar([-0.6, -0.04, 0], [-1.2, -0.09, 0], 0.028, paint(TOWN.slate, 0.7), 3)
  return k.geometry()
}

/** One wing from the shoulder out towards +z (`side` 1) or -z. */
function wing(side: 1 | -1) {
  const k = new ModelKit()
  const at = (x: number, y: number, z: number) => [x, y, z * side] as const
  sheet(k, TOWN.paperHi, [
    at(0.42, 0, 0.08),
    at(0.3, 0.14, 1.05),
    at(-0.3, 0.12, 1.05),
    at(-0.48, 0, 0.08),
  ])
  // The hand sweeps back to an inked tip.
  sheet(k, TOWN.paperHi, [
    at(0.3, 0.14, 1.05),
    at(-0.02, 0.1, 1.7),
    at(-0.46, 0.09, 1.66),
    at(-0.3, 0.12, 1.05),
  ])
  sheet(k, TOWN.ink, [
    at(-0.02, 0.1, 1.7),
    at(-0.42, 0.06, 2.3),
    at(-0.66, 0.06, 2.1),
    at(-0.46, 0.09, 1.66),
  ])
  return k.geometry()
}

type Bird = {
  /** The ring it flies: middle, radii, height and seconds a turn. */
  ring: readonly [number, number, number, number, number, number]
  /** How far behind the leader, and how far to its side. */
  back: number
  out: number
  lift: number
  size: number
  beat: number
}

function flocks(light: boolean, stacked: boolean): Bird[] {
  const birds: Bird[] = []
  // Cranes: a V low across the mountain's face.
  const cranes = light ? 5 : 9
  const before = stacked
    ? ([50, 62, -250, 62, 34, 46] as const)
    : ([40, 40, -235, 96, 40, 52] as const)
  for (let i = 0; i < cranes; i++) {
    const rank = Math.ceil(i / 2)
    birds.push({
      ring: before,
      back: rank * 8.5,
      out: (i % 2 ? 1 : -1) * rank * 5.5,
      lift: rank * 0.5,
      size: 3.3,
      beat: 4.2,
    })
  }
  // Gulls: two loose wheels, over the river and over the harbour.
  const wheels = stacked
    ? [[-34, 58, 24, 26, 20, 24] as const, [40, 74, -6, 30, 22, 31] as const]
    : [[-92, 46, 30, 34, 20, 26] as const, [172, 50, -4, 40, 28, 33] as const]
  wheels.forEach((ring, w) => {
    const n = light ? 3 : 6
    for (let i = 0; i < n; i++) {
      const r = (salt: number) => rand(w * 40 + i * 7 + salt)
      birds.push({
        ring,
        back: i * 11 + r(1) * 9,
        out: (r(2) - 0.5) * 18,
        lift: (r(3) - 0.5) * 9,
        size: 2 + r(4) * 0.5,
        beat: 6 + r(5) * 2,
      })
    }
  })
  return birds
}

export function createBirds(
  material: THREE.Material,
  light: boolean,
  stacked: boolean,
) {
  const birds = flocks(light, stacked)
  const group = new THREE.Group()
  const meshes = [body(), wing(1), wing(-1)].map((g) => {
    const mesh = new THREE.InstancedMesh(g, material, birds.length)
    mesh.frustumCulled = false
    group.add(mesh)
    return mesh
  })
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const flap = new THREE.Quaternion()
  const tilt = new THREE.Quaternion()
  const e = new THREE.Euler()
  const axis = new THREE.Vector3(1, 0, 0)
  const at = new THREE.Vector3()
  const scale = new THREE.Vector3()

  return {
    group,
    set(t: number) {
      birds.forEach(({ ring, back, out, lift, size, beat }, i) => {
        const [cx, cy, cz, rx, rz, turn] = ring
        const speed = (Math.PI * 2) / turn
        // Arc length behind the leader, turned back into an angle.
        const a = t * speed - back / ((rx + rz) / 2)
        const dx = -Math.sin(a) * rx
        const dz = Math.cos(a) * rz
        const heading = -Math.atan2(dz, dx)
        const long = Math.hypot(dx, dz)
        at.set(
          cx + Math.cos(a) * rx - (dz / long) * out,
          cy + lift + Math.sin(t * 0.7 + i) * 0.9,
          cz + Math.sin(a) * rz + (dx / long) * out,
        )
        // Beat for a while, then glide on open wings.
        const effort = THREE.MathUtils.smoothstep(
          Math.sin(t * 0.55 + i * 1.3),
          -0.5,
          0.2,
        )
        const angle = 0.1 + Math.sin(t * beat + i * 0.9) * (0.12 + 0.5 * effort)
        // Banked into the turn.
        q.setFromEuler(e.set(-0.16, heading, 0, 'YXZ'))
        scale.setScalar(size)
        meshes[0].setMatrixAt(i, m.compose(at, q, scale))
        for (const side of [1, -1]) {
          flap.setFromAxisAngle(axis, -angle * side)
          meshes[side > 0 ? 1 : 2].setMatrixAt(
            i,
            m.compose(at, tilt.copy(q).multiply(flap), scale),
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

import * as THREE from 'three'

import { STATION } from './city-map'
import { ModelKit, paint } from './model-kit'
import { TOWN } from './paper-town'
import { figure } from './parts'

/** The people at the Station Wall: two who wait and one who walks in. */
export function createPlatform(material: THREE.Material) {
  const group = new THREE.Group()
  group.position.set(STATION.x, 0.05, STATION.z)
  const HIP = 0.82
  const person = (coat: string, legs: string, hair: string, bag?: string) => {
    const mesh = (k: ModelKit) => {
      const m = new THREE.Mesh(k.geometry(), material)
      m.receiveShadow = true
      return m
    }
    const top = new ModelKit()
    figure(top, 0, 0, 0, coat, legs, hair, {
      y: 0,
      bag,
      stride: 0.03,
      bust: true,
    })
    const body = mesh(top)
    const limb = new ModelKit()
    const cloth = paint(legs, 0.8)
    limb.bar([0, -HIP + 0.04, 0], [0, 0.04, 0], 0.078, cloth, 8)
    limb.box(0.12, 0.08, 0.26, paint(TOWN.ink, 0.8), 0, -HIP, 0.04, { b: 0.03 })
    const pair = [-1, 1].map((s) => {
      const m = mesh(limb)
      m.position.set(s * 0.09, HIP, 0)
      return m
    })
    const one = new THREE.Group().add(body, ...pair)
    group.add(one)
    return { one, body, pair }
  }
  const waiting = [
    {
      ...person(TOWN.tangerine, TOWN.slate, TOWN.ink),
      x: -12,
      z: 2.3,
      ry: Math.PI,
    },
    {
      ...person(TOWN.butter, TOWN.slate, TOWN.ink),
      x: -11.1,
      z: 2.4,
      ry: Math.PI + 0.3,
    },
  ]
  const walking = person(TOWN.cobalt, TOWN.ink, TOWN.ink, TOWN.mustard)
  return {
    group,
    set(t: number, visible: boolean) {
      group.visible = visible
      if (!visible) return
      waiting.forEach(({ one, body, x, z, ry }, i) => {
        one.position.set(x, 0.15, z)
        // They shift their weight and look at each other now and then.
        const look = Math.sin(t * 0.5 + i * 2.6)
        one.rotation.y = ry + look * 0.12
        body.rotation.y = Math.max(0, look) * 0.35 * (i ? 1 : -1)
        body.rotation.z = Math.sin(t * 1.3 + i) * 0.012
      })
      // Between the ticket gates and the edge of the board.
      const [from, to, pace] = [-9.4, 3, 1.15]
      const l = to - from
      const d = (t * pace + 3) % (l * 2)
      const out = d < l
      const phase = t * pace * 4.2
      walking.one.position.set(
        out ? from + d : to - (d - l),
        0.15 + Math.abs(Math.cos(phase)) * 0.025,
        1.7,
      )
      walking.one.rotation.y = out ? Math.PI / 2 : -Math.PI / 2
      walking.pair.forEach((m, i) => {
        m.rotation.x = Math.sin(phase) * 0.5 * (i ? 1 : -1)
      })
    },
    dispose() {
      group.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose()
      })
    },
  }
}

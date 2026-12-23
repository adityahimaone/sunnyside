import * as THREE from 'three'

import { type ModelKit, type Skin, SURF } from './model-kit'

/**
 * Fuji and the far hills. Each vertex carries two numbers for the shader: how
 * deep in a gully it is (-1 on a hill) and its height as a share of the peak.
 * The snow, the forest and the haze are painted from those, with no noise, so
 * the edges stay clean at any distance.
 */

const skin = (c: string): Skin => ({
  c,
  s: SURF.mountain,
  r: 0.95,
  m: 0,
  g: 0,
})

/** A round grid: `at` gives the point for an angle and a share of the radius. */
function dome(
  k: ModelKit,
  c: string,
  around: number,
  rings: number,
  at: (a: number, t: number) => [number, number, number, number, number],
) {
  const pos: number[] = []
  const uv: number[] = []
  const index: number[] = []
  for (let j = 0; j <= rings; j++)
    for (let i = 0; i < around; i++) {
      const [x, y, z, u, v] = at((i / around) * Math.PI * 2, j / rings)
      pos.push(x, y, z)
      uv.push(u, v)
    }
  for (let j = 0; j < rings; j++)
    for (let i = 0; i < around; i++) {
      const e = (i + 1) % around
      const [a, b] = [j * around, (j + 1) * around]
      index.push(a + i, a + e, b + i, a + e, b + e, b + i)
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  const nor = Array.from(g.getAttribute('normal').array)
  g.dispose()
  k.surface(pos, nor, index, skin(c), uv)
}

/** The crater's share of the foot's radius. */
const CRATER = 0.075
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const bell = (v: number) => Math.exp(-v * v)

export function fuji(
  k: ModelKit,
  c: string,
  cx: number,
  cz: number,
  r: number,
  h: number,
  light: boolean,
) {
  dome(k, c, light ? 120 : 180, light ? 40 : 56, (angle, ring) => {
    // Rings crowd towards the top, where the outline is read.
    const t = ring ** 1.35
    const s = clamp((t - CRATER) / (1 - CRATER))
    // Gullies wander a little on their way down.
    const a = angle + Math.sin(s * 8 + angle * 5) * 0.025
    const cut = (n: number, phase: number) =>
      (1 - Math.abs(Math.sin((a * n) / 2 + phase))) ** 3
    const gully = clamp(
      cut(11, 0.4) * 0.6 + cut(23, 1.9) * 0.45 + cut(41, 4.1) * 0.3,
    )
    // Long concave flanks, a broken rim and a shallow bowl inside it.
    let y = 0.25 * (1 - s) ** 3 + 0.75 * (1 - s) ** 1.45
    if (t < CRATER) y = 1 - 0.05 * (1 - (t / CRATER) ** 2)
    const rim = Math.sin(angle * 3 + 1) * 0.014 + Math.sin(angle * 7) * 0.008
    y += rim * bell((t - CRATER) / 0.04)
    // Carved where the slope is long, untouched at the rim and the foot.
    y -= gully * 0.032 * Math.sin(Math.PI * clamp(s * 1.25))
    // Hoei, the shoulder on the south-east side.
    const off = Math.atan2(Math.sin(angle - 0.95), Math.cos(angle - 0.95))
    y +=
      bell(off / 0.24) *
      (bell((t - 0.3) / 0.06) * 0.05 - bell((t - 0.22) / 0.035) * 0.018)
    const radius = r * t * (1 + Math.sin(angle * 3 + 2) * 0.03 * t)
    return [
      cx + Math.cos(angle) * radius,
      Math.max(-3, y * h - 0.5),
      cz + Math.sin(angle) * radius,
      gully,
      clamp(y),
    ]
  })
}

export function hill(
  k: ModelKit,
  c: string,
  cx: number,
  cz: number,
  r: number,
  h: number,
  seed: number,
) {
  dome(k, c, 48, 10, (a, t) => {
    const swell =
      Math.sin(a * 3 + seed) * 0.6 + Math.sin(a * 7 + seed * 2.3) * 0.4
    const y = (1 - t) ** 1.6 + swell * 0.05 * Math.sin(t * Math.PI)
    const radius = r * t * (1 + swell * 0.05 * t)
    return [
      cx + Math.cos(a) * radius,
      Math.max(-3, y * h),
      cz + Math.sin(a) * radius,
      -1,
      clamp(y),
    ]
  })
}

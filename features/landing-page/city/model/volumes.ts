import * as THREE from 'three'

import type { Emitter, Solid } from './model-kit'

/**
 * Two small 3D textures that make the model sit in its own light.
 *
 * - `shade`: how solid the city is at each point. The surface shader looks
 *   outwards through its mip levels, so corners, gaps under eaves and the ground
 *   beside a wall all darken. No screen-space pass, and it never flickers.
 * - `glow`: the coloured light that signs, windows and lamps throw at dusk, so a
 *   whole street of signs costs one texture read instead of a hundred lights.
 */
export type Bounds = {
  min: readonly [number, number, number]
  size: readonly [number, number, number]
}

export function bakeShade(solids: readonly Solid[], b: Bounds, cell = 0.5) {
  const [nx, ny, nz] = b.size.map((s) => Math.round(s / cell))
  const field = new Float32Array(nx * ny * nz)
  const [ox, oy, oz] = b.min
  for (const [x0, y0, z0, x1, y1, z1, fill] of solids) {
    const lo = [(x0 - ox) / cell, (y0 - oy) / cell, (z0 - oz) / cell]
    const hi = [(x1 - ox) / cell, (y1 - oy) / cell, (z1 - oz) / cell]
    for (
      let k = Math.max(0, Math.floor(lo[2]));
      k < Math.min(nz, Math.ceil(hi[2]));
      k++
    ) {
      const cz = Math.min(hi[2], k + 1) - Math.max(lo[2], k)
      for (
        let j = Math.max(0, Math.floor(lo[1]));
        j < Math.min(ny, Math.ceil(hi[1]));
        j++
      ) {
        const cy = Math.min(hi[1], j + 1) - Math.max(lo[1], j)
        for (
          let i = Math.max(0, Math.floor(lo[0]));
          i < Math.min(nx, Math.ceil(hi[0]));
          i++
        ) {
          const cx = Math.min(hi[0], i + 1) - Math.max(lo[0], i)
          field[i + nx * (j + ny * k)] += cx * cy * cz * fill
        }
      }
    }
  }
  const data = new Uint8Array(field.length)
  for (let i = 0; i < data.length; i++) data[i] = Math.min(1, field[i]) * 255
  const t = new THREE.Data3DTexture(data, nx, ny, nz)
  t.format = THREE.RedFormat
  t.type = THREE.UnsignedByteType
  t.unpackAlignment = 1
  t.generateMipmaps = true
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.magFilter = THREE.LinearFilter
  t.needsUpdate = true
  return t
}

export function bakeGlow(
  emitters: readonly Emitter[],
  b: Bounds,
  cell = 1,
  reach = 11,
) {
  const [nx, ny, nz] = b.size.map((s) => Math.round(s / cell))
  const data = new Float32Array(nx * ny * nz * 4)
  for (const { p, n, c, power } of emitters) {
    const r = Math.min(
      reach,
      4 * Math.max(1, cell * 0.8) + Math.sqrt(power) * 4,
    )
    const at = p.map((q, i) => (q - b.min[i]) / cell - 0.5)
    const span = r / cell
    const range = (axis: number, max: number) =>
      [
        Math.max(0, Math.ceil(at[axis] - span)),
        Math.min(max - 1, Math.floor(at[axis] + span)),
      ] as const
    const [i0, i1] = range(0, nx)
    const [j0, j1] = range(1, ny)
    const [k0, k1] = range(2, nz)
    for (let k = k0; k <= k1; k++) {
      for (let j = j0; j <= j1; j++) {
        for (let i = i0; i <= i1; i++) {
          const dx = (i - at[0]) * cell
          const dy = (j - at[1]) * cell
          const dz = (k - at[2]) * cell
          const d2 = dx * dx + dy * dy + dz * dz
          const d = Math.sqrt(d2) + 1e-3
          if (d > r) continue
          const facing = (dx * n[0] + dy * n[1] + dz * n[2]) / d
          // A little light wraps behind the sign; none goes far that way.
          const front = Math.max(0, facing * 0.85 + 0.15)
          const edge = 1 - d / r
          const e = (power * front * edge * edge) / (d2 + 1.2)
          const q = (i + nx * (j + ny * k)) * 4
          data[q] += c.r * e
          data[q + 1] += c.g * e
          data[q + 2] += c.b * e
        }
      }
    }
  }
  const half = new Uint16Array(data.length)
  for (let i = 0; i < data.length; i++)
    half[i] = THREE.DataUtils.toHalfFloat(data[i])
  const t = new THREE.Data3DTexture(half, nx, ny, nz)
  t.format = THREE.RGBAFormat
  t.type = THREE.HalfFloatType
  t.minFilter = t.magFilter = THREE.LinearFilter
  t.needsUpdate = true
  return t
}

/**
 * The name as one poured piece. The marker script lies in a plane, so how far
 * a spot is from it is a flat question: every point of the stroke answers, and
 * the answers are blended, so strokes that meet flow into each other. A skin
 * is then wrapped round it. No three.js here, so it can be tested.
 */
export type Skin = {
  position: Float32Array
  normal: Float32Array
  index: Uint32Array
}

/** How soft a join is, in metres. */
const SOFT = 0.016
const SPACING = 0.012

/** The strokes as points of equal weight, as far apart as each other. */
export function even(
  lines: readonly (readonly (readonly [number, number])[])[],
) {
  const out: number[] = []
  for (const line of lines) {
    const long = line.reduce(
      (sum, p, i) =>
        i ? sum + Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0,
      0,
    )
    // A dot has nobody beside it to agree with, so it speaks louder.
    if (long < SPACING * 3) {
      for (let i = 0; i < 16; i++) out.push(...line[0])
      continue
    }
    let left = 0
    out.push(...line[0])
    for (let i = 1; i < line.length; i++) {
      const [ax, ay] = line[i - 1]
      const [bx, by] = line[i]
      const long = Math.hypot(bx - ax, by - ay)
      let at = SPACING - left
      for (; at <= long; at += SPACING)
        out.push(ax + ((bx - ax) * at) / long, ay + ((by - ay) * at) / long)
      left = long - (at - SPACING)
    }
  }
  return new Float32Array(out)
}

/** The blended distance to the stroke, and which way it grows. */
export function softDistance(points: Float32Array) {
  const REACH = 0.24
  const bins = new Map<number, number[]>()
  const key = (x: number, y: number) =>
    (Math.floor(x / REACH) + 512) * 1024 + Math.floor(y / REACH) + 512
  for (let i = 0; i < points.length; i += 2) {
    const k = key(points[i], points[i + 1])
    const bin = bins.get(k)
    if (bin) bin.push(points[i], points[i + 1])
    else bins.set(k, [points[i], points[i + 1]])
  }
  const near = new Map<number, Float32Array>()
  const around = (x: number, y: number) => {
    const k = key(x, y)
    let all = near.get(k)
    if (!all) {
      const list: number[] = []
      for (const dx of [-1, 0, 1])
        for (const dy of [-1, 0, 1])
          list.push(...(bins.get(key(x + dx * REACH, y + dy * REACH)) ?? []))
      near.set(k, (all = new Float32Array(list)))
    }
    return all
  }
  const measure = (all: Float32Array, x: number, y: number) => {
    let sum = 0
    let gx = 0
    let gy = 0
    for (let i = 0; i < all.length; i += 2) {
      const dx = x - all[i]
      const dy = y - all[i + 1]
      const d = Math.sqrt(dx * dx + dy * dy)
      if (d > REACH) continue
      const w = Math.exp(-d / SOFT)
      sum += w
      gx += (w * dx) / (d || 1)
      gy += (w * dy) / (d || 1)
    }
    return sum ? ([-SOFT * Math.log(sum), gx / sum, gy / sum] as const) : null
  }
  // Beside a long straight stroke it should say the true distance.
  const ruler = new Float32Array(82)
  for (let i = 0; i <= 40; i++) ruler[i * 2] = (i - 20) * SPACING
  const bias = measure(ruler, 0, 0.07)![0] - 0.07
  return (x: number, y: number): readonly [number, number, number] => {
    const found = measure(around(x, y), x, y)
    return found ? [found[0] - bias, found[1], found[2]] : [REACH, 0, 0]
  }
}

/**
 * The skin of everything closer than `r`, `deep` times as thick front to back
 * as it is wide. `pause` lets the page breathe between slices.
 */
export async function pour(
  points: Float32Array,
  r: number,
  deep: number,
  cell: number,
  pause: () => Promise<unknown> = async () => {},
): Promise<Skin> {
  const flat = softDistance(points)
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity]
  for (let i = 0; i < points.length; i += 2) {
    x0 = Math.min(x0, points[i])
    x1 = Math.max(x1, points[i])
    y0 = Math.min(y0, points[i + 1])
    y1 = Math.max(y1, points[i + 1])
  }
  const edge = r * 1.5 + cell * 2
  ;[x0, y0] = [x0 - edge, y0 - edge]
  const nx = Math.ceil((x1 + edge - x0) / cell) + 1
  const ny = Math.ceil((y1 + edge - y0) / cell) + 1
  const thick = r * deep
  const nz = Math.ceil((thick + cell * 1.5) / cell) * 2 + 1
  const z0 = (-(nz - 1) / 2) * cell

  // One flat question for every column.
  const plan = new Float32Array(nx * ny)
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++)
      plan[i + j * nx] = flat(x0 + i * cell, y0 + j * cell)[0]
    if (j % 6 === 5) await pause()
  }
  const value = (i: number, j: number, k: number) => {
    const d = Math.max(0, plan[i + j * nx])
    const z = (z0 + k * cell) / deep
    return Math.sqrt(d * d + z * z) - r
  }

  const position: number[] = []
  const normal: number[] = []
  const index: number[] = []
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k)
  const corner = new Int32Array(nx * ny * nz).fill(-1)
  /* One point in every cell the skin goes through, moved onto the skin. */
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      if (
        Math.min(
          plan[i + j * nx],
          plan[i + 1 + j * nx],
          plan[i + (j + 1) * nx],
          plan[i + 1 + (j + 1) * nx],
        ) > r
      )
        continue
      for (let k = 0; k < nz - 1; k++) {
        let mask = 0
        const v: number[] = []
        for (let c = 0; c < 8; c++) {
          const f = value(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))
          v.push(f)
          if (f < 0) mask |= 1 << c
        }
        if (mask === 0 || mask === 255) continue
        let [px, py, pz, n] = [0, 0, 0, 0]
        for (let a = 0; a < 8; a++)
          for (const bit of [1, 2, 4]) {
            if (a & bit) continue
            const b = a | bit
            if (v[a] < 0 === v[b] < 0) continue
            const t = v[a] / (v[a] - v[b])
            px += (a & 1) + (bit === 1 ? t : 0)
            py += ((a >> 1) & 1) + (bit === 2 ? t : 0)
            pz += (a >> 2) + (bit === 4 ? t : 0)
            n++
          }
        let x = x0 + (i + px / n) * cell
        let y = y0 + (j + py / n) * cell
        let z = z0 + (k + pz / n) * cell
        let [ax, ay, az] = [0, 0, 1]
        for (let pass = 0; pass < 3; pass++) {
          const [s, gx, gy] = flat(x, y)
          const d = Math.max(0, s)
          const zz = z / deep
          const f = Math.hypot(d, zz) || 1e-6
          ;[ax, ay, az] = [(d / f) * gx, (d / f) * gy, zz / f / deep]
          const g = ax * ax + ay * ay + az * az || 1
          if (pass === 2) break
          const push = Math.max(-cell, Math.min(cell, (r - f) / g))
          x += ax * push
          y += ay * push
          z += az * push
        }
        const long = Math.hypot(ax, ay, az) || 1
        corner[at(i, j, k)] = position.length / 3
        position.push(x, y, z)
        normal.push(ax / long, ay / long, az / long)
      }
    }
    if (j % 4 === 3) await pause()
  }
  /* Four neighbours round every edge that crosses the skin. */
  const face = (a: number, b: number, c: number, d: number, out: boolean) => {
    if (out) index.push(a, b, c, a, c, d)
    else index.push(a, c, b, a, d, c)
  }
  for (let j = 1; j < ny - 1; j++)
    for (let i = 1; i < nx - 1; i++) {
      if (plan[i + j * nx] > r + cell * 2) continue
      for (let k = 1; k < nz - 1; k++) {
        const here = value(i, j, k) < 0
        const c = (di: number, dj: number, dk: number) =>
          corner[at(i - di, j - dj, k - dk)]
        if (here !== value(i + 1, j, k) < 0)
          face(c(0, 1, 1), c(0, 0, 1), c(0, 0, 0), c(0, 1, 0), here)
        if (here !== value(i, j + 1, k) < 0)
          face(c(1, 0, 1), c(1, 0, 0), c(0, 0, 0), c(0, 0, 1), here)
        if (here !== value(i, j, k + 1) < 0)
          face(c(1, 1, 0), c(0, 1, 0), c(0, 0, 0), c(1, 0, 0), here)
      }
    }
  return {
    position: new Float32Array(position),
    normal: new Float32Array(normal),
    index: new Uint32Array(index),
  }
}

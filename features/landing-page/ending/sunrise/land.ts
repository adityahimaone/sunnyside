/**
 * The mountain, the hills and the trees, worked out rather than traced, so a
 * few lines of code make as many ridges and leaves as the picture needs. The
 * same numbers every time: the server draws it too.
 */
/** 0 to 1, always the same for the same n. Whole-number sums only. */
export const dice = (n: number) =>
  ((((n * 7919 + 104729) % 233280) * 9301 + 49297) % 233280) / 233280
const f = (v: number) => v.toFixed(1)

/* ── Fuji ── */
export const PEAK = 505
const CRATER = 122
const FOOT = 860
/** Half its width at a height from 0 (foot) to 1 (crater): concave. */
export const half = (h: number) =>
  CRATER + (FOOT - CRATER) * (0.52 * (1 - h) + 0.48 * (1 - h) ** 2.8)
const at = (s: number, h: number) => `${f(s * half(h))} ${f(-h * PEAK)}`
const levels = Array.from({ length: 25 }, (_, i) => i / 24)

export const FUJI = `M${levels.map((h) => at(-1, h)).join('L')}L${[
  -0.62, -0.3, 0.05, 0.4, 0.74,
]
  .map((s, i) => `${f(s * CRATER)} ${f(-PEAK - [3, -3, 4, -2, 5][i])}`)
  .join('L')}L${[...levels]
  .reverse()
  .map((h) => at(1, h))
  .join('L')}Z`

/** Ridges run down from the crater and widen: shade on one side, sun on the other. */
const ridge = (n: number, wide: number, seed: number) => {
  const s0 = -0.96 + n * 1.92
  const from = 0.99 - dice(seed) * 0.16
  const to = 0.05 + dice(seed + 7) * 0.42
  const left: string[] = []
  const right: string[] = []
  for (let k = 0; k <= 8; k++) {
    const h = from + ((to - from) * k) / 8
    const sway = (dice(seed + k * 3) - 0.5) * 0.045 * (k / 8)
    const w = wide * Math.sin((Math.PI * (k + 0.4)) / 9.2)
    left.push(at(s0 + sway, h))
    right.unshift(at(s0 + sway + w, h))
  }
  return `M${left.join('L')}L${right.join('L')}Z`
}
const many = (count: number, wide: number, seed: number) =>
  Array.from({ length: count }, (_, i) =>
    ridge((i + dice(seed + i) * 0.7) / count, wide, seed + i * 11),
  ).join('')
export const GULLIES = many(17, 0.074, 3)
export const RIBS = many(13, 0.05, 400)

/** Snow lies longest in the gullies, so it ends in fingers. */
export const SNOW = (() => {
  const edge: string[] = []
  for (let i = 0; i <= 44; i++) {
    const s = 1 - (i / 44) * 2
    const deep = i % 2 ? 0.17 + dice(i * 5) * 0.16 : dice(i * 3) * 0.05
    edge.push(at(s, 0.68 - deep - Math.abs(s) * 0.03))
  }
  const up = levels.filter((h) => h > 0.65)
  return `M${up.map((h) => at(-1, h)).join('L')}L${f(-0.3 * CRATER)} ${f(-PEAK + 3)}L${f(0.05 * CRATER)} ${f(-PEAK - 4)}L${f(0.74 * CRATER)} ${f(-PEAK - 5)}L${[
    ...up,
  ]
    .reverse()
    .map((h) => at(1, h))
    .join('L')}L${edge.join('L')}Z`
})()
/** The side of the mountain the sun is on. */
export const EASTERN = `M${f(0.42 * CRATER)} ${f(-PEAK)}L${[...levels]
  .reverse()
  .map((h) => at(1, h))
  .join(
    'L',
  )}L${levels.map((h) => at(0.3 + 0.12 * h + (dice(Math.round(h * 24) + 60) - 0.5) * 0.05, h)).join('L')}Z`

/* ── Hills: a few waves on top of each other ── */
export const range = (seed: number, high: number, rough: number) => {
  const p: string[] = []
  for (let x = -1700; x <= 1700; x += 40) {
    const y =
      high *
      (0.62 +
        (0.24 * Math.round(Math.sin(x / 310 + seed) * 1000)) / 1000 +
        (0.14 * Math.round(Math.sin(x / 127 + seed * 2.7) * 1000)) / 1000)
    p.push(`${x} ${f(-y - dice(x + 2000 + seed * 99) * rough)}`)
  }
  return `M-1700 6L${p.join('L')}L1700 6Z`
}

/* ── Leaves: heaps of round dabs, light on the side of the sun ── */
export type Clump = readonly [x: number, y: number, size: number]
const dab = (x: number, y: number, r: number) =>
  `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(r * 2)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-r * 2)} 0`
export const leaves = (clumps: readonly Clump[], tone: 0 | 1 | 2) =>
  clumps
    .map(([x, y, size], n) =>
      Array.from({ length: [9, 8, 6][tone] }, (_, i) => {
        const seed = n * 31 + i * 7 + tone * 101
        const a = dice(seed) * 6.28
        const d = Math.sqrt(dice(seed + 1)) * size * [0.78, 0.62, 0.5][tone]
        const r = size * ([0.42, 0.33, 0.22][tone] + dice(seed + 2) * 0.12)
        return dab(
          x + Math.round(Math.cos(a) * 100) * 0.01 * d + tone * size * 0.17,
          y + Math.round(Math.sin(a) * 100) * 0.0074 * d - tone * size * 0.16,
          r,
        )
      }).join(''),
    )
    .join('')

/** A thin line of grass, for where the painted ground ends. */
export const tufts = (
  wide: number,
  step: number,
  high: number,
  seed: number,
) => {
  let d = `M${-wide} 8`
  for (let i = 0; i * step < wide * 2; i++) {
    const x = -wide + i * step
    const h = high * (0.35 + dice(seed + i) * 0.65)
    const lean = (dice(seed + i * 3) - 0.35) * step * 1.5
    d += `L${f(x)} 0Q${f(x + step * 0.4)} ${f(-h * 0.6)} ${f(x + step * 0.5 + lean)} ${f(-h)}Q${f(x + step * 0.62)} ${f(-h * 0.5)} ${f(x + step)} 0`
  }
  return `${d}L${wide} 8Z`
}

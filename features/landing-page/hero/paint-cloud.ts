/**
 * One soft cloud, painted once: a heap of puffs on a flat belly, lit from
 * above. No image to fetch, and afterwards it only moves.
 */
export const CLOUD = { w: 640, h: 320 } as const

export function paintCloud(seed: number) {
  const canvas = document.createElement('canvas')
  canvas.width = CLOUD.w
  canvas.height = CLOUD.h
  const c = canvas.getContext('2d')
  if (!c) return canvas
  let n = seed * 9301 + 49297
  const rand = () => (n = (n * 16807) % 2147483647) / 2147483647

  const puff = (x: number, y: number, r: number, rgb: string, a: number) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, `rgb(${rgb} / ${a})`)
    g.addColorStop(0.68, `rgb(${rgb} / ${a * 0.9})`)
    g.addColorStop(1, `rgb(${rgb} / 0)`)
    c.fillStyle = g
    c.fillRect(x - r, y - r, r * 2, r * 2)
  }

  // The heap: tall in the middle, low at both ends, all on one base line.
  const base = 232
  const heap = Array.from({ length: 11 }, (_, i) => {
    const t = i / 10
    const tall = Math.sin(t * Math.PI) ** 0.7
    const r = 46 + tall * 62 * (0.7 + rand() * 0.5)
    const x = 96 + t * 448 + (rand() - 0.5) * 34
    return { x, y: base - r * 0.55 - tall * rand() * 34, r }
  })
  for (const { x, y, r } of heap) puff(x, y, r, '255 253 248', 1)
  // Small ones break up the edge.
  for (const { x, y, r } of heap)
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + rand() * Math.PI
      const small = r * (0.18 + rand() * 0.22)
      puff(
        x + Math.cos(a) * r * 0.78,
        y + Math.sin(a) * r * 0.78,
        small,
        '255 253 248',
        0.9,
      )
    }

  // Light and shade stay inside what has been painted.
  c.globalCompositeOperation = 'source-atop'
  const belly = c.createLinearGradient(0, 90, 0, base + 30)
  belly.addColorStop(0, 'rgb(150 170 224 / 0)')
  belly.addColorStop(0.55, 'rgb(168 186 232 / 0.28)')
  belly.addColorStop(1, 'rgb(128 152 214 / 0.82)')
  c.fillStyle = belly
  c.fillRect(0, 0, CLOUD.w, CLOUD.h)
  for (const { x, y, r } of heap) {
    puff(x + r * 0.2, y + r * 0.55, r * 0.7, '138 160 218', 0.2)
    puff(x - r * 0.22, y - r * 0.34, r * 0.72, '255 251 240', 0.9)
  }

  // A soft flat underside.
  c.globalCompositeOperation = 'destination-out'
  const fade = c.createLinearGradient(0, base - 6, 0, base + 40)
  fade.addColorStop(0, 'rgb(0 0 0 / 0)')
  fade.addColorStop(1, 'rgb(0 0 0 / 1)')
  c.fillStyle = fade
  c.fillRect(0, base - 6, CLOUD.w, CLOUD.h)
  return canvas
}

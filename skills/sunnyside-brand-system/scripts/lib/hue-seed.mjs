/**
 * hue-seed.mjs — OKLCH 5+1 hue-seed & sibling collision checker (replaces init-system.mjs --peek).
 */
import { existsSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

function oklchToHex(L, C, H) {
  const rad = (H * Math.PI) / 180
  const a = C * Math.cos(rad)
  const b = C * Math.sin(rad)
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b
  const s_ = L - 0.0894841775 * a - 1.291485548 * b
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
  const encode = (v) => {
    const c = Math.min(1, Math.max(0, v))
    const srgb = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055
    return Math.round(Math.min(1, Math.max(0, srgb)) * 255).toString(16).padStart(2, '0')
  }
  return `#${lin.map(encode).join('')}`
}

function hueOf(hex) {
  const raw = String(hex).replace('#', '')
  if (!/^[0-9a-f]{6}$/i.test(raw)) return null
  const toLin = (c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4)
  const [r, g, b] = [0, 2, 4].map((i) => toLin(parseInt(raw.slice(i, i + 2), 16)))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const C = Math.hypot(A, B)
  let H = (Math.atan2(B, A) * 180) / Math.PI
  if (H < 0) H += 360
  return { H, C }
}

export async function peekHueSeed({ root, slug, name, hue, mode = 'light' }) {
  const featuresRoots = [join(root, 'src', 'features'), join(root, 'features')].filter(existsSync)
  const siblings = []
  for (const dir of featuresRoots) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue
      const tf = join(dir, entry.name, 'tokens.json')
      if (!existsSync(tf)) continue
      try {
        const tk = JSON.parse(await readFile(tf, 'utf8'))
        const prims = Array.isArray(tk.primitives) ? tk.primitives : []
        const hues = prims.map((p) => hueOf(p.hex || p.value)).filter((o) => o && o.C >= 0.045)
        siblings.push({ slug: entry.name, ns: tk.meta?.namespace || '', hues })
      } catch {}
    }
  }

  const h = ((Number(hue) % 360) + 360) % 360
  const dark = mode === 'dark'
  const base = dark
    ? { ground: [0.19, 0.022], plate: [0.24, 0.026], ink: [0.95, 0.012], muted: [0.7, 0.022], wash: [0.3, 0.04], signal: [0.76, 0.1] }
    : { ground: [0.965, 0.012], plate: [0.995, 0.004], ink: [0.2, 0.024], muted: [0.48, 0.024], wash: [0.93, 0.032], signal: [0.5, 0.11] }
  const shift = { ground: -6, plate: 0, ink: 4, muted: 2, wash: -10, signal: 0 }
  const primitives = Object.entries(base).map(([k, [L, C]]) => ({
    name: k,
    value: oklchToHex(L, C, h + shift[k]),
    oklch: `oklch(${L} ${C} ${Math.round(h + shift[k])})`,
  }))

  let minHueDist = 180
  let closestSibling = null
  for (const s of siblings) {
    for (const p of s.hues) {
      const d = Math.abs(p.H - h) % 360
      const dist = d > 180 ? 360 - d : d
      if (dist < minHueDist) {
        minHueDist = dist
        closestSibling = s.slug
      }
    }
  }
  return { name, slug, hue: h, mode, primitives, minHueDist: Number(minHueDist.toFixed(1)), closestSibling }
}

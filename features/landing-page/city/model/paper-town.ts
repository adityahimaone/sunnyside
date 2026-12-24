/**
 * Paper Town: the exact colours of /sunnyside, plus the greens and the slate of
 * the first paper city. Same proportions as the brand page: mostly cream, one
 * loud cobalt field (sea, mountain, sky), small pure accents, and ink for
 * lettering and thin things. Every colour that goes into a model passes through
 * `toTown`, so nothing else can reach the picture.
 */
export const TOWN = {
  ink: '#191a2e',
  slate: '#262e58',
  slateHi: '#4b62c4',
  road: '#bccbf0',
  paperHi: '#fffaf1',
  paper: '#f5ecda',
  paperLo: '#f0e4cb',
  cobalt: '#3552d8',
  cobaltInk: '#2340b2',
  sky: '#a9c8ff',
  skyHi: '#c9dcff',
  tangerine: '#ff6a2b',
  brick: '#ff7d45',
  butter: '#ffd23f',
  mustard: '#f4b928',
  pink: '#ffb6e1',
  pinkLo: '#f08fc6',
  mint: '#b7e4c7',
  teal: '#74c19c',
  grass: '#86cc90',
  leaf: '#5bb083',
  wood: '#8a5a33',
} as const

const own = new Set<string>(Object.values(TOWN))
const town = new Map<string, string>()

const parse = (hex: string) => {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const blend = (a: string, b: string, t: number) =>
  '#' +
  parse(a)
    .map((v, i) => Math.round(v + (parse(b)[i] - v) * t))
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')
/** A colour from evenly spaced stops, dark to light. */
const ramp = (stops: readonly string[], t: number) => {
  const at = Math.max(0, Math.min(0.9999, t)) * (stops.length - 1)
  const i = Math.floor(at)
  return blend(stops[i], stops[i + 1], at - i)
}

/** The nearest thing to `hex` that Paper Town owns. */
export function toTown(hex: string) {
  if (own.has(hex) || hex === '#ffffff') return hex
  let to = town.get(hex)
  if (to) return to
  const [r, g, b] = parse(hex).map((v) => v / 255)
  const [hi, lo] = [Math.max(r, g, b), Math.min(r, g, b)]
  const light = (hi + lo) / 2
  const spread = hi - lo
  const hue =
    spread === 0
      ? 0
      : hi === r
        ? ((g - b) / spread + 6) % 6
        : hi === g
          ? (b - r) / spread + 2
          : (r - g) / spread + 4
  if (spread < 0.16)
    to = ramp(
      [TOWN.ink, TOWN.slateHi, TOWN.paperLo, TOWN.paper, TOWN.paperHi],
      (light - 0.12) / 0.84,
    )
  else if (hue < 0.45 || hue > 5.75)
    to = ramp([TOWN.brick, TOWN.brick, TOWN.tangerine], light)
  else if (hue < 1.15)
    to = ramp([TOWN.wood, TOWN.mustard, TOWN.butter], (light - 0.3) * 1.6)
  else if (hue < 2.9) to = ramp([TOWN.leaf, TOWN.grass, TOWN.mint], light)
  else if (hue < 4.6) to = ramp([TOWN.cobaltInk, TOWN.cobalt, TOWN.sky], light)
  else to = TOWN.pink
  town.set(hex, to)
  return to
}

/** A palette colour as linear light, written for a shader. */
export const glsl = (hex: string, scale = 1) =>
  `vec3(${parse(hex)
    .map((v) => ((v / 255) ** 2.2 * scale).toFixed(4))
    .join(', ')})`

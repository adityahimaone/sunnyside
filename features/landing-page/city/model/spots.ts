import { STATION } from './city-map'

/** The places the camera can fly to. Every line said about one is true. */
export const SPOTS = [
  {
    id: 'himaone',
    name: 'HIMAONE',
    line: 'My handle, thirty metres tall.',
  },
  {
    id: 'interfaces',
    name: 'Interfaces',
    line: 'Interfaces that stay obvious.',
  },
  {
    id: 'systems',
    name: 'Design systems',
    line: 'Design systems that teams can maintain.',
  },
  { id: 'motion', name: 'Motion', line: 'Motion with a job.' },
  {
    id: 'crossing',
    name: 'The Crossing',
    line: 'Where the shopping street meets the boulevard. Everyone takes turns.',
  },
  {
    id: 'station',
    name: 'Hinata Station',
    line: 'Scroll on: its departures board lists every chapter.',
  },
  {
    id: 'tower',
    name: 'The red tower',
    line: 'A lookout on four steel legs.',
  },
  {
    id: 'fuji',
    name: 'Mount Fuji',
    line: 'The one mountain here that is real.',
  },
] as const

export type SpotId = (typeof SPOTS)[number]['id']

type P3 = readonly [number, number, number]
type View = {
  /** The corners of the thing itself: its outline is drawn round these. */
  shape: readonly P3[]
  /** Where the camera stands, or which way it looks from and how much. */
  eye?: P3
  at: P3
  az?: number
  el?: number
  w?: number
  h?: number
}

const block = (
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
): P3[] =>
  [x0, x1].flatMap((x) =>
    [y0, y1].flatMap((y) => [z0, z1].map((z): P3 => [x, y, z])),
  )

export function spotViews(stacked: boolean): Record<SpotId, View> {
  const ix = stacked ? -21 : -34
  const bx = stacked ? -24 : 112
  const tx = stacked ? 47 : 159
  const [mx, tall] = stacked ? [58, 88] : [34, 54]
  return {
    himaone: {
      shape: stacked
        ? block(-44, 44, 2, 51, -12, 12)
        : block(-103, 103, 2, 32, -3, 3),
      at: stacked ? [0, 28, 0] : [0, 17, 0],
      az: 4,
      el: 14,
      w: stacked ? 108 : 226,
      h: stacked ? 74 : 52,
    },
    interfaces: {
      shape: block(ix - 24, ix + 24, 0, 19.5, 55.5, 69.5),
      at: [ix, 11, 69],
      az: 0,
      el: 14,
      w: 54,
      h: 26,
    },
    systems: {
      shape: block(bx - 20.5, bx + 20.5, 35, 55, -112, -110),
      at: [bx, 41, -111],
      az: -6,
      el: 10,
      w: 52,
      h: 34,
    },
    motion: {
      shape: block(16, 40, 0, 19, 82.5, 96.5),
      at: [28, 11, 96],
      az: 10,
      el: 16,
      w: 34,
      h: 22,
    },
    crossing: {
      shape: block(-13, 13, 0, 1, 91, 113),
      at: [0, 1, 102],
      az: -14,
      el: 44,
      w: 58,
      h: 36,
    },
    station: {
      shape: block(STATION.x - 31, STATION.x + 1.5, 0, 10, -78, -65.5),
      at: [STATION.x - 14, 7, STATION.z],
      az: 8,
      el: 24,
      w: 68,
      h: 32,
    },
    tower: {
      shape: [
        ...block(tx - 8.5, tx + 8.5, 0, 1, -79, -62),
        ...block(tx - 3, tx + 3, 66, 68, -73, -68),
      ],
      at: [tx, 36, -70.4],
      az: -20,
      el: 14,
      w: 48,
      h: 82,
    },
    fuji: {
      shape: [
        [mx - tall * 1.9, 0, -470],
        [mx - tall * 0.2, tall, -470],
        [mx + tall * 0.2, tall, -470],
        [mx + tall * 1.9, 0, -470],
      ],
      // Beside the Shinkansen's viaduct: the train close, the peak far off.
      eye: [mx - 24, 23, -184],
      at: [mx, stacked ? 12 : 3, -470],
    },
  }
}

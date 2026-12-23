import { between, mix } from '../../obi/maths'
import type { View } from './stage'

/** The parts of Work, in screens since its sleeve covered the page. */
export type Zone = 'dark' | 'both' | 'words' | 'discs' | 'capsules' | 'out'

const BOTH: View = {
  x: -0.08,
  y: 0.95,
  z: -0.2,
  w: 2.6,
  h: 2.42,
  yaw: 0.16,
  pitch: 0.05,
  sx: 0,
  sy: -0.02,
}
const WORDS: View = { ...BOTH, h: 2.95, yaw: -0.14, sx: 0.17, sy: -0.02 }
const DISCS: View = {
  x: -0.62,
  y: 1.205,
  z: -0.1,
  w: 1.16,
  h: 1.2,
  yaw: 0,
  pitch: 0,
  sx: 0,
  sy: -0.01,
}
const CAPSULES: View = {
  x: 0.74,
  y: 0.77,
  z: -0.05,
  w: 0.62,
  h: 1.6,
  yaw: -0.16,
  pitch: 0.03,
  sx: -0.19,
  sy: -0.015,
}
const OUT: View = { ...BOTH, h: 2.8, yaw: -0.05, sy: 0.03 }

/** On a tall screen the words go above, so the machines go below. */
const TALL: Partial<Record<Zone, Partial<View>>> = {
  both: { sy: -0.04 },
  words: { sx: 0, sy: -0.12 },
  discs: { y: 0.96, w: 1.24, sy: 0 },
  capsules: { sx: 0, sy: 0.02, yaw: 0.08, h: 1.5 },
  out: { sy: 0.04 },
}

/** The walk: when each view starts to come in, and when it is there. */
const WALK: readonly (readonly [Zone, View, number, number])[] = [
  ['both', BOTH, 0, 0],
  ['words', WORDS, 1.25, 1.55],
  ['discs', DISCS, 2, 2.35],
  ['capsules', CAPSULES, 3, 3.4],
  ['out', OUT, 4.1, 4.45],
]
/** The machines come up out of the dark here, and light up here. */
export const DAWN = [0.78, 1.02] as const
/** Where to scroll to for each of them. */
export const STOPS = { discs: 2.65, capsules: 3.7 } as const
export const WORK_RUN = 4.6

export function viewAt(screens: number, tall: boolean): View {
  let now = { ...BOTH, ...(tall ? TALL.both : {}) }
  for (const [zone, view, from, to] of WALK.slice(1)) {
    const k = between(screens, from, to)
    if (!k) break
    const next = { ...view, ...(tall ? TALL[zone] : {}) }
    now = Object.fromEntries(
      Object.keys(next).map((key) => [
        key,
        mix(now[key as keyof View], next[key as keyof View], k),
      ]),
    ) as View
  }
  return now
}

export function zoneAt(screens: number): Zone {
  if (screens < DAWN[1]) return 'dark'
  let zone: Zone = 'both'
  for (const [name, , from, to] of WALK.slice(1))
    if (screens > (from + to) / 2) zone = name
  return zone
}

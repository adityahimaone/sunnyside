/**
 * The camera's timetable. Window `i` of the page flies `RIDE[i]`, and each one
 * starts on the pose the last one ended on, so the shot never cuts.
 */

export type Pose = {
  /** What the camera looks at. */
  t: readonly [number, number, number]
  /** Compass angle and height, degrees. */
  az: number
  el: number
  /** World units that must fit across and down. The larger need wins. */
  w: number
  h: number
  /** 0 sunrise, 1 night. */
  time: number
  /** Portrait overrides: narrower crops, turned to face the subject. */
  tall?: Partial<Pick<Pose, 't' | 'az' | 'el' | 'w' | 'h'>>
}

const CITY: Pose = {
  t: [0, 8, -2],
  az: 48,
  el: 26,
  w: 62,
  h: 39,
  time: 0,
  tall: { t: [0, 5.6, -0.4], az: 68, el: 24, w: 35, h: 46 },
}
const PLATFORM: Pose = {
  t: [10, 4.4, 4],
  az: 30,
  el: 20,
  w: 32,
  h: 19,
  time: 0.14,
  tall: { t: [10, 4.6, 5], az: 34, el: 20, w: 15, h: 30 },
}
const SHRINE: Pose = {
  t: [-10.4, 2, 12.2],
  az: 68,
  el: 43,
  w: 24,
  h: 14.5,
  time: 0.24,
  tall: { w: 14, h: 24 },
}
const ALLEY: Pose = {
  t: [-10.2, 2.4, 1],
  az: 12,
  el: 31,
  w: 20,
  h: 11.5,
  time: 0.42,
  tall: { w: 11, h: 19, az: 16 },
}
const CROSSING: Pose = {
  t: [24.4, 4.2, 8.4],
  az: 44,
  el: 27,
  w: 28,
  h: 17,
  time: 0.62,
  tall: { w: 16, h: 27, az: 48 },
}
const DEPOT: Pose = {
  t: [11, 2.4, -12.2],
  az: 26,
  el: 38,
  w: 25,
  h: 15,
  time: 0.8,
  tall: { t: [8.8, 2.6, -12], w: 13, h: 22 },
}
const TOWER: Pose = {
  t: [-11.6, 10.6, -13.6],
  az: -34,
  el: 13,
  w: 34,
  h: 27,
  time: 0.95,
  tall: { w: 17, h: 30 },
}
const NIGHT: Pose = { ...CITY, time: 1 }

export const RIDE: readonly (readonly Pose[])[] = [
  // 0. Clouds, city, signs, platform.
  [
    CITY,
    {
      t: [4, 6, 6],
      az: 62,
      el: 21,
      w: 34,
      h: 20,
      time: 0.05,
      tall: { t: [2, 5.6, 9], az: 70, w: 18, h: 26 },
    },
    {
      t: [15.5, 6.6, -10],
      az: 14,
      el: 18,
      w: 28,
      h: 16,
      time: 0.1,
      tall: { t: [17.4, 6.6, -10], az: 8, w: 13, h: 24 },
    },
    PLATFORM,
  ],
  // 1. Over the bridge and down to the hill.
  [
    PLATFORM,
    {
      t: [-1, 6.4, 13],
      az: 58,
      el: 17,
      w: 26,
      h: 15,
      time: 0.19,
      tall: { w: 15, h: 24 },
    },
    SHRINE,
  ],
  // 2. Through the trees to the lane.
  [
    SHRINE,
    {
      t: [-12, 3, 6.6],
      az: 18,
      el: 33,
      w: 22,
      h: 13,
      time: 0.33,
      tall: { w: 13, h: 21 },
    },
    ALLEY,
  ],
  // 3. Along the low line, through the O, out at the crossing.
  [
    ALLEY,
    {
      t: [0, 4.6, -4.4],
      az: 91,
      el: 10,
      w: 21,
      h: 12.5,
      time: 0.52,
      tall: { w: 12, h: 19 },
    },
    CROSSING,
  ],
  // 4. Follow the line into the shed.
  [
    CROSSING,
    {
      t: [20, 3, -5],
      az: 58,
      el: 24,
      w: 24,
      h: 14,
      time: 0.72,
      tall: { w: 14, h: 24 },
    },
    DEPOT,
  ],
  // 5. Shed doors, night, the mast.
  [
    DEPOT,
    {
      t: [-2, 7, -13],
      az: 4,
      el: 20,
      w: 32,
      h: 20,
      time: 0.88,
      tall: { w: 18, h: 28 },
    },
    TOWER,
  ],
  // 6. Pull back to where the day started.
  [
    TOWER,
    {
      t: [-6, 7, -6],
      az: 8,
      el: 24,
      w: 46,
      h: 30,
      time: 0.98,
      tall: { w: 24, h: 36 },
    },
    NIGHT,
  ],
]

export type Shot = {
  x: number
  y: number
  z: number
  az: number
  el: number
  w: number
  h: number
  time: number
}

const flat = (p: Pose, tall: boolean): number[] => {
  const q = tall && p.tall ? { ...p, ...p.tall } : p
  return [...q.t, q.az, q.el, q.w, q.h, p.time]
}

const smooth = (t: number) => t * t * (3 - 2 * t)

/** Monotone between keys: each value eases out of one key and into the next. */
export function shotAt(u: number, tall: boolean, out: Shot): Shot {
  const last = RIDE.length - 1e-6
  const c = Math.min(last, Math.max(0, u))
  const i = Math.floor(c)
  const keys = RIDE[i]
  const p = (c - i) * (keys.length - 1)
  const k = Math.min(keys.length - 2, Math.floor(p))
  // The hero settles on each view; transits only ease at their two ends.
  const f = p - k
  const e =
    i === 0 ? smooth(f) : k === 0 ? f * f * (2 - f) : f * (1 + f - f * f)
  const a = flat(keys[k], tall)
  const b = flat(keys[k + 1], tall)
  const m = a.map((v, n) => v + (b[n] - v) * e)
  out.x = m[0]
  out.y = m[1]
  out.z = m[2]
  out.az = m[3]
  out.el = m[4]
  out.w = m[5]
  out.h = m[6]
  out.time = m[7]
  return out
}

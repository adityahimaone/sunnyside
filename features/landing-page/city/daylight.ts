/** One day, as five skies. Everything that changes with time reads from here. */

export type Sky = {
  top: string
  low: string
  ground: string
  sun: string
  sunPower: number
  hemi: string
  hemiGround: string
  hemiPower: number
  night: number
}

const KEYS: readonly (readonly [number, Sky])[] = [
  [
    0,
    {
      top: '#6f86f0',
      low: '#ffd9b8',
      ground: '#3a4fce',
      sun: '#ffe6c4',
      sunPower: 2.1,
      hemi: '#fff6ea',
      hemiGround: '#6a78c4',
      hemiPower: 1.65,
      night: 0,
    },
  ],
  [
    0.25,
    {
      top: '#3d53d6',
      low: '#a9c8ff',
      ground: '#3148c4',
      sun: '#fff5e0',
      sunPower: 2.2,
      hemi: '#fffdf6',
      hemiGround: '#5e6db8',
      hemiPower: 1.6,
      night: 0,
    },
  ],
  [
    0.45,
    {
      top: '#3d53d6',
      low: '#ffd23f',
      ground: '#2f45bd',
      sun: '#ffe2a6',
      sunPower: 2.1,
      hemi: '#fff3dc',
      hemiGround: '#5a62ac',
      hemiPower: 1.45,
      night: 0.12,
    },
  ],
  [
    0.64,
    {
      top: '#2c3cae',
      low: '#ff6a2b',
      ground: '#25359c',
      sun: '#ffa56a',
      sunPower: 1.7,
      hemi: '#ffd9c2',
      hemiGround: '#4a4f98',
      hemiPower: 1.2,
      night: 0.55,
    },
  ],
  [
    0.82,
    {
      top: '#1d2258',
      low: '#4c5fe0',
      ground: '#1c2670',
      sun: '#9fb0ff',
      sunPower: 0.95,
      hemi: '#b9c4ff',
      hemiGround: '#343a78',
      hemiPower: 1.15,
      night: 0.92,
    },
  ],
  [
    1,
    {
      top: '#14163a',
      low: '#2b3da8',
      ground: '#161c50',
      sun: '#8c9cf5',
      sunPower: 0.75,
      hemi: '#a3b0ff',
      hemiGround: '#2b3068',
      hemiPower: 1.05,
      night: 1,
    },
  ],
]

const parse = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const mixHex = (a: string, b: string, t: number) => {
  const x = parse(a)
  const y = parse(b)
  return (
    '#' +
    x
      .map((v, i) =>
        Math.round(v + (y[i] - v) * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}

export function skyAt(time: number): Sky {
  let i = 0
  while (i < KEYS.length - 2 && time > KEYS[i + 1][0]) i++
  const [t0, a] = KEYS[i]
  const [t1, b] = KEYS[i + 1]
  const f = Math.min(1, Math.max(0, (time - t0) / (t1 - t0)))
  const n = (x: number, y: number) => x + (y - x) * f
  return {
    top: mixHex(a.top, b.top, f),
    low: mixHex(a.low, b.low, f),
    ground: mixHex(a.ground, b.ground, f),
    sun: mixHex(a.sun, b.sun, f),
    sunPower: n(a.sunPower, b.sunPower),
    hemi: mixHex(a.hemi, b.hemi, f),
    hemiGround: mixHex(a.hemiGround, b.hemiGround, f),
    hemiPower: n(a.hemiPower, b.hemiPower),
    night: n(a.night, b.night),
  }
}

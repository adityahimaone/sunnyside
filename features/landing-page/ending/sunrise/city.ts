/**
 * Hinata from the ground, as data. Units are thousandths of the screen's height,
 * more or less; x runs right and y runs up from the foot of the skyline. The
 * towers, the red lookout and the three signs are the hero's own.
 */
/** Each colour lit, as it is, and turned away from the sun. */
export const PAINT = {
  cream: ['#fff6e2', '#f7ecd3', '#8f9fdb'],
  sky: ['#d3e2f6', '#a8c4ea', '#5f7fd8'],
  cobalt: ['#5f7bea', '#3552d8', '#232f86'],
  pink: ['#ffd9ea', '#f8b9d6', '#9b86cf'],
  tangerine: ['#ff8b52', '#ff6a2b', '#b64a4e'],
  butter: ['#ffe27a', '#ffd23f', '#c99a4a'],
  mint: ['#d3ecd6', '#a8c8b0', '#5e93a0'],
  ink: ['#39426e', '#232a4a', '#171c36'],
} as const
type Paint = keyof typeof PAINT

export type Building = {
  x: number
  w: number
  h: number
  wall: Paint
  cap: Paint
  /** Something on the roof. */
  top?: 'mast' | 'tank' | 'hut'
}
export type Sign = {
  x: number
  y: number
  w: number
  h: number
  text: string
  paper: Paint
  ink: Paint
}
export type Side = {
  wide: number
  buildings: readonly Building[]
  signs: readonly Sign[]
  /** Where the red tower stands. */
  tower?: number
}

/** The business end: tall and cobalt. */
export const WEST: Side = {
  wide: 620,
  buildings: [
    { x: -40, w: 66, h: 250, wall: 'sky', cap: 'cream' },
    { x: 22, w: 78, h: 372, wall: 'cream', cap: 'cobalt', top: 'tank' },
    { x: 104, w: 92, h: 498, wall: 'cobalt', cap: 'cream', top: 'mast' },
    { x: 200, w: 74, h: 420, wall: 'cream', cap: 'tangerine', top: 'hut' },
    { x: 278, w: 84, h: 326, wall: 'sky', cap: 'cream', top: 'tank' },
    { x: 366, w: 108, h: 218, wall: 'cream', cap: 'tangerine' },
    { x: 478, w: 70, h: 172, wall: 'pink', cap: 'cream', top: 'hut' },
    { x: 552, w: 62, h: 128, wall: 'cream', cap: 'mint' },
  ],
  signs: [
    {
      x: 352,
      y: 226,
      w: 150,
      h: 46,
      text: 'INTERFACES',
      paper: 'butter',
      ink: 'ink',
    },
  ],
}
/** The lookout end. */
export const EAST: Side = {
  wide: 720,
  buildings: [
    { x: 0, w: 64, h: 134, wall: 'cream', cap: 'butter' },
    { x: 68, w: 82, h: 198, wall: 'cream', cap: 'mint', top: 'hut' },
    { x: 154, w: 112, h: 268, wall: 'cobalt', cap: 'cream' },
    { x: 270, w: 66, h: 156, wall: 'pink', cap: 'cream' },
    { x: 340, w: 96, h: 206, wall: 'sky', cap: 'cream' },
    { x: 560, w: 72, h: 318, wall: 'cream', cap: 'butter', top: 'tank' },
    { x: 636, w: 92, h: 244, wall: 'sky', cap: 'cream', top: 'hut' },
  ],
  signs: [
    {
      x: 138,
      y: 280,
      w: 144,
      h: 78,
      text: 'Design systems',
      paper: 'cream',
      ink: 'ink',
    },
    {
      x: 332,
      y: 128,
      w: 112,
      h: 50,
      text: 'MOTION',
      paper: 'ink',
      ink: 'pink',
    },
  ],
  tower: 498,
}

const STEP = [17, 21] as const
const PANE = [10, 11] as const
/** Lights go out in this many turns. */
export const TURNS = 6

/** Every window, as one path; and the lit ones, by when they go dark. */
export function windows({ buildings, signs }: Side, seed: number) {
  let all = ''
  const lit = new Array<string>(TURNS).fill('')
  buildings.forEach((b, n) => {
    const across = Math.floor((b.w - 12) / STEP[0])
    const up = Math.floor((b.h - 30) / STEP[1])
    const x0 = b.x + (b.w - across * STEP[0] + STEP[0] - PANE[0]) / 2
    for (let j = 0; j < up; j++)
      for (let i = 0; i < across; i++) {
        const [px, py] = [x0 + i * STEP[0], b.h - 14 - j * STEP[1]]
        // Not through a sign.
        if (
          signs.some(
            (s) =>
              px + PANE[0] > s.x - 3 &&
              px < s.x + s.w + 3 &&
              py > s.y - 3 &&
              py - PANE[1] < s.y + s.h + 3,
          )
        )
          continue
        const pane = `M${(x0 + i * STEP[0]).toFixed(1)} ${-(b.h - 14 - j * STEP[1])}h${PANE[0]}v${PANE[1]}h${-PANE[0]}z`
        all += pane
        const dice = (i * 7 + j * 13 + n * 29 + seed * 17 + i * j * 3) % 23
        if (dice < 11) lit[dice % TURNS] += pane
      }
  })
  return { all, lit }
}

/** How far a building's shaded side reaches back. */
export const DEPTH = 15
/** The outline of a side, for its night. */
export const outline = ({ buildings, signs }: Side) =>
  [
    ...buildings.map(
      ({ x, w, h }) =>
        `M${x + w} 2V${-h - 10}H${x - DEPTH}L${x - DEPTH} ${-h + 8}V2z`,
    ),
    ...signs.map(({ x, y, w, h }) => `M${x} ${-y}h${w}v${-h}h${-w}z`),
  ].join('')

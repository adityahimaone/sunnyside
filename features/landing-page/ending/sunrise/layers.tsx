'use client'

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'

import { CLOUD, paintCloud } from '../../hero/paint-cloud'
import {
  DEPTH,
  EAST,
  outline,
  PAINT,
  TURNS,
  WEST,
  windows,
  type Building,
  type Side,
  type Sign,
} from './city'
import {
  dice,
  EASTERN,
  FUJI,
  GULLIES,
  leaves,
  PEAK,
  range,
  RIBS,
  SNOW,
  tufts,
  type Clump,
} from './land'
import styles from './sunrise.module.css'

const NIGHT = '#1f2750'

/** A drawing whose size is in the city's own units. */
const Sheet = ({
  box: [x, y, w, h],
  className = '',
  style,
  children,
}: {
  box: readonly [number, number, number, number]
  className?: string
  style?: CSSProperties
  children: ReactNode
}) => (
  <svg
    viewBox={`${x} ${y} ${w} ${h}`}
    className={`${styles.sheet} ${className}`}
    style={{ '--w': w, '--h': h, ...style } as CSSProperties}
    aria-hidden="true"
    focusable="false"
  >
    {children}
  </svg>
)
/** Top to bottom, unless told otherwise. */
const Fade = ({
  id,
  stops,
  x2 = 0,
  y2 = 1,
}: {
  id: string
  stops: readonly (readonly [number, string, number?])[]
  x2?: number
  y2?: number
}) => (
  <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>
    {stops.map(([at, color, opacity = 1]) => (
      <stop
        key={at}
        offset={at}
        stopColor={color}
        stopOpacity={opacity === 1 ? undefined : opacity}
      />
    ))}
  </linearGradient>
)

/* ── Fuji ── */
const FUJI_BOX = [-880, -PEAK - 20, 1760, PEAK + 25] as const
export const Fuji = () => (
  <div className={styles.fuji}>
    <Sheet box={FUJI_BOX}>
      <defs>
        <Fade
          id="fuji-rock"
          stops={[
            [0, '#3049b8'],
            [0.45, '#4562d6'],
            [0.78, '#7d9ae2'],
            [1, '#c3cfe4'],
          ]}
        />
        <Fade
          id="fuji-snow"
          stops={[
            [0, '#fffaf0'],
            [1, '#e6ebf8'],
          ]}
        />
        <Fade
          id="fuji-sun"
          x2={1}
          y2={0.4}
          stops={[
            [0, '#ffd9ae', 0],
            [0.35, '#ffc79a', 0.42],
            [1, '#ffe3c4', 0.2],
          ]}
        />
        <Fade
          id="fuji-deep"
          stops={[
            [0, '#1f348f', 0.6],
            [0.7, '#2c47b4', 0.4],
            [1, '#2c47b4', 0],
          ]}
        />
        <clipPath id="fuji-in">
          <path d={SNOW} />
        </clipPath>
      </defs>
      <path d={FUJI} fill="url(#fuji-rock)" />
      <path d={GULLIES} fill="url(#fuji-deep)" />
      <path d={RIBS} fill="#8fa9ee" opacity=".22" />
      <path d={SNOW} fill="url(#fuji-snow)" />
      <g clipPath="url(#fuji-in)">
        <path d={GULLIES} fill="#8ea6e4" opacity=".5" />
        <path d={RIBS} fill="#fff" opacity=".85" />
      </g>
      <path d={EASTERN} fill="url(#fuji-sun)" />
    </Sheet>
    <Sheet box={FUJI_BOX} className={styles.night}>
      <path d={FUJI} fill={NIGHT} />
    </Sheet>
  </div>
)

/* ── Three ranges of hills, and a far town in the haze ── */
const FAR = range(1.2, 118, 5)
const MID = range(4.1, 86, 9)
const NEAR = range(2.4, 58, 14)
const FARTOWN = Array.from({ length: 90 }, (_, i) => {
  const x = -1690 + i * 38
  return `M${x} 4v${-(26 + Math.round(dice(i) * 46))}h${18 + Math.round(dice(i + 50) * 14)}v100z`
}).join('')
export const Hills = () => (
  <div className={styles.hills}>
    <Sheet box={[-1700, -140, 3400, 146]}>
      <defs>
        <Fade
          id="hill-a"
          stops={[
            [0, '#b4c9dc'],
            [1, '#e9dcc6'],
          ]}
        />
        <Fade
          id="hill-b"
          stops={[
            [0, '#a3c6b6'],
            [1, '#dcdcc2'],
          ]}
        />
        <Fade
          id="hill-c"
          stops={[
            [0, '#86c394'],
            [1, '#c0d4ae'],
          ]}
        />
        <Fade
          id="far-town"
          stops={[
            [0, '#c5cfe6'],
            [1, '#e6dccb'],
          ]}
        />
      </defs>
      <path d={FAR} fill="url(#hill-a)" />
      <path d={MID} fill="url(#hill-b)" />
      <path d={FARTOWN} fill="url(#far-town)" opacity=".9" />
      <path d={NEAR} fill="url(#hill-c)" />
    </Sheet>
    <Sheet box={[-1700, -140, 3400, 146]} className={styles.night}>
      <path d={FAR + MID + FARTOWN + NEAR} fill={NIGHT} />
    </Sheet>
  </div>
)

/* ── Clouds: the ones the page opens with ── */
export function Clouds() {
  const sky = useRef<HTMLDivElement>(null)
  useEffect(() => {
    sky.current?.querySelectorAll('canvas').forEach((el, i) => {
      el.getContext('2d')?.drawImage(paintCloud([8, 21, 3][i]), 0, 0)
    })
  }, [])
  return (
    <div ref={sky} className={styles.clouds}>
      {[0, 1, 2].map((i) => (
        <canvas key={i} width={CLOUD.w} height={CLOUD.h} />
      ))}
    </div>
  )
}

/* ── The skyline ── */
type Tone = keyof typeof PAINT
const TONES = Object.keys(PAINT) as Tone[]

const Roof = ({ x, w, h, top }: Building) => {
  const at = `translate(${x + w / 2} ${-h - 9})`
  if (top === 'mast')
    return (
      <g transform={at} fill="none" stroke="#5d6fae" strokeWidth="3">
        <path d="M0 0V-62M-8 -22H8M-5 -40H5" />
        <circle cy="-65" r="4" fill="#ff6a2b" stroke="none" />
      </g>
    )
  if (top === 'tank')
    return (
      <g transform={at}>
        <path d="M-17 0v-29q17 -12 34 0v29z" fill={PAINT.sky[1]} />
        <path d="M-17 0v-29q5 -4 12 -5.5v34.5z" fill={PAINT.sky[2]} />
      </g>
    )
  if (top === 'hut')
    return (
      <g transform={at}>
        <path d="M-18 0v-20h30v20z" fill={PAINT.tangerine[1]} />
        <path d="M-18 0v-20h9v20z" fill={PAINT.tangerine[2]} />
      </g>
    )
  return null
}
const Tower = ({ x, w, h, wall, cap }: Building) => (
  <>
    <path
      d={`M${x} 4V${-h}L${x - DEPTH} ${-h + 9}V4z`}
      fill={`url(#side-${wall})`}
    />
    <rect x={x} y={-h} width={w} height={h + 4} fill={`url(#wall-${wall})`} />
    <path
      d={`M${x - DEPTH - 2} ${-h + 9}L${x} ${-h - 9}H${x + w + 2}V${-h + 1}H${x}L${x - DEPTH - 2} ${-h + 18}z`}
      fill={PAINT[cap][1]}
    />
    <path
      d={`M${x - DEPTH - 2} ${-h + 9}L${x} ${-h - 9}V${-h + 1}L${x - DEPTH - 2} ${-h + 18}z`}
      fill={PAINT[cap][2]}
    />
  </>
)
const Board = ({ x, y, w, h, text, paper, ink }: Sign) => {
  const lines = text.split(' ')
  return (
    <g transform={`translate(${x} ${-y - h})`}>
      <path d={`M0 0l-7 6v${h}l7 -6z`} fill={PAINT[paper][2]} />
      <rect width={w} height={h} fill={`url(#wall-${paper})`} />
      <path d={`M0 0h${w}v2.5h${-w}z`} fill={PAINT[paper][0]} />
      {lines.map((line, i) => (
        <text
          key={line}
          x={w / 2}
          y={(h * (i + 0.5)) / lines.length + h / lines.length / 5.2}
          fontSize={(h / lines.length) * (lines.length > 1 ? 0.5 : 0.56)}
          textAnchor="middle"
          textLength={lines.length > 1 ? undefined : w - 22}
          lengthAdjust="spacingAndGlyphs"
          fill={PAINT[ink][1]}
          className={styles.sign}
        >
          {line}
        </text>
      ))}
    </g>
  )
}
const LEGS =
  'M-48 0C-26 -120 -13 -250 -7 -410M48 0C26 -120 13 -250 7 -410M-38 -58H38M-28 -122H28M-20 -186H20M-38 -58L28 -122M38 -58L-28 -122M-28 -122L20 -186M28 -122L-20 -186M-20 -186L13 -262M20 -186L-13 -262M0 -408V-484'
const Lookout = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 0)`} fill="none" strokeLinecap="round">
    <path
      d={LEGS}
      stroke="#c44a35"
      strokeWidth="9"
      transform="translate(-3 1)"
    />
    <path d={LEGS} stroke="#ff6a2b" strokeWidth="6.5" />
    <path
      d="M7 -410C13 -250 26 -120 48 0"
      stroke="#ff9560"
      strokeWidth="2.4"
      transform="translate(2 0)"
    />
    <path d="M-26 -262h52v-24h-52z" fill={PAINT.cream[1]} />
    <path d="M-26 -262h16v-24h-16z" fill={PAINT.cream[2]} />
    <path d="M-26 -270h52v5h-52z" fill={PAINT.cobalt[1]} opacity=".8" />
    <path d="M-13 -392h26v-16h-26z" fill={PAINT.cream[1]} />
  </g>
)

function Skyline({ side, seed }: { side: Side; seed: number }) {
  const box = [-64, -590, side.wide + 84, 594] as const
  const { all, lit } = windows(side, seed)
  const shape = outline(side)
  const id = `glass-${seed}`
  return (
    <>
      <Sheet box={box}>
        <defs>
          {/* Glass carries the sky: paler towards the top. */}
          <linearGradient
            id={id}
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="-520"
            x2="0"
            y2="0"
          >
            <stop offset="0" stopColor="#86a4ec" />
            <stop offset=".45" stopColor="#4a68dc" />
            <stop offset="1" stopColor="#3f57b8" />
          </linearGradient>
        </defs>
        {side.tower ? <Lookout x={side.tower} /> : null}
        {side.buildings.map((b) => (
          <g key={b.x}>
            <Roof {...b} />
            <Tower {...b} />
          </g>
        ))}
        <path d={all} fill={`url(#${id})`} opacity=".86" />
        {side.signs.map((sign) => (
          <Board key={sign.text} {...sign} />
        ))}
      </Sheet>
      <Sheet box={box} className={styles.night}>
        <path d={shape} fill={NIGHT} />
        {side.tower ? (
          <path
            d={LEGS}
            transform={`translate(${side.tower} 0)`}
            stroke={NIGHT}
            strokeWidth="9"
            fill="none"
          />
        ) : null}
      </Sheet>
      {lit.map((d, i) => (
        <Sheet
          key={i}
          box={box}
          className={styles.lights}
          style={{ '--turn': (i + 1) / TURNS } as CSSProperties}
        >
          <path
            d={d}
            fill="#ffc95e"
            stroke="#ffc95e"
            strokeWidth="5"
            opacity=".22"
          />
          <path d={d} fill="#ffdc8a" />
        </Sheet>
      ))}
    </>
  )
}
export const City = () => (
  <>
    {/* Shared by both ends. */}
    <svg width="0" height="0" aria-hidden="true" className={styles.defs}>
      <defs>
        {TONES.map((tone) => (
          <Fade
            key={tone}
            id={`wall-${tone}`}
            x2={-0.25}
            stops={[
              [0, PAINT[tone][0]],
              [0.35, PAINT[tone][1]],
              [1, tone === 'ink' ? PAINT[tone][1] : '#e8d9c6'],
            ]}
          />
        ))}
        {TONES.map((tone) => (
          <Fade
            key={tone}
            id={`side-${tone}`}
            stops={[
              [0, PAINT[tone][2]],
              [1, '#a9b2d4'],
            ]}
          />
        ))}
      </defs>
    </svg>
    <div className={styles.west}>
      <Skyline side={WEST} seed={1} />
    </div>
    <div className={styles.east}>
      <Skyline side={EAST} seed={4} />
    </div>
  </>
)

/* ── The viaduct ── */
const SPAN = 164
const DECK = 118
const N = 21
const WIDE = SPAN * N
const each = (d: (x: number) => string) =>
  Array.from({ length: N }, (_, i) => d(-WIDE / 2 + i * SPAN)).join('')
export const Viaduct = () => (
  <div className={styles.viaduct}>
    <Sheet box={[-WIDE / 2, -214, WIDE, 218]}>
      <defs>
        <Fade
          id="pier"
          stops={[
            [0, '#a3add0'],
            [0.3, '#e6dcca'],
            [1, '#d9d3bf'],
          ]}
        />
        <Fade
          id="deck"
          stops={[
            [0, '#fff5e2'],
            [0.42, '#f0e3cc'],
            [1, '#b9bbcf'],
          ]}
        />
      </defs>
      <path
        d={each((x) => `M${x + 83} ${-DECK}v-88h-30`)}
        fill="none"
        stroke="#7484bb"
        strokeWidth="3.4"
      />
      <path
        d={`M${-WIDE / 2} -204H${WIDE / 2}`}
        stroke="#8c99c6"
        strokeWidth="1.4"
      />
      <path
        d={each(
          (x) =>
            `M${x + 66} 4v${-DECK + 18}q0 -10 -16 -12h66q-16 2 -16 12v${DECK - 18}z`,
        )}
        fill="url(#pier)"
      />
      <path
        d={each((x) => `M${x + 66} 4v${-DECK + 18}h9v${DECK - 18}z`)}
        fill="#8c98c8"
        opacity=".6"
      />
      <rect
        x={-WIDE / 2 - 6}
        y={-DECK}
        width={WIDE + 12}
        height={22}
        fill="url(#deck)"
      />
      <path
        d={`M${-WIDE / 2} ${-DECK + 24}H${WIDE / 2}`}
        stroke="#5d6aa8"
        strokeWidth="4"
        opacity=".28"
      />
    </Sheet>
    <Sheet box={[-WIDE / 2, -214, WIDE, 218]} className={styles.night}>
      <path
        d={each((x) => `M${x + 66} 4v${-DECK + 18}h34v${DECK - 18}z`)}
        fill={NIGHT}
      />
      <rect
        x={-WIDE / 2 - 6}
        y={-DECK}
        width={WIDE + 12}
        height={22}
        fill={NIGHT}
      />
    </Sheet>
  </div>
)

/* ── Trees along the foot of it, and the edge of the meadow ── */
const rowOf = (kind: 0 | 1): Clump[] =>
  Array.from({ length: 34 }, (_, i) => i)
    .filter((i) => (i % 4 === 2 ? 1 : 0) === kind)
    .map((i) => [
      -1680 + i * 101 + Math.round(dice(i + 9) * 46),
      -34 - Math.round(dice(i + 70) * 12),
      34 + Math.round(dice(i + 30) * 17),
    ])
const SAGE = rowOf(0)
const CHERRY = rowOf(1)
const TRUNKS = [...SAGE, ...CHERRY]
  .map(([x, y]) => `M${x - 3} 6L${x - 2} ${y}h5l2 ${6 - y}z`)
  .join('')
export const Quay = () => (
  <div className={styles.quay}>
    <Sheet box={[-1700, -96, 3400, 104]}>
      <path d={TRUNKS} fill="#6c5a5e" />
      <path d={leaves(SAGE, 0)} fill="#4f9477" />
      <path d={leaves(SAGE, 1)} fill="#7fc98a" />
      <path d={leaves(SAGE, 2)} fill="#c0dda0" />
      <path d={leaves(CHERRY, 0)} fill="#c986b4" />
      <path d={leaves(CHERRY, 1)} fill="#f8b9d6" />
      <path d={leaves(CHERRY, 2)} fill="#ffe1ea" />
      <path d={tufts(1700, 15, 22, 5)} fill="#7dbb85" />
    </Sheet>
    <Sheet box={[-1700, -96, 3400, 104]} className={styles.night}>
      <path
        d={leaves(SAGE, 0) + leaves(CHERRY, 0) + tufts(1700, 15, 22, 5)}
        fill={NIGHT}
      />
    </Sheet>
  </div>
)

/* ── The painted part of the meadow, up to where the real grass starts ── */
export const Field = () => (
  <div className={styles.ground}>
    {[0, 1, 2, 3].map((i) => (
      <Sheet
        key={i}
        box={[-1700, -34, 3400, 44]}
        className={styles.row}
        style={{ '--row': i } as CSSProperties}
      >
        <path
          d={tufts(1700, 13 + i * 3, 15 + i * 5, 40 + i * 9)}
          fill={['#93c795', '#8ac48f', '#80be87', '#78b880'][i]}
        />
      </Sheet>
    ))}
    <i className={styles.night} />
  </div>
)

/* ── The Shinkansen, the same from both ends ── */
const CARS = 7
const CAR = 158
const TRAIN = CARS * CAR + 60
const BODY = `M34 -52H${TRAIN - 94}C${TRAIN - 52} -52 ${TRAIN - 22} -26 ${TRAIN - 6} -8Q${TRAIN - 4} 0 ${TRAIN - 16} 0H16Q4 0 6 -8C22 -26 52 -52 94 -52Z`
export function Train({ mail }: { mail: ReactNode }) {
  const panes = Array.from({ length: CARS }, (_, c) =>
    Array.from({ length: 8 }, (_, i) => {
      const x = 30 + c * CAR + 14 + i * 17
      return x > 96 && x < TRAIN - 108 ? `M${x} -40h10v11h-10z` : ''
    }).join(''),
  ).join('')
  return (
    <>
      <Sheet box={[0, -60, TRAIN, 66]}>
        <defs>
          <Fade
            id="train"
            stops={[
              [0, '#ffffff'],
              [0.2, '#fff8ea'],
              [0.62, '#f3e7d2'],
              [1, '#a9b2d6'],
            ]}
          />
          <Fade
            id="train-glass"
            stops={[
              [0, '#7f9df0'],
              [0.5, '#3552d8'],
              [1, '#2c3f9c'],
            ]}
          />
        </defs>
        <path d={`M20 2H${TRAIN - 20}v3H20z`} fill="#4a5899" opacity=".45" />
        <path d={BODY} fill="url(#train)" />
        <path d={`M100 -50H${TRAIN - 100}`} stroke="#fff" strokeWidth="2.4" />
        <path d={`M17 -21H${TRAIN - 17}L${TRAIN - 9} -13H9Z`} fill="#f79bc6" />
        <path d={panes} fill="url(#train-glass)" />
        <path
          d={`M58 -40H80V-28H40ZM${TRAIN - 58} -40H${TRAIN - 80}V-28H${TRAIN - 40}Z`}
          fill="url(#train-glass)"
        />
        <path
          d={Array.from(
            { length: CARS - 1 },
            (_, c) => `M${30 + (c + 1) * CAR} -51V0`,
          ).join('')}
          stroke="#8b96c4"
          strokeWidth="2.6"
        />
      </Sheet>
      {/* The sun runs along it as it goes. */}
      <i className={styles.gleam} />
      {mail}
    </>
  )
}
export const Envelope = () => (
  <Sheet box={[-40, -28, 80, 56]} className={styles.envelope}>
    <rect x="-35" y="-23" width="70" height="46" rx="3" fill="#fff8ea" />
    <path d="M-35 23L-4 -2h8L35 23z" fill="#f0e2ca" />
    <path d="M-35 -23L0 6L35 -23z" fill="#ffffff" />
    <path
      d="M-35 -21L0 8L35 -21"
      fill="none"
      stroke="#a9b2d6"
      strokeWidth="2"
    />
    <circle cy="4" r="7.5" fill="#ff6a2b" />
  </Sheet>
)

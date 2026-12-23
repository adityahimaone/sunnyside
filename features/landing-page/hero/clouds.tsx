import type { CSSProperties } from 'react'

import { SLEEVE_ZERO } from './sleeve-zero'

import styles from './hero.module.css'

/**
 * `still`    the first frame, painted by the server: nothing but cloud.
 * `lifting`  on their way up, with the town coming up behind them.
 */
export type CloudState = 'still' | 'lifting'

const PATH =
  'M60 188C22 188 6 164 12 138C17 114 40 103 60 107C58 66 92 40 130 48C150 14 208 6 238 40C274 18 324 34 332 74C368 66 400 88 398 124C430 128 440 188 396 188Z'

/** [left %, top %, width vmax, side, depth, sheet] Far ones first. */
const BANK: readonly (readonly [
  number,
  number,
  number,
  -1 | 1,
  number,
  string,
])[] = [
  [-12, -14, 54, -1, 0, 'far'],
  [48, -10, 58, 1, 0, 'near'],
  [14, 12, 52, -1, 0, 'mid'],
  [64, 22, 50, 1, 0, 'far'],
  [-20, 34, 54, -1, 1, 'near'],
  [30, 36, 56, 1, 1, 'paper'],
  [70, 48, 50, 1, 1, 'mid'],
  [-14, 58, 58, -1, 2, 'paper'],
  [36, 64, 60, 1, 2, 'near'],
  [-6, 82, 60, -1, 3, 'paper'],
  [52, 84, 62, 1, 3, 'paper'],
]

const SHEETS: Record<string, readonly [string, string]> = {
  far: ['#a9c8ff', '#8fb0f6'],
  mid: ['#e9dfcf', '#d3c7b6'],
  near: ['var(--paper)', '#ddd1be'],
  paper: ['var(--paper-hi)', '#e9dfcf'],
}

/** The middle cloud wears the record's band while the page loads. */
const WEARS_OBI = 5

function CloudObi() {
  const [x, w] = [262, 54]
  return (
    <g clipPath="url(#cloud-obi)">
      <clipPath id="cloud-obi">
        <path d={PATH} />
      </clipPath>
      <clipPath id="cloud-obi-paper">
        <rect x={x} y="0" width={w} height="200" />
      </clipPath>
      <rect x={x} y="0" width={w} height="200" fill="#ffd23f" />
      <g
        clipPath="url(#cloud-obi-paper)"
        fill="none"
        stroke="#191a2e"
        strokeWidth="1.3"
      >
        {[0, 1, 2, 3].map((row) =>
          [0, 1, 2, 3].map((i) => (
            <path
              key={`${row}${i}`}
              d={`M${x + i * 18 - (row % 2) * 9} ${156 + row * 9}a9 9 0 0 1 18 0m-13 0a4 4 0 0 1 8 0`}
            />
          )),
        )}
        <path d={`M${x} 146H${x + w}`} />
        <path d={`M${x} 0V200M${x + w} 0V200`} />
      </g>
      <g fill="#191a2e" textAnchor="middle">
        <text x={x + w / 2} y="76" className={styles.cloudCode}>
          {SLEEVE_ZERO.code}
        </text>
        <text x={x + w / 2} y="124" className={styles.cloudWord} lang="ja">
          {SLEEVE_ZERO.word}
        </text>
      </g>
    </g>
  )
}

/** Cut paper: a sheet, and the same sheet in shade showing under its edge. */
export function Clouds({
  state,
  lift,
}: {
  state: CloudState
  /** Seconds the lift takes. */
  lift: number
}) {
  return (
    <div
      className={styles.clouds}
      data-state={state}
      aria-hidden="true"
      style={{ '--lift': `${lift}s` } as CSSProperties}
    >
      <span className={styles.haze} />
      {BANK.map(([left, top, width, side, depth, sheet], i) => (
        <svg
          key={i}
          className={styles.cloud}
          viewBox="0 0 440 200"
          focusable="false"
          style={
            {
              left: `${left}%`,
              top: `${top}%`,
              width: `${width}vmax`,
              '--side': side,
              '--depth': depth,
              '--late': Math.max(0, top) / 84,
            } as CSSProperties
          }
        >
          <g className={state === 'still' ? styles.drift : undefined}>
            <path d={PATH} transform="translate(0 9)" fill={SHEETS[sheet][1]} />
            <path d={PATH} fill={SHEETS[sheet][0]} />
            {i === WEARS_OBI ? <CloudObi /> : null}
          </g>
        </svg>
      ))}
    </div>
  )
}

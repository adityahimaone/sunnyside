'use client'

import { useId, type CSSProperties, type ReactNode } from 'react'

import type { PatternName } from './theme'
import styles from './parts.module.css'

/** One tile of each pattern, all cut from the sun mark. */
const TILES: Record<PatternName, { w: number; h: number; art: ReactNode }> = {
  wave: {
    w: 40,
    h: 20,
    art: (
      <>
        <path d="M0 20a20 20 0 0 1 40 0M9 20a11 11 0 0 1 22 0" />
        <path d="M15 20a5 5 0 0 1 10 0Z" fill="currentColor" stroke="none" />
      </>
    ),
  },
  ray: {
    w: 28,
    h: 24,
    art: <path d="M0 24L14 0 28 24Z" fill="currentColor" stroke="none" />,
  },
  ring: {
    w: 36,
    h: 36,
    art: (
      <>
        <circle cx="18" cy="18" r="18" />
        {[0, 36].flatMap((x) =>
          [0, 36].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="18" />),
        )}
      </>
    ),
  },
  check: {
    w: 36,
    h: 36,
    art: (
      <g fill="currentColor" stroke="none">
        <path d="M0 0h18v18H0zM18 18h18v18H18z" />
        <circle cx="27" cy="9" r="4" />
        <circle cx="9" cy="27" r="4" />
      </g>
    ),
  },
}

export function Pattern({ name }: { name: PatternName }) {
  const { w, h, art } = TILES[name]
  // Its own id each time: a shared one would take the first one's colour.
  const id = useId()
  return (
    <svg className={styles.pattern} aria-hidden="true" focusable="false">
      <defs>
        <pattern id={id} width={w} height={h} patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="2.4">
            {art}
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}

/**
 * The paper band. Code, word, line, pattern: always in that order. `pulled`
 * slides it away along its own length.
 */
export function Obi({
  code,
  word,
  line,
  pattern,
  color,
  ink = '#191a2e',
  size = 'medium',
  pulled = false,
}: {
  code: string
  /** Japanese. It repeats what the English already says, so it is not read out. */
  word: string
  line?: string
  pattern: PatternName
  color: string
  ink?: string
  size?: 'medium' | 'lying'
  pulled?: boolean
}) {
  return (
    <span
      className={styles.obi}
      data-size={size}
      data-pulled={pulled}
      style={{ background: color, color: ink } as CSSProperties}
      aria-hidden="true"
    >
      <span className={styles.code}>{code}</span>
      <span className={styles.word} lang="ja">
        {word}
      </span>
      {line ? <span className={styles.line}>{line}</span> : null}
      <span className={styles.foot}>
        <Pattern name={pattern} />
      </span>
    </span>
  )
}

/** A sheet of paper: ink edge, hard shadow, a little tilt, sometimes tape. */
export function Sheet({
  tilt = -1.5,
  tape = false,
  obi,
  children,
}: {
  tilt?: number
  tape?: boolean
  obi?: ReactNode
  children: ReactNode
}) {
  return (
    <div className={styles.sheet} style={{ rotate: `${tilt}deg` }}>
      {tape ? <i className={styles.tape} aria-hidden="true" /> : null}
      {obi}
      <div className={styles.inside}>{children}</div>
    </div>
  )
}

/** The round stamp for something done or taken. */
export function Hanko({ on = true }: { on?: boolean }) {
  return (
    <span className={styles.hanko} data-on={on} lang="ja" aria-hidden="true">
      済
    </span>
  )
}

/** A paper flag on a toothpick. */
export function Flag({
  children,
  color,
}: {
  children: ReactNode
  color: string
}) {
  return (
    <span className={styles.flag}>
      <span style={{ background: color }}>{children}</span>
    </span>
  )
}

'use client'

import { useId } from 'react'

import { cn } from '@/lib/utils'

import styles from './sunnyside-logo.module.css'

/**
 * The Sunnyside logo family, drawn once and reused by the header, the archive
 * and the specimen.
 *
 * The mark is the sun from the sticker drawer cut into a cobalt tile: the rays
 * are clipped by the paper edge, and the hard offset is the same shadow every
 * other Sunnyside surface uses. The wordmark is the site's marker alphabet,
 * frozen as outlines so the logo does not depend on a font loading.
 *
 * Both pieces scale from one 64-unit grid. Use `SunnysideMark` for the square
 * favicon/app-icon shape and `SunnysideWordmark` only when the mark is already
 * present, or when the name is carried by the surrounding layout.
 */

type BrandPieceProps = {
  className?: string
  /** Pass a title only when the piece stands alone; the lockup names itself. */
  title?: string
}

type MarkProps = BrandPieceProps & {
  /** Enable calm rotating rays, eye blink, and hover boost (respects reduced motion). */
  animated?: boolean
}

const a11y = (title?: string) =>
  title
    ? { role: 'img' as const, 'aria-label': title }
    : { 'aria-hidden': true as const, focusable: 'false' as const }

const TILE =
  'M19 3H45A16 16 0 0 1 61 19V45A16 16 0 0 1 45 61H19A16 16 0 0 1 3 45V19A16 16 0 0 1 19 3Z'

// Extended past the rounded tile corners so rotating rays never pull inside the clip edge.
const RAYS = [
  [31.0, 10.1, 31.0, -4.0],
  [40.7, 12.7, 48.0, 0.1],
  [47.8, 19.8, 60.4, 12.5],
  [50.4, 29.5, 65.0, 29.5],
  [47.8, 39.2, 60.4, 46.5],
  [40.7, 46.3, 48.0, 58.9],
  [31.0, 48.9, 31.0, 63.5],
  [21.3, 46.3, 14.0, 58.9],
  [14.2, 39.2, 1.6, 46.5],
  [11.6, 29.5, -3.0, 29.5],
  [14.2, 19.8, 1.6, 12.5],
  [21.3, 12.7, 14.0, 0.1],
] as const

const WORD_MAIN =
  'M0 -1C1.95 -2 3.66 -7 5.37 -10.2C6.83 -8 9.03 -6 9.03 -3.6C9.03 -1.2 6.83 0 4.39 0C2.44 0 1.22 -0.6 0.73 -1.6C1.22 -0.6 2.44 0 4.39 0C6.83 0 8.3 -0.8 10.25 -1L11.25 -1C12.71 -1.6 13.2 -6 13.44 -9.6L13.44 -3.6C13.44 -1 14.91 0 16.86 0C18.81 0 20.28 -1.4 20.52 -4L20.52 -9.8L20.52 -3C20.52 -0.8 21.74 -1 23.45 -1L24.45 -1C25.91 -1.6 26.4 -6 26.64 -9.6L26.64 -1L26.64 -5.6C27.38 -8.6 28.6 -10 30.3 -10C32.26 -10 33.23 -9 33.23 -7L33.23 -3C33.23 -0.8 34.45 -1 36.16 -1L37.16 -1C38.62 -1.6 39.11 -6 39.36 -9.6L39.36 -1L39.36 -5.6C40.09 -8.6 41.31 -10 43.02 -10C44.97 -10 45.94 -9 45.94 -7L45.94 -3C45.94 -0.8 47.16 -1 48.87 -1L49.87 -1C51.34 -1.6 51.82 -6 52.07 -9.6L52.07 -3.6C52.07 -1 53.53 0 55.48 0C57.44 0 58.9 -1.4 59.14 -4L59.14 -9.8L59.14 4.4C59.14 9 56.7 9.6 55 9.6C52.31 9.6 51.58 7.6 53.29 6C55.48 4 58.9 1.6 61.58 -1L62.58 -1C64.54 -2 66.24 -7 67.95 -10.2C69.42 -8 71.61 -6 71.61 -3.6C71.61 -1.2 69.42 0 66.98 0C65.02 0 63.8 -0.6 63.32 -1.6C63.8 -0.6 65.02 0 66.98 0C69.42 0 70.88 -0.8 72.83 -1L73.83 -1C75.3 -1.4 76.27 -6 76.52 -10L76.52 -3C76.52 -0.8 77.98 -1 79.93 -1L80.93 -1C82.64 -1.4 82.64 -9.6 86.18 -10C83.98 -10 82.15 -7.8 82.15 -5C82.15 -2.2 83.98 0 86.18 0C88.37 0 90.2 -2.2 90.2 -5L90.45 -19L90.45 -3C90.45 -0.8 91.67 -1 93.38 -1L94.38 -1C98.52 -2.4 104.14 -4.4 104.14 -7.6C104.14 -9.4 102.43 -10.4 100.23 -10.4C97.06 -10.4 95.35 -7.8 95.35 -5C95.35 -1.8 97.55 0 100.48 0C102.67 0 104.14 -1 105.84 -1'

const WORD_DOT = 'M76.76 -15.2L76.88 -15.3'

export function SunnysideMark({
  className,
  title,
  animated = true,
}: MarkProps) {
  const clipId = `ss-mark-tile-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

  return (
    <svg
      viewBox="0 0 64 64"
      className={cn(styles.mark, animated && styles.animated, className)}
      {...a11y(title)}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={TILE} />
        </clipPath>
      </defs>
      <path d={TILE} transform="translate(2.5 2.5)" fill="#191a2e" />
      <path d={TILE} fill="#3d53d6" stroke="#191a2e" strokeWidth={2.6} />
      <g clipPath={`url(#${clipId})`}>
        <g className={styles.raysBoost}>
          <g
            className={styles.rays}
            stroke="#191a2e"
            strokeWidth={2.6}
            strokeLinecap="round"
          >
            {RAYS.map(([x1, y1, x2, y2]) => (
              <line key={`${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} />
            ))}
          </g>
        </g>
      </g>
      <g className={styles.face}>
        <circle
          cx="31"
          cy="29.5"
          r="16.5"
          fill="#ffd23f"
          stroke="#191a2e"
          strokeWidth={2.6}
        />
        <g fill="#191a2e" className={styles.eyes}>
          <rect x="24.2" y="24.5" width="2.6" height="6.4" rx="1.3" />
          <rect x="35.2" y="24.5" width="2.6" height="6.4" rx="1.3" />
        </g>
        <path
          d="M23.5 32.5Q31 39.3 38.5 32.5"
          fill="none"
          stroke="#191a2e"
          strokeWidth={2.7}
          strokeLinecap="round"
        />
        <g className={styles.cheeks} fill="#ff6a2b" opacity="0.55">
          <ellipse cx="20.2" cy="31.7" rx="3.2" ry="2.1" />
          <ellipse cx="41.8" cy="31.7" rx="3.2" ry="2.1" />
        </g>
      </g>
    </svg>
  )
}

export function SunnysideWordmark({ className, title }: BrandPieceProps) {
  return (
    <svg
      viewBox="-3.65 -21.25 116.15 33.1"
      className={className}
      {...a11y(title)}
    >
      <g
        transform="skewX(-9)"
        fill="none"
        stroke="currentColor"
        strokeWidth={3.3}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={WORD_MAIN} />
        <path d={WORD_DOT} />
      </g>
    </svg>
  )
}

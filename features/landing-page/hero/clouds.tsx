import { type CSSProperties, useEffect, useRef } from 'react'

import styles from './hero.module.css'
import { CLOUD, paintCloud } from './paint-cloud'

/**
 * `still`    the first frame, painted by the server: sky, and the clouds as
 *            soon as the page can draw them.
 * `lifting`  on their way up, with the town coming up behind them.
 */
export type CloudState = 'still' | 'lifting'

/** [left %, top %, width vmax, side, depth, sheet] Far ones first. */
const BANK: readonly (readonly [number, number, number, -1 | 1, number])[] = [
  [-12, -14, 54, -1, 0],
  [48, -10, 58, 1, 0],
  [14, 12, 52, -1, 0],
  [64, 22, 50, 1, 0],
  [-20, 34, 54, -1, 1],
  [30, 36, 56, 1, 1],
  [70, 48, 50, 1, 1],
  [-14, 58, 58, -1, 2],
  [36, 64, 60, 1, 2],
  [-6, 82, 60, -1, 3],
  [52, 84, 62, 1, 3],
]

/** Four shapes are enough for eleven clouds. */
const SHAPES = [3, 8, 21, 34]

export function Clouds({
  state,
  lift,
}: {
  state: CloudState
  /** Seconds the lift takes. */
  lift: number
}) {
  const sky = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const shapes = SHAPES.map(paintCloud)
    sky.current?.querySelectorAll('canvas').forEach((canvas, i) => {
      const c = canvas.getContext('2d')
      if (!c) return
      c.clearRect(0, 0, CLOUD.w, CLOUD.h)
      // Every other one is flipped, so no two neighbours match.
      if (i % 2) c.setTransform(-1, 0, 0, 1, CLOUD.w, 0)
      c.drawImage(shapes[i % shapes.length], 0, 0)
    })
  }, [])

  return (
    <div
      ref={sky}
      className={styles.clouds}
      data-state={state}
      aria-hidden="true"
      style={{ '--lift': `${lift}s` } as CSSProperties}
    >
      <span className={styles.haze} />
      {BANK.map(([left, top, width, side, depth], i) => (
        <span
          key={i}
          className={styles.cloud}
          style={
            {
              left: `${left}%`,
              top: `${top}%`,
              width: `${width}vmax`,
              '--side': side,
              '--depth': depth,
              '--late': Math.max(0, top) / 84,
              // The far ones sit back in the blue.
              opacity: depth ? 1 : 0.82,
            } as CSSProperties
          }
        >
          <canvas
            className={state === 'still' ? styles.drift : undefined}
            width={CLOUD.w}
            height={CLOUD.h}
          />
        </span>
      ))}
    </div>
  )
}

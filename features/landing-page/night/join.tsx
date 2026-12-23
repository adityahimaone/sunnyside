'use client'

import { useRef, type ReactNode } from 'react'

import { clamp, useProgress } from './use-progress'
import styles from './joins.module.css'

/** How far into the join the scene above has fully passed: (120 - 100) / 140. */
const SEAM = 0.143

/**
 * A seam between two scenes. It adds no length to the page: it lies over the
 * screen's worth of scroll where one section leaves and the next arrives, and
 * something on screen turns into the next place. Scrolling drives it, so it
 * plays backwards too. Reduced motion takes it out: a clean cut.
 */
export function Join({
  name,
  children,
  onProgress,
}: {
  name: 'ticket' | 'doors' | 'lights' | 'slot' | 'change' | 'horizon'
  children: ReactNode
  onProgress?: (p: number, el: HTMLElement) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  useProgress(
    ref,
    (p, el) => {
      // The join only plays while the seam itself is on screen: until then
      // the scene above is left alone, to be read and used to its last line.
      const q = clamp((p - SEAM) / (1 - 2 * SEAM))
      el.style.setProperty('--p', q.toFixed(4))
      el.dataset.live = String(q > 0 && q < 1)
      onProgress?.(q, el)
    },
    0.5,
    false,
  )
  return (
    <div
      ref={ref}
      className={styles.join}
      data-sun-stage
      data-join={name}
      data-live="false"
      aria-hidden="true"
    >
      <div className={styles.pin}>{children}</div>
    </div>
  )
}

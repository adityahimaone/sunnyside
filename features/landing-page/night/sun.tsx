'use client'

import { useEffect, useRef } from 'react'

import { prefersStill } from './use-progress'
import styles from './sun.module.css'

/**
 * The page's one character. There is only ever one of it: a single element
 * that moves between the docks each scene leaves for it.
 *
 * A scene marks itself `data-sun-stage`; inside it, the element with
 * `data-sun="face|coin|lantern|ball|stamp|rise|egg|hidden"` says where the sun is,
 * how big, and what it is being. A join that is mid-way outranks a section.
 */
export function Sun() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const sun = ref.current
    if (!sun) return
    const still = prefersStill()
    let frame = 0
    let owner: HTMLElement | null = null
    let held: HTMLElement | null = null
    let from = { x: 0, y: 0, s: 0 }
    let at = { x: 0, y: 0, s: 0 }
    let flight = 1
    let last = 0
    let idle = 0

    const pick = () => {
      const stages = Array.from(
        document.querySelectorAll<HTMLElement>('[data-sun-stage]'),
      ).filter((stage) => stage.offsetHeight > 0)
      // A join holds the sun until its scene has cleared.
      const join = stages.find(
        (stage) =>
          stage.dataset.join &&
          stage.dataset.live === 'true' &&
          Number(stage.style.getPropertyValue('--p')) < 0.84,
      )
      if (join) return join
      let found: HTMLElement | null = null
      for (const stage of stages) {
        if (stage.dataset.join) continue
        if (stage.getBoundingClientRect().top < window.innerHeight * 0.55)
          found = stage
      }
      return found
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016)
      last = now
      const next = pick()
      if (next !== owner) {
        from = at.s ? at : from
        flight = owner && next && !still ? 0 : 1
        owner = next
      }
      // A scene can hand the sun from its usual place to another one.
      const dock =
        owner?.querySelector<HTMLElement>('[data-sun-lead]') ??
        owner?.querySelector<HTMLElement>('[data-sun]') ??
        null
      if (dock !== held) {
        if (held && dock && owner?.contains(held) && !still) {
          from = at
          flight = 0
        }
        held = dock
      }
      const form = dock?.dataset.sun ?? 'hidden'
      let moved = false
      if (dock && form !== 'hidden') {
        const box = dock.getBoundingClientRect()
        const to = {
          x: box.left + box.width / 2,
          y: box.top + box.height / 2,
          s: box.width,
        }
        if (flight < 1 && from.s) {
          flight = Math.min(1, flight + dt / 0.55)
          const t = flight * flight * (3 - 2 * flight)
          const arc =
            Math.sin(t * Math.PI) * Math.min(160, window.innerHeight / 5)
          at = {
            x: from.x + (to.x - from.x) * t,
            y: from.y + (to.y - from.y) * t - arc,
            s: from.s + (to.s - from.s) * t,
          }
        } else {
          flight = 1
          moved = Math.abs(to.x - at.x) + Math.abs(to.y - at.y) > 0.5
          at = to
        }
        const roll = form === 'ball' ? `rotate(${(at.x + at.y) * 0.9}deg)` : ''
        sun.style.width = sun.style.height = `${at.s}px`
        sun.style.transform = `translate3d(${at.x - at.s / 2}px, ${at.y - at.s / 2}px, 0) ${roll}`
      }
      sun.dataset.form = form
      sun.dataset.mood = dock?.dataset.mood ?? ''
      // Sleep once nothing has moved for a while; any input wakes it.
      idle = moved || flight < 1 ? 0 : idle + 1
      frame = idle < 40 ? requestAnimationFrame(tick) : 0
    }
    const wake = () => {
      idle = 0
      if (!frame) {
        last = 0
        frame = requestAnimationFrame(tick)
      }
    }
    const events = [
      'scroll',
      'resize',
      'pointermove',
      'pointerdown',
      'keydown',
      'sunny:wake',
    ] as const
    for (const name of events)
      window.addEventListener(name, wake, { passive: true })
    wake()
    return () => {
      cancelAnimationFrame(frame)
      for (const name of events) window.removeEventListener(name, wake)
    }
  }, [])

  return (
    <div
      ref={ref}
      className={styles.sun}
      data-form="hidden"
      aria-hidden="true"
      data-the-sun
    >
      <svg viewBox="-60 -60 120 120" focusable="false">
        <g className={styles.rays}>
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d="M-6 -38 L0 -56 L6 -38 Z"
              transform={`rotate(${i * 30})`}
            />
          ))}
        </g>
        <g className={styles.lantern}>
          <rect x="-22" y="-52" width="44" height="10" rx="3" />
          <rect x="-22" y="42" width="44" height="10" rx="3" />
          <path d="M-3 52 h6 v8 h-6z" />
        </g>
        <g className={styles.stamp}>
          <path d="M-50 -50 H50 V50 H-50 Z" />
          <path className={styles.teeth} d="M-50 -50 H50 V50 H-50 Z" />
        </g>
        <path
          className={styles.egg}
          d="M-8 -55C12 -62 24 -48 38 -44C56 -38 60 -18 54 -2C50 12 58 24 44 38C32 52 14 46 0 52C-18 60 -36 50 -44 36C-58 26 -60 8 -54 -8C-52 -26 -44 -34 -34 -42C-26 -50 -18 -52 -8 -55Z"
        />
        <circle className={styles.disc} r="36" />
        <circle className={styles.rim} r="29" />
        <g className={styles.ribs}>
          <ellipse rx="22" ry="36" />
          <ellipse rx="8" ry="36" />
        </g>
        <g className={styles.face}>
          <g className={styles.eyes}>
            <ellipse cx="-12" cy="-6" rx="3.6" ry="5.4" />
            <ellipse cx="12" cy="-6" rx="3.6" ry="5.4" />
          </g>
          <path className={styles.smile} d="M-14 9 Q0 23 14 9" />
          <path className={styles.wince} d="M-10 15 Q0 8 10 15" />
          <circle className={styles.cheek} cx="-21" cy="6" r="4.5" />
          <circle className={styles.cheek} cx="21" cy="6" r="4.5" />
        </g>
      </svg>
    </div>
  )
}

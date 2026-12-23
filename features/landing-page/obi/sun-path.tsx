'use client'

import { useRef } from 'react'

import { between, mix } from './maths'
import { useFrame } from './sleeve'
import styles from './sleeve.module.css'

export type SunStop = {
  /** Screens into the sleeve. */
  at: number
  /** Share of the stage, across and down. */
  x: number
  y: number
  /** Where it goes instead on a phone, if the words are there. */
  tall?: readonly [number, number]
  size: number
  form: 'face' | 'coin' | 'lantern' | 'ball' | 'stamp' | 'rise' | 'hidden'
}

/** Where the page's one sun is while this sleeve plays. It rests at each stop. */
export function SunPath({ stops }: { stops: readonly SunStop[] }) {
  const dock = useRef<HTMLSpanElement>(null)
  useFrame(({ screens }) => {
    const el = dock.current
    if (!el) return
    let i = 0
    while (i < stops.length - 2 && screens > stops[i + 1].at) i++
    const a = stops[i]
    const b = stops[i + 1] ?? a
    // Still for the first part of the leg, then it moves.
    const k = a === b ? 1 : between(screens, a.at + (b.at - a.at) * 0.35, b.at)
    const phone = window.innerWidth <= 760
    const [ax, ay] = (phone && a.tall) || [a.x, a.y]
    const [bx, by] = (phone && b.tall) || [b.x, b.y]
    el.style.left = `${mix(ax, bx, k) * 100}%`
    el.style.top = `${mix(ay, by, k) * 100}%`
    el.style.width = `${mix(a.size, b.size, k) * (phone ? 0.66 : 1)}px`
    el.dataset.sun = k > 0.5 ? b.form : a.form
    window.dispatchEvent(new Event('sunny:wake'))
  })
  return (
    <span
      ref={dock}
      className={styles.dock}
      data-sun={stops[0].form}
      aria-hidden="true"
    />
  )
}

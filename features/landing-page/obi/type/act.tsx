'use client'

import { useRef } from 'react'

import { between, clamp, mix } from '../maths'
import { useBeat } from '../sleeve'
import styles from './type.module.css'

type Act = 'clear' | 'push' | 'hand'

/**
 * Words that do what they say.
 * `clear` everything else leaves · `push` the first word shoves the rest into
 * place · `hand` the line is passed across from the left edge to the right.
 */
export function ActOut({
  act,
  lead,
  rest,
}: {
  act: Act
  lead: string
  rest: string
}) {
  const box = useRef<HTMLSpanElement>(null)
  const a = useRef<HTMLSpanElement>(null)
  const b = useRef<HTMLSpanElement>(null)
  const noise = useRef<HTMLSpanElement>(null)
  useBeat((t) => {
    if (!a.current || !b.current || !box.current) return
    if (act === 'clear' && noise.current) {
      const gone = between(t, 0.16, 0.5)
      ;[...noise.current.children].forEach((bar, i) => {
        const el = bar as HTMLElement
        const k = between(t, 0.1 + i * 0.03, 0.36 + i * 0.03)
        el.style.translate = `${(i % 2 ? 1 : -1) * k * 130}vw 0`
      })
      box.current.style.opacity = String(mix(0.25, 1, gone))
    }
    if (act === 'push') {
      const k = between(t, 0, 0.26)
      a.current.style.translate = `${(k - 1) * 110}vw 0`
      // The second line only moves once the first one hits it.
      const hit = clamp((t - 0.21) / 0.16)
      b.current.style.translate = `${(1 - (1 - (1 - hit) ** 3)) * 46}vw 0`
      b.current.style.opacity = String(clamp((t - 0.12) * 8))
    }
    if (act === 'hand') {
      const k = between(t, 0.06, 0.6)
      const room =
        box.current.parentElement!.clientWidth - box.current.offsetWidth
      box.current.style.translate = `${mix(-room / 2, room / 2, k)}px 0`
      box.current.style.rotate = `${Math.sin(k * Math.PI) * -3}deg`
    }
  })
  return (
    <h3 className={styles.act} data-act={act}>
      <span className="sr-only">{`${lead} ${rest}`}</span>
      {act === 'clear' ? (
        <span ref={noise} className={styles.noise} aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <i key={i} />
          ))}
        </span>
      ) : null}
      <span ref={box} className={styles.actBox} aria-hidden="true">
        <span ref={a}>{lead}</span> <span ref={b}>{rest}</span>
      </span>
    </h3>
  )
}

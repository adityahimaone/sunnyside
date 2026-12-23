'use client'

import { useEffect, useRef } from 'react'

import { between, mix } from '../maths'
import { useBeat } from '../sleeve'
import styles from './type.module.css'

type Accent = { from: number; color: string }

/** One setting of the title, fitted to its space. */
function Setting({
  lines,
  accent,
  most,
  shape,
}: {
  lines: readonly string[]
  accent?: Accent
  most: number
  shape: 'wide' | 'tall' | 'any'
}) {
  const box = useRef<HTMLSpanElement>(null)
  const live = useRef<(HTMLSpanElement | null)[]>([])

  useEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => {
      if (!el.clientWidth) return
      const ghosts = [...el.querySelectorAll<HTMLElement>('[data-ghost]')]
      el.style.fontSize = '100px'
      const widest = Math.max(...ghosts.map((g) => g.offsetWidth))
      const room = Math.min(
        (el.clientWidth / widest) * 100,
        (window.innerHeight * 0.62) / lines.length,
        most,
      )
      el.style.fontSize = `${Math.floor(room * 0.985)}px`
    }
    fit()
    void document.fonts.ready.then(fit)
    const size = new ResizeObserver(fit)
    size.observe(el.parentElement!)
    return () => size.disconnect()
  }, [lines, most])

  useBeat((t) => {
    if (!box.current?.clientWidth) return
    live.current.forEach((line, i) => {
      if (!line) return
      const k = between(t, i * 0.08, 0.36 + i * 0.1)
      line.style.fontWeight = String(Math.round(mix(400, 800, k)))
      line.style.clipPath = `inset(-20% ${100 - between(t, i * 0.06, 0.16 + i * 0.08) * 120}% -30% -5%)`
    })
  })

  return (
    <span
      ref={box}
      className={styles.lines}
      data-shape={shape}
      aria-hidden="true"
    >
      {lines.map((line, i) => (
        <span
          key={line}
          className={styles.stretchLine}
          style={
            accent && i >= accent.from ? { color: accent.color } : undefined
          }
        >
          <span data-ghost>{line}</span>
          <span
            ref={(node) => {
              live.current[i] = node
            }}
            data-live
          >
            {line}
          </span>
        </span>
      ))}
    </span>
  )
}

/**
 * A title that widens from light to bold: Syne grows about 1.8 times wider on
 * the way. The bold width is reserved and fitted to the space first, so
 * nothing around it moves. `tall` is the same title in shorter lines, so it
 * is just as big on a phone. Read out once, whole.
 */
export function Stretch({
  id,
  as: Tag = 'h2',
  lines,
  tall,
  accent,
  tallAccent = accent,
  most = 168,
}: {
  id?: string
  as?: 'h2' | 'h3' | 'p'
  lines: readonly string[]
  tall?: readonly string[]
  /** This line and the ones after it take the accent colour. */
  accent?: Accent
  tallAccent?: Accent
  /** Largest size, in pixels. */
  most?: number
}) {
  return (
    <Tag id={id} className={styles.stretch}>
      <span className="sr-only">{lines.join(' ')}</span>
      <Setting
        lines={lines}
        accent={accent}
        most={most}
        shape={tall ? 'wide' : 'any'}
      />
      {tall ? (
        <Setting lines={tall} accent={tallAccent} most={most} shape="tall" />
      ) : null}
    </Tag>
  )
}

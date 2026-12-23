'use client'

import { useEffect, useRef } from 'react'

import { between, clamp, mix, type Frame } from '../maths'
import { Pattern } from '../parts'
import { useFrame } from '../sleeve'
import { OPENING, type SleeveTheme } from '../theme'
import { GLYPHS } from './glyphs'
import styles from './opener.module.css'

const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const blend = (a: string, b: string, t: number) =>
  `rgb(${rgb(a).map((v, i) => Math.round(mix(v, rgb(b)[i], t)))})`

type Spot = { x: number; y: number; size: number }

/** Where each character starts and lands, for a stage of this size. */
export function spots(count: number, w: number, h: number) {
  const phone = w <= 760
  const big = Math.min(h * (count > 1 ? 0.66 : 0.82), (w * 0.94) / count)
  const from: Spot[] = []
  const to: Spot[] = []
  for (let i = 0; i < count; i++) {
    from.push({
      x: w / 2 + (i - (count - 1) / 2) * big,
      y: h / 2,
      size: big,
    })
    // Side by side on the way in, one above the other once it lands.
    to.push(
      phone
        ? { x: 92 + i * 36, y: 94, size: 34 }
        : { x: 42, y: 100 + i * 56, size: 54 },
    )
  }
  return { from, to }
}

/**
 * The signature: a giant word on flat colour that becomes the obi. It is
 * already there while the sleeve slides up, so arriving and opening are one
 * movement. `early` lands it during the slide, for a sleeve that never holds.
 */
export function Opener({
  theme,
  early = false,
}: {
  theme: SleeveTheme
  early?: boolean
}) {
  const root = useRef<HTMLDivElement>(null)
  const band = useRef<HTMLDivElement>(null)
  const marks = useRef<(SVGSVGElement | null)[]>([])
  const last = useRef<Frame | null>(null)

  const draw = (frame: Frame) => {
    last.current = frame
    const el = root.current
    if (!el || !band.current) return
    const [w, h] = [el.clientWidth, el.clientHeight]
    const t = early
      ? clamp((frame.enter - 0.34) / 0.44)
      : clamp(frame.screens / OPENING)
    const { from, to } = spots(theme.word.length, w, h)
    const drop = between(t, 0.18, 0.62)
    band.current.style.translate =
      w <= 760 ? `${(drop - 1) * 101}% 0` : `0 ${(drop - 1) * 101}%`
    marks.current.forEach((mark, i) => {
      if (!mark) return
      const k = between(t, 0.12 + i * 0.1, 0.78 + i * 0.16)
      const size = mix(from[i].size, to[i].size, k)
      const x = mix(from[i].x, to[i].x, k)
      const y = mix(from[i].y, to[i].y, k ** (i ? 1.5 : 0.8))
      mark.style.transform = `translate(${x - 500}px, ${y - 500}px) scale(${size / 1000})`
      // Landed, it is drawn again at its small size, or its edges stay rough.
      mark.style.willChange = k > 0 && k < 1 ? 'transform' : 'auto'
      mark.style.color = blend(theme.loud, theme.obiInk, between(k, 0.72, 0.96))
    })
    el.dataset.ready = 'true'
  }
  useFrame(draw)
  useEffect(() => {
    const el = root.current
    if (!el) return
    const size = new ResizeObserver(() => last.current && draw(last.current))
    size.observe(el)
    return () => size.disconnect()
  })

  return (
    <div ref={root} className={styles.opener} aria-hidden="true">
      <div
        ref={band}
        className={styles.band}
        style={{ background: theme.obi, color: theme.obiInk }}
      >
        <span className={styles.pill}>{theme.code}</span>
        <span className={styles.line}>Side A · {theme.time}</span>
        <span className={styles.foot}>
          <Pattern name={theme.pattern} />
        </span>
      </div>
      {theme.word.map((glyph, i) => (
        <svg
          key={glyph}
          ref={(node) => {
            marks.current[i] = node
          }}
          className={styles.mark}
          viewBox="0 0 1000 1000"
          focusable="false"
        >
          <path d={GLYPHS[glyph]} fill="currentColor" />
        </svg>
      ))}
    </div>
  )
}

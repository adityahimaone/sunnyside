'use client'

import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'

import { between, clamp } from '../obi/maths'
import { useBeat } from '../obi/sleeve'
import { StudyPrint } from '../studio/showcase-prints'
import { SHOWCASE_STUDIES } from '../studio/studio-data'
import { ActingName } from './acting-name'
import { StudySheet } from './study-sheet'
import styles from './names.module.css'

const COUNT = SHOWCASE_STUDIES.length
/** How long the light takes to shut before it opens on another print. */
const SHUT = 170

/**
 * Four giant names and one print, seen through the sun's circle of light. The
 * scroll goes through them; pointing at one brings it into the light early,
 * and a click opens the study.
 */
export function Names() {
  const reduced = useReducedMotion() ?? false
  const light = useRef<HTMLDivElement>(null)
  const names = useRef<(HTMLButtonElement | null)[]>([])
  const timer = useRef(0)
  const last = useRef<number | null>(null)
  const [now, setNow] = useState(0)
  const [lit, setLit] = useState(false)
  const [open, setOpen] = useState<number | null>(null)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const shine = (size: number, ms = 0) => {
    const el = light.current
    if (!el) return
    el.style.transition = ms
      ? `clip-path ${ms}ms cubic-bezier(.3,1.2,.4,1)`
      : ''
    el.style.clipPath = `circle(${size}% at 50% 50%)`
  }
  useBeat((t) => {
    window.clearTimeout(timer.current)
    const along = clamp((t - 0.04) / 0.92) * COUNT
    const index = Math.min(COUNT - 1, Math.floor(along))
    const part = index === COUNT - 1 && along >= COUNT ? 1 : along - index
    // Open for most of its turn, shut to a point on either side.
    const wide = Math.min(
      between(part, 0, 0.22),
      index === COUNT - 1 ? 1 : 1 - between(part, 0.84, 1),
    )
    shine(2 + wide * 73)
    setNow(index)
    setLit(t > 0)
  })
  const point = (index: number) => {
    if (index === now) return
    window.clearTimeout(timer.current)
    shine(0, reduced ? 0 : SHUT)
    timer.current = window.setTimeout(
      () => {
        setNow(index)
        shine(75, reduced ? 0 : 380)
      },
      reduced ? 0 : SHUT,
    )
  }
  // Once the sheet is gone, back to the name of the study it ended on.
  useEffect(() => {
    if (open === null && last.current !== null)
      names.current[last.current]?.focus({ preventScroll: true })
    last.current = open
  }, [open])
  // The sun hops to the name in the light.
  useEffect(() => {
    window.dispatchEvent(new Event('sunny:wake'))
  }, [now, lit])

  return (
    <div className={styles.names}>
      <ul>
        {SHOWCASE_STUDIES.map((study, i) => (
          <li
            key={study.id}
            data-now={i === now}
            style={{ '--i': i } as CSSProperties}
          >
            <h3>
              <button
                ref={(el) => {
                  names.current[i] = el
                }}
                type="button"
                aria-haspopup="dialog"
                onPointerEnter={(event) =>
                  event.pointerType === 'mouse' && point(i)
                }
                onFocus={() => point(i)}
                onClick={() => setOpen(i)}
              >
                <span className="sr-only">{study.title}</span>
                <ActingName id={study.id} title={study.title} />
              </button>
              {i === now ? (
                <i
                  className={styles.sun}
                  data-sun="lantern"
                  data-sun-lead={lit ? '' : undefined}
                  aria-hidden="true"
                />
              ) : null}
            </h3>
            <p>{study.tags.join(' · ')}</p>
          </li>
        ))}
      </ul>
      {/* The name next to it opens the same study, so this is only for a mouse. */}
      <div className={styles.frame} onClick={() => setOpen(now)}>
        <div ref={light} className={styles.light} aria-hidden="true">
          <StudyPrint
            key={SHOWCASE_STUDIES[now].id}
            id={SHOWCASE_STUDIES[now].id}
            reduced={reduced}
          />
        </div>
      </div>
      {open === null ? null : (
        <StudySheet
          index={open}
          reduced={reduced}
          onStep={setOpen}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  )
}

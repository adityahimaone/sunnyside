'use client'

import { useEffect, useRef } from 'react'

import type { SpotMark } from '../city/model/city-view'
import { type SpotId, SPOTS } from '../city/model/spots'
import styles from './hero.module.css'

/**
 * Each place can be pressed where it stands: hovering or tabbing to it draws
 * its outline. Screens without hover get the same places as a list.
 */
export function Spots({
  marks,
  spot,
  onVisit,
}: {
  marks: SpotMark[] | null
  spot: SpotId | null
  onVisit: (spot: SpotId | null) => void
}) {
  const back = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDetailsElement>(null)
  const last = useRef<SpotId | null>(null)
  const here = SPOTS.find((s) => s.id === spot)

  useEffect(() => {
    if (!spot) return
    last.current = spot
    back.current?.focus({ preventScroll: true })
    const leave = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onVisit(null)
    }
    window.addEventListener('keydown', leave)
    return () => window.removeEventListener('keydown', leave)
  }, [spot, onVisit])

  if (here)
    return (
      <div className={styles.card}>
        <div role="status">
          <h2>{here.name}</h2>
          <p>{here.line}</p>
        </div>
        <button
          ref={back}
          type="button"
          className={styles.back}
          onClick={() => onVisit(null)}
        >
          Back to the city
        </button>
      </div>
    )

  if (!marks) return null
  /** Back from a place, the reader carries on from where they pressed. */
  const resume = (id: SpotId) => (el: HTMLButtonElement | null) => {
    if (!el || last.current !== id) return
    last.current = null
    el.focus({ preventScroll: true })
  }
  // Small places last, so they lie over the big ones behind them.
  const bySize = [...marks].sort(
    (a, b) => b.box[2] * b.box[3] - a.box[2] * a.box[3],
  )
  return (
    <>
      {bySize.map(({ id, points, box: [x, y, w, h] }) => (
        <button
          key={id}
          ref={resume(id)}
          type="button"
          data-spot={id}
          className={styles.spot}
          aria-label={`Look closer at ${SPOTS.find((s) => s.id === id)!.name}`}
          style={{ left: x, top: y, width: w, height: h }}
          onClick={() => onVisit(id)}
        >
          <svg viewBox={`${x} ${y} ${w} ${h}`} aria-hidden="true">
            <polygon points={points} />
          </svg>
        </button>
      ))}
      <details ref={list} className={styles.places}>
        <summary>Places</summary>
        <ul>
          {SPOTS.map(({ id, name }) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => {
                  if (list.current) list.current.open = false
                  onVisit(id)
                }}
              >
                {name}
              </button>
            </li>
          ))}
        </ul>
      </details>
    </>
  )
}

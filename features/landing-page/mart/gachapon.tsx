'use client'

import { useRef, useState, type CSSProperties } from 'react'

import type { DesignCase } from '@/features/case-library/cases'

import { play } from '../night/sound'
import { drawCapsule, toneOf } from './catalogue'
import styles from './gachapon.module.css'

/** Where the capsules sit in a globe: the same pile every visit. */
const PILE = Array.from({ length: 22 }, (_, i) => {
  const row = i < 8 ? 0 : i < 15 ? 1 : i < 20 ? 2 : 3
  const first = [0, 8, 15, 20][row]
  const count = [8, 7, 5, 2][row]
  const x = 160 + (i - first - (count - 1) / 2) * 33 + ((i * 7) % 5) - 2
  return { x, y: 176 - row * 29 + ((i * 11) % 7) - 3, turn: (i * 47) % 360 }
})

/**
 * Two capsule machines, one on the other, holding every design system. Turn a
 * handle: one you have not had yet rolls out. The card beside them lists all.
 */
export function Gachapon({
  cases,
  found,
  onDraw,
  onCard,
}: {
  cases: readonly DesignCase[]
  found: readonly string[]
  onDraw: (slug: string) => void
  onCard: () => void
}) {
  const [rolling, setRolling] = useState<{ deck: number; slug: string } | null>(
    null,
  )
  const [turns, setTurns] = useState([0, 0])
  const timer = useRef(0)

  const draw = (deck: number) => {
    if (rolling) return
    const slug = drawCapsule(
      cases.map((item) => item.slug),
      found,
    )
    setTurns((t) => t.map((n, i) => (i === deck ? n + 1 : n)))
    setRolling({ deck, slug })
    play('handle')
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      play('thunk')
      setRolling(null)
      onDraw(slug)
    }, 1150)
  }

  return (
    <div className={styles.gacha}>
      {[0, 1].map((deck) => (
        <div key={deck} className={styles.deck} data-deck={deck}>
          <svg className={styles.globe} viewBox="0 0 320 210" aria-hidden>
            <rect x="8" y="4" width="304" height="202" rx="26" />
            {PILE.map((spot, i) => {
              const n = i + deck * PILE.length
              return (
                <g
                  key={i}
                  transform={`translate(${spot.x} ${spot.y}) rotate(${spot.turn})`}
                  data-rolling={rolling?.deck === deck}
                >
                  <circle r="18" fill={toneOf(n)} />
                  <path d="M-18 0 A18 18 0 0 0 18 0 Z" fill="#fffaf1" />
                  <circle r="18" fill="none" />
                </g>
              )
            })}
            <path className={styles.shine} d="M30 40 Q36 18 70 16" />
          </svg>
          <div className={styles.front}>
            <p>
              <b>DESIGN SYSTEM</b>
              <span>
                {deck ? 'つめたい' : 'あたたかい'} · {cases.length} inside
              </span>
            </p>
            <button
              type="button"
              className={styles.handle}
              style={{ '--turns': turns[deck] } as CSSProperties}
              onClick={() => draw(deck)}
              aria-label={`Turn the ${deck ? 'lower' : 'upper'} handle for a random design system`}
              disabled={rolling !== null}
            >
              <span />
            </button>
            <span className={styles.mouth}>
              {rolling?.deck === deck ? (
                <span
                  className={styles.rolled}
                  style={{
                    background: toneOf(
                      cases.findIndex((c) => c.slug === rolling.slug),
                    ),
                  }}
                />
              ) : null}
            </span>
          </div>
        </div>
      ))}
      <button type="button" className={styles.card} onClick={onCard}>
        <b>
          {found.length} / {cases.length}
        </b>
        <span>See the whole collection</span>
      </button>
    </div>
  )
}

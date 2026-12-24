'use client'

import { useReducedMotion } from 'motion/react'
import type { CSSProperties } from 'react'

import { WORK_PROJECTS } from '@/data/projects'

import { HIDDEN, STOPS } from '../journey/stops'
import { goTo } from '../hero/go-to'
import styles from '../hero/hero.module.css'
import { Pattern } from '../obi/parts'
import { SLEEVES } from '../obi/theme'

const CELLS = 11

/** The obi of the sleeve this row rides to. The row's own name says the rest. */
function BoardTag({ id }: { id: string }) {
  const sleeve = SLEEVES[id as keyof typeof SLEEVES]
  return (
    <span
      className={styles.tag}
      style={{ background: sleeve.obi, color: sleeve.obiInk }}
      aria-hidden="true"
    >
      <span className={styles.tagCode}>{sleeve.code}</span>
      <span className={styles.tagWord} lang="ja">
        {sleeve.word.join('')}
      </span>
      <span className={styles.tagFoot}>
        <Pattern name={sleeve.pattern} />
      </span>
    </span>
  )
}

/**
 * The hero's last scene and the page's real navigation. Each row is a plain
 * link with a readable name; the split-flap letters are drawn over it.
 */
export function DeparturesBoard({ systems }: { systems: number }) {
  const reduced = useReducedMotion() ?? false
  const note = (id: string, fallback: string) =>
    id === 'work'
      ? `${WORK_PROJECTS.length} releases, ${systems} systems`
      : fallback

  return (
    <nav className={styles.board} aria-label="Departures" data-city-card>
      <div className={styles.boardHead}>
        <span className={styles.boardStation}>
          Hinata Station
          <span lang="ja" className={styles.kana}>
            ひなた
          </span>
        </span>
        <span className={styles.boardTitle}>
          Departures
          <span lang="ja" className={styles.kana}>
            出発
          </span>
        </span>
      </div>
      <ol className={styles.boardRows}>
        {STOPS.slice(1)
          .filter((stop) => !HIDDEN.includes(stop.id))
          .map((stop, row) => (
            <li key={stop.id}>
              <a
                href={`#${stop.id}`}
                className={styles.boardRow}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey) return
                  event.preventDefault()
                  goTo(stop.id, reduced)
                }}
              >
                <BoardTag id={stop.id} />
                <span className={styles.srOnly}>{stop.name}. </span>
                <span className={styles.flaps} aria-hidden>
                  {stop.name
                    .toUpperCase()
                    .padEnd(CELLS)
                    .split('')
                    .map((letter, i) => (
                      <span
                        key={i}
                        className={styles.flap}
                        style={{ '--i': row * 4 + i } as CSSProperties}
                      >
                        <span>{letter}</span>
                      </span>
                    ))}
                </span>
                <span className={styles.boardNote}>
                  {note(stop.id, stop.note)}
                </span>
                <span className={styles.boardStatus} data-status={stop.status}>
                  {stop.status}
                </span>
              </a>
            </li>
          ))}
      </ol>
      <p className={styles.boardFoot}>
        Keep scrolling, or pick a stop and ride straight to it.
      </p>
    </nav>
  )
}

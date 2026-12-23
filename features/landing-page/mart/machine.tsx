'use client'

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react'

import type { WorkProject } from '@/data/projects'

import { play } from '../night/sound'
import { codeOf, packOf, toneOf, type Purchase } from './catalogue'
import { PackArt } from './pack-art'
import styles from './machine.module.css'

const ACROSS = 4

/**
 * Sixteen releases in a 4 × 4 machine. The price is the year. Press one and it
 * falls to the slot; take it from there.
 */
export function Machine({
  projects,
  purchase,
  lucky,
  onPress,
  onTake,
}: {
  projects: readonly WorkProject[]
  purchase: Purchase
  /** Four digits, after a purchase. */
  lucky: string
  onPress: (slug: string) => void
  onTake: () => void
}) {
  const [looking, setLooking] = useState<string | null>(null)
  const [focus, setFocus] = useState(0)
  const cells = useRef<(HTMLButtonElement | null)[]>([])
  const newest = Math.max(...projects.map((p) => p.year))
  const rows = Math.ceil(projects.length / ACROSS)
  const index = projects.findIndex((p) => p.slug === purchase.item)
  const held = projects[index]
  const shown = projects.find((p) => p.slug === looking)

  useEffect(() => {
    if (purchase.phase !== 'dropping') return
    play('coil')
  }, [purchase.phase, purchase.item])
  useEffect(() => {
    if (purchase.phase === 'ready') play('thunk')
  }, [purchase.phase, purchase.item])

  /* Arrow keys walk the shelves, as on a real keypad. */
  const walk = (event: KeyboardEvent, at: number) => {
    const by: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -ACROSS,
      ArrowDown: ACROSS,
    }
    if (!(event.key in by)) return
    event.preventDefault()
    const next = Math.max(0, Math.min(projects.length - 1, at + by[event.key]))
    setFocus(next)
    cells.current[next]?.focus()
  }

  return (
    <div className={styles.machine} data-phase={purchase.phase}>
      <div className={styles.head}>
        <span>HIMA DRINKS</span>
        <span>
          あたたかい
          <br />
          つめたい
        </span>
      </div>

      <ul
        className={styles.shelves}
        style={{ '--rows': rows } as CSSProperties}
        aria-label="Projects in the vending machine"
      >
        {projects.map((project, i) => {
          const hot = project.year === newest
          return (
            <li key={project.slug}>
              <button
                ref={(node) => {
                  cells.current[i] = node
                }}
                type="button"
                className={styles.cell}
                tabIndex={i === focus ? 0 : -1}
                data-gone={purchase.item === project.slug}
                data-slug={project.slug}
                aria-label={`${codeOf(i)}, ${project.title}, ${project.genre}, ${project.year}`}
                onClick={() => {
                  setFocus(i)
                  onPress(project.slug)
                }}
                onKeyDown={(event) => walk(event, i)}
                onPointerEnter={() => setLooking(project.slug)}
                onPointerLeave={() => setLooking(null)}
                onFocus={() => {
                  setFocus(i)
                  setLooking(project.slug)
                }}
                onBlur={() => setLooking(null)}
              >
                <span className={styles.item}>
                  <PackArt
                    pack={packOf(project.genre)}
                    tone={toneOf(i)}
                    title={project.title}
                    cover={project.cover}
                  />
                </span>
                <span className={styles.coil} aria-hidden />
                <span className={styles.price} data-hot={hot} aria-hidden>
                  <em>{codeOf(i)}</em>
                  <b>{project.year}</b>
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <div className={styles.panel}>
        <p className={styles.display} aria-live="polite">
          {shown
            ? `${shown.title} · ${shown.genre} · ${shown.year}`
            : purchase.phase === 'dropping'
              ? 'ガタン… dropping'
              : purchase.phase === 'ready'
                ? `${held?.title} is in the slot`
                : lucky
                  ? lucky === '7777'
                    ? '7777 大当たり! one free capsule'
                    : `lucky number ${lucky}`
                  : 'いらっしゃいませ · press a button'}
        </p>
        <span className={styles.coinSlot}>
          <span data-sun="coin" />
        </span>
      </div>

      <button
        type="button"
        className={styles.slot}
        onClick={onTake}
        disabled={purchase.phase !== 'ready'}
        aria-label={
          purchase.phase === 'ready' && held
            ? `Take ${held.title} from the slot`
            : 'The slot is empty'
        }
      >
        <span className={styles.slotWord}>
          {purchase.phase === 'ready' ? 'TAKE IT ↓ お取りください' : '取出口'}
        </span>
      </button>

      {held && purchase.phase !== 'idle' ? (
        <span
          key={held.slug}
          className={styles.falling}
          data-phase={purchase.phase}
          style={
            {
              '--col': index % ACROSS,
              '--row': Math.floor(index / ACROSS),
              '--rows': rows,
            } as CSSProperties
          }
          aria-hidden
        >
          <PackArt
            pack={packOf(held.genre)}
            tone={toneOf(index)}
            title={held.title}
            cover={held.cover}
          />
        </span>
      ) : null}
    </div>
  )
}

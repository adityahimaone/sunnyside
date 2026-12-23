'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'

import { play } from '../night/sound'
import { between, clamp } from '../obi/maths'
import { Flag, Hanko, Pattern } from '../obi/parts'
import { useBeat } from '../obi/sleeve'
import { useSoundWord } from '../obi/type/sound-word'
import { SKILL_GROUPS } from '../studio/studio-data'
import { Food } from './food'
import styles from './bento.module.css'

/** Where each part of the meal happens, as shares of the beat. */
const PULL = [0.1, 0.2] as const
const OFF = [0.21, 0.33] as const
const FIRST = 0.33
const EACH = 0.135
const LAST = SKILL_GROUPS.length
const CLOSED = -1

const COURSES = [
  ...SKILL_GROUPS.map(({ title, line }) => ({ title, line, ja: false })),
  {
    title: 'ごちそうさま',
    line: 'Gochisōsama. What you say in Japan when the meal was good.',
    ja: true,
  },
]

/**
 * What I reach for, as a packed lunch from straight above. The band pulls
 * away, the lid pops, and the page goes through the four compartments. Every
 * piece is a tool with its name on a flag, and every piece can be eaten.
 */
export function Bento() {
  const box = useRef<HTMLDivElement>(null)
  const lid = useRef<HTMLDivElement>(null)
  const band = useRef<HTMLDivElement>(null)
  const egg = useRef<HTMLSpanElement>(null)
  const sticks = useRef<HTMLSpanElement>(null)
  const was = useRef(-2)
  const [scrolled, setScrolled] = useState(CLOSED)
  const [pointed, setPointed] = useState<number | null>(null)
  const [eaten, setEaten] = useState<readonly string[]>([])
  const [tasted, setTasted] = useState('')
  const [word, say] = useSoundWord()
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  useBeat((t) => {
    if (!box.current || !lid.current || !band.current || !egg.current) return
    const pull = between(t, ...PULL)
    const off = between(t, ...OFF)
    band.current.style.translate = `${pull * 190}% 0`
    band.current.style.visibility = pull === 1 ? 'hidden' : ''
    // It pops up first, then slides away.
    const pop = clamp(off * 5)
    lid.current.style.translate = `${off ** 1.6 * 46}vw ${-pop * 2 - off ** 2 * 120}%`
    lid.current.style.rotate = `${off * 17}deg`
    lid.current.style.scale = String(1 + pop * 0.035)
    lid.current.style.visibility = off === 1 ? 'hidden' : ''
    const next =
      off < 0.5
        ? CLOSED
        : Math.max(0, Math.min(LAST, Math.floor((t - FIRST) / EACH)))
    if (next === was.current) return
    // The lid is only heard on the way down, the moment it comes off.
    if (was.current === CLOSED && next === 0) say('lid')
    was.current = next
    // The sun drops in, sunny side up.
    egg.current.toggleAttribute('data-sun-lead', next !== CLOSED)
    setScrolled(next)
    setPointed(null)
  })
  const now = pointed ?? scrolled
  useEffect(() => {
    // The box turns under the sun for a moment.
    window.dispatchEvent(new Event('sunny:wake'))
  }, [now])

  const eat = (skill: string) => {
    if (eaten.includes(skill)) return
    play('thunk')
    setEaten((all) => [...all, skill])
    setTasted(`${skill}, eaten`)
    timers.current.push(
      window.setTimeout(
        () => setEaten((all) => all.filter((one) => one !== skill)),
        2600,
      ),
    )
  }
  const follow = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = sticks.current
    if (!el || event.pointerType !== 'mouse') return
    const frame = event.currentTarget.getBoundingClientRect()
    el.style.translate = `${event.clientX - frame.left}px ${event.clientY - frame.top}px`
    el.dataset.on = 'true'
    el.dataset.hold = String(!!(event.target as Element).closest('button'))
  }
  const course = COURSES[Math.max(0, now)]

  return (
    <div
      className={styles.table}
      data-now={now}
      onPointerMove={follow}
      onPointerLeave={() => {
        if (sticks.current) sticks.current.dataset.on = 'false'
        setPointed(null)
      }}
    >
      <p
        key={course.title}
        className={styles.name}
        data-shown={now !== CLOSED}
        lang={course.ja ? 'ja' : undefined}
        style={{ '--n': course.title.length } as CSSProperties}
        aria-hidden="true"
      >
        {course.title}
      </p>

      <div ref={box} className={styles.box}>
        <div className={styles.trays}>
          {SKILL_GROUPS.map((group, g) => (
            <section
              key={group.id}
              className={styles.tray}
              data-tray={group.id}
              data-lit={now === g || now === LAST || now === CLOSED}
              onPointerEnter={(event) =>
                event.pointerType === 'mouse' && setPointed(g)
              }
              onFocus={() => setPointed(g)}
              onClick={() => setPointed(g)}
            >
              <h3>{group.title}</h3>
              <p>{group.line}</p>
              <ul aria-label={`${group.title} tools`}>
                {group.skills.map((skill, i) => {
                  const gone = eaten.includes(skill)
                  return (
                    <li key={skill}>
                      <button
                        type="button"
                        className={styles.piece}
                        data-eaten={gone}
                        style={{ '--i': i } as CSSProperties}
                        onClick={() => eat(skill)}
                      >
                        <Flag color="#fffaf1">{skill}</Flag>
                        <i className={styles.food}>
                          <Food group={group.id} i={i} bitten={gone} />
                        </i>
                        {gone ? (
                          <i className={styles.done}>
                            <Hanko />
                          </i>
                        ) : null}
                      </button>
                    </li>
                  )
                })}
              </ul>
              {group.id === 'build' ? (
                <span
                  ref={egg}
                  className={styles.egg}
                  data-sun="egg"
                  aria-hidden="true"
                />
              ) : null}
            </section>
          ))}
        </div>
        <div ref={lid} className={styles.lid} aria-hidden="true" />
        <div ref={band} className={styles.band} aria-hidden="true">
          <b>A-04</b>
          <span lang="ja">弁当</span>
          <em>What I reach for</em>
          <i>
            <Pattern name="check" />
          </i>
        </div>
      </div>

      <p
        key={`${course.title} card`}
        className={styles.card}
        data-shown={now !== CLOSED}
        aria-hidden="true"
      >
        <b>{course.ja ? 'All gone' : course.title}</b>
        {course.line}
      </p>

      <span
        ref={sticks}
        className={styles.sticks}
        data-on="false"
        data-rest={now === LAST}
        aria-hidden="true"
      >
        <svg viewBox="0 0 520 60">
          {[0, 1].map((i) => (
            <g key={i} data-stick>
              <path
                d="M4 28L516 20V40L4 32Z"
                fill="#ff6a2b"
                stroke="#191a2e"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path d="M392 22L516 20V40L392 38Z" fill="#191a2e" />
              <path
                d="M408 21.5V38.5M424 21.5V38.5"
                stroke="#ffd23f"
                strokeWidth="5"
              />
            </g>
          ))}
        </svg>
      </span>
      <span className="sr-only" role="status" aria-live="polite">
        {tasted}
      </span>
      {word}
    </div>
  )
}

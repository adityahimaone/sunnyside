'use client'

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
} from 'react'

import { play } from '../night/sound'
import { prefersStill, useProgress } from '../night/use-progress'
import { SKILL_GROUPS } from '../studio/studio-data'
import { springDrop, zigzag } from './spring'
import styles from './works.module.css'

type ArtBundle = typeof import('../studio/diorama/diorama-art')

const group = (id: string) => SKILL_GROUPS.find((g) => g.id === id)!
const CHAMBERS = [
  {
    ...group('systems'),
    part: 'Coin checker',
    note: 'Real coin checkers test tokens. So do I: design tokens.',
  },
  {
    ...group('build'),
    part: 'Coils and shelves',
    note: 'What is on the shelves every day.',
  },
  {
    ...group('motion'),
    part: 'Springs and gears',
    note: 'Pick a spring and watch the sun feel it.',
  },
  {
    ...group('also'),
    part: 'Engine room',
    note: 'The wiring that gets a feature all the way out.',
  },
]

const CURVES = [
  { id: 'soft', label: 'Soft', stiffness: 120, damping: 26 },
  { id: 'snap', label: 'Snap', stiffness: 360, damping: 22 },
  { id: 'loose', label: 'Loose', stiffness: 62, damping: 5 },
]

/** One of the old pop-up machines, cut out and framed to its own drawing. */
function Drawing({ Art }: { Art: ComponentType }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const svg = ref.current?.querySelector('svg')
    if (!svg) return
    const box = svg.getBBox()
    if (!box.width) return
    svg.setAttribute(
      'viewBox',
      `${box.x - 8} ${box.y - 8} ${box.width + 16} ${box.height + 16}`,
    )
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet')
  }, [Art])
  return (
    <div ref={ref} className={styles.drawing}>
      <Art />
    </div>
  )
}

/**
 * 02:00 — Skills. The sun fell into the vending machine, and this is what
 * makes it run: four chambers on one chute, read from top to bottom.
 */
export function Works() {
  const section = useRef<HTMLElement>(null)
  const column = useRef<HTMLDivElement>(null)
  const dock = useRef<HTMLSpanElement>(null)
  const [art, setArt] = useState<ArtBundle | null>(null)
  const [curve, setCurve] = useState('snap')
  const [chute, setChute] = useState({ height: 0, step: 1, d: '' })

  /** Keep the sun where the chute is, as the machine scrolls past it. */
  const place = (p: number) => {
    const col = column.current
    const sun = dock.current
    if (!col || !sun || prefersStill()) return
    const vh = window.innerHeight
    const travel = Math.max(0, col.offsetHeight - vh)
    col.style.translate = `0 ${-p * travel}px`
    const y = p * travel + vh * 0.56
    const gutter = col.clientWidth < 900 ? 24 : 72
    const reach = col.clientWidth < 900 ? 9 : 34
    sun.style.left = `${col.offsetLeft + zigzag(y, chute.step, gutter, reach)}px`
    window.dispatchEvent(new Event('sunny:wake'))
  }
  const at = useRef(0)
  useProgress(
    section,
    (p) => {
      at.current = p
      place(p)
    },
    0,
    false,
  )

  /* The chute is drawn to the machine's real height. */
  useEffect(() => {
    const col = column.current
    if (!col) return
    const measure = () => {
      const height = col.offsetHeight
      const step = Math.max(260, window.innerHeight * 0.5)
      const gutter = col.clientWidth < 900 ? 24 : 72
      const reach = col.clientWidth < 900 ? 9 : 34
      let d = ''
      for (let y = 0; y <= height + step; y += step)
        d += `${d ? 'L' : 'M'}${zigzag(y, step, gutter, reach)} ${y}`
      setChute({ height, step, d })
    }
    const watch = new ResizeObserver(measure)
    watch.observe(col)
    return () => watch.disconnect()
  }, [])
  useEffect(() => {
    place(at.current)
  })

  /* The drawings are heavy: fetched when the reader is near. */
  useEffect(() => {
    const el = section.current
    if (!el) return
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        void import('../studio/diorama/diorama-art').then(setArt)
      },
      { rootMargin: '150% 0px' },
    )
    near.observe(el)
    return () => near.disconnect()
  }, [])

  const bounce = (id: string) => {
    setCurve(id)
    const spring = CURVES.find((c) => c.id === id)!
    const sun = dock.current
    if (!sun || prefersStill()) return
    const frames = springDrop(spring.stiffness, spring.damping, 180)
    sun.animate(
      frames.map((y) => ({ translate: `-50% ${y}px` })),
      { duration: (frames.length / 60) * 1000, easing: 'linear' },
    )
    play('ting')
    window.dispatchEvent(new Event('sunny:wake'))
  }

  const arts = art
    ? [
        art.SystemsArt,
        art.BuildArt,
        art.MotionArt,
        () => <art.RestArt folderCount={2} />,
      ]
    : []

  return (
    <section
      ref={section}
      id="skills"
      className={styles.works}
      aria-labelledby="skills-title"
      data-sun-stage
    >
      {art ? <art.DioramaDefs /> : null}
      <div className={styles.pin}>
        <span ref={dock} className={styles.ball} data-sun="ball" />
        <div ref={column} className={styles.column}>
          <svg
            className={styles.chute}
            style={{ height: chute.height }}
            aria-hidden="true"
          >
            <path d={chute.d} className={styles.rails} />
            <path d={chute.d} className={styles.track} />
          </svg>
          <header className={styles.head}>
            <p>02:00 · 内部 inside the machine</p>
            <h2 id="skills-title">What I reach for.</h2>
            <p className={styles.intro}>
              The tools I use every day for product work, motion, design
              systems, and the backend pieces around them.
            </p>
          </header>

          {CHAMBERS.map((chamber, i) => (
            <article
              key={chamber.id}
              className={styles.chamber}
              data-id={chamber.id}
            >
              <div className={styles.cut} aria-hidden="true">
                <span>
                  FIG. {i + 1} · {chamber.part}
                </span>
                {arts[i] ? <Drawing Art={arts[i]} /> : null}
              </div>
              <div className={styles.text}>
                <p className={styles.part}>
                  {chamber.eyebrow} · 0{i + 1} / 04
                </p>
                <h3>{chamber.title}</h3>
                <p>{chamber.line}</p>
                <ul aria-label={`${chamber.title} tools`}>
                  {chamber.skills.map((skill, n) => (
                    <li key={skill} style={{ '--n': n } as CSSProperties}>
                      {skill}
                    </li>
                  ))}
                </ul>
                <p className={styles.note}>{chamber.note}</p>
                {chamber.id === 'motion' ? (
                  <div
                    className={styles.curves}
                    role="group"
                    aria-label="Spring for the sun"
                  >
                    {CURVES.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={curve === item.id}
                        onClick={() => bounce(item.id)}
                      >
                        {item.label}
                        <small>
                          {item.stiffness} / {item.damping}
                        </small>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

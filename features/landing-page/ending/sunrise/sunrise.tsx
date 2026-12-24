'use client'

import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type PointerEvent,
  type Ref,
} from 'react'

import {
  City,
  Clouds,
  Envelope,
  Field,
  Fuji,
  Hills,
  Quay,
  Train,
  Viaduct,
} from './layers'
import { runAt, TIMETABLE } from './train'
import styles from './sunrise.module.css'

export type SunriseHandle = {
  /** Start the line. The first train meets the letter, falling from here. */
  depart: (posted: boolean, from: DOMRect | null) => void
  /** Nothing runs. */
  close: () => void
  /** How far the paper has come up, 0 to 1, and how light it is. */
  at: (up: number, dawn: number) => void
  setLive: (on: boolean) => void
  watch: (event: PointerEvent) => void
  /** Whether this spot is on the train. */
  hits: (x: number, y: number) => boolean
}

/** The sky and the sun: behind the giant word. */
export function Sky({ children }: { children?: React.ReactNode }) {
  return (
    <div className={styles.sky} aria-hidden="true">
      <i data-hour="night" />
      <i data-hour="dawn" />
      <i data-hour="day" />
      {children}
    </div>
  )
}

/** The page's sun, large, coming out from behind the mountain. */
const BigSun = ({ ref }: { ref: Ref<SVGSVGElement> }) => (
  <svg
    ref={ref}
    className={styles.sun}
    viewBox="-60 -60 120 120"
    aria-hidden="true"
    focusable="false"
  >
    <g className={styles.rays}>
      {Array.from({ length: 14 }, (_, i) => (
        <path
          key={i}
          d="M-5 -43L0 -58L5 -43Z"
          transform={`rotate(${(i * 360) / 14})`}
        />
      ))}
    </g>
    <circle r="37" />
    <g className={styles.eyes}>
      <ellipse cx="-12" cy="-6" rx="3.6" ry="5.4" />
      <ellipse cx="12" cy="-6" rx="3.6" ry="5.4" />
    </g>
    <path d="M-15 9Q0 24 15 9" />
  </svg>
)

/**
 * Hinata at half past five, painted: the hero's mountain, towers, signs and
 * train, seen from the ground.
 */
export function Sunrise({ handle }: { handle: Ref<SunriseHandle> }) {
  const root = useRef<HTMLDivElement>(null)
  const sun = useRef<SVGSVGElement>(null)
  const train = useRef<HTMLDivElement>(null)
  const letter = useRef<HTMLSpanElement>(null)
  const [mail, setMail] = useState(false)
  const line = useRef({
    n: 0,
    posted: false,
    open: false,
    live: true,
    timer: 0,
    move: null as Animation | null,
  })

  const send = (from: DOMRect | null = null) => {
    const it = line.current
    const [el, box] = [train.current, root.current]
    if (!el || !box || !it.open) return
    const run = runAt(it.n++, it.posted)
    setMail(run.mail)
    const [wide, long] = [box.clientWidth, el.offsetWidth]
    const [west, east] = [-long - 20, wide + 20]
    const [a, b] = run.from === 'west' ? [west, east] : [east, west]
    const move = el.animate(
      [
        { transform: `translateX(${a}px)` },
        { transform: `translateX(${b}px)` },
      ],
      { duration: TIMETABLE.cross, fill: 'both' },
    )
    it.move = move
    if (!it.live) move.pause()
    move.onfinish = () => {
      it.timer = window.setTimeout(() => send(), TIMETABLE.rest)
    }
    const slip = letter.current
    if (!from || !run.mail || !slip) return
    // It belongs to the train from the start; what is animated is how far off
    // its place on the roof it still is.
    const roof = slip.getBoundingClientRect()
    const dx = from.x - roof.x
    const dy = from.y - roof.y
    const time = 2300
    const pace = ((b - a) / TIMETABLE.cross) * time
    slip.animate(
      Array.from({ length: 25 }, (_, i) => {
        const t = i / 24
        const k = 1 - t
        const x = dx + (pace - dx) * t * t * (3 - 2 * t) - pace * t
        const y = dy * (1 - t * t)
        const sway = Math.sin(t * Math.PI * 3) * 46 * k
        return {
          transform: `translate(${(x + sway).toFixed(1)}px, ${y.toFixed(1)}px) perspective(500px) rotateX(${(k * 520).toFixed(0)}deg) rotateY(${(Math.sin(t * 9) * 50 * k).toFixed(0)}deg) rotateZ(${(sway * 0.6).toFixed(0)}deg) scale(${(1 + k * 0.7).toFixed(2)})`,
          offset: t * 0.9,
        }
      }).concat([
        // One small bounce on the roof.
        { transform: 'translateY(-13px) rotateZ(5deg)', offset: 0.945 },
        { transform: 'none', offset: 1 },
      ]),
      { duration: time / 0.9, easing: 'linear' },
    )
  }
  const stop = () => {
    const it = line.current
    it.open = false
    window.clearTimeout(it.timer)
    it.move?.cancel()
    it.move = null
    letter.current?.getAnimations().forEach((each) => each.cancel())
  }
  useEffect(() => stop, [])

  useImperativeHandle(handle, () => ({
    depart(posted, from) {
      stop()
      Object.assign(line.current, { n: 0, posted, open: true })
      send(from)
    },
    close: stop,
    at(up, dawn) {
      root.current?.style.setProperty('--up', up.toFixed(4))
      root.current?.style.setProperty('--dawn', dawn.toFixed(3))
    },
    setLive(on) {
      const it = line.current
      if (it.live === on) return
      it.live = on
      if (it.move?.playState !== 'finished')
        if (on) it.move?.play()
        else it.move?.pause()
    },
    watch(event) {
      const el = sun.current
      if (!el) return
      const b = el.getBoundingClientRect()
      const dx = event.clientX - b.left - b.width / 2
      const dy = event.clientY - b.top - b.height / 2
      const far = Math.max(1, Math.hypot(dx, dy))
      const k = Math.min(1, far / 300) * 4
      el.style.setProperty('--look-x', `${((dx / far) * k).toFixed(2)}px`)
      el.style.setProperty('--look-y', `${((dy / far) * k).toFixed(2)}px`)
    },
    hits(x, y) {
      const b = train.current?.getBoundingClientRect()
      return Boolean(
        b && x > b.left && x < b.right && y > b.top && y < b.bottom,
      )
    },
  }))

  return (
    <div ref={root} className={styles.sunrise} aria-hidden="true">
      <i className={styles.halo} />
      <BigSun ref={sun} />
      <Clouds />
      <Fuji />
      <Hills />
      <i className={styles.mist} />
      <City />
      <i className={styles.mist} data-low />
      <div className={styles.line}>
        <div ref={train} className={styles.train}>
          <Train
            mail={
              <span ref={letter} className={styles.mail} data-on={mail}>
                <Envelope />
              </span>
            }
          />
        </div>
      </div>
      <Viaduct />
      <Quay />
      <Field />
    </div>
  )
}

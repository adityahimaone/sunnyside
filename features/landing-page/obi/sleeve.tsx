'use client'

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type ReactNode,
} from 'react'

import { clamp, frameAt, type Frame } from './maths'
import { OPENING, type SleeveTheme } from './theme'
import styles from './sleeve.module.css'

type Listener = (frame: Frame) => void
type Bus = { listen: (fn: Listener) => () => void; run: number }

const SleeveContext = createContext<Bus | null>(null)
const BeatContext = createContext<readonly [number, number]>([0, 1])

const DONE: Frame = { enter: 1, screens: 1e4, leave: 0 }

/** Hear every scroll frame of the sleeve this sits in. */
export function useFrame(onFrame: Listener) {
  const bus = useContext(SleeveContext)
  const latest = useRef(onFrame)
  useEffect(() => {
    latest.current = onFrame
  })
  useEffect(() => bus?.listen((frame) => latest.current(frame)), [bus])
}

/** The same, as 0 to 1 through the beat this sits in. */
export function useBeat(onBeat: (t: number) => void) {
  const [from, to] = useContext(BeatContext)
  useFrame((frame) => onBeat(clamp((frame.screens - from) / (to - from))))
}

/**
 * One section. It holds still for `run` screens, then the next sleeve slides
 * over it. The next one is laid over this one by a whole screen, so there is
 * never anything between them. With `flow`, it scrolls at its own height
 * first and holds at its end.
 */
export function Sleeve({
  id,
  theme,
  run = 0,
  flow = false,
  last = false,
  label = `${id}-title`,
  children,
}: {
  id: string
  theme: SleeveTheme
  run?: number
  flow?: boolean
  last?: boolean
  /** The id of its heading. */
  label?: string
  children: ReactNode
}) {
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const heard = useRef<Frame | null>(null)
  const listeners = useRef(new Set<Listener>())
  const bus = useMemo<Bus>(
    () => ({
      run,
      listen(fn) {
        listeners.current.add(fn)
        if (heard.current) fn(heard.current)
        return () => {
          listeners.current.delete(fn)
        }
      },
    }),
    [run],
  )

  useEffect(() => {
    const el = section.current
    const held = stage.current
    if (!el || !held) return
    const quiet = window.matchMedia('(prefers-reduced-motion: reduce)')
    let raf = 0
    let near = false
    let key = ''
    const read = () => {
      raf = 0
      if (quiet.matches) return tell(DONE)
      const screen = flow ? window.innerHeight : held.offsetHeight
      const tall = held.offsetHeight
      const hold = flow ? Math.max(0, tall - screen) / screen : run
      if (flow) held.style.top = `${Math.min(0, screen - tall)}px`
      tell(frameAt(el.getBoundingClientRect().top, screen, hold))
    }
    const tell = (frame: Frame) => {
      const next = `${frame.enter.toFixed(4)} ${frame.screens.toFixed(4)} ${frame.leave.toFixed(4)}`
      if (next === key) return
      key = next
      heard.current = frame
      held.style.setProperty('--leave', frame.leave.toFixed(4))
      // Settled, a sleeve is square: a round corner would show what is behind.
      el.style.setProperty('--round', `${24 * clamp((1 - frame.enter) * 10)}px`)
      listeners.current.forEach((fn) => fn(frame))
    }
    const ask = () => {
      if (near && !raf) raf = requestAnimationFrame(read)
    }
    const force = () => {
      key = ''
      if (!raf) raf = requestAnimationFrame(read)
    }
    const watch = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting
        force()
      },
      { rootMargin: '30% 0px' },
    )
    watch.observe(el)
    const size = new ResizeObserver(force)
    size.observe(held)
    window.addEventListener('scroll', ask, { passive: true })
    quiet.addEventListener('change', force)
    read()
    return () => {
      cancelAnimationFrame(raf)
      watch.disconnect()
      size.disconnect()
      window.removeEventListener('scroll', ask)
      quiet.removeEventListener('change', force)
    }
  }, [run, flow])

  return (
    <SleeveContext.Provider value={bus}>
      <section
        ref={section}
        id={id}
        className={styles.sleeve}
        data-sleeve
        data-sun-stage
        data-land={flow ? 0.3 : OPENING + 0.35}
        data-flow={flow}
        data-last={last}
        aria-labelledby={label}
        style={
          {
            '--run': run,
            '--ground': theme.ground,
            '--text': theme.text,
            '--obi': theme.obi,
            '--obi-ink': theme.obiInk,
          } as CSSProperties
        }
      >
        <a className={styles.tab} href={`#${id}`}>
          <span lang="ja" aria-hidden="true">
            {theme.word.join('')}
          </span>
          {theme.code} {theme.name}
        </a>
        <div ref={stage} className={styles.stage}>
          {children}
        </div>
      </section>
    </SleeveContext.Provider>
  )
}

/**
 * One screenful of a sleeve: there from `from` to `to`, in screens after the
 * opener. The last beat stays. Tabbing to something inside scrolls to it.
 */
export function Beat({
  from,
  to,
  stay = false,
  className = '',
  children,
}: {
  from: number
  to: number
  stay?: boolean
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  // The first beat starts as the word lands, so no screen is ever empty.
  const [start, end] = [OPENING + from - (from ? 0.05 : 0.2), OPENING + to]
  const range = useMemo(() => [start, end] as const, [start, end])
  useFrame(({ screens }) => {
    const el = ref.current
    if (!el) return
    // In and out take a fifth of a screen each, and never overlap a neighbour.
    const on = clamp((screens - start + 0.02) / 0.1)
    const off = stay ? 0 : clamp((screens - end + 0.14) / 0.1)
    el.style.opacity = String(on * (1 - off))
    el.style.translate = `0 ${(1 - on) * 5 - off * 7}vh`
    el.dataset.on = String(on > 0.5 && off < 0.5)
  })
  return (
    <BeatContext.Provider value={range}>
      <div
        ref={ref}
        className={`${styles.beat} ${className}`}
        data-on="false"
        onFocusCapture={(event) => {
          const el = ref.current
          if (el?.dataset.on !== 'false') return
          if (!event.target.matches(':focus-visible')) return
          const sleeve = el.closest<HTMLElement>('[data-sleeve]')!
          window.scrollTo({
            top:
              sleeve.getBoundingClientRect().top +
              window.scrollY +
              ((start + end) / 2) * el.parentElement!.offsetHeight,
            behavior: 'instant',
          })
        }}
      >
        {children}
      </div>
    </BeatContext.Provider>
  )
}

/**
 * The same scroll, starting later: for a second opener inside one sleeve.
 */
export function Delay({ by, children }: { by: number; children: ReactNode }) {
  const outer = useContext(SleeveContext)
  const bus = useMemo<Bus | null>(
    () =>
      outer && {
        run: Math.max(0, outer.run - by),
        listen: (fn) =>
          outer.listen((frame) =>
            fn({ ...frame, screens: Math.max(0, frame.screens - by) }),
          ),
      },
    [outer, by],
  )
  return <SleeveContext.Provider value={bus}>{children}</SleeveContext.Provider>
}

const WHOLE = [0, 1] as const

/**
 * For a sleeve that scrolls at its own height: the moves inside play as this
 * piece of it comes up the screen.
 */
export function Passage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const listeners = useRef(new Set<Listener>())
  const heard = useRef<Frame | null>(null)
  const bus = useMemo<Bus>(
    () => ({
      run: 1,
      listen(fn) {
        listeners.current.add(fn)
        if (heard.current) fn(heard.current)
        return () => {
          listeners.current.delete(fn)
        }
      },
    }),
    [],
  )
  useFrame((frame) => {
    const el = ref.current
    if (!el) return
    const { top } = el.getBoundingClientRect()
    const screen = window.innerHeight
    heard.current =
      frame === DONE
        ? DONE
        : { ...frame, screens: clamp((screen * 0.92 - top) / (screen * 0.8)) }
    listeners.current.forEach((fn) => fn(heard.current!))
  })
  return (
    <SleeveContext.Provider value={bus}>
      <BeatContext.Provider value={WHOLE}>
        <div ref={ref}>{children}</div>
      </BeatContext.Provider>
    </SleeveContext.Provider>
  )
}

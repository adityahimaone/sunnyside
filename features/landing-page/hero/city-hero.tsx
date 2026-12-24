'use client'

import {
  ArrowUpRight,
  Moon,
  Pause,
  Play,
  Sun,
  Sunset,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Minus,
  Plus,
  Video,
} from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { WORK_PROJECTS } from '@/data/projects'

import { DeparturesBoard } from '../city/departures-board'
import type { City, SpotMark } from '../city/model/city-view'
import type { SpotId } from '../city/model/spots'
import { Pattern } from '../obi/parts'
import { Clouds, type CloudState } from './clouds'
import { goTo } from './go-to'
import styles from './hero.module.css'
import { SLEEVE_ZERO } from './sleeve-zero'
import { Spots } from './spots'

const SESSION_KEY = 'sunnyside-city-opened'
/** Seconds the clouds take to lift: the film once a session, then a short cut. */
const FILM = 2.9
const SHORT = 0.8
/** Never keep a reader behind the clouds longer than this, in ms. */
const PATIENCE = 5000
/** The scroll that carries the camera; what is left holds the wall still. */
const RIDE = 0.8

/** The hours to choose from, as the city counts them. */
const HOURS = [
  { name: 'Day', Icon: Sun },
  { name: 'Sunset', Icon: Sunset },
  { name: 'Night', Icon: Moon },
] as const

/** Taller than wide gets its own layout of the city. */
const portrait = () => window.innerWidth / window.innerHeight < 0.85

/**
 * 00. Hinata, a paper town, seen whole and then ridden into as far as the
 * station wall. The headline is server HTML and is on show from the first frame.
 */
export function CityHero({ systems }: { systems: number }) {
  const reduced = useReducedMotion() ?? false
  const section = useRef<HTMLElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const city = useRef<City | null>(null)
  const [mode, setMode] = useState<'waiting' | 'live' | 'poster'>('waiting')
  const [clouds, setClouds] = useState<CloudState | 'gone'>('still')
  const [lift, setLift] = useState(FILM)
  const [paused, setPaused] = useState(false)
  const pausedNow = useRef(false)
  /** Until somebody picks an hour, the scroll takes the day to sunset. */
  const [hour, setHour] = useState<number | null>(null)
  const hourNow = useRef<number | null>(null)

  const [marks, setMarks] = useState<SpotMark[] | null>(null)
  const [spot, setSpot] = useState<SpotId | null>(null)

  /** Everything but the header, put away to look at the town. */
  const [bare, setBare] = useState(false)

  const visit = (next: SpotId | null) => {
    city.current?.visit(next)
    setSpot(next)
  }

  useEffect(() => {
    const el = section.current
    const view = host.current
    if (!el || !view) return

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let seen = false
    try {
      seen = sessionStorage.getItem(SESSION_KEY) === '1'
    } catch {
      // Storage off: the film simply plays again next time.
    }

    let gone = false
    let opened = false
    let ready = false
    let hurry = seen || window.scrollY > 40
    let held = false
    let inView = true
    let tall = portrait()
    const timers: number[] = []
    const later = (run: () => void, ms: number) =>
      timers.push(window.setTimeout(run, ms))

    /* ── Scroll drives the camera and the hour ── */
    let frame = 0
    const read = () => {
      frame = 0
      if (still) return
      const box = el.getBoundingClientRect()
      // The last screen of it is being covered, so the ride ends before that.
      const p = -box.top / Math.max(1, box.height - window.innerHeight * 2)
      const ride = Math.max(0, Math.min(1, (p - 0.03) / RIDE))
      city.current?.setRide(ride)
      if (ride > 0.02) {
        setSpot(null)
        setBare(false)
      }
      const beat = ride > 0.985 ? 'wall' : 'city'
      if (el.dataset.beat !== beat) el.dataset.beat = beat
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read)
    }

    /* ── Opening ── */
    const open = () => {
      if (opened || gone) return
      opened = true
      const seconds = hurry ? SHORT : FILM
      setLift(seconds)
      setClouds('lifting')
      // The town keeps coming up for a moment after the last cloud has left.
      if (ready) city.current?.open(hurry ? SHORT : FILM + 0.5)
      later(() => setClouds('gone'), seconds * 1500)
      try {
        sessionStorage.setItem(SESSION_KEY, '1')
      } catch {
        // Nothing depends on it.
      }
    }
    const skip = () => {
      hurry = true
      if (ready || held) open()
      // Already lifting: let the town catch up with the reader.
      else if (opened) city.current?.open(SHORT)
    }
    const fallBack = () => {
      if (gone) return
      held = true
      setMode('poster')
      open()
    }

    const mount = async () => {
      try {
        const { mountCity } = await import('../city/model/city-view')
        if (gone) return
        city.current = mountCity(
          view,
          WORK_PROJECTS.slice(0, 6),
          {
            hour: hourNow.current,
            shot: 'city',
            reduced: still,
            folded: !opened,
          },
          {
            ready: () => {
              if (gone) return
              ready = true
              setMode('live')
              city.current?.setVisible(inView)
              city.current?.setPaused(pausedNow.current)
              read()
              // The clouds left without us: catch up.
              if (opened) city.current?.open(SHORT)
              // One painted frame first, so the lift starts smoothly.
              later(open, hurry ? 40 : 180)
            },
            lost: () => setMode('poster'),
            spots: setMarks,
            board: ({ x, y, width }) => {
              el.style.setProperty('--board-x', `${x.toFixed(1)}px`)
              el.style.setProperty('--board-y', `${y.toFixed(1)}px`)
              el.style.setProperty('--board-w', `${width.toFixed(1)}px`)
            },
          },
        )
        if (!city.current) fallBack()
      } catch {
        fallBack()
      }
    }

    const saveData = Boolean(
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData,
    )
    // After first paint: the name and the clouds are already on screen.
    later(saveData ? fallBack : () => void mount(), 60)
    later(() => {
      if (!ready) fallBack()
    }, PATIENCE)

    /* A phone turned on its side needs the other layout. */
    let turning = 0
    const onResize = () => {
      onScroll()
      if (portrait() === tall || !city.current) return
      window.clearTimeout(turning)
      turning = window.setTimeout(() => {
        if (gone || portrait() === tall) return
        tall = portrait()
        city.current?.dispose()
        city.current = null
        setSpot(null)
        setMarks(null)
        void mount()
      }, 350)
    }

    const seenBy = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      city.current?.setVisible(inView)
    })
    seenBy.observe(el)
    // The page's paper grain is for paper. Over a moving model it reads as noise.
    const page = document.documentElement.style
    const clean = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) page.setProperty('--grain', '0')
        else page.removeProperty('--grain')
      },
      { rootMargin: '-50% 0px' },
    )
    clean.observe(el)
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    window.addEventListener('wheel', skip, { passive: true, once: true })
    window.addEventListener('touchmove', skip, { passive: true, once: true })
    window.addEventListener('keydown', skip, { once: true })
    window.addEventListener('pointerdown', skip, { once: true })

    return () => {
      gone = true
      cancelAnimationFrame(frame)
      window.clearTimeout(turning)
      timers.forEach((timer) => window.clearTimeout(timer))
      seenBy.disconnect()
      clean.disconnect()
      page.removeProperty('--grain')
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('wheel', skip)
      window.removeEventListener('touchmove', skip)
      window.removeEventListener('keydown', skip)
      window.removeEventListener('pointerdown', skip)
      city.current?.dispose()
      city.current = null
    }
  }, [])

  const togglePause = () => {
    pausedNow.current = !paused
    city.current?.setPaused(!paused)
    setPaused(!paused)
  }

  const pickHour = (next: number) => {
    hourNow.current = next
    city.current?.setHour(next)
    setHour(next)
  }

  return (
    <section
      ref={section}
      id="home"
      className={styles.hero}
      data-beat="city"
      data-mode={mode}
      data-bare={bare}
      aria-labelledby="hero-title"
    >
      <div className={styles.pin}>
        <div className={styles.scene}>
          {mode === 'poster' ? <span className={styles.still} /> : null}
          <div ref={host} className={styles.view} aria-hidden="true" />
          {mode === 'live' ? (
            <Spots marks={marks} spot={spot} onVisit={visit} />
          ) : null}
          {clouds === 'gone' ? null : <Clouds state={clouds} lift={lift} />}

          <div className={styles.sill}>
            <div className={styles.obi}>
              <span className={styles.obiCode} aria-hidden="true">
                <span>{SLEEVE_ZERO.code}</span>
                <span lang="ja">{SLEEVE_ZERO.word}</span>
              </span>
              <div className={styles.title}>
                <h1 id="hero-title" className={styles.name}>
                  Aditya Himawan
                </h1>
                <p className={styles.role}>Design engineer, Jakarta</p>
              </div>
              <a
                href="#work"
                className={styles.work}
                onClick={(event) => {
                  event.preventDefault()
                  goTo('work', reduced)
                }}
              >
                See the work <ArrowUpRight aria-hidden />
              </a>
              <span className={styles.obiFoot}>
                <Pattern name="wave" />
              </span>
            </div>

            {/* In place from the first frame, switched on with the city. */}
            {mode === 'poster' ? null : (
              <div className={styles.keys}>
                <div
                  className={styles.hours}
                  role="group"
                  aria-label="Time of day"
                >
                  {HOURS.map(({ name, Icon }, i) => (
                    <button
                      key={name}
                      type="button"
                      disabled={mode !== 'live'}
                      aria-pressed={(hour ?? 0) === i}
                      onClick={() => pickHour(i)}
                    >
                      <i>
                        <Icon aria-hidden />
                      </i>
                      <span>{name}</span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className={styles.pause}
                  disabled={mode !== 'live'}
                  aria-pressed={paused}
                  aria-label="Pause city"
                  onClick={togglePause}
                >
                  <i>{paused ? <Play aria-hidden /> : <Pause aria-hidden />}</i>
                  <span aria-hidden="true">{paused ? 'Play' : 'Pause'}</span>
                </button>
                <button
                  type="button"
                  className={styles.hide}
                  disabled={mode !== 'live'}
                  aria-pressed={bare}
                  onClick={() => setBare(!bare)}
                >
                  <i>{bare ? <Eye aria-hidden /> : <EyeOff aria-hidden />}</i>
                  <span>{bare ? 'Show' : 'Hide'}</span>
                </button>
                <details
                  className={styles.camera}
                  onKeyDown={(event) => {
                    if (event.key !== 'Escape') return
                    event.currentTarget.open = false
                    event.currentTarget.querySelector('summary')?.focus()
                  }}
                >
                  <summary>
                    <i>
                      <Video aria-hidden />
                    </i>
                    <span>Camera</span>
                  </summary>
                  <div className={styles.menu} role="group" aria-label="Camera">
                    {(
                      [
                        ['Zoom in', Plus, () => city.current?.zoom(1)],
                        ['Zoom out', Minus, () => city.current?.zoom(-1)],
                        ['Tilt up', ChevronUp, () => city.current?.tilt(1)],
                        [
                          'Tilt down',
                          ChevronDown,
                          () => city.current?.tilt(-1),
                        ],
                      ] as const
                    ).map(([name, Icon, press]) => (
                      <button
                        key={name}
                        type="button"
                        disabled={mode !== 'live'}
                        onClick={press}
                      >
                        <Icon aria-hidden />
                        {name}
                      </button>
                    ))}
                  </div>
                </details>
              </div>
            )}
          </div>
        </div>
        <div className={styles.wall}>
          <DeparturesBoard systems={systems} />
        </div>
      </div>
    </section>
  )
}

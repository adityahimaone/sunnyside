'use client'

import Link from 'next/link'
import { Volume2, VolumeX } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react'

import { WORK_PROJECTS } from '@/data/projects'
import type { DesignCase } from '@/features/case-library/cases'

import { codeOf, drawCapsule, isLucky, TONES } from '../mart/catalogue'
import { take as keepIt, useHaul, winGold } from '../night/haul'
import { play, setSound, useSound } from '../night/sound'
import base from '../obi/base.module.css'
import { clamp } from '../obi/maths'
import { Pattern } from '../obi/parts'
import { useFrame } from '../obi/sleeve'
import { useSoundWord } from '../obi/type/sound-word'
import { CasePopup } from './case-popup'
import { CollectionCard } from './collection-card'
import { labelOf, stillOf } from './genres'
import { angleBetween } from './handle'
import { ACROSS } from './model/across'
import type { Arcade as Machines, Places } from './model/arcade'
import type { Rect } from './model/stage'
import { DAWN, STOPS, zoneAt, type Zone } from './model/views'
import { SERIES, seriesOf } from './series'
import { SlipPopup } from './slip-popup'
import styles from './arcade.module.css'

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const WALL = ['ガ', 'チャ', 'ガ', 'チャ']

type Phase = 'idle' | 'busy' | 'ready' | 'taking'
type Open =
  | { kind: 'project'; index: number; from: Rect | null }
  | { kind: 'system'; item: DesignCase; from: Rect | null }

const put = (node: HTMLElement | null, r: Rect) => {
  if (!node) return
  node.style.transform = `translate(${r.x.toFixed(1)}px, ${r.y.toFixed(1)}px)`
  node.style.width = `${r.w.toFixed(1)}px`
  node.style.height = `${r.h.toFixed(1)}px`
}

/**
 * Work: a vending machine with every project, and four gachapon with every
 * design system. Real buttons and links lie over the 3D; without 3D, or with
 * reduced motion, the same ones are a plain shelf.
 */
export function Arcade({ cases }: { cases: readonly DesignCase[] }) {
  const projects = WORK_PROJECTS
  const inside = useMemo(
    () =>
      SERIES.map((series) =>
        cases.filter((item) => seriesOf(item) === series.id),
      ),
    [cases],
  )
  const root = useRef<HTMLDivElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const machines = useRef<Machines | null>(null)
  const cds = useRef<(HTMLAnchorElement | null)[]>([])
  const flap = useRef<HTMLButtonElement>(null)
  const handles = useRef<(HTMLButtonElement | null)[]>([])
  const doors = useRef<(HTMLButtonElement | null)[]>([])
  const listButton = useRef<HTMLButtonElement>(null)
  const screens = useRef(0)

  const [mode, setMode] = useState<'flat' | 'loading' | 'live'>('flat')
  const [zone, setZone] = useState<Zone>('dark')
  const [disc, setDisc] = useState<{ phase: Phase; index: number }>({
    phase: 'idle',
    index: -1,
  })
  const [capsule, setCapsule] = useState<{
    phase: Phase
    unit: number
    quarter: number
    tone: string
  }>({ phase: 'idle', unit: 0, quarter: 0, tone: TONES[0] })
  const [looking, setLooking] = useState(-1)
  const [focus, setFocus] = useState(0)
  const [open, setOpen] = useState<Open | null>(null)
  const [list, setList] = useState(false)
  const [lucky, setLucky] = useState(false)
  const [word, say] = useSoundWord()
  const sound = useSound()
  const haul = useHaul()
  const found = useMemo(
    () =>
      haul.items
        .filter((item) => item.kind === 'system')
        .map((item) => item.id.slice(2)),
    [haul],
  )

  /* ── Build the 3D a little before it is needed ── */
  const heard = useRef<{
    moved: (p: Places) => void
    quarter: (unit: number, n: number) => void
    dropped: (unit: number, tone: string) => void
  }>(null)
  useEffect(() => {
    heard.current = {
      moved: (p) => {
        p.cds.forEach((r, i) => put(cds.current[i], r))
        put(flap.current, p.flap)
        p.handles.forEach((r, i) => put(handles.current[i], r))
        p.doors.forEach((r, i) => put(doors.current[i], r))
      },
      quarter: (unit, n) => {
        play('handle')
        setCapsule((was) => ({
          ...was,
          unit,
          quarter: n,
          phase: n >= 4 ? 'busy' : was.phase,
        }))
      },
      dropped: (unit, tone) => {
        play('thunk')
        say('pop')
        setCapsule({ phase: 'ready', unit, quarter: 4, tone })
      },
    }
  })
  useEffect(() => {
    const area = root.current
    const el = host.current
    if (!area || !el || calm()) return
    let gone = false
    let asked = false
    /** Back to the shelf, with the buttons back in their places on it. */
    const shelve = () => {
      for (const node of [...cds.current, ...handles.current, flap.current])
        node?.removeAttribute('style')
      setMode('flat')
    }
    const build = async () => {
      const { mountArcade } = await import('./model/arcade')
      if (gone) return
      setMode('loading')
      const made = await mountArcade(
        el,
        {
          discs: projects.map(({ slug, title, genre, year }) => ({
            slug,
            title,
            genre,
            year,
          })),
          series: SERIES,
          counts: inside.map((all) => all.length),
          tones: TONES,
        },
        {
          ready: () => setMode('live'),
          lost: shelve,
          moved: (p) => heard.current?.moved(p),
          quarter: (unit, n) => heard.current?.quarter(unit, n),
          dropped: (unit, tone) => heard.current?.dropped(unit, tone),
        },
      )
      if (gone) return made?.dispose()
      if (!made) return shelve()
      machines.current = made
      made.at(screens.current)
    }
    /** A build that fails leaves the shelf, never a half-made section. */
    const start = () =>
      build().catch((error) => {
        console.warn('The machines could not be built', error)
        if (!gone) setMode('flat')
      })
    // A phone holds one set of 3D at a time: out of reach, these are let go,
    // and the shelf is up until they are built again.
    const small = window.matchMedia('(max-width: 760px)').matches
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (asked) return
          asked = true
          if (!small) near.disconnect()
          void start()
        } else if (small && machines.current) {
          machines.current.dispose()
          machines.current = null
          asked = false
          shelve()
        }
      },
      { rootMargin: small ? '150% 0px' : '250% 0px' },
    )
    near.observe(area)
    const seen = new IntersectionObserver(([entry]) =>
      machines.current?.setLive(entry.isIntersecting),
    )
    seen.observe(area)
    return () => {
      gone = true
      near.disconnect()
      seen.disconnect()
      machines.current?.dispose()
      machines.current = null
    }
  }, [projects, inside])

  /* ── The walk ── */
  useFrame((frame) => {
    screens.current = frame.screens
    const next = zoneAt(frame.screens)
    if (next !== zone) setZone(next)
    if (host.current) {
      const k = clamp((frame.screens - DAWN[0]) / (DAWN[1] - DAWN[0]))
      // Never quite gone: a layer the browser drops costs a jolt to bring back.
      host.current.style.opacity = String(Math.max(0.03, k))
      host.current.style.translate = `0 ${((1 - k) ** 2 * 14).toFixed(2)}vh`
    }
    machines.current?.at(frame.screens)
  })
  /** Tabbing to something that is out of view goes there. */
  const visit = (where: keyof typeof STOPS, el: HTMLElement) => {
    if (mode !== 'live' || !el.matches(':focus-visible') || calm()) return
    if (zone === where || disc.phase !== 'idle' || capsule.phase !== 'idle')
      return
    const sleeve = el.closest<HTMLElement>('[data-sleeve]')!
    window.scrollTo({
      top:
        sleeve.getBoundingClientRect().top +
        window.scrollY +
        STOPS[where] * window.innerHeight,
      behavior: 'instant',
    })
  }

  /* ── The vending machine ── */
  const shown = disc.phase === 'idle' ? looking : disc.index
  useEffect(
    () => machines.current?.disc.hover(disc.phase === 'idle' ? looking : -1),
    [looking, disc.phase],
  )
  useEffect(() => {
    const seen = projects[shown]
    machines.current?.disc.display(
      disc.phase === 'ready'
        ? lucky
          ? '7 7 7 7  lucky!'
          : 'push the flap'
        : seen
          ? `${seen.title} ${seen.year}`
          : 'press a button',
    )
  }, [shown, disc.phase, lucky, projects, mode])

  const showProject = useCallback(
    (index: number, from: Rect | null) => {
      const { slug, title, genre } = projects[index]
      setOpen({ kind: 'project', index, from })
      keepIt({
        id: `p:${slug}`,
        kind: 'project',
        title,
        href: `/projects/${slug}`,
        color: labelOf(genre).color,
      })
    },
    [projects],
  )
  /** A place on the canvas, as a place on the screen. */
  const onScreen = (r: Rect): Rect => {
    const b = host.current!.getBoundingClientRect()
    return { ...r, x: r.x + b.left, y: r.y + b.top }
  }

  const takeDisc = async () => {
    if (disc.phase !== 'ready' || !machines.current) return
    setDisc({ ...disc, phase: 'taking' })
    showProject(disc.index, onScreen(await machines.current.disc.take()))
  }
  const press = async (event: MouseEvent, index: number) => {
    // Opening it in a new tab still works: it is a link.
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    if (!machines.current || mode !== 'live' || calm())
      return showProject(index, null)
    // Pressing the one that waits is "just show me"; another one swaps it.
    if (disc.phase === 'ready' && disc.index === index) return takeDisc()
    if (disc.phase === 'busy' || disc.phase === 'taking') return
    if (capsule.phase !== 'idle') return
    const { disc: machine } = machines.current
    machine.clear()
    setLucky(false)
    setDisc({ phase: 'busy', index })
    await machine.drop(index, (what) => {
      say(what === 'land' ? 'drop' : what)
      if (what !== 'press') play(what === 'land' ? 'thunk' : 'coin')
    })
    const won = isLucky()
    if (won) {
      winGold()
      play('chime')
    }
    setLucky(won)
    setDisc({ phase: 'ready', index })
  }
  // The keyboard follows the CD down, once the flap can be pushed.
  useEffect(() => {
    if (
      disc.phase === 'ready' &&
      document.activeElement === cds.current[disc.index]
    )
      flap.current?.focus({ preventScroll: true })
  }, [disc])
  const walk = (event: KeyboardEvent, at: number) => {
    const by = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -ACROSS,
      ArrowDown: ACROSS,
    }[event.key]
    if (!by) return
    event.preventDefault()
    const next = clamp(at + by, 0, projects.length - 1)
    setFocus(next)
    cds.current[next]?.focus({ preventScroll: true })
  }

  /* ── The gachapon ── */
  const drag = useRef<{ at: [number, number]; far: number } | null>(null)
  const dragged = useRef(false)
  const draw = useCallback(
    (unit: number, tone: string, from: Rect | null) => {
      const slug = drawCapsule(
        inside[unit].map((item) => item.slug),
        found,
      )
      const item = inside[unit].find((one) => one.slug === slug)
      if (!item) return
      setOpen({ kind: 'system', item, from })
      keepIt({
        id: `s:${slug}`,
        kind: 'system',
        title: item.name,
        href: item.href,
        color: tone,
      })
    },
    [inside, found],
  )
  const takeCapsule = async () => {
    if (capsule.phase !== 'ready' || !machines.current) return
    setCapsule({ ...capsule, phase: 'taking' })
    const from = await machines.current.capsule.take(() => say('lid'))
    draw(capsule.unit, capsule.tone, onScreen(from))
  }
  const turn = (unit: number) => {
    // The end of a drag also arrives as a click.
    if (dragged.current) {
      dragged.current = false
      return
    }
    if (!machines.current || mode !== 'live' || calm()) {
      setCapsule((was) => ({ ...was, unit }))
      return draw(unit, SERIES[unit].color, null)
    }
    if (capsule.phase === 'ready') return void takeCapsule()
    if (capsule.phase !== 'idle' || disc.phase === 'busy') return
    play('coin')
    machines.current.capsule.crank(unit)
  }
  const grab = (event: PointerEvent<HTMLButtonElement>) => {
    dragged.current = false
    if (capsule.phase !== 'idle' || event.button || mode !== 'live') return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { at: [event.clientX, event.clientY], far: 0 }
  }
  const pull = (event: PointerEvent<HTMLButtonElement>, unit: number) => {
    const now = drag.current
    if (!now) return
    const b = event.currentTarget.getBoundingClientRect()
    const to: [number, number] = [event.clientX, event.clientY]
    const by = angleBetween(
      [b.left + b.width / 2, b.top + b.height / 2],
      now.at,
      to,
    )
    now.at = to
    now.far += Math.abs(by)
    if (now.far > 0.12) dragged.current = true
    if (dragged.current) machines.current?.capsule.turnBy(unit, by)
  }
  const letGo = (unit: number) => {
    if (drag.current && dragged.current) machines.current?.capsule.release(unit)
    drag.current = null
  }
  useEffect(() => {
    if (
      capsule.phase === 'ready' &&
      document.activeElement === handles.current[capsule.unit]
    )
      doors.current[capsule.unit]?.focus({ preventScroll: true })
  }, [capsule])

  /* ── Pop-ups ── */
  const held = open?.from ? open.kind : null
  useEffect(() => {
    if (!held) return
    // The page draws it from here on.
    const timer = window.setTimeout(() => {
      const m = machines.current
      if (held === 'project') m?.disc.hide()
      else m?.capsule.hide()
    }, 300)
    return () => window.clearTimeout(timer)
  }, [held])
  const close = () => {
    const was = open
    setOpen(null)
    if (was?.kind === 'project') {
      machines.current?.disc.clear()
      setDisc({ phase: 'idle', index: disc.index })
    } else {
      machines.current?.capsule.clear()
      setCapsule((now) => ({ ...now, phase: 'idle', quarter: 0 }))
    }
    requestAnimationFrame(() =>
      (was?.kind === 'project'
        ? cds.current[was.index]
        : handles.current[capsule.unit]
      )?.focus({ preventScroll: true }),
    )
  }

  const name = projects[shown]?.title ?? projects[disc.index]?.title ?? ''
  const unit = SERIES[capsule.unit]
  return (
    <div
      ref={root}
      className={styles.arcade}
      data-mode={mode}
      data-zone={zone}
      data-disc={disc.phase}
      data-capsule={capsule.phase}
      data-quarter={capsule.quarter}
    >
      <p className={styles.behind} aria-hidden="true" key={name}>
        {name.split(' ').map((part, i) => (
          <span key={i}>{part}</span>
        ))}
      </p>
      <p className={styles.wall} aria-hidden="true" lang="ja">
        {WALL.map((part, i) => (
          <span key={i} data-on={capsule.quarter > i}>
            {part}
          </span>
        ))}
      </p>
      {word}
      <div ref={host} className={styles.canvas} aria-hidden="true" />

      <div
        className={styles.discs}
        role="group"
        aria-label="HIMA DISC, the vending machine"
      >
        <p className={styles.stand}>HIMA DISC. One CD for every project.</p>
        <ul>
          {projects.map((project, i) => {
            const label = labelOf(project.genre)
            const still = stillOf(project.slug)
            return (
              <li key={project.slug}>
                <Link
                  ref={(node) => {
                    cds.current[i] = node
                  }}
                  href={`/projects/${project.slug}`}
                  prefetch={false}
                  tabIndex={mode !== 'live' || i === focus ? 0 : -1}
                  aria-label={`${codeOf(i)}, ${project.title}, ${project.genre}, ${project.year}`}
                  onPointerEnter={() => setLooking(i)}
                  onPointerLeave={() => setLooking(-1)}
                  onFocus={(event) => {
                    setFocus(i)
                    setLooking(i)
                    visit('discs', event.currentTarget)
                  }}
                  onBlur={() => setLooking(-1)}
                  onKeyDown={(event) => walk(event, i)}
                  onClick={(event) => void press(event, i)}
                >
                  <i style={{ background: label.color }} aria-hidden="true">
                    {codeOf(i)}
                    <b lang="ja">{label.ja}</b>
                  </i>
                  <span>
                    {still ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={still} alt="" loading="lazy" />
                    ) : (
                      <em />
                    )}
                    {project.title}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
        <button
          ref={flap}
          type="button"
          className={styles.out}
          disabled={disc.phase !== 'ready'}
          onClick={() => void takeDisc()}
          aria-label={
            disc.phase === 'ready'
              ? `Push the flap and take ${projects[disc.index].title}`
              : 'The outlet is empty'
          }
        >
          <span>Take it</span>
        </button>
      </div>

      <div
        className={styles.units}
        role="group"
        aria-label="HIMA CAPSULE, four gachapon"
      >
        <p className={styles.stand}>
          HIMA CAPSULE. A random design system from each one.
        </p>
        {SERIES.map((series, i) => {
          const ready = capsule.phase === 'ready' && capsule.unit === i
          return (
            <div
              key={series.id}
              className={styles.unit}
              style={{ '--tone': series.color } as CSSProperties}
            >
              <p aria-hidden="true">
                <b>{series.name}</b> {inside[i].length} systems
              </p>
              <button
                ref={(node) => {
                  handles.current[i] = node
                }}
                type="button"
                className={styles.handle}
                onClick={() => turn(i)}
                onPointerDown={grab}
                onPointerMove={(event) => pull(event, i)}
                onPointerUp={() => letGo(i)}
                onPointerCancel={() => letGo(i)}
                onFocus={(event) => visit('capsules', event.currentTarget)}
                aria-label={`Turn the handle of the ${series.name} gachapon for a random design system, ${inside[i].length} inside`}
              >
                <span>Turn the handle</span>
                <i aria-hidden="true">
                  <Pattern name={series.pattern} />
                </i>
              </button>
              <button
                ref={(node) => {
                  doors.current[i] = node
                }}
                type="button"
                className={styles.out}
                disabled={!ready}
                onClick={() => void takeCapsule()}
                aria-label={
                  ready
                    ? 'Open the door and take the capsule'
                    : `Nothing behind the ${series.name} door`
                }
              >
                <span>Take it</span>
              </button>
            </div>
          )
        })}
      </div>
      <p className="sr-only" role="status">
        {disc.phase === 'ready'
          ? `${projects[disc.index].title} is in the outlet`
          : capsule.phase === 'ready'
            ? 'A capsule is behind the door'
            : ''}
      </p>

      <div className={styles.bar}>
        <button
          type="button"
          className={base.button}
          aria-pressed={sound}
          onClick={() => setSound(!sound)}
        >
          {sound ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
          Sound {sound ? 'on' : 'off'}
        </button>
        <Link className={base.button} href="/projects">
          Browse all projects
        </Link>
        <button
          ref={listButton}
          type="button"
          className={base.button}
          onClick={() => setList(true)}
        >
          All {cases.length} systems
          {found.length ? `, ${found.length} found` : ''}
        </button>
      </div>

      {open?.kind === 'project' ? (
        <CasePopup
          key={open.from ? 'held' : 'shown'}
          projects={projects}
          index={open.index}
          from={open.from}
          onClose={close}
          onStep={(index) => showProject(index, open.from)}
        />
      ) : null}
      {open?.kind === 'system' ? (
        <SlipPopup
          item={open.item}
          series={unit}
          inside={inside[capsule.unit]}
          found={found}
          tone={open.from ? capsule.tone : unit.color}
          left={
            inside[capsule.unit].filter((one) => !found.includes(one.slug))
              .length
          }
          from={open.from}
          onClose={close}
          onList={() => {
            close()
            setList(true)
          }}
        />
      ) : null}
      <CollectionCard
        cases={cases}
        found={found}
        open={list}
        onClose={() => {
          setList(false)
          listButton.current?.focus({ preventScroll: true })
        }}
      />
    </div>
  )
}

/** A shop at night, only hinted at: two tints of the wall it stands against. */
export function Konbini() {
  const el = useRef<SVGSVGElement>(null)
  useFrame(({ screens }) => {
    if (!el.current) return
    const on = clamp((screens - 0.95) / 0.2)
    const close = zoneAt(screens)
    el.current.style.opacity =
      close === 'discs' || close === 'capsules' ? '0' : String(on)
  })
  return (
    <svg
      ref={el}
      className={styles.konbini}
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <path d="M0 0H1600V900H0Z" fill="#364ac8" />
      <path d="M90 250H1510V770H90Z" fill="#4b61e2" />
      <path
        d="M445 250V770M800 250V770M1155 250V770M90 330H1510"
        stroke="#364ac8"
        strokeWidth="12"
      />
      {Array.from({ length: 20 }, (_, i) => (
        <path
          key={i}
          d={`M${i * 80} 120H${i * 80 + 80}V212a40 40 0 0 1 -80 0Z`}
          fill={i % 2 ? '#4b61e2' : '#3145bd'}
        />
      ))}
      <path d="M0 782H1600V900H0Z" fill="#2f42b8" />
      <path d="M0 782H1600V796H0Z" fill="#4b61e2" />
    </svg>
  )
}

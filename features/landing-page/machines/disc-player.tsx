'use client'

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'

import { WORK_PROJECTS } from '@/data/projects'

import { codeOf } from '../mart/catalogue'
import { useSoundWord } from '../obi/type/sound-word'
import { CasePopup } from './case-popup'
import { ACROSS } from './model/across'
import type { DiscMachine, Rect, Shot } from './model/disc-machine'
import styles from './disc-player.module.css'

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * HIMA DISC: the 3D machine, with a real button over every CD and over the
 * flap. Press one, it drops; push the flap and it is yours.
 */
export function DiscPlayer({ shot = 'whole' }: { shot?: Shot }) {
  const projects = WORK_PROJECTS
  const host = useRef<HTMLDivElement>(null)
  const machine = useRef<DiscMachine | null>(null)
  const cells = useRef<(HTMLButtonElement | null)[]>([])
  const flap = useRef<HTMLButtonElement>(null)
  const [mode, setMode] = useState<'loading' | 'live' | 'flat'>('loading')
  const [phase, setPhase] = useState<'idle' | 'dropping' | 'ready' | 'taking'>(
    'idle',
  )
  const [chosen, setChosen] = useState(-1)
  const [looking, setLooking] = useState(-1)
  const [open, setOpen] = useState<{ index: number; from: Rect | null } | null>(
    null,
  )
  const [focus, setFocus] = useState(0)
  const [word, say] = useSoundWord()
  const busy = useRef(false)

  useEffect(() => {
    const el = host.current
    if (!el) return
    let gone = false
    void import('./model/disc-machine').then(({ mountDiscMachine }) => {
      if (gone) return
      const put = (node: HTMLElement | null, r: Rect) => {
        if (!node) return
        node.style.transform = `translate(${r.x}px, ${r.y}px)`
        node.style.width = `${r.w}px`
        node.style.height = `${r.h}px`
      }
      machine.current = mountDiscMachine(
        el,
        projects.map(({ slug, title, genre, year }) => ({
          slug,
          title,
          genre,
          year,
        })),
        {
          ready: () => setMode('live'),
          lost: () => setMode('flat'),
          layout: (cds, slot) => {
            cds.forEach((r, i) => put(cells.current[i], r))
            put(flap.current, slot)
          },
        },
      )
      if (!machine.current) setMode('flat')
    })
    const seen = new IntersectionObserver(([entry]) =>
      machine.current?.setLive(entry.isIntersecting),
    )
    seen.observe(el)
    return () => {
      gone = true
      seen.disconnect()
      machine.current?.dispose()
      machine.current = null
    }
  }, [projects])

  useEffect(() => machine.current?.look(shot), [shot, mode])
  // The view moves under the pointer during a sale, so only the CD that was
  // bought counts until it is over.
  const at = phase === 'idle' ? looking : chosen
  useEffect(
    () => machine.current?.hover(phase === 'idle' ? looking : -1),
    [looking, phase],
  )
  useEffect(() => {
    const seen = projects[at]
    machine.current?.display(
      phase === 'ready'
        ? 'push the flap'
        : seen
          ? `${seen.title} ${seen.year}`
          : 'press a button',
    )
  }, [at, phase, projects, mode])
  const holds = Boolean(open?.from)
  useEffect(() => {
    if (!holds) return
    const timer = window.setTimeout(() => machine.current?.hide(), 300)
    return () => window.clearTimeout(timer)
  }, [holds])

  // The keyboard follows the CD down, once the flap can be pushed.
  useEffect(() => {
    if (phase === 'ready' && document.activeElement === cells.current[chosen])
      flap.current?.focus({ preventScroll: true })
  }, [phase, chosen])

  const show = useCallback((index: number, from: Rect | null) => {
    setOpen({ index, from })
  }, [])

  const press = async (index: number) => {
    // Pressing the one that waits is "just show me"; another one swaps it.
    if (phase === 'ready' && chosen === index) return take()
    if (busy.current) return
    if (!machine.current || calm()) return show(index, null)
    busy.current = true
    machine.current.clear()
    setChosen(index)
    setPhase('dropping')
    await machine.current.drop(index, (what) =>
      say(what === 'land' ? 'drop' : what),
    )
    busy.current = false
    setPhase('ready')
  }
  const take = async () => {
    if (phase !== 'ready' || busy.current || !machine.current) return
    busy.current = true
    setPhase('taking')
    show(chosen, await machine.current.take())
    busy.current = false
  }
  const close = () => {
    const back = open?.index ?? 0
    setOpen(null)
    setPhase('idle')
    machine.current?.clear()
    requestAnimationFrame(() =>
      cells.current[back]?.focus({ preventScroll: true }),
    )
  }

  const walk = (event: KeyboardEvent, at: number) => {
    const by = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -ACROSS,
      ArrowDown: ACROSS,
    }[event.key]
    if (!by) return
    event.preventDefault()
    const next = Math.max(0, Math.min(projects.length - 1, at + by))
    setFocus(next)
    cells.current[next]?.focus()
  }

  const name =
    projects[at]?.title ?? projects[chosen]?.title ?? 'Work that shipped.'
  return (
    <div className={styles.player} data-mode={mode} data-phase={phase}>
      <p className={styles.behind} aria-hidden="true" key={name}>
        {name.split(' ').map((part, i) => (
          <span key={i}>{part}</span>
        ))}
      </p>
      <div ref={host} className={styles.canvas} aria-hidden="true" />
      <ul className={styles.keys} aria-label="CDs in the vending machine">
        {projects.map((project, i) => (
          <li key={project.slug}>
            <button
              ref={(node) => {
                cells.current[i] = node
              }}
              type="button"
              tabIndex={i === focus ? 0 : -1}
              aria-label={`${codeOf(i)}, ${project.title}, ${project.genre}, ${project.year}`}
              onPointerEnter={() => setLooking(i)}
              onPointerLeave={() => setLooking(-1)}
              onFocus={() => {
                setFocus(i)
                setLooking(i)
              }}
              onBlur={() => setLooking(-1)}
              onKeyDown={(event) => walk(event, i)}
              onClick={() => void press(i)}
            >
              <span>{project.title}</span>
            </button>
          </li>
        ))}
      </ul>
      <button
        ref={flap}
        type="button"
        className={styles.flap}
        disabled={phase !== 'ready'}
        onClick={() => void take()}
        aria-label={
          phase === 'ready'
            ? `Push the flap and take ${projects[chosen].title}`
            : 'The outlet is empty'
        }
      >
        <span>Take it</span>
      </button>
      <p className="sr-only" role="status">
        {phase === 'ready' ? `${projects[chosen].title} is in the outlet` : ''}
      </p>
      {word}
      {open ? (
        <CasePopup
          key={open.from ? 'held' : 'shown'}
          projects={projects}
          index={open.index}
          from={open.from}
          onClose={close}
          onStep={(index) => setOpen({ index, from: open.from })}
        />
      ) : null}
    </div>
  )
}

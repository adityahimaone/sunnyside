'use client'

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from 'react'

import type { DesignCase } from '@/features/case-library/cases'

import { drawCapsule, TONES } from '../mart/catalogue'
import { useSoundWord } from '../obi/type/sound-word'
import { angleBetween } from './handle'
import type { CapsuleMachine, CapsuleShot } from './model/capsule-machine'
import type { Rect } from './model/disc-machine'
import { SERIES, seriesOf, type SeriesId } from './series'
import { SlipPopup } from './slip-popup'
import styles from './capsule-player.module.css'

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const WALL = ['ガ', 'チャ', 'ガ', 'チャ']

/**
 * HIMA CAPSULE: one gachapon in 3D. Drag its handle round, click it, or press
 * Enter. A design system you have not had yet drops out.
 */
export function CapsulePlayer({
  cases,
  seriesId,
  found,
  shot = 'whole',
  onFound,
  onList,
}: {
  cases: readonly DesignCase[]
  seriesId: SeriesId
  found: readonly string[]
  shot?: CapsuleShot
  onFound: (slug: string) => void
  onList: () => void
}) {
  const series = SERIES.find((s) => s.id === seriesId)!
  const inside = cases.filter((item) => seriesOf(item) === seriesId)
  const host = useRef<HTMLDivElement>(null)
  const machine = useRef<CapsuleMachine | null>(null)
  const handle = useRef<HTMLButtonElement>(null)
  const door = useRef<HTMLButtonElement>(null)
  const [mode, setMode] = useState<'loading' | 'live' | 'flat'>('loading')
  const [phase, setPhase] = useState<'idle' | 'dropping' | 'ready' | 'taking'>(
    'idle',
  )
  const [quarter, setQuarter] = useState(0)
  const [tone, setTone] = useState<string>(TONES[0])
  const [open, setOpen] = useState<{
    item: DesignCase
    from: Rect | null
  } | null>(null)
  const [word, say] = useSoundWord()
  const drag = useRef<{ at: [number, number]; far: number } | null>(null)
  const dragged = useRef(false)
  const first = useRef({ series, count: inside.length })

  useEffect(() => {
    const el = host.current
    if (!el) return
    let gone = false
    void import('./model/capsule-machine').then(({ mountCapsuleMachine }) => {
      if (gone) return
      const put = (node: HTMLElement | null, r: Rect) => {
        if (!node) return
        node.style.transform = `translate(${r.x}px, ${r.y}px)`
        node.style.width = `${r.w}px`
        node.style.height = `${r.h}px`
      }
      machine.current = mountCapsuleMachine(
        el,
        { ...first.current, tones: TONES },
        {
          ready: () => setMode('live'),
          lost: () => setMode('flat'),
          layout: (a, b) => {
            put(handle.current, a)
            put(door.current, b)
          },
          quarter: (n) => {
            setQuarter(n)
            if (n >= 4) setPhase('dropping')
          },
          dropped: (color) => {
            setTone(color)
            setPhase('ready')
            say('pop')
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
  }, [say])

  useEffect(() => machine.current?.look(shot), [shot, mode])
  const shown = useRef(seriesId)
  useEffect(() => {
    if (shown.current === seriesId) return
    shown.current = seriesId
    machine.current?.show(series, inside.length)
  }, [series, seriesId, inside.length])

  // The keyboard follows the capsule down, once the door can be pushed.
  useEffect(() => {
    if (phase === 'ready' && document.activeElement === handle.current)
      door.current?.focus({ preventScroll: true })
  }, [phase])
  const holds = Boolean(open?.from)
  useEffect(() => {
    if (!holds) return
    const timer = window.setTimeout(() => machine.current?.hide(), 300)
    return () => window.clearTimeout(timer)
  }, [holds])

  const draw = useCallback(
    (from: Rect | null) => {
      const slug = drawCapsule(
        cases.filter((c) => seriesOf(c) === seriesId).map((c) => c.slug),
        found,
      )
      const item = cases.find((c) => c.slug === slug)
      if (!item) return
      setOpen({ item, from })
      onFound(slug)
    },
    [cases, seriesId, found, onFound],
  )

  const take = async () => {
    if (phase !== 'ready' || !machine.current) return
    setPhase('taking')
    draw(await machine.current.take(() => say('lid')))
  }
  const press = () => {
    // The end of a drag also arrives as a click.
    if (dragged.current) {
      dragged.current = false
      return
    }
    if (!machine.current || calm()) return draw(null)
    if (phase === 'ready') return void take()
    if (phase === 'idle') machine.current.crank()
  }
  const close = () => {
    setOpen(null)
    setPhase('idle')
    setQuarter(0)
    machine.current?.clear()
    requestAnimationFrame(() => handle.current?.focus({ preventScroll: true }))
  }

  const grab = (event: PointerEvent<HTMLButtonElement>) => {
    dragged.current = false
    if (phase !== 'idle' || event.button || calm()) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { at: [event.clientX, event.clientY], far: 0 }
  }
  const pull = (event: PointerEvent<HTMLButtonElement>) => {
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
    if (dragged.current) machine.current?.turnBy(by)
  }
  const drop = () => {
    if (drag.current && dragged.current) machine.current?.release()
    drag.current = null
  }

  const left = inside.filter((item) => !found.includes(item.slug)).length
  return (
    <div
      className={styles.player}
      data-mode={mode}
      data-phase={phase}
      data-quarter={quarter}
    >
      <p className={styles.wall} aria-hidden="true" lang="ja">
        {WALL.map((part, i) => (
          <span key={i} data-on={quarter > i}>
            {part}
          </span>
        ))}
      </p>
      <div ref={host} className={styles.canvas} aria-hidden="true" />
      <button
        ref={handle}
        type="button"
        className={styles.handle}
        onClick={press}
        onPointerDown={grab}
        onPointerMove={pull}
        onPointerUp={drop}
        onPointerCancel={drop}
        aria-label={`Turn the handle of the ${series.name} gachapon for a random design system, ${inside.length} inside`}
      >
        <span>Turn the handle</span>
      </button>
      <button
        ref={door}
        type="button"
        className={styles.door}
        disabled={phase !== 'ready'}
        onClick={() => void take()}
        aria-label={
          phase === 'ready'
            ? 'Open the door and take the capsule'
            : 'Nothing behind the door'
        }
      >
        <span>Take it</span>
      </button>
      <p className="sr-only" role="status">
        {phase === 'ready' ? 'A capsule is behind the door' : ''}
      </p>
      {word}
      {open ? (
        <SlipPopup
          item={open.item}
          series={series}
          inside={inside}
          found={found}
          tone={tone}
          left={left}
          from={open.from}
          onClose={close}
          onList={() => {
            close()
            onList()
          }}
        />
      ) : null}
    </div>
  )
}

'use client'

import { useRef, useState, type CSSProperties, type ReactNode } from 'react'

import { useHaul, type HaulItem } from '../night/haul'
import { clamp } from '../obi/maths'
import { Bolt, Burst, Daisy, Heart, Smiley } from '../studio/doodles'
import styles from './stickers.module.css'

/** Always there. Places are shares of the wall, on the letters. */
const USUAL = [
  { id: 'smiley', name: 'Smiley', x: 9, y: 24, tilt: -9, art: <Smiley /> },
  { id: 'daisy', name: 'Daisy', x: 37, y: 76, tilt: 8, art: <Daisy /> },
  {
    id: 'burst',
    name: 'Hi!',
    x: 62,
    y: 20,
    tilt: 10,
    art: <Burst text="hi!" />,
  },
  { id: 'bolt', name: 'Bolt', x: 83, y: 74, tilt: -6, art: <Bolt /> },
  { id: 'heart', name: 'Heart', x: 96, y: 26, tilt: 7, art: <Heart /> },
]
/** Where the ones from the machines go, in the order they were taken. */
const SPOTS = [
  [22, 62, -7],
  [50, 34, 6],
  [73, 60, -5],
  [12, 88, 9],
  [48, 92, -8],
  [90, 96, 5],
  [28, 10, 8],
  [76, 8, -9],
] as const

/** A sticker that can be moved, with the pointer or the arrow keys. */
function Moving({
  x,
  y,
  tilt,
  children,
}: {
  x: number
  y: number
  tilt: number
  children: ReactNode
}) {
  const [at, setAt] = useState({ x, y })
  const [held, setHeld] = useState(false)
  const went = useRef(false)
  const to = (nx: number, ny: number) =>
    setAt({ x: clamp(nx, 0, 100), y: clamp(ny, -160, 130) })
  return (
    <li
      className={styles.sticker}
      style={
        {
          left: `${at.x}%`,
          top: `${at.y}%`,
          '--tilt': `${tilt}deg`,
        } as CSSProperties
      }
      data-held={held}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        const { width, height } =
          event.currentTarget.parentElement!.getBoundingClientRect()
        const [px, py, id] = [event.clientX, event.clientY, event.pointerId]
        went.current = false
        // On the window: a fast hand is off the sticker by the first move, and
        // capturing it here would take the click away from the link inside.
        const end = new AbortController()
        const move = (e: PointerEvent) => {
          if (e.pointerId !== id) return
          const [dx, dy] = [e.clientX - px, e.clientY - py]
          if (!went.current && Math.hypot(dx, dy) < 5) return
          went.current = true
          setHeld(true)
          to(at.x + (dx / width) * 100, at.y + (dy / height) * 100)
        }
        const drop = () => {
          end.abort()
          setHeld(false)
        }
        window.addEventListener('pointermove', move, { signal: end.signal })
        window.addEventListener('pointerup', drop, { signal: end.signal })
        window.addEventListener('pointercancel', drop, { signal: end.signal })
      }}
      onClickCapture={(event) => {
        if (went.current) event.preventDefault()
      }}
      onDragStart={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        const by = {
          ArrowLeft: [-2, 0],
          ArrowRight: [2, 0],
          ArrowUp: [0, -5],
          ArrowDown: [0, 5],
        }[event.key]
        if (!by) return
        event.preventDefault()
        to(at.x + by[0], at.y + by[1])
      }}
    >
      {children}
    </li>
  )
}

const Taken = ({ item }: { item: HaulItem }) => (
  <a
    className={styles.taken}
    data-kind={item.kind}
    href={item.href}
    style={{ '--tone': item.color } as CSSProperties}
    {...(item.href.startsWith('http')
      ? { target: '_blank', rel: 'noopener noreferrer' }
      : {})}
  >
    <svg viewBox="-20 -20 40 40" aria-hidden="true">
      {item.kind === 'project' ? (
        <>
          <circle r="18" fill="#fffaf1" />
          <circle r="16" fill={item.color} />
          <circle r="5.5" fill="#fffaf1" />
          <circle r="2.4" fill="#191a2e" />
        </>
      ) : (
        <>
          <circle r="17" fill="#fffaf1" />
          <path d="M-17 0a17 17 0 0 0 34 0Z" fill={item.color} />
          <path d="M-17 0H17" />
        </>
      )}
      <circle r="17.5" fill="none" />
    </svg>
    <span>{item.title}</span>
  </a>
)

/**
 * The usual stickers, and what was taken from the machines tonight, unless
 * that is on show some other way.
 */
export function Stickers({ taken = true }: { taken?: boolean }) {
  const haul = useHaul()
  const items = taken ? haul.items : []
  const gold = taken && haul.gold
  return (
    <ul className={styles.stickers} aria-label="Stickers, arrow keys move them">
      {USUAL.map(({ id, name, x, y, tilt, art }) => (
        <Moving key={id} x={x} y={y} tilt={tilt}>
          <button
            type="button"
            className={styles.usual}
            aria-label={`${name} sticker`}
          >
            {art}
          </button>
        </Moving>
      ))}
      {items.slice(-SPOTS.length).map((item) => {
        // By its place in the night, so taking another moves nothing.
        const [x, y, tilt] = SPOTS[items.indexOf(item) % SPOTS.length]
        return (
          <Moving key={item.id} x={x} y={y} tilt={tilt}>
            <Taken item={item} />
          </Moving>
        )
      })}
      {gold ? (
        <Moving x={56} y={62} tilt={-10}>
          <button
            type="button"
            className={styles.taken}
            style={{ '--tone': '#ffd23f' } as CSSProperties}
            aria-label="Lucky number sticker, 7777"
          >
            7777
          </button>
        </Moving>
      ) : null}
    </ul>
  )
}

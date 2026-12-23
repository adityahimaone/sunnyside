'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'

import type { DesignCase } from '@/features/case-library/cases'

import base from '../obi/base.module.css'
import { Pattern } from '../obi/parts'
import type { Rect } from './model/disc-machine'
import type { SERIES } from './series'
import styles from './slip-popup.module.css'

const away = (href: string) =>
  href.startsWith('http')
    ? { target: '_blank', rel: 'noopener noreferrer' }
    : {}

/** A small drawn capsule: an outline until it is yours. */
export function Dot({ tone, on = true }: { tone: string; on?: boolean }) {
  return (
    <svg className={styles.dot} viewBox="-12 -12 24 24" aria-hidden="true">
      <circle r="10.5" fill={on ? '#fffaf1' : 'none'} />
      {on ? <path d="M-10.5 0A10.5 10.5 0 0 0 10.5 0Z" fill={tone} /> : null}
      <circle
        r="10.5"
        fill="none"
        stroke="#191a2e"
        strokeWidth="1.8"
        strokeDasharray={on ? undefined : '3 3'}
      />
      <path d="M-10.5 0H10.5" stroke="#191a2e" strokeWidth="1.8" />
    </svg>
  )
}

/**
 * The folded paper every real capsule has inside: three panels. The middle one
 * is on top; the picture and the rest of the series unfold beside it.
 */
export function SlipPopup({
  item,
  series,
  inside,
  found,
  tone,
  left,
  from,
  onClose,
  onList,
}: {
  item: DesignCase
  series: (typeof SERIES)[number]
  /** Everything in this machine. */
  inside: readonly DesignCase[]
  found: readonly string[]
  tone: string
  /** How many of them are still to be found. */
  left: number
  /** Where the 3D slip is on the screen. Without it, it is just open. */
  from: Rect | null
  onClose: () => void
  onList: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [stage, setStage] = useState<'folded' | 'flat' | 'open'>(
    from ? 'folded' : 'open',
  )

  useEffect(() => {
    const el = dialog.current
    if (!el || el.open) return
    el.showModal()
    const wide = el.querySelector<HTMLElement>('[data-middle]')?.offsetWidth
    if (from && wide) el.style.setProperty('--k', String(from.w / wide))
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = 'hidden'
    const timers = from
      ? [
          window.setTimeout(() => setStage('flat'), 60),
          window.setTimeout(() => setStage('open'), 430),
        ]
      : []
    return () => {
      root.style.overflow = before
      timers.forEach((t) => window.clearTimeout(t))
      el.close()
    }
  }, [from])

  return (
    <dialog
      ref={dialog}
      className={styles.popup}
      data-stage={stage}
      aria-labelledby="slip-title"
      data-lenis-prevent
      style={
        {
          '--tone': series.color,
          ...(from && {
            '--fx': `${from.x + from.w / 2}px`,
            '--fy': `${from.y + from.h / 2}px`,
          }),
        } as CSSProperties
      }
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === dialog.current) onClose()
      }}
    >
      <div className={styles.slip}>
        <div className={`${styles.panel} ${styles.middle}`} data-middle>
          <div className={styles.band} aria-hidden="true">
            <b lang="ja">{series.ja}</b>
            <i>
              <Pattern name={series.pattern} />
            </i>
          </div>
          <div className={styles.text}>
            <p className={styles.kicker}>
              <Dot tone={tone} /> Design system {item.number}
            </p>
            <h2
              id="slip-title"
              style={
                {
                  '--n': Math.max(
                    ...item.name.split(/\s/).map((part) => part.length),
                  ),
                } as CSSProperties
              }
            >
              {item.name}
            </h2>
            <p className={styles.tagline}>{item.tagline}</p>
            <p>{item.description}</p>
          </div>
        </div>

        <div className={`${styles.panel} ${styles.picture}`}>
          <img src={item.cover} alt={item.coverAlt} />
          <dl>
            <dt>Made of</dt>
            <dd>{item.material}</dd>
            <dt>Work</dt>
            <dd>{item.role}</dd>
          </dl>
          <ul className={styles.tags} aria-label="Tags">
            {item.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
          <a className={base.button} href={item.href} {...away(item.href)}>
            Open the case ↗
          </a>
        </div>

        <div className={`${styles.panel} ${styles.rest}`}>
          <h3>
            {series.name} series
            <small>
              {left ? `${left} still in the machine` : 'All of them are yours'}
            </small>
          </h3>
          <ul>
            {inside.map((other) => {
              const on = found.includes(other.slug)
              return (
                <li key={other.slug} data-now={other.slug === item.slug}>
                  <a href={other.href} {...away(other.href)}>
                    <Dot tone={series.color} on={on} />
                    <span>{other.name}</span>
                    {on ? <em className="sr-only">found</em> : null}
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      <div className={styles.links}>
        <button type="button" className={base.button} onClick={onClose}>
          {left ? 'Turn again' : 'Back to the machine'}
        </button>
        <button type="button" className={base.button} onClick={onList}>
          See the whole list
        </button>
      </div>
    </dialog>
  )
}

'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties } from 'react'

import type { WorkProject } from '@/data/projects'

import { codeOf, inkOn } from '../mart/catalogue'
import { Obi } from '../obi/parts'
import base from '../obi/base.module.css'
import { labelOf, stillOf } from './genres'
import type { Rect } from './model/disc-machine'
import styles from './case-popup.module.css'

/**
 * The CD in your hand. Its obi slides away, the case swings open, and the
 * project is inside: a booklet on the left, the disc with its tracks on the
 * right. It starts exactly where the 3D one stopped.
 */
export function CasePopup({
  projects,
  index,
  from,
  onClose,
  onStep,
}: {
  projects: readonly WorkProject[]
  index: number
  /** Where the 3D case is on the screen. Without it, the case is just open. */
  from: Rect | null
  onClose: () => void
  onStep: (index: number) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [stage, setStage] = useState<'held' | 'bare' | 'open'>(
    from ? 'held' : 'open',
  )
  const project = projects[index]
  const label = labelOf(project.genre)
  const count = projects.length

  useEffect(() => {
    const el = dialog.current
    if (!el || el.open) return
    el.showModal()
    // Drawn at full size, shown at the size of the 3D one.
    const wide = el.querySelector<HTMLElement>('[data-case]')?.offsetWidth
    if (from && wide) el.style.setProperty('--k', String(from.w / wide))
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = 'hidden'
    const timers = from
      ? [
          window.setTimeout(() => setStage('bare'), 140),
          window.setTimeout(() => setStage('open'), 520),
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
      aria-labelledby="case-title"
      data-lenis-prevent
      style={
        from
          ? ({
              '--fx': `${from.x + from.w / 2}px`,
              '--fy': `${from.y + from.h / 2}px`,
            } as CSSProperties)
          : undefined
      }
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === dialog.current) onClose()
      }}
    >
      <div className={styles.case} data-case>
        <div className={styles.tray}>
          <svg
            key={project.slug}
            className={styles.disc}
            viewBox="-100 -100 200 200"
            aria-hidden="true"
          >
            <circle r="98" fill="#fffaf1" stroke="#191a2e" strokeWidth="2" />
            <circle r="93" fill={label.color} />
            {Array.from({ length: 16 }, (_, i) => (
              <path
                key={i}
                d="M-7 -36L0 -92L7 -36Z"
                fill="#191a2e"
                opacity=".14"
                transform={`rotate(${i * 22.5})`}
              />
            ))}
            <circle r="33" fill="#fffaf1" stroke="#191a2e" strokeWidth="2" />
            <circle r="13" fill="#191a2e" />
          </svg>
          <div className={styles.tracks}>
            <p>Side A · {project.year}</p>
            <ol>
              {project.highlights.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
          </div>
        </div>

        <div className={styles.lid}>
          <div className={styles.cover} aria-hidden="true">
            <span className={styles.wrap}>
              <Obi
                code={codeOf(index)}
                word={label.ja}
                line={String(project.year)}
                pattern={label.pattern}
                color={label.color}
                pulled={stage !== 'held'}
              />
            </span>
            <span className={styles.front}>
              <Art project={project} />
              <b>{project.title}</b>
              <small>{project.genre.toLowerCase()}</small>
            </span>
          </div>
          <div className={styles.booklet}>
            <Art project={project} />
            <p className={styles.kicker}>
              <i style={{ background: label.color, color: inkOn(label.color) }}>
                {codeOf(index)}
              </i>
              {project.genre} · {project.year}
            </p>
            <h2 id="case-title">{project.title}</h2>
            <p>{project.description}</p>
            <dl>
              <dt>Made by</dt>
              <dd>{project.role}</dd>
              <dt>Played on</dt>
              <dd>{project.stack.join(', ')}</dd>
            </dl>
          </div>
        </div>
      </div>

      <div className={styles.links}>
        <Link className={base.button} href={`/projects/${project.slug}`}>
          Read the notes →
        </Link>
        <a
          className={base.button}
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Visit ↗
        </a>
        <button
          type="button"
          className={base.button}
          onClick={() => onStep((index - 1 + count) % count)}
        >
          ‹ {codeOf((index - 1 + count) % count)}
        </button>
        <button
          type="button"
          className={base.button}
          onClick={() => onStep((index + 1) % count)}
        >
          {codeOf((index + 1) % count)} ›
        </button>
        <button type="button" className={base.button} onClick={onClose}>
          Close
        </button>
      </div>
    </dialog>
  )
}

/** The cover, or a drawn sun for work that has no picture. */
function Art({ project }: { project: WorkProject }) {
  const still = stillOf(project.slug)
  if (still)
    return <img className={styles.art} src={project.cover || still} alt="" />
  const { color } = labelOf(project.genre)
  return (
    <svg className={styles.art} viewBox="0 0 160 100" aria-hidden="true">
      <rect width="160" height="100" fill="#1d2258" />
      <g transform="translate(80 98)" fill={color}>
        {Array.from({ length: 17 }, (_, i) => (
          <path
            key={i}
            d="M-5 -50L0 -150L5 -50Z"
            transform={`rotate(${(i - 8) * 11.25})`}
          />
        ))}
        <circle r="44" fill="#ffd23f" />
      </g>
    </svg>
  )
}

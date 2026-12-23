'use client'

import Link from 'next/link'
import { useEffect, useRef, type ReactNode } from 'react'

import type { WorkProject } from '@/data/projects'
import type { DesignCase } from '@/features/case-library/cases'

import { codeOf, packOf, toneOf } from './catalogue'
import { PackArt } from './pack-art'
import styles from './popups.module.css'

/** A native modal: Escape closes it and focus goes back where it was. */
function Popup({
  label,
  onClose,
  children,
}: {
  label: string
  onClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog || dialog.open) return
    dialog.showModal()
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = before
      dialog.close()
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className={styles.popup}
      aria-label={label}
      data-lenis-prevent
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose()
      }}
    >
      <div className={styles.sheet}>
        <button
          type="button"
          className={styles.close}
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>
        {children}
      </div>
    </dialog>
  )
}

/** The back of the pack. */
export function ProjectPopup({
  projects,
  slug,
  onClose,
  onStep,
}: {
  projects: readonly WorkProject[]
  slug: string
  onClose: () => void
  onStep: (slug: string) => void
}) {
  const index = projects.findIndex((p) => p.slug === slug)
  const project = projects[index]
  if (!project) return null
  const step = (by: number) =>
    onStep(projects[(index + by + projects.length) % projects.length].slug)

  return (
    <Popup label={project.title} onClose={onClose}>
      <div className={styles.columns}>
        <div
          className={styles.front}
          onPointerMove={(event) => {
            const box = event.currentTarget.getBoundingClientRect()
            const x = (event.clientX - box.left) / box.width - 0.5
            event.currentTarget.style.setProperty('--turn', `${x * 50}deg`)
          }}
        >
          <span className={styles.held}>
            <PackArt
              pack={packOf(project.genre)}
              tone={toneOf(index)}
              title={project.title}
              cover={project.cover}
            />
          </span>
          {project.cover ? (
            <img
              className={styles.cover}
              src={project.cover}
              alt={`${project.title}, a screen from the project`}
            />
          ) : null}
        </div>
        <div>
          <p className={styles.kicker}>
            {codeOf(index)} · {project.genre} · {project.year}
          </p>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
          <dl>
            <dt>Ingredients</dt>
            <dd>{project.stack.join(', ')}</dd>
            <dt>Made by</dt>
            <dd>{project.role}</dd>
            <dt>Inside</dt>
            <dd>
              <ul>
                {project.highlights.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </dd>
          </dl>
          <div className={styles.links}>
            <Link href={`/projects/${project.slug}`}>Read the notes →</Link>
            <a href={project.url} target="_blank" rel="noopener noreferrer">
              Visit ↗
            </a>
            <button type="button" onClick={() => step(-1)}>
              ‹ {codeOf((index - 1 + projects.length) % projects.length)}
            </button>
            <button type="button" onClick={() => step(1)}>
              {codeOf((index + 1) % projects.length)} ›
            </button>
          </div>
        </div>
      </div>
    </Popup>
  )
}

/** The capsule, opened: a tiny brand sheet, unfolded. */
export function SystemPopup({
  item,
  tone,
  onClose,
}: {
  item: DesignCase
  tone: string
  onClose: () => void
}) {
  return (
    <Popup label={item.name} onClose={onClose}>
      <span
        className={styles.halves}
        style={{ background: tone }}
        aria-hidden
      />
      <div className={styles.columns}>
        <div className={styles.front}>
          <img
            className={styles.sheetCover}
            src={item.cover}
            alt={item.coverAlt}
          />
        </div>
        <div>
          <p className={styles.kicker}>
            Design system {item.number} · {item.status}
          </p>
          <h3>{item.name}</h3>
          <p>
            <b>{item.tagline}</b>
          </p>
          <p>{item.description}</p>
          <p className={styles.tags}>
            {item.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </p>
          <div className={styles.links}>
            <a
              href={item.href}
              {...(item.href.startsWith('http')
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : {})}
            >
              Open the case ↗
            </a>
          </div>
        </div>
      </div>
    </Popup>
  )
}

/** Every name is a link from the start: nobody has to play to see the work. */
export function CollectionPopup({
  cases,
  found,
  onClose,
}: {
  cases: readonly DesignCase[]
  found: readonly string[]
  onClose: () => void
}) {
  return (
    <Popup label="The whole collection" onClose={onClose}>
      <p className={styles.kicker}>
        {found.length} of {cases.length} found
      </p>
      <h3>The whole collection</h3>
      <ul className={styles.stampCard}>
        {cases.map((item, i) => (
          <li key={item.slug} data-found={found.includes(item.slug)}>
            <a
              href={item.href}
              {...(item.href.startsWith('http')
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : {})}
            >
              <span style={{ background: toneOf(i) }} aria-hidden />
              {item.name}
              {found.includes(item.slug) ? <em> · found</em> : null}
            </a>
          </li>
        ))}
      </ul>
    </Popup>
  )
}

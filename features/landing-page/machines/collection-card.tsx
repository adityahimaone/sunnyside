'use client'

import { useEffect, useRef } from 'react'

import type { DesignCase } from '@/features/case-library/cases'

import base from '../obi/base.module.css'
import { Pattern } from '../obi/parts'
import { SERIES, seriesOf } from './series'
import { Dot } from './slip-popup'
import styles from './collection-card.module.css'

/** Every design system as a link from the start, so nobody has to play. The
 * links are in the page even while the card is shut. */
export function CollectionCard({
  cases,
  found,
  open,
  onClose,
}: {
  cases: readonly DesignCase[]
  found: readonly string[]
  open: boolean
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current
    if (!el || !open || el.open) return
    el.showModal()
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = before
      el.close()
    }
  }, [open])
  const had = cases.filter((item) => found.includes(item.slug)).length
  return (
    <dialog
      ref={dialog}
      className={styles.card}
      aria-labelledby="collection-title"
      data-lenis-prevent
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === dialog.current) onClose()
      }}
    >
      <div className={styles.inside}>
        <header>
          <h2 id="collection-title">The whole collection</h2>
          <p>
            {had} of {cases.length} found. Every one is a link.
          </p>
          <button type="button" className={base.button} onClick={onClose}>
            Close
          </button>
        </header>
        <div className={styles.series}>
          {SERIES.map((series) => (
            <section key={series.id} aria-label={`${series.name} series`}>
              <h3 style={{ background: series.color }}>
                <span>{series.name}</span>
                <i aria-hidden="true">
                  <Pattern name={series.pattern} />
                </i>
              </h3>
              <ul>
                {cases
                  .filter((item) => seriesOf(item) === series.id)
                  .map((item) => {
                    const on = found.includes(item.slug)
                    return (
                      <li key={item.slug}>
                        <a
                          href={item.href}
                          {...(item.href.startsWith('http')
                            ? { target: '_blank', rel: 'noopener noreferrer' }
                            : {})}
                        >
                          <Dot tone={series.color} on={on} />
                          {item.name}
                          {on ? <em className="sr-only">found</em> : null}
                        </a>
                      </li>
                    )
                  })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </dialog>
  )
}

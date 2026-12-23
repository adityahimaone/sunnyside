'use client'

import { useEffect, useRef, useState } from 'react'

import base from '../obi/base.module.css'
import { Obi, Sheet } from '../obi/parts'
import {
  STUDY_SWATCHES,
  StudyPrint,
  type StudyAccent,
} from '../studio/showcase-prints'
import { SHOWCASE_STUDIES } from '../studio/studio-data'
import styles from './names.module.css'

const PAPER = ['#ffd23f', '#ffb6e1', '#a9c8ff', '#b7e4c7']
const PATTERN = ['ray', 'ring', 'check', 'wave'] as const

/** One study, on a sheet with its obi: the print to play with, and the notes. */
export function StudySheet({
  index,
  reduced,
  onStep,
  onClose,
}: {
  index: number
  reduced: boolean
  onStep: (index: number) => void
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [swatch, setSwatch] = useState<StudyAccent | null>(null)
  const study = SHOWCASE_STUDIES[index]
  const count = SHOWCASE_STUDIES.length
  const step = (by: number) => {
    setSwatch(null)
    onStep((index + by + count) % count)
  }

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (!el.open) el.showModal()
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = before
      el.close()
    }
  }, [])

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="study-title"
      data-lenis-prevent
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === dialog.current) onClose()
      }}
    >
      <div className={styles.sheet}>
        <Sheet
          tape
          tilt={0}
          obi={
            <Obi
              code={`A-02.${index + 1}`}
              word="試作"
              line={study.year}
              pattern={PATTERN[index % PATTERN.length]}
              color={PAPER[index % PAPER.length]}
            />
          }
        >
          <div className={styles.study}>
            <div className={styles.print}>
              <StudyPrint
                key={study.id}
                id={study.id}
                interactive
                reduced={reduced}
                accent={swatch}
              />
            </div>
            <div className={styles.notes}>
              <p className={styles.kicker}>{study.tags.join(' · ')}</p>
              <h2 id="study-title">{study.title}</h2>
              <p>{study.blurb}</p>
              <dl>
                <dt>Made with</dt>
                <dd>{study.madeWith}</dd>
                <dt>The bit I like</dt>
                <dd>{study.favourite}</dd>
              </dl>
              <div
                className={styles.swatches}
                role="group"
                aria-label="Try another colour on the print"
              >
                {STUDY_SWATCHES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    style={{ background: item.color }}
                    aria-pressed={swatch === item.id}
                    aria-label={item.label}
                    onClick={() =>
                      setSwatch((was) => (was === item.id ? null : item.id))
                    }
                  />
                ))}
              </div>
            </div>
          </div>
        </Sheet>
        <div className={styles.steps}>
          <button
            type="button"
            className={base.button}
            onClick={() => step(-1)}
          >
            ‹ {SHOWCASE_STUDIES[(index - 1 + count) % count].title}
          </button>
          <button type="button" className={base.button} onClick={() => step(1)}>
            {SHOWCASE_STUDIES[(index + 1) % count].title} ›
          </button>
          <button type="button" className={base.button} onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </dialog>
  )
}

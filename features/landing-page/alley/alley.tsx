'use client'

import { useReducedMotion } from 'motion/react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from 'react'

import { useProgress } from '../night/use-progress'
import {
  STUDY_SWATCHES,
  StudyPrint,
  type StudyAccent,
} from '../studio/showcase-prints'
import { SHOWCASE_STUDIES } from '../studio/studio-data'
import dialogStyles from '../studio/studio.module.css'
import styles from './alley.module.css'

/** What hangs outside each shop. */
const SHOPS: Record<string, { sign: string; kind: string; cloth: string }> = {
  'sun-club': { sign: '日', kind: 'Members’ bar', cloth: '#ff6a2b' },
  'peel-here': { sign: '貼', kind: 'Sticker shop', cloth: '#3d53d6' },
  'type-tray': { sign: '字', kind: 'Type foundry', cloth: '#2b9e7c' },
  'spring-study': { sign: '跳', kind: 'Spring workshop', cloth: '#e0559f' },
}

/**
 * 20:30 — Show & tell. A narrow lane of four small shops. The sun has hung
 * itself up as the lantern, and each curtain parts as its light arrives.
 */
export function Alley() {
  const reduced = useReducedMotion() ?? false
  const section = useRef<HTMLElement>(null)
  const lane = useRef<HTMLDivElement>(null)
  const lantern = useRef<HTMLSpanElement>(null)
  const [reached, setReached] = useState(0)
  const [visited, setVisited] = useState<number | null>(null)
  const [open, setOpen] = useState<number | null>(null)
  const [swatch, setSwatch] = useState<StudyAccent | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  useProgress(
    section,
    (p) => {
      const next = Math.min(4, Math.max(0, Math.floor((p - 0.04) / 0.17) + 1))
      setReached(next)
      // Only the lane needs the number, and only where it slides.
      lane.current?.querySelector('ul')?.style.setProperty('--p', String(p))
    },
    1,
    false,
  )
  const at = visited ?? Math.max(0, reached - 1)

  /* On a phone the lane is walked by scrolling: a tabbed-to shop is walked to. */
  const walkTo = (index: number) => {
    const el = section.current
    const list = lane.current?.querySelector('ul')
    if (!el || !list || list.scrollWidth <= window.innerWidth) return
    window.scrollTo({
      top:
        el.getBoundingClientRect().top +
        window.scrollY +
        (index / (SHOWCASE_STUDIES.length - 1)) *
          (el.offsetHeight - window.innerHeight),
      behavior: 'instant',
    })
  }

  /* The lantern hangs over whichever shop is being looked at. */
  useEffect(() => {
    const light = lantern.current
    const card = lane.current?.querySelectorAll<HTMLElement>('[data-shop]')[at]
    if (!light || !card) return
    // On a phone the lane slides under the lantern, which stays in the middle.
    const sliding = card.parentElement!.scrollWidth > window.innerWidth
    light.style.left = sliding
      ? '50%'
      : `${card.offsetLeft + card.offsetWidth / 2}px`
    window.dispatchEvent(new Event('sunny:wake'))
  }, [at, reached])

  const lean = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || !lantern.current || !lane.current)
      return
    const x = event.clientX - lane.current.getBoundingClientRect().left
    lantern.current.style.left = `${x}px`
  }

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (open !== null && !el.open) el.showModal()
    if (open === null && el.open) el.close()
    const root = document.documentElement
    if (open === null) return
    const before = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = before
    }
  }, [open])

  const show = (index: number | null) => {
    setOpen(index)
    setSwatch(null)
  }
  const step = (by: number) =>
    open !== null &&
    show((open + by + SHOWCASE_STUDIES.length) % SHOWCASE_STUDIES.length)
  const study = open === null ? null : SHOWCASE_STUDIES[open]

  return (
    <section
      ref={section}
      id="showcase"
      className={styles.alley}
      aria-labelledby="showcase-title"
      data-sun-stage
    >
      <div className={styles.pin}>
        <header className={styles.head}>
          <p>20:30 · 横丁 lantern alley</p>
          <h2 id="showcase-title">Small studies, made after hours.</h2>
          <p className={styles.intro}>
            Posters, sticker sheets, and small motion experiments built in CSS
            and SVG. A few turned into real product ideas; the rest were fun to
            figure out.
          </p>
        </header>

        <div
          ref={lane}
          className={styles.lane}
          onPointerMove={lean}
          onPointerLeave={() => setVisited(null)}
        >
          <span ref={lantern} className={styles.lantern} data-sun="lantern" />
          <ul>
            {SHOWCASE_STUDIES.map((item, i) => {
              const shop = SHOPS[item.id]
              const lit = i < reached || visited === i
              return (
                <li
                  key={item.id}
                  className={styles.shop}
                  data-shop
                  data-lit={lit}
                  data-here={at === i}
                  style={{ '--cloth': shop.cloth } as CSSProperties}
                  onPointerEnter={() => setVisited(i)}
                >
                  <div className={styles.eaves} aria-hidden>
                    <span>{shop.kind}</span>
                  </div>
                  <div className={styles.window}>
                    <div className={styles.print} aria-hidden>
                      <StudyPrint
                        id={item.id}
                        reduced={reduced}
                        hoverPulse={visited === i ? 1 : 0}
                      />
                    </div>
                    <div className={styles.noren} aria-hidden>
                      {[0, 1, 2].map((strip) => (
                        <span key={strip}>{strip === 1 ? shop.sign : ''}</span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onFocus={(event) => {
                        setVisited(i)
                        if (event.target.matches(':focus-visible')) walkTo(i)
                      }}
                      onClick={() => show(i)}
                      aria-label={`Open ${item.title}, ${item.year}. ${item.tags.join(', ')}.`}
                    />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.tags.join(' · ')}</p>
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      <dialog
        ref={dialog}
        className={dialogStyles.dialog}
        aria-labelledby="study-title"
        data-lenis-prevent
        onClose={() => show(null)}
        onClick={(event) => {
          if (event.target === dialog.current) show(null)
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') step(-1)
          if (event.key === 'ArrowRight') step(1)
        }}
      >
        {study ? (
          <div className={dialogStyles.dialogPanel}>
            <button
              type="button"
              className={dialogStyles.dialogClose}
              onClick={() => show(null)}
              aria-label="Close study"
            >
              <X size={18} />
            </button>
            <div className={dialogStyles.dialogGrid}>
              <div className={dialogStyles.dialogPrint}>
                <StudyPrint
                  key={study.id}
                  id={study.id}
                  interactive
                  reduced={reduced}
                  accent={swatch}
                />
              </div>
              <div className={dialogStyles.dialogNotes}>
                <p className={dialogStyles.dialogKicker}>
                  {study.year} · {study.tags.join(' / ')}
                </p>
                <h3 id="study-title" className={dialogStyles.dialogTitle}>
                  {study.title}
                </h3>
                <p className={dialogStyles.dialogBody}>{study.blurb}</p>
                <p className={dialogStyles.dialogNote}>
                  <b>Made with</b>
                  {study.madeWith}
                </p>
                <p className={dialogStyles.dialogNote}>
                  <b>The bit I like</b>
                  {study.favourite}
                </p>
                <div
                  className={dialogStyles.dialogSwatches}
                  role="group"
                  aria-label="Try palette on print"
                >
                  {STUDY_SWATCHES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={dialogStyles.dialogSwatchBtn}
                      style={{ background: item.color }}
                      data-active={swatch === item.id ? 'true' : 'false'}
                      aria-pressed={swatch === item.id}
                      aria-label={`Preview ${item.label} palette`}
                      onClick={() =>
                        setSwatch((v) => (v === item.id ? null : item.id))
                      }
                    />
                  ))}
                </div>
                <div className={dialogStyles.dialogNav}>
                  <span className={dialogStyles.dialogNavCount}>
                    {String((open ?? 0) + 1).padStart(2, '0')} /{' '}
                    {String(SHOWCASE_STUDIES.length).padStart(2, '0')}
                  </span>
                  <div className={dialogStyles.dialogNavBtns}>
                    <button
                      type="button"
                      className={dialogStyles.dialogNavBtn}
                      onClick={() => step(-1)}
                      aria-label="Previous study"
                    >
                      <ArrowLeft size={15} />
                    </button>
                    <button
                      type="button"
                      className={dialogStyles.dialogNavBtn}
                      onClick={() => step(1)}
                      aria-label="Next study"
                    >
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </dialog>
    </section>
  )
}

'use client'

import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { useRef, type FocusEvent } from 'react'

import { StickerPit } from '../studio/gravity/sticker-pit'
import { ScriptWord } from '../studio/script-word'
import { ABOUT_FACTS, JOBS, PRINCIPLES } from '../studio/studio-data'
import { useProgress } from '../night/use-progress'
import { Scenery } from './scenery'
import styles from './carriage.module.css'

const LINE = [
  'Design engineering',
  'Motion',
  'Typography',
  'TypeScript',
  'Systems',
  'Interfaces',
]

const Window = ({ at, fuji }: { at: number; fuji?: boolean }) => (
  <div className={styles.window} data-fuji={fuji}>
    <Scenery at={at} fuji={fuji} />
    <span className={styles.strap} />
    <span className={styles.strap} />
    <span className={styles.seat} />
  </div>
)

/**
 * 18:10 — About. The sun rides home past the person who built all this.
 * Scrolling moves along the carriage; on a narrow screen it moves down it.
 */
export function Carriage() {
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  useProgress(section, undefined, 0)

  /* A tabbed-to link further down the carriage brings the carriage to it. */
  const reveal = (event: FocusEvent) => {
    const el = section.current
    const rail = track.current
    if (!el || !rail || !event.target.matches(':focus-visible')) return
    const run = rail.scrollWidth - window.innerWidth
    if (run <= 0 || getComputedStyle(rail).flexDirection !== 'row') return
    const box = event.target.getBoundingClientRect()
    if (box.left >= 0 && box.right <= window.innerWidth) return
    const along = box.left - rail.getBoundingClientRect().left
    const p = Math.min(1, Math.max(0, (along - window.innerWidth / 2) / run))
    window.scrollTo({
      top:
        el.getBoundingClientRect().top +
        window.scrollY +
        p * (el.offsetHeight - window.innerHeight),
      behavior: 'instant',
    })
  }

  const [home, ...others] = [ABOUT_FACTS[2], ABOUT_FACTS[1], ABOUT_FACTS[3]]

  return (
    <section
      ref={section}
      id="about"
      className={styles.about}
      aria-labelledby="about-title"
      data-sun-stage
    >
      <div className={styles.pin}>
        <div className={styles.led} aria-hidden="true">
          <b>18:10</b>
          <p>
            {[...LINE, ...LINE].map((word, i) => (
              <span key={i}>{word} ☀</span>
            ))}
          </p>
        </div>
        <span className={styles.sunSeat} data-sun="face" />

        <div ref={track} className={styles.track} onFocus={reveal}>
          <div className={`${styles.bay} ${styles.poster}`}>
            <ScriptWord text="hello!" className={styles.script} label="Hello" />
            <h2 id="about-title">
              I make the interface <em>and the thing behind it.</em>
            </h2>
            <p>
              4+ years shipping product work professionally, and six years
              building with React and TypeScript. I like figuring out UI details
              in the browser and keeping code easy to pick up.
            </p>
          </div>

          <Window at={0} />

          <div className={`${styles.bay} ${styles.poster}`}>
            <p>
              I&apos;m Aditya Himawan, a design engineer based in Jakarta. Over
              the past several years I&apos;ve built product interfaces for
              teams in manufacturing, developer tools, and finance, mostly where
              a design has to hold up against messy data, real browsers, and
              tight deadlines.
            </p>
            <p>
              I prototype directly in code, shape the component API and state
              behind the UI, and hand off working pull requests instead of
              static specs.
            </p>
            <p className={styles.pull}>
              Small UI details change how the whole product feels.
            </p>
          </div>

          <Window at={1} fuji />

          <figure className={`${styles.bay} ${styles.rider}`}>
            <Image
              src="/memoji-1.webp"
              alt="Aditya's memoji, half hidden behind a laptop"
              width={420}
              height={420}
              sizes="(min-width: 900px) 22rem, 70vw"
            />
            <figcaption>
              <b>that&apos;s me</b>, probably debugging · JKT
            </figcaption>
          </figure>

          <ul className={`${styles.bay} ${styles.ads}`} aria-label="How I work">
            {PRINCIPLES.map((principle) => (
              <li key={principle.number}>
                <span aria-hidden>{principle.number}</span>
                <h3>{principle.title}</h3>
                <p>{principle.line}</p>
              </li>
            ))}
          </ul>

          <div className={`${styles.bay} ${styles.route}`}>
            <p className={styles.kicker}>路線図 · the day job, stop by stop</p>
            <svg viewBox="0 0 560 190" aria-hidden="true">
              <path d="M40 80H520" className={styles.main} />
              <path
                d="M150 80 C200 80 200 160 250 160 H300 C350 160 350 80 400 80"
                className={styles.branch}
              />
              <circle cx="90" cy="80" r="12" />
              <circle cx="275" cy="160" r="12" />
              <circle cx="460" cy="80" r="17" className={styles.here} />
              <text x="90" y="50">
                Jakarta · 2022
              </text>
              <text x="275" y="140">
                Kyoto · 2024
              </text>
              <text x="460" y="50">
                now
              </text>
            </svg>
            <ol>
              {[...JOBS].reverse().map((job) => (
                <li key={job.company} data-now={job.period.includes('now')}>
                  <b>{job.company}</b>
                  <span>{job.role}</span>
                  <span>
                    {job.period} · {job.place}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <Window at={2} />

          <div className={`${styles.bay} ${styles.rack}`}>
            <p className={styles.kicker}>
              網棚 · luggage rack: give it a shake
            </p>
            <StickerPit />
          </div>

          <dl className={`${styles.bay} ${styles.phone}`}>
            {[home, ...others].map((fact) => (
              <div key={fact.key}>
                <dt>{fact.key}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
            <div>
              <dt>On the phone</dt>
              <dd>
                <a
                  href="https://letterboxd.com/adityahimaone/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Now watching: Letterboxd <ArrowUpRight aria-hidden />
                </a>
                <a
                  href="https://open.spotify.com/user/212nmrqpklzmvpntgorzpavgq?si=EDxcJxPWTy63-7YI-tffuQ&utm_source=copy_link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  On repeat: Spotify <ArrowUpRight aria-hidden />
                </a>
              </dd>
            </div>
          </dl>

          <div className={`${styles.bay} ${styles.exit}`}>
            <p>
              次は <b>横丁</b>
              <span>Next: Lantern Alley · 20:30</span>
              <span aria-hidden>Latest release: Switchyard</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

'use client'

import { useRef } from 'react'

import base from '../obi/base.module.css'
import { between, mix } from '../obi/maths'
import { Pattern } from '../obi/parts'
import { Beat, Sleeve, useFrame } from '../obi/sleeve'
import { SunPath } from '../obi/sun-path'
import { SLEEVES } from '../obi/theme'
import { Opener } from '../obi/type/opener'
import { NextDay } from '../post/next-day'
import { ScriptWord } from '../studio/script-word'
import { CHAPTERS, CONTACT, SOCIALS } from '../studio/studio-data'
import { Out } from './out'
import { Stickers } from './stickers'
import styles from './back-cover.module.css'

/** The record comes half out of its sleeve, and its label is the sun. */
function Record() {
  const disc = useRef<SVGSVGElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const sun = useRef<HTMLElement>(null)
  useFrame(({ screens }) => {
    if (!disc.current || !label.current || !sun.current) return
    const k = between(screens, 0.62, 1.2)
    const x = `${mix(4, 76, k)}%`
    disc.current.style.translate = `${x} 0`
    disc.current.style.rotate = `${k * 150}deg`
    label.current.style.translate = `${x} 0`
    sun.current.toggleAttribute('data-sun-lead', k > 0.45)
    window.dispatchEvent(new Event('sunny:wake'))
  })
  return (
    <div className={styles.record} aria-hidden="true">
      <svg ref={disc} className={styles.disc} viewBox="-100 -100 200 200">
        <circle r="98" fill="#191a2e" />
        <g fill="none" stroke="#3a3c5e" strokeWidth=".9">
          {[90, 84, 79, 73, 66, 60, 55, 49].map((r) => (
            <circle key={r} r={r} />
          ))}
        </g>
        <path
          d="M0 0L-34 -91A98 98 0 0 1 -8 -97.6ZM0 0L34 91A98 98 0 0 1 8 97.6Z"
          fill="#fffaf1"
          opacity=".13"
        />
        <circle r="37" fill="#ffb6e1" stroke="#191a2e" strokeWidth="1.6" />
      </svg>
      <span ref={label} className={styles.label}>
        <i ref={sun} data-sun="rise" />
      </span>
      <div className={styles.jacket}>
        <span>
          <Pattern name="wave" />
        </span>
        <b>himaone</b>
        <em>Side A</em>
      </div>
    </div>
  )
}

/**
 * The last sleeve, turned over: the tracks, the record, a signature, and what
 * the visitor took tonight, stuck on.
 */
export function BackCover() {
  const theme = SLEEVES.back
  return (
    <Sleeve id="outro" theme={theme} run={1.35} last>
      <Opener theme={theme} />
      <SunPath
        stops={[
          { at: 0, x: 0.8, y: 1.15, size: 120, form: 'rise' },
          {
            at: 1,
            x: 0.8,
            y: 0.5,
            tall: [0.7, 0.62],
            size: 150,
            form: 'rise',
          },
        ]}
      />
      <Beat from={0} to={0.3} stay className={styles.back}>
        <div className={styles.top}>
          <div>
            <h2 id="outro-title">Side A</h2>
            <ol className={styles.tracks}>
              {CHAPTERS.filter((c) => c.id !== 'home').map((chapter, i) => (
                <li key={chapter.id}>
                  <a href={`#${chapter.id}`}>
                    <b aria-hidden="true">{i + 1}</b>
                    <span>{chapter.label}</span>
                    <i aria-hidden="true" />
                    <time>{chapter.time}</time>
                  </a>
                </li>
              ))}
            </ol>
          </div>
          <Record />
        </div>
        <div className={styles.wall}>
          <ScriptWord text="himaone" className={styles.mark} label="himaone" />
          <Stickers />
        </div>
        <footer className={styles.credits}>
          <p>
            <span>Designed and built by Aditya Himawan</span>
            <span>
              {CONTACT.location}, {CONTACT.timezone}
            </span>
            <a href={CONTACT.href}>{CONTACT.email}</a>
            {SOCIALS.map((social) => (
              <Out key={social.label} href={social.href}>
                {social.label}
              </Out>
            ))}
          </p>
          <NextDay className={base.button} label="Play side A again" />
        </footer>
      </Beat>
    </Sleeve>
  )
}

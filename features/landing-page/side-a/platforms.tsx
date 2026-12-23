'use client'

import { useRef } from 'react'

import { clamp, mix } from '../obi/maths'
import { useBeat } from '../obi/sleeve'
import { JOBS } from '../studio/studio-data'
import styles from './side-a.module.css'

const LINE = [...JOBS].reverse()
/** The short name for a sign; the full one is in the line below it. */
const short = (company: string) =>
  company.replace(/^PT (\w+).*/, '$1').replace(/ Group.*/, '')

/**
 * The window, for now a plain block. The platform signs are real: the stop in
 * the middle, the one before and the one after, as at a Japanese station.
 */
export function Platforms() {
  const row = useRef<HTMLOListElement>(null)
  useBeat((t) => {
    const el = row.current
    if (!el) return
    const last = el.lastElementChild as HTMLElement
    const end = last.offsetLeft + last.offsetWidth / 2
    const start = -el.parentElement!.clientWidth * 0.1
    const middle = el.parentElement!.clientWidth / 2
    // Comes in to the last stop and brakes: you are here.
    const k = 1 - (1 - clamp((t - 0.02) / 0.74)) ** 2
    el.style.translate = `${middle - mix(start, end, k)}px 0`
  })
  return (
    <div className={styles.window}>
      <h3 className="sr-only">Where I&apos;ve worked</h3>
      <ol ref={row}>
        {LINE.map((job, i) => (
          <li key={job.company}>
            <b>{short(job.company)}</b>
            <span>{job.role}</span>
            <span>
              {job.period} · {job.place}
            </span>
            <i aria-hidden="true">
              <em>{LINE[i - 1] ? `← ${short(LINE[i - 1].company)}` : ''}</em>
              <em>
                {LINE[i + 1]
                  ? `${short(LINE[i + 1].company)} →`
                  : 'you are here'}
              </em>
            </i>
          </li>
        ))}
      </ol>
    </div>
  )
}

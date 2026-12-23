'use client'

import { useRef } from 'react'

import { between, clamp, mix } from '../obi/maths'
import { useBeat } from '../obi/sleeve'
import { JOBS } from '../studio/studio-data'
import { Far, Near } from './view'
import styles from './side-a.module.css'

const LINE = [...JOBS].reverse()
/** The short name for a sign; the full one is in the line below it. */
const short = (company: string) =>
  company.replace(/^PT (\w+).*/, '$1').replace(/ Group.*/, '')

/** The sticker it starts as, in pixels. */
const STICKER = 168

/**
 * A train window opens out of a sticker, and the evening goes past. The
 * platform signs are as at a Japanese station: the stop in the middle, the
 * one before and the one after.
 */
export function Platforms() {
  const room = useRef<HTMLDivElement>(null)
  const pane = useRef<HTMLDivElement>(null)
  const far = useRef<HTMLDivElement>(null)
  const near = useRef<HTMLDivElement>(null)
  const row = useRef<HTMLOListElement>(null)
  useBeat((t) => {
    const el = row.current
    if (!el || !room.current || !pane.current || !far.current || !near.current)
      return
    const { clientWidth: wide, clientHeight: high } = room.current
    const open = between(t, 0.02, 0.24)
    pane.current.style.width = `${mix(STICKER, wide, open)}px`
    pane.current.style.height = `${mix(STICKER, high, open)}px`
    pane.current.style.borderRadius = `${mix(STICKER / 2, 46, open)}px`
    pane.current.style.rotate = `${mix(-9, 0, open)}deg`
    // Comes in to the last stop and brakes: you are here.
    const k = 1 - (1 - clamp((t - 0.1) / 0.62)) ** 2
    // Fuji ends up a little left of the middle, whatever the window's width.
    const fuji = wide * 0.47 - far.current.offsetWidth * 0.4875
    far.current.style.translate = `${mix(Math.min(0, fuji + 420), fuji, k)}px 0`
    near.current.style.translate = `${mix(-2, -52, k)}% 0`
    const last = el.lastElementChild as HTMLElement
    const end = last.offsetLeft + last.offsetWidth / 2
    el.style.translate = `${wide / 2 - mix(-wide * 0.45, end, k)}px 0`
  })
  return (
    <div ref={room} className={styles.window}>
      <h3 className="sr-only">Where I&apos;ve worked</h3>
      <div ref={pane} className={styles.pane}>
        <div className={styles.outside}>
          <div ref={far} className={styles.far}>
            <Far />
          </div>
          <div ref={near} className={styles.near}>
            <Near />
          </div>
          <span className={styles.edge} />
          <ol ref={row}>
            {LINE.map((job, i) => (
              <li key={job.company}>
                <b>{short(job.company)}</b>
                <span>{job.role}</span>
                <span>
                  {job.period} · {job.place}
                </span>
                <i aria-hidden="true">
                  <em>
                    {LINE[i - 1] ? `← ${short(LINE[i - 1].company)}` : ''}
                  </em>
                  <em>
                    {LINE[i + 1]
                      ? `${short(LINE[i + 1].company)} →`
                      : 'you are here'}
                  </em>
                </i>
              </li>
            ))}
          </ol>
          <span className={styles.shine} />
        </div>
      </div>
    </div>
  )
}

'use client'

import { useReducedMotion } from 'motion/react'
import { useRef, useState } from 'react'

import { between, clamp } from '../obi/maths'
import { useBeat } from '../obi/sleeve'
import { StudyPrint } from '../studio/showcase-prints'
import { SHOWCASE_STUDIES } from '../studio/studio-data'
import styles from './side-a.module.css'

/** Four giant names and one print, seen through the sun's circle of light. */
export function Names() {
  const reduced = useReducedMotion() ?? false
  const light = useRef<HTMLDivElement>(null)
  const [now, setNow] = useState(0)
  const count = SHOWCASE_STUDIES.length
  useBeat((t) => {
    const along = clamp((t - 0.04) / 0.92) * count
    const index = Math.min(count - 1, Math.floor(along))
    const part = index === count - 1 && along >= count ? 1 : along - index
    // Open for most of its turn, shut to a point on either side.
    const open = Math.min(
      between(part, 0, 0.22),
      index === count - 1 ? 1 : 1 - between(part, 0.84, 1),
    )
    if (light.current)
      light.current.style.clipPath = `circle(${2 + open * 73}% at 50% 50%)`
    setNow(index)
  })
  return (
    <div className={styles.names}>
      <ul>
        {SHOWCASE_STUDIES.map((study, i) => (
          <li key={study.id} data-now={i === now}>
            <h3>{study.title}</h3>
            <p>{study.tags.join(' · ')}</p>
          </li>
        ))}
      </ul>
      <div ref={light} className={styles.light} aria-hidden="true">
        <StudyPrint
          key={SHOWCASE_STUDIES[now].id}
          id={SHOWCASE_STUDIES[now].id}
          reduced={reduced}
        />
      </div>
    </div>
  )
}

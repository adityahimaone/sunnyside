'use client'

import { useEffect, useRef, useState } from 'react'

import type { City, CityShot } from './city-view'
import styles from './look-test.module.css'

const SHOTS: readonly { id: CityShot; name: string }[] = [
  { id: 'city', name: 'Whole city' },
  { id: 'wall', name: 'Station wall' },
]

/** The whole of Hinata on its own page, to approve before it joins the hero. */
export function CityReview({
  projects,
}: {
  projects: readonly { title: string; genre: string }[]
}) {
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<City | null>(null)
  const view = useRef({ hour: 0, shot: 'city' as CityShot })
  const [state, setState] = useState<'loading' | 'live' | 'failed'>('loading')
  const [hour, setHour] = useState(0)
  const [shot, setShot] = useState<CityShot>('city')
  // Turning a phone swaps the two-row word for the one-row word.
  const [portrait, setPortrait] = useState<boolean | null>(null)

  useEffect(() => {
    const query = window.matchMedia('(max-aspect-ratio: 17/20)')
    const read = () => setPortrait(query.matches)
    read()
    query.addEventListener('change', read)
    return () => query.removeEventListener('change', read)
  }, [])

  useEffect(() => {
    const el = host.current
    if (!el || portrait === null) return
    let cancelled = false
    void import('./city-view')
      .then(({ mountCity }) => {
        if (cancelled) return
        scene.current = mountCity(
          el,
          projects,
          {
            ...view.current,
            reduced: window.matchMedia('(prefers-reduced-motion: reduce)')
              .matches,
          },
          {
            ready: () => {
              if (!cancelled) setState('live')
            },
          },
        )
        if (!scene.current) setState('failed')
      })
      .catch(() => {
        if (!cancelled) setState('failed')
      })
    return () => {
      cancelled = true
      scene.current?.dispose()
      scene.current = null
    }
  }, [projects, portrait])

  return (
    <main className={styles.page} data-state={state}>
      <h1 className={styles.hidden}>Hinata city review</h1>
      <div
        ref={host}
        className={styles.stage}
        role="img"
        aria-label="A scale-model Japanese city. Giant letters spelling HIMAONE stand on a river island in the middle, with streets, shops, elevated trains, a tower, rice fields and a snow-capped mountain around them."
      />
      {state === 'live' ? null : (
        <p className={styles.status} role="status">
          {state === 'loading'
            ? 'Building the city'
            : 'This browser could not start the 3D view.'}
        </p>
      )}
      <div className={styles.panel}>
        <div className={styles.group} role="group" aria-label="View">
          {SHOTS.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              aria-pressed={shot === id}
              onClick={() => {
                view.current.shot = id
                setShot(id)
                scene.current?.setShot(id)
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <div className={styles.group} role="group" aria-label="Light">
          {['Day', 'Sunset', 'Night'].map((name, value) => (
            <button
              key={name}
              type="button"
              aria-pressed={hour === value}
              onClick={() => {
                view.current.hour = value
                setHour(value)
                scene.current?.setHour(value)
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </main>
  )
}

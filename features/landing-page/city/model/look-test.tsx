'use client'

import { useEffect, useRef, useState } from 'react'

import type { LookTest as Controller, ShotId } from './look-test-scene'
import styles from './look-test.module.css'

const SHOTS: readonly { id: ShotId; name: string }[] = [
  { id: 'corner', name: 'Whole corner' },
  { id: 'wall', name: 'Station wall' },
  { id: 'shops', name: 'Shops' },
  { id: 'train', name: 'Train' },
]

/** One finished corner of Hinata, to approve before the city is built. */
export function LookTest({
  projects,
}: {
  projects: readonly { title: string; genre: string }[]
}) {
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<Controller | null>(null)
  const [state, setState] = useState<'loading' | 'live' | 'failed'>('loading')
  const [dusk, setDusk] = useState(false)
  const [shot, setShot] = useState<ShotId>('corner')

  useEffect(() => {
    const el = host.current
    if (!el) return
    let cancelled = false
    void import('./look-test-scene')
      .then(({ mountLookTest }) => {
        if (cancelled) return
        scene.current = mountLookTest(
          el,
          projects,
          {
            dusk: false,
            shot: 'corner',
            reduced: window.matchMedia('(prefers-reduced-motion: reduce)')
              .matches,
          },
          () => {
            if (!cancelled) setState('live')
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
  }, [projects])

  return (
    <main className={styles.page} data-state={state}>
      <h1 className={styles.hidden}>Hinata look test</h1>
      <div
        ref={host}
        className={styles.stage}
        role="img"
        aria-label="A scale-model street corner: a tiled station wall with a departures board, a brick building of small shops with vertical signs, and a commuter train on a concrete viaduct behind them."
      />
      {state === 'live' ? null : (
        <p className={styles.status} role="status">
          {state === 'loading'
            ? 'Building the corner'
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
                setShot(id)
                scene.current?.setShot(id)
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <div className={styles.group} role="group" aria-label="Light">
          {[false, true].map((value) => (
            <button
              key={String(value)}
              type="button"
              aria-pressed={dusk === value}
              onClick={() => {
                setDusk(value)
                scene.current?.setDusk(value)
              }}
            >
              {value ? 'Dusk' : 'Day'}
            </button>
          ))}
        </div>
      </div>
    </main>
  )
}

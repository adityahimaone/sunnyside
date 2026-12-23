'use client'

import { useCallback, useState } from 'react'

import type { DesignCase } from '@/features/case-library/cases'

import base from '../obi/base.module.css'
import { CapsulePlayer } from './capsule-player'
import { CollectionCard } from './collection-card'
import { SERIES, type SeriesId } from './series'
import styles from './capsule-lab.module.css'

/** Step 4 of `plan.md`: is this the gachapon? */
export function CapsuleLab({ cases }: { cases: readonly DesignCase[] }) {
  const [series, setSeries] = useState<SeriesId>('glass')
  const [near, setNear] = useState(false)
  const [found, setFound] = useState<readonly string[]>([])
  const [list, setList] = useState(false)
  const add = useCallback(
    (slug: string) =>
      setFound((had) => (had.includes(slug) ? had : [...had, slug])),
    [],
  )
  return (
    <main className={`${base.base} ${styles.lab}`}>
      <CapsulePlayer
        cases={cases}
        seriesId={series}
        found={found}
        shot={near ? 'near' : 'whole'}
        onFound={add}
        onList={() => setList(true)}
      />
      <div className={styles.bar}>
        <div role="group" aria-label="Which series is in the machine">
          {SERIES.map((s) => (
            <button
              key={s.id}
              type="button"
              className={base.button}
              aria-pressed={s.id === series}
              style={s.id === series ? { background: s.color } : undefined}
              onClick={() => setSeries(s.id)}
            >
              {s.name}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={base.button}
          aria-pressed={near}
          onClick={() => setNear((v) => !v)}
        >
          {near ? 'Step back' : 'Look closer'}
        </button>
        <button
          type="button"
          className={base.button}
          onClick={() => setList(true)}
        >
          {found.length} of {cases.length} found
        </button>
      </div>
      {list ? (
        <CollectionCard
          cases={cases}
          found={found}
          onClose={() => setList(false)}
        />
      ) : null}
    </main>
  )
}

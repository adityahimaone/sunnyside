'use client'

import { useState } from 'react'

import base from '../obi/base.module.css'
import { DiscPlayer } from './disc-player'

/** Step 3 of `plan.md`: is this the machine? */
export function DiscLab() {
  const [near, setNear] = useState(false)
  return (
    <main
      className={base.base}
      style={{ height: '100svh', background: '#3d53d6', color: '#fffaf1' }}
    >
      <DiscPlayer shot={near ? 'shelves' : 'whole'} />
      <button
        type="button"
        className={base.button}
        style={{ position: 'absolute', left: 20, bottom: 20 }}
        aria-pressed={near}
        onClick={() => setNear((v) => !v)}
      >
        {near ? 'Step back' : 'Look at the shelves'}
      </button>
    </main>
  )
}

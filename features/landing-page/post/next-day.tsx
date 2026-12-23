'use client'

import { useEffect, useRef, useState } from 'react'

import { Clouds, type CloudState } from '../hero/clouds'
import { play } from '../night/sound'
import { prefersStill } from '../night/use-progress'

/** The page is a loop: clouds close on the morning and open on the city. */
export function NextDay({
  className,
  label = 'Next day',
}: {
  className: string
  label?: string
}) {
  const [sky, setSky] = useState<CloudState | null>(null)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const rise = () => {
    const top = () => {
      window.scrollTo({ top: 0, behavior: 'instant' })
      history.replaceState(null, '', '#home')
      const home = document.getElementById('home')
      if (!home) return
      home.tabIndex = -1
      home.focus({ preventScroll: true })
    }
    if (prefersStill()) return top()
    play('chime')
    setSky('still')
    timers.current = [
      window.setTimeout(() => {
        top()
        setSky('lifting')
      }, 650),
      window.setTimeout(() => setSky(null), 2300),
    ]
  }

  return (
    <>
      <button type="button" className={className} onClick={rise}>
        {label} <span aria-hidden>↑</span>
      </button>
      {sky ? (
        <span
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 75,
            pointerEvents: 'none',
            animation: 'none',
          }}
        >
          <Clouds state={sky} lift={1.4} />
        </span>
      ) : null}
    </>
  )
}

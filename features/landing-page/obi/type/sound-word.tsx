'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import styles from './type.module.css'

/** What each sound is, so nobody has to guess when adding one. */
export const SOUNDS = {
  press: 'ピッ',
  coin: 'チャリン',
  drop: 'ガタン！',
  crank: 'ガチャ',
  pop: 'ポン！',
  lid: 'パカッ',
  stamp: 'ペタッ',
} as const
export type SoundName = keyof typeof SOUNDS

/**
 * A sound, drawn the way manga does it: one huge word that hits the screen and
 * is gone in half a second. Only ever an answer to something the reader did.
 */
export function useSoundWord() {
  const [now, setNow] = useState<{ name: SoundName; n: number } | null>(null)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const say = useCallback((name: SoundName) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    window.clearTimeout(timer.current)
    setNow((was) => ({ name, n: (was?.n ?? 0) + 1 }))
    timer.current = window.setTimeout(() => setNow(null), 520)
  }, [])
  const word = now ? (
    <span
      key={now.n}
      className={styles.sound}
      lang="ja"
      aria-hidden="true"
      data-sound={now.name}
      style={{ '--n': SOUNDS[now.name].length } as React.CSSProperties}
    >
      {SOUNDS[now.name]}
    </span>
  ) : null
  return [word, say] as const
}

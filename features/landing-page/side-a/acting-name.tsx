import type { CSSProperties } from 'react'

import styles from './names.module.css'

const letters = (word: string) =>
  [...word].map((letter, i) => (
    <span key={i} style={{ '--n': i } as CSSProperties}>
      {letter}
    </span>
  ))

/** A study's name, doing what the study does while it is in the light. */
export function ActingName({ id, title }: { id: string; title: string }) {
  const [first, ...others] = title.split(' ')
  const rest = others.join(' ')
  return (
    <span className={styles.act} data-act={id} aria-hidden="true">
      {id === 'sun-club' ? (
        // The cup of the U is the horizon.
        <>
          S
          <span className={styles.cup}>
            u
            <svg viewBox="-20 -20 40 20">
              {[-72, -36, 0, 36, 72].map((a) => (
                <path
                  key={a}
                  d="M-2 -12L0 -19 2 -12Z"
                  transform={`rotate(${a})`}
                />
              ))}
              <circle r="9" />
            </svg>
          </span>
          n {rest}
        </>
      ) : id === 'peel-here' ? (
        <>
          <span className={styles.peel}>
            <span>{first}</span>
          </span>{' '}
          {rest}
        </>
      ) : id === 'type-tray' ? (
        <>
          {letters(first)} {letters(rest)}
        </>
      ) : (
        <>
          {letters(first)} {rest}
        </>
      )}
    </span>
  )
}

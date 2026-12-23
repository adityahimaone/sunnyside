'use client'

import { Fragment, useRef, type ReactNode } from 'react'

import { clamp, mix } from '../maths'
import { useBeat } from '../sleeve'
import styles from './type.module.css'

type Piece = string | { key: string; art: ReactNode }

/**
 * One sentence that inks itself in, word by word, as you scroll. Give it
 * stickers and they slap down between the words. It is plain text underneath.
 */
export function Sentence({
  pieces,
  size = 'large',
}: {
  pieces: readonly Piece[]
  size?: 'large' | 'huge'
}) {
  const parts = useRef<(HTMLElement | null)[]>([])
  const words = pieces.flatMap<Piece>((piece) =>
    typeof piece === 'string' ? piece.split(' ') : [piece],
  )
  const spoken = pieces.filter((p) => typeof p === 'string').join(' ')

  useBeat((t) => {
    const along = clamp((t - 0.06) / 0.62) * words.length
    parts.current.forEach((el, i) => {
      if (!el) return
      const k = clamp(along - i)
      if (el.dataset.sticker) {
        // A little past its size, then down flat.
        const s =
          k < 0.7 ? mix(0.4, 1.14, k / 0.7) : mix(1.14, 1, (k - 0.7) / 0.3)
        el.style.opacity = String(clamp(k * 4))
        el.style.transform = `scale(${s}) rotate(${mix(-38, i % 2 ? 7 : -8, k)}deg)`
      } else el.style.opacity = String(mix(0.16, 1, k))
    })
  })

  return (
    <p className={styles.sentence} data-size={size}>
      <span className="sr-only">{spoken}</span>
      <span aria-hidden="true">
        {words.map((word, i) => {
          const ref = (node: HTMLElement | null) => {
            parts.current[i] = node
          }
          return typeof word === 'string' ? (
            <Fragment key={i}>
              <span ref={ref} className={styles.bit}>
                {word}
              </span>{' '}
            </Fragment>
          ) : (
            <Fragment key={i}>
              <span
                ref={ref}
                className={styles.sticker}
                data-sticker={word.key}
              >
                {word.art}
              </span>{' '}
            </Fragment>
          )
        })}
      </span>
    </p>
  )
}

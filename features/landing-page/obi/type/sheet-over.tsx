'use client'

import { useRef, type ReactNode } from 'react'

import { between } from '../maths'
import { useBeat } from '../sleeve'
import styles from './type.module.css'

/** Giant type, and a sheet of paper that slides over it and stops. */
export function SheetOver({
  giant,
  children,
}: {
  giant: ReactNode
  children: ReactNode
}) {
  const sheet = useRef<HTMLDivElement>(null)
  const behind = useRef<HTMLDivElement>(null)
  useBeat((t) => {
    const k = between(t, 0.14, 0.52)
    if (sheet.current) sheet.current.style.translate = `0 ${(1 - k) * 110}vh`
    if (behind.current)
      behind.current.style.translate = `0 ${-between(t, 0.1, 1) * 5}vh`
  })
  return (
    <div className={styles.over}>
      <div ref={behind} className={styles.giant} aria-hidden="true">
        {giant}
      </div>
      <div ref={sheet} className={styles.overSheet}>
        {children}
      </div>
    </div>
  )
}

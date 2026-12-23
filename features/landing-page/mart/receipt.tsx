'use client'

import { useState } from 'react'

import { useHaul } from '../night/haul'
import styles from './mart.module.css'

/** What you took, printed as you take it. Every line is a link. */
export function Receipt() {
  const { items, gold } = useHaul()
  const [open, setOpen] = useState(false)
  if (!items.length) return null
  const newest = items.slice(-6)
  return (
    <div className={styles.receipt} data-open={open}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        レシート · receipt ({items.length})
      </button>
      {open ? (
        <div className={styles.roll} data-lenis-prevent>
          <p>
            HIMA MART 暇<br />
            open all night · 24
          </p>
          <ul>
            {newest.map((item) => (
              <li key={item.id}>
                <span style={{ background: item.color }} aria-hidden />
                <a
                  href={item.href}
                  {...(item.href.startsWith('http')
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : {})}
                >
                  {item.title}
                </a>
                <em>{item.kind === 'system' ? 'capsule' : 'release'}</em>
              </li>
            ))}
          </ul>
          <p>
            {items.length} items{gold ? ' · gold sticker' : ''}
            <br />
            thank you, come back at sunrise
          </p>
        </div>
      ) : null}
    </div>
  )
}

'use client'

import { useHaul } from '../night/haul'
import styles from './morning.module.css'

/** 05:30 — the sun comes up behind the footer, with the night's stickers. */
export function Morning() {
  const { items, gold } = useHaul()
  return (
    <div className={styles.morning}>
      <span className={styles.rise} data-sun="rise" />
      <p className={styles.time}>05:30 · おはよう good morning</p>
      {items.length || gold ? (
        <ul className={styles.haul} aria-label="What you took tonight">
          {items.slice(-8).map((item, i) => (
            <li
              key={item.id}
              style={{
                background: item.color,
                rotate: `${((i * 7) % 11) - 5}deg`,
              }}
            >
              <a
                href={item.href}
                {...(item.href.startsWith('http')
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
              >
                <span>{item.title}</span>
              </a>
            </li>
          ))}
          {gold ? (
            <li className={styles.gold}>
              <span>大当たり 7777</span>
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  )
}

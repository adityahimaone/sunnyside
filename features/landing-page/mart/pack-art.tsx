import type { Pack } from './catalogue'
import styles from './pack.module.css'

const INK = '#191a2e'
const PAPER = '#fffaf1'

/** Each genre comes in its own packet. Drawn on a 100 × 130 shelf. */
function Shape({ pack, tone }: { pack: Pack; tone: string }) {
  const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' } as const
  switch (pack) {
    case 'can':
      return (
        <g {...line}>
          <rect x="22" y="14" width="56" height="112" rx="12" fill={tone} />
          <ellipse cx="50" cy="16" rx="26" ry="7" fill="#dfe4fb" />
          <rect x="42" y="12" width="16" height="6" rx="3" fill={PAPER} />
        </g>
      )
    case 'riceball':
      return (
        <g {...line}>
          <path
            d="M50 14 C62 14 96 98 90 114 C84 130 16 130 10 114 C4 98 38 14 50 14Z"
            fill={PAPER}
          />
          <path d="M22 84 H78 L84 122 H16 Z" fill={tone} />
        </g>
      )
    case 'carton':
      return (
        <g {...line}>
          <path d="M18 42 L34 14 H66 L82 42 V126 H18 Z" fill={tone} />
          <path d="M18 42 H82 M34 14 L50 42 L66 14" fill="none" />
        </g>
      )
    case 'camera':
      return (
        <g {...line}>
          <rect x="8" y="52" width="84" height="74" rx="8" fill={tone} />
          <rect x="18" y="40" width="24" height="14" rx="3" fill={INK} />
          <circle cx="50" cy="72" r="17" fill={INK} />
          <circle cx="50" cy="72" r="8" fill="#a9c8ff" />
        </g>
      )
    case 'bottle':
      return (
        <g {...line}>
          <path
            d="M40 10 H60 V28 C74 38 76 46 76 62 V118 Q76 126 68 126 H32 Q24 126 24 118 V62 C24 46 26 38 40 28 Z"
            fill={tone}
          />
          <rect x="39" y="6" width="22" height="11" rx="3" fill={INK} />
        </g>
      )
    case 'caramel':
      return (
        <g {...line}>
          <rect x="18" y="30" width="64" height="96" rx="6" fill={tone} />
          <path d="M18 30 L28 18 H90 L82 30 M90 18 V114 L82 126" fill={PAPER} />
        </g>
      )
    case 'energy':
      return (
        <g {...line}>
          <rect x="28" y="12" width="44" height="114" rx="9" fill={tone} />
          <path d="M55 20 L40 50 H50 L44 70 L62 40 H51 Z" fill="#ffd23f" />
        </g>
      )
    case 'yoghurt':
      return (
        <g {...line}>
          <path
            d="M26 46 Q26 34 38 30 V18 H62 V30 Q74 34 74 46 L68 122 Q68 126 62 126 H38 Q32 126 32 122 Z"
            fill={tone}
          />
          <rect x="36" y="10" width="28" height="10" rx="4" fill="#ff6a2b" />
        </g>
      )
  }
}

export function PackArt({
  pack,
  tone,
  title,
  cover,
}: {
  pack: Pack
  tone: string
  title: string
  /** A still picture, for the back of the pack; moving ones cost too much. */
  cover?: string
}) {
  return (
    <span className={styles.pack} data-pack={pack} aria-hidden="true">
      <svg viewBox="0 0 100 130" focusable="false">
        <Shape pack={pack} tone={tone} />
      </svg>
      <span className={styles.label}>
        {cover && !cover.endsWith('.gif') ? (
          <img src={cover} alt="" loading="lazy" decoding="async" />
        ) : null}
        <b>{title}</b>
      </span>
    </span>
  )
}

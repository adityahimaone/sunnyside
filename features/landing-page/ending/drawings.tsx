import type { ReactNode } from 'react'

import type { PartId } from './letter'

const INK = '#191a2e'
const BLOCKS = {
  night: [
    [-30, -2, 27, -9, '#3d53d6'],
    [2, 5, 22, 14, '#b7e4c7'],
    [-10, -30, 26, 21, '#ffd23f'],
  ],
  morning: [
    [-25, -25, 25, 0, '#3d53d6'],
    [0, -25, 25, 0, '#ffd23f'],
    [-25, 0, 25, 0, '#b7e4c7'],
    [0, 0, 25, 0, '#ffb6e1'],
  ],
} as const

const Cable = ({ d, color, w }: { d: string; color: string; w: number }) => (
  <>
    <path d={d} stroke={INK} strokeWidth={w + 3} />
    <path d={d} stroke={color} strokeWidth={w} />
  </>
)
const ring = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0`

const ART: Record<PartId, (solved: boolean) => ReactNode> = {
  data: (solved) => (
    <g fill="none" strokeLinecap="round">
      {solved ? (
        <>
          {[14, 4, -6, -16].map((y) => (
            <Cable key={y} d={ring(0, y, 28, 11)} color="#ff6a2b" w={7} />
          ))}
          <path d="M-7 -30H7V30H-7Z" fill="#ffd23f" stroke={INK} />
        </>
      ) : (
        <Cable
          d="M-26 12C-32 -26 16 -38 24 -8S-18 30 -22 -6S28 -22 26 14S-24 34 -6 -4S32 8 8 24S-28 22 -26 12Z"
          color="#ff6a2b"
          w={6}
        />
      )}
    </g>
  ),
  system: (solved) => (
    <g stroke={INK} strokeWidth="2">
      {BLOCKS[solved ? 'morning' : 'night'].map(([x, y, s, turn, fill]) => (
        <rect
          key={fill}
          x={x}
          y={y}
          width={s}
          height={s}
          rx="4"
          fill={fill}
          transform={`rotate(${turn} ${x + s / 2} ${y + s / 2})`}
        />
      ))}
    </g>
  ),
  motion: (solved) => (
    <g fill="none" strokeLinecap="round">
      {[24, 14, 4, -6, -16, -26].map((y, i) => (
        <Cable
          key={y}
          d={ring(solved ? 0 : [0, 7, 9, 3, -6, -11][i], y, 19, 7)}
          color="#a9c8ff"
          w={4}
        />
      ))}
    </g>
  ),
  rescue: (solved) => (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
      <path d="M0 -32L29 -17V16L0 32L-29 16V-17Z" fill="#fffaf1" />
      <path d="M-29 -17L0 -2L29 -17M0 -2V32" fill="none" />
      <path
        d="M-17 -23L-7 -12L-15 0L-4 10L-10 26M11 -9L18 2L10 14"
        fill="none"
        stroke={solved ? '#f4b928' : INK}
        strokeWidth={solved ? 5 : 2.6}
      />
    </g>
  ),
  hi: (solved) => (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round" fill="#fffaf1">
      {solved ? (
        <>
          <path d="M-4 16L-34 -14L-10 4Z" />
          <path d="M4 16L34 -20L28 -4L10 6Z" fill="#ffb6e1" />
          <path d="M-14 6L0 -34L14 6L0 22Z" />
          <path d="M0 -34L16 -22L14 6Z" fill="#ffb6e1" />
        </>
      ) : (
        <>
          <path d="M-32 -20H32V22H-32Z" />
          <path d="M-32 -20L0 6L32 -20" fill="none" />
        </>
      )}
    </g>
  ),
}

/** A hard part, or the same one in the morning, drawn flat. */
export const PartDrawing = ({
  id,
  solved = false,
}: {
  id: PartId
  solved?: boolean
}) => (
  <svg viewBox="-40 -40 80 80" aria-hidden="true" focusable="false">
    {ART[id](solved)}
  </svg>
)

/** HIMA POST, flat: for no 3D, and for the moment before the 3D is built. */
export const PostDrawing = ({ dial }: { dial?: string }) => (
  <svg viewBox="0 0 640 300" aria-hidden="true" focusable="false">
    <g stroke={INK} strokeWidth="3">
      <rect x="8" y="8" width="624" height="240" rx="22" fill="#b7e4c7" />
      <rect x="26" y="24" width="588" height="52" rx="8" fill="#ffd23f" />
      <rect x="2" y="168" width="636" height="124" rx="20" fill="#b7e4c7" />
      <rect x="352" y="150" width="104" height="14" rx="7" fill="#fffaf1" />
      <circle cx="404" cy="226" r="36" fill="#fffaf1" />
      <path
        d={dial ? 'M404 226L430 210' : 'M404 226L378 212'}
        stroke="#ff6a2b"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <rect x="484" y="94" width="124" height="60" rx="10" fill="#fffaf1" />
      <rect x="500" y="118" width="92" height="16" rx="8" fill={INK} />
      <rect x="484" y="208" width="124" height="24" rx="8" fill={INK} />
    </g>
    <circle cx="58" cy="50" r="15" fill="none" stroke={INK} strokeWidth="2" />
    <path
      d="M50 53q8 9 16 0M52 45v3M64 45v3"
      fill="none"
      stroke={INK}
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    <g fill={INK}>
      <text
        x="86"
        y="60"
        fontSize="26"
        fontWeight="800"
        fontFamily="var(--font-syne), system-ui"
      >
        HIMA POST
      </text>
      <text x="346" y="61" fontSize="30" fontFamily="var(--obi-ja)" lang="ja">
        便り
      </text>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path key={i} d={`M${466 + i * 20} 70l10 -40l10 40Z`} />
      ))}
      <text
        x="546"
        y="112"
        fontSize="10"
        textAnchor="middle"
        fontFamily="var(--font-geist-mono), monospace"
      >
        PUT IT IN HERE
      </text>
      <text
        x="404"
        y="284"
        fontSize="15"
        textAnchor="middle"
        fontFamily="var(--font-geist-mono), monospace"
      >
        {dial ?? 'what is it?'}
      </text>
    </g>
  </svg>
)

const TONES = ['#ff6a2b', '#ffd23f', '#a9c8ff', '#ffb6e1', '#b7e4c7', '#3d53d6']
/** The pile, drawn once: two rows that lie still. */
export const PileDrawing = () => (
  <svg
    viewBox="0 0 1000 96"
    preserveAspectRatio="xMidYMax slice"
    aria-hidden="true"
    focusable="false"
  >
    <g stroke={INK} strokeWidth="2.4">
      {Array.from({ length: 42 }, (_, i) => {
        const back = i < 20
        const r = back ? 23 : 25
        const x = back ? 28 + i * 50 : 6 + (i - 20) * 47
        const y = back ? 32 + (i % 3) * 5 : 70 - (i % 4) * 4
        return (
          <g
            key={i}
            transform={`translate(${x} ${y}) rotate(${(i * 67) % 360})`}
          >
            <circle r={r} fill="#fffaf1" />
            <path
              d={`M${-r} 0a${r} ${r} 0 0 0 ${2 * r} 0Z`}
              fill={TONES[(i * 5) % 6]}
            />
          </g>
        )
      })}
    </g>
  </svg>
)

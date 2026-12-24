const INK = '#191a2e'
const EDGE = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' } as const

/** The postbox, flat: for no 3D, and until the 3D one is built. */
export const PostboxDrawing = ({ className }: { className: string }) => (
  <svg
    className={className}
    viewBox="-100 -112 220 372"
    aria-hidden="true"
    focusable="false"
  >
    <ellipse cx="24" cy="238" rx="98" ry="14" fill={INK} opacity=".18" />
    <g fill="#ff6a2b" {...EDGE}>
      <path d="M-74 214H74V233Q0 250 -74 233Z" />
      <path d="M-61 -20H61V216Q0 232 -61 216Z" />
      <path
        d="M61 -20V216Q48 222 30 224V-14Z"
        fill="#d94f17"
        opacity=".6"
        stroke="none"
      />
      <path d="M-70 -30Q-60 -86 0 -90Q60 -86 70 -30Q0 -14 -70 -30Z" />
      <path d="M-74 -28Q0 -11 74 -28V-13Q0 6 -74 -13Z" fill="#e2561b" />
      <circle cy="-96" r="9" />
      <path d="M-43 20H43V56H-43Z" fill="#ff8a55" />
      <path d="M-34 31H34V46H-34Z" fill={INK} />
      <path d="M-27 70H27V148H-27Z" fill="#fffaf1" />
      <path d="M-36 158H36V208H-36Z" fill="#ff7d45" />
      <circle cx="24" cy="183" r="4.5" fill="#ffd23f" />
    </g>
    <path
      d="M-47 0V204"
      stroke="#ffc0a0"
      strokeWidth="6"
      strokeLinecap="round"
      opacity=".85"
    />
    <g
      fill={INK}
      fontSize="28"
      textAnchor="middle"
      fontFamily="var(--obi-ja)"
      lang="ja"
    >
      <text y="101">便</text>
      <text y="134">り</text>
    </g>
  </svg>
)

const TONES = ['#ff6a2b', '#ffd23f', '#a9c8ff', '#ffb6e1', '#b7e4c7', '#3d53d6']
/** One end of the small pile, lying still. */
export const PileDrawing = ({ className }: { className: string }) => (
  <svg
    className={className}
    viewBox="0 0 240 116"
    aria-hidden="true"
    focusable="false"
  >
    <g stroke={INK} strokeWidth="2.6">
      {[
        [30, 86, 27],
        [84, 88, 26],
        [137, 87, 27],
        [190, 89, 24],
        [56, 42, 25],
        [111, 43, 24],
      ].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${i * 67})`}>
          <circle r={r} fill={i % 3 ? TONES[(i * 5 + 3) % 6] : '#fffaf1'} />
          <path
            d={`M${-r} 0a${r} ${r} 0 0 0 ${2 * r} 0Z`}
            fill={TONES[(i * 5) % 6]}
          />
        </g>
      ))}
    </g>
  </svg>
)

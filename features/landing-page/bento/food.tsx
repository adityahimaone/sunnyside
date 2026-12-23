import { useId, type ReactNode } from 'react'

/**
 * The lunch, as cut paper: one flat colour, one flat shade and an ink edge
 * each, seen from straight above. Everything is drawn in a 100 × 100 box.
 */
const INK = '#191a2e'
const RICE = '#fffaf1'
const SHADE = 'rgb(25 26 46 / 12%)'

/** A rice ball, with what is inside it showing in the middle. */
const RiceBall = ({ kind }: { kind: number }) => (
  <>
    <path
      d="M39 17Q50 2 61 17L90 68Q98 86 78 89H22Q2 86 10 68Z"
      fill={RICE}
      stroke={INK}
      strokeWidth="3.4"
      strokeLinejoin="round"
    />
    <path
      d="M61 17L90 68Q98 86 78 89H62Q82 78 72 58Z"
      fill={SHADE}
      stroke="none"
    />
    <path
      d="M31 56H69V88H31Z"
      fill="#23402f"
      stroke={INK}
      strokeWidth="3.4"
      strokeLinejoin="round"
    />
    <path d="M37 62V83M44 61V84" stroke="#3a604a" strokeWidth="2" />
    {kind === 0 ? <circle cx="50" cy="38" r="8" fill="#e8404e" /> : null}
    {kind === 1 ? (
      <path
        d="M41 34l9-5 10 7-6 9-12-2z"
        fill="#ff9a6b"
        stroke="#ff6a2b"
        strokeWidth="2.4"
      />
    ) : null}
    {kind === 2 ? (
      <g fill={INK}>
        {[
          [44, 30],
          [55, 33],
          [48, 41],
          [59, 44],
          [39, 44],
          [51, 22],
        ].map(([x, y]) => (
          <ellipse
            key={x}
            cx={x}
            cy={y}
            rx="1.7"
            ry="3"
            transform={`rotate(${x * 9} ${x} ${y})`}
          />
        ))}
      </g>
    ) : null}
    {kind === 3 ? (
      <path
        d="M50 25q13 8 0 24q-13-16 0-24zM50 28v18"
        fill="#5aa86b"
        stroke="#23402f"
        strokeWidth="2"
      />
    ) : null}
    {kind === 4 ? (
      <g fill="#ff8a3d" stroke="#c8501a" strokeWidth="1.4">
        <circle cx="44" cy="36" r="5" />
        <circle cx="54" cy="33" r="5" />
        <circle cx="51" cy="42" r="5" />
      </g>
    ) : null}
  </>
)

const Roll = () => (
  <>
    <circle
      cx="50"
      cy="52"
      r="41"
      fill="#23402f"
      stroke={INK}
      strokeWidth="3.4"
    />
    <circle cx="50" cy="52" r="33.5" fill={RICE} />
    <path
      d="M50 18.5A33.5 33.5 0 0 1 50 85.5 45 45 0 0 0 50 18.5Z"
      fill={SHADE}
    />
    <g stroke={INK} strokeWidth="2.6" strokeLinejoin="round">
      <path d="M35 40h16v22H35z" fill="#ff8a5c" />
      <path d="M53 38l14 4-3 13-13-3z" fill="#ffd23f" />
      <path d="M52 56h13a13 13 0 0 1-13 12z" fill="#7cc48a" />
    </g>
    <path d="M38 45l9 3M38 52l9 3" stroke="#ffc9ad" strokeWidth="2.4" />
    <g fill="#d9d2c4">
      {[20, 75, 130, 200, 255, 310].map((a) => (
        <ellipse
          key={a}
          cx="50"
          cy="24"
          rx="4"
          ry="2"
          transform={`rotate(${a} 50 52)`}
        />
      ))}
    </g>
  </>
)

/** A sausage cut into an octopus, the way it is done for children. */
const Octopus = ({ kind }: { kind: number }) => (
  <>
    <g data-legs>
      <path
        d="M29 55Q26 78 11 80Q6 90 18 91Q34 90 38 74Q38 92 30 96Q44 100 48 78H52Q56 100 70 96Q62 92 62 74Q66 90 82 91Q94 90 89 80Q74 78 71 55Z"
        fill="#e8404e"
        stroke={INK}
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
    </g>
    <path
      d="M27 56V34Q27 8 50 8T73 34V56Q73 68 50 68T27 56Z"
      fill="#ff5f63"
      stroke={INK}
      strokeWidth="3.4"
    />
    <path d="M58 10Q73 14 73 34V56Q73 64 60 67 68 40 58 10Z" fill={SHADE} />
    <path
      d="M35 22L42 15M34 31L47 18"
      stroke="#b52b3a"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    <g fill={INK}>
      <circle cx="42" cy="42" r="3.4" />
      <circle cx="58" cy="42" r="3.4" />
    </g>
    {kind % 2 ? (
      <circle cx="50" cy="51" r="4" fill={INK} />
    ) : (
      <path
        d="M44 49q6 7 12 0"
        fill="none"
        stroke={INK}
        strokeWidth="3"
        strokeLinecap="round"
      />
    )}
  </>
)

const SIDES: readonly ReactNode[] = [
  // Pickled radish, three half moons.
  <g key="pickle" stroke={INK} strokeWidth="3.2" strokeLinejoin="round">
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${i * 14} ${i * 11})`}>
        <path d="M8 52A28 28 0 0 1 63 40L17 62Q9 61 8 52Z" fill="#ffd23f" />
        <path
          d="M17 50A19 19 0 0 1 52 41"
          fill="none"
          stroke="#e0a800"
          strokeWidth="2.4"
        />
      </g>
    ))}
  </g>,
  // Edamame.
  <g key="edamame" stroke={INK} strokeWidth="3.2" strokeLinejoin="round">
    <path
      d="M6 68Q10 48 28 52Q36 34 52 42Q60 22 78 28Q90 22 95 13Q100 34 88 44Q88 62 68 62Q62 78 44 76Q26 88 6 68Z"
      fill="#7cc48a"
    />
    <g fill="#a9dbb1" strokeWidth="2.4">
      <circle cx="28" cy="66" r="8.5" />
      <circle cx="50" cy="57" r="9" />
      <circle cx="73" cy="44" r="9" />
    </g>
  </g>,
  // Small tomato.
  <g key="tomato" stroke={INK} strokeWidth="3.4" strokeLinejoin="round">
    <circle cx="50" cy="56" r="34" fill="#ff5a3c" />
    <path
      d="M66 26A34 34 0 0 1 50 90 50 50 0 0 0 66 26Z"
      fill={SHADE}
      stroke="none"
    />
    <path
      d="M50 40L36 48 40 34 24 28 41 25 46 10 53 24 70 20 60 32 70 44Z"
      fill="#5aa86b"
    />
    <path
      d="M27 54Q28 66 36 73"
      fill="none"
      stroke="#ffd0c2"
      strokeWidth="4"
      strokeLinecap="round"
    />
  </g>,
  // Broccoli.
  <g key="broccoli" stroke={INK} strokeWidth="3.4" strokeLinejoin="round">
    <path d="M36 56L43 92H58L66 56Z" fill="#a9dbb1" />
    <path
      d="M22 62Q4 58 12 42Q8 26 25 26Q32 8 48 15Q66 6 73 24Q92 24 88 42Q98 58 78 63Q66 74 51 64Q36 74 22 62Z"
      fill="#4f9d62"
    />
    <g fill="#2f7446" stroke="none">
      {[
        [28, 40],
        [42, 30],
        [57, 38],
        [70, 34],
        [74, 50],
        [44, 51],
        [30, 54],
        [60, 54],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="3.4" />
      ))}
    </g>
  </g>,
  // Lotus root.
  <g key="lotus" stroke={INK} strokeWidth="3.4" strokeLinejoin="round">
    <path
      d="M50 12Q62 9 70 18Q84 20 87 33Q96 43 90 55Q92 69 80 76Q74 89 60 88Q50 95 39 88Q25 89 20 76Q8 69 10 55Q4 43 13 33Q16 20 30 18Q38 9 50 12Z"
      fill="#f6e3c0"
    />
    <g fill="#a9805a" strokeWidth="2.6">
      {Array.from({ length: 7 }, (_, i) => (
        <ellipse
          key={i}
          cx="50"
          cy="28"
          rx="6.5"
          ry="8.5"
          transform={`rotate(${i * 51.43} 50 51)`}
        />
      ))}
      <circle cx="50" cy="51" r="4.4" />
    </g>
  </g>,
  // Rolled omelette, cut across.
  <g key="omelette" stroke={INK} strokeWidth="3.4" strokeLinejoin="round">
    <rect x="9" y="26" width="82" height="56" rx="17" fill="#ffd23f" />
    <path
      d="M91 60V65Q91 82 74 82H26Q9 82 9 65V60Q20 72 50 70T91 60Z"
      fill={SHADE}
      stroke="none"
    />
    <path
      d="M22 66V46Q22 38 32 38H68Q78 38 78 48V60Q78 69 68 69H42Q34 69 34 60T42 51H64"
      fill="none"
      stroke="#e08a1e"
      strokeWidth="3.6"
      strokeLinecap="round"
    />
  </g>,
]

/** Piece `i` of a group. Bitten, a mouthful is gone from its top corner. */
export function Food({
  group,
  i,
  bitten,
}: {
  group: string
  i: number
  bitten: boolean
}) {
  const id = useId()
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <mask id={id}>
        <path d="M-10-10H110V110H-10Z" fill="#fff" />
        <g fill="#000">
          <circle cx="93" cy="17" r="17" />
          <circle cx="74" cy="13" r="14" />
          <circle cx="92" cy="40" r="14" />
          <circle cx="78" cy="29" r="13" />
        </g>
      </mask>
      <g mask={bitten ? `url(#${id})` : undefined}>
        {group === 'build' ? (
          <RiceBall kind={i} />
        ) : group === 'systems' ? (
          <Roll />
        ) : group === 'motion' ? (
          <Octopus kind={i} />
        ) : (
          SIDES[i % SIDES.length]
        )}
      </g>
    </svg>
  )
}

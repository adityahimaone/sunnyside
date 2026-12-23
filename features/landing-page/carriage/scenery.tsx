import styles from './carriage.module.css'

/** Rooftops, drawn once and repeated by the strip that holds them. */
const Roofs = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M0 200V150l30-22 30 22v50Z M70 200V120h46v80Z M128 200v-58l36-26 36 26v58Z M214 200V96h34v104Z M262 200v-52l28-20 28 20v52Z M330 200v-70h50v70Z" />
    {[10, 36, 80, 98, 144, 172, 224, 232, 278, 340, 362].map((wx, i) => (
      <rect
        key={i}
        x={wx}
        y={150 + ((i * 17) % 30)}
        width="9"
        height="9"
        className={styles.lit}
      />
    ))}
  </g>
)

/**
 * The evening going past a window, in three layers that move at three speeds.
 * Every window shows the same country at its own point along the line.
 */
export function Scenery({ at, fuji }: { at: number; fuji?: boolean }) {
  return (
    <div
      className={styles.scenery}
      style={{ '--at': at } as React.CSSProperties}
      aria-hidden="true"
    >
      {fuji ? (
        <svg
          className={styles.fuji}
          viewBox="0 0 400 200"
          preserveAspectRatio="xMidYMax meet"
        >
          <path
            d="M10 200 C90 170 140 96 180 46 L190 52 L200 44 L212 52 L220 46 C262 96 310 170 390 200Z"
            fill="#3d53d6"
          />
          <path
            d="M148 90 C160 74 170 60 180 46 L190 52 L200 44 L212 52 L220 46 C230 58 242 76 254 92 L236 84 L226 104 L214 82 L202 112 L190 84 L176 106 L170 84Z"
            fill="#fffaf1"
          />
        </svg>
      ) : null}
      <svg
        className={styles.far}
        viewBox="0 0 1200 200"
        preserveAspectRatio="xMinYMax slice"
      >
        <path d="M0 200V150Q150 100 300 148T600 140T900 152T1200 130V200Z" />
      </svg>
      <svg
        className={styles.near}
        viewBox="0 0 1600 200"
        preserveAspectRatio="xMinYMax slice"
      >
        {[0, 400, 800, 1200].map((x) => (
          <Roofs key={x} x={x} />
        ))}
      </svg>
      <span className={styles.poles} />
    </div>
  )
}

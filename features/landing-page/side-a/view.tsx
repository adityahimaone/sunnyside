/**
 * The evening outside the train, in three flat layers of cut paper. Each one
 * is drawn 560 high and longer than the window, and moves at its own speed.
 */
const NIGHT = '#232a6e'

/** Fuji, far away: it hardly moves. */
export const Far = () => (
  <svg viewBox="0 0 2400 560" aria-hidden="true" focusable="false">
    <g fill="#fffaf1" opacity=".9">
      <path d="M180 118h250a17 17 0 0 0 0-34h-70a20 20 0 0 0-38-8 30 30 0 0 0-56 8h-86a17 17 0 0 0 0 34Z" />
      <path d="M1850 96h210a15 15 0 0 0 0-30h-54a19 19 0 0 0-36-6 26 26 0 0 0-48 6h-72a15 15 0 0 0 0 30Z" />
      <path d="M760 210h120a11 11 0 0 0 0-22h-40a15 15 0 0 0-28 0h-52a11 11 0 0 0 0 22Z" />
    </g>
    <path
      d="M0 440Q160 372 330 392T660 372Q760 352 860 392T1240 384 1620 396 1980 372 2400 398V560H0Z"
      fill="#6a5bcb"
    />
    {/* The real outline: long, even slopes and a short, broken top. */}
    <path
      d="M640 450C860 412 1010 296 1118 158L1136 150 1150 160 1168 148 1190 158 1208 150 1224 162C1330 300 1480 414 1700 450Z"
      fill="#3d53d6"
    />
    <path
      d="M1224 162C1330 300 1480 414 1700 450H1290C1270 340 1232 240 1190 158L1208 150Z"
      fill="#2c3cae"
    />
    <path
      d="M1118 158L1136 150 1150 160 1168 148 1190 158 1208 150 1224 162C1247 192 1270 220 1296 248L1270 240 1262 266 1236 238 1222 276 1200 236 1180 262 1164 238 1142 280 1126 240 1100 262 1090 238 1048 246C1074 216 1096 188 1118 158Z"
      fill="#fffaf1"
    />
    <path
      d="M1190 158L1208 150 1224 162C1247 192 1270 220 1296 248L1270 240 1262 266 1236 238 1222 276 1208 246Q1204 198 1190 158Z"
      fill="#cfd6ff"
    />
  </svg>
)

const TOWN = Array.from({ length: 34 }, (_, i) => {
  // Whole numbers, so the server and the browser draw the same town.
  const r = (n: number) => (((i + 3) * n * 7919) % 101) / 101
  return {
    x: i * 98 + Math.round(r(3) * 24),
    w: 74 + Math.round(r(5) * 29) * 2,
    h: 60 + Math.round(r(11) * 96),
    roof: r(17) > 0.36,
    lit: [r(23) > 0.45, r(29) > 0.45, r(41) > 0.5],
  }
})

/** Roofs, windows coming on, and the wires beside every line in Japan. */
export const Near = () => (
  <svg viewBox="0 0 3400 560" aria-hidden="true" focusable="false">
    <g fill={NIGHT}>
      {TOWN.map(({ x, w, h, roof }) => (
        <path
          key={x}
          d={
            roof
              ? `M${x - 10} ${470 - h}L${x + w / 2} ${440 - h}L${x + w + 10} ${470 - h}V560H${x - 10}Z`
              : `M${x} ${460 - h}H${x + w}V560H${x}Z`
          }
        />
      ))}
      <path d="M0 452H3400V560H0Z" />
    </g>
    <g fill="#ffd23f">
      {TOWN.flatMap(({ x, h, lit }) =>
        lit.map((on, k) =>
          on ? (
            <rect
              key={`${x} ${k}`}
              x={x + 14 + k * 24}
              y={490 - h}
              width="12"
              height="17"
            />
          ) : null,
        ),
      )}
    </g>
    <g fill="none" stroke="#191a2e" strokeWidth="6">
      {Array.from({ length: 7 }, (_, i) => (
        <path
          key={i}
          d={`M${i * 520 + 60} 560V150M${i * 520 + 16} 184H${i * 520 + 104}M${i * 520 + 26} 218H${i * 520 + 94}`}
        />
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <path
          key={i}
          strokeWidth="2.4"
          d={`M${i * 520 - 496} 184Q${i * 520 - 240} 250 ${i * 520 + 24} 184M${i * 520 - 426} 184Q${i * 520 - 170} 262 ${i * 520 + 96} 184M${i * 520 - 490} 218Q${i * 520 - 230} 292 ${i * 520 + 30} 218`}
        />
      ))}
    </g>
  </svg>
)

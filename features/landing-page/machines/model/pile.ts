/**
 * The capsules in the clear box: round things with weight, in a box. No
 * three.js here, so it can be tested. Positions are in metres.
 */
export type Box3 = {
  x0: number
  x1: number
  y0: number
  y1: number
  z0: number
  z1: number
}

const GRAVITY = 9.8
const STEP = 1 / 120
/** Same pile every visit. */
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

export function createPile(count: number, r: number, box: Box3, seed = 77) {
  const at = new Float32Array(count * 3)
  const was = new Float32Array(count * 3)
  /** Which way up each one is, as quaternions. */
  const turn = new Float32Array(count * 4)
  const gone = new Uint8Array(count)
  const random = seeded(seed)
  const lo = [box.x0 + r, box.y0 + r, box.z0 + r]
  const hi = [box.x1 - r, box.y1 - r, box.z1 - r]
  let spare = 0
  let still = 0

  const put = (i: number, x: number, y: number, z: number) => {
    at.set([x, y, z], i * 3)
    was.set([x, y, z], i * 3)
  }
  for (let i = 0; i < count; i++) {
    const spin = [0, 1, 2, 3].map(() => random() - 0.5)
    const size = Math.hypot(...spin) || 1
    turn.set(
      spin.map((v) => v / size),
      i * 4,
    )
    put(
      i,
      lo[0] + random() * (hi[0] - lo[0]),
      // They start in a loose column and fall in.
      lo[1] + (i / count) * (hi[1] - lo[1]) * 1.6,
      lo[2] + random() * (hi[2] - lo[2]),
    )
  }

  const roll = (i: number, dx: number, dz: number) => {
    const far = Math.hypot(dx, dz)
    if (far < 1e-6) return
    const half = far / r / 2
    const s = Math.sin(half) / far
    const [ax, az, aw] = [dz * s, -dx * s, Math.cos(half)]
    const [x, y, z, w] = turn.subarray(i * 4, i * 4 + 4)
    const next = [
      aw * x + ax * w - az * y,
      aw * y + az * x - ax * z,
      aw * z + ax * y + az * w,
      aw * w - ax * x - az * z,
    ]
    const size = Math.hypot(...next) || 1
    for (let k = 0; k < 4; k++) turn[i * 4 + k] = next[k] / size
  }

  const once = () => {
    let most = 0
    for (let i = 0; i < count; i++) {
      if (gone[i]) continue
      for (let k = 0; k < 3; k++) {
        const n = i * 3 + k
        const v = (at[n] - was[n]) * 0.985
        was[n] = at[n]
        at[n] += v - (k === 1 ? GRAVITY * STEP * STEP : 0)
      }
    }
    for (let pass = 0; pass < 7; pass++) {
      for (let i = 0; i < count; i++) {
        if (gone[i]) continue
        for (let j = i + 1; j < count; j++) {
          if (gone[j]) continue
          const [a, b] = [i * 3, j * 3]
          const dx = at[b] - at[a]
          const dy = at[b + 1] - at[a + 1]
          const dz = at[b + 2] - at[a + 2]
          const d2 = dx * dx + dy * dy + dz * dz
          if (d2 >= 4 * r * r || d2 === 0) continue
          const d = Math.sqrt(d2)
          const push = (2 * r - d) / d / 2
          at[a] -= dx * push
          at[a + 1] -= dy * push
          at[a + 2] -= dz * push
          at[b] += dx * push
          at[b + 1] += dy * push
          at[b + 2] += dz * push
        }
      }
      for (let i = 0; i < count; i++) {
        if (gone[i]) continue
        for (let k = 0; k < 3; k++) {
          const n = i * 3 + k
          // Nothing above the box stops them: that is where new ones come in.
          if (at[n] < lo[k]) at[n] = lo[k]
          else if (k !== 1 && at[n] > hi[k]) at[n] = hi[k]
        }
      }
    }
    for (let i = 0; i < count; i++) {
      if (gone[i]) continue
      const n = i * 3
      // Touching the floor or a neighbour slows them down.
      const [dx, dy, dz] = [0, 1, 2].map((k) => at[n + k] - was[n + k])
      const fast = Math.hypot(dx, dy, dz)
      if (fast < 0.00012) for (let k = 0; k < 3; k++) at[n + k] = was[n + k]
      else roll(i, dx * 0.8, dz * 0.8)
      most = Math.max(most, fast)
    }
    still = most < 0.00016 ? still + 1 : 0
  }

  return {
    at,
    turn,
    gone,
    count,
    /** Move on by `dt` seconds. True while anything still moves. */
    step(dt: number) {
      if (still > 20) return false
      spare = Math.min(spare + dt, 0.05)
      while (spare >= STEP) {
        once()
        spare -= STEP
      }
      return true
    },
    /** Let it settle before anyone sees it. */
    settle() {
      for (let i = 0; i < 900 && still <= 20; i++) once()
      still = 21
    },
    /** The wheel under the pile turns with the handle and drags it round. */
    stir(by: number) {
      still = 0
      const cx = (box.x0 + box.x1) / 2
      const cz = (box.z0 + box.z1) / 2
      for (let i = 0; i < count; i++) {
        const n = i * 3
        const low = Math.max(0, 1 - (at[n + 1] - lo[1]) / (r * 4))
        was[n] += (at[n + 2] - cz) * by * 0.03 * low
        was[n + 2] -= (at[n] - cx) * by * 0.03 * low
      }
    },
    /** A click of the handle: everything hops a little. */
    knock(size = 1) {
      still = 0
      for (let i = 0; i < count; i++) {
        const n = i * 3
        was[n + 1] -= (0.0016 + random() * 0.0022) * size
        was[n] += (random() - 0.5) * 0.0026 * size
        was[n + 2] += (random() - 0.5) * 0.0026 * size
      }
    },
    /** The lowest one nearest to a spot: the one that goes down the chute. */
    lowest(x: number, z: number) {
      let best = -1
      let score = Infinity
      for (let i = 0; i < count; i++) {
        if (gone[i]) continue
        const n = i * 3
        const s = (at[n + 1] - lo[1]) * 3 + Math.hypot(at[n] - x, at[n + 2] - z)
        if (s < score) [best, score] = [i, s]
      }
      return best
    },
    remove(i: number) {
      gone[i] = 1
      still = 0
    },
    /** A new one drops in from the top. */
    refill(i: number) {
      gone[i] = 0
      put(i, (random() - 0.5) * 0.08, hi[1] + r * 0.6, (lo[2] + hi[2]) / 2)
      still = 0
    },
  }
}
export type Pile = ReturnType<typeof createPile>

/**
 * The morning's pile: round things of different sizes that fall, roll and lie
 * against the letters. The letters are one bent line with a thickness, so the
 * wall and the drawing can never disagree. No three.js here, so it can be
 * tested. Positions are in metres.
 */
export type Wall = {
  /** Points along the stroke: x and y, in the letters' own upright plane. */
  points: Float32Array
  /** How thick the stroke is, from its middle. */
  r: number
}
export type Room = {
  x: number
  top: number
  z0: number
  z1: number
  /** How hard the ground leans outwards, so the pile keeps to both ends. */
  lean?: number
}

const GRAVITY = 9.8
const STEP = 1 / 120
const CELL = 0.022
/** Whatever still trembles this long after the last touch is put to sleep. */
const PATIENCE = 4

/** For every small square, the nearest point of the stroke. */
function bakeWall({ points }: Wall, room: Room) {
  const wide = Math.ceil((room.x * 2) / CELL) + 1
  const high = Math.ceil(room.top / CELL) + 1
  const near = new Float32Array(wide * high * 2)
  for (let j = 0; j < high; j++)
    for (let i = 0; i < wide; i++) {
      const [x, y] = [i * CELL - room.x, j * CELL]
      let best = Infinity
      let k = 0
      for (let n = 0; n < points.length; n += 2) {
        const d = (points[n] - x) ** 2 + (points[n + 1] - y) ** 2
        if (d < best) [best, k] = [d, n]
      }
      near.set([points[k], points[k + 1]], (i + j * wide) * 2)
    }
  return {
    near,
    /** Where in `near` the answer for this spot is. */
    index(x: number, y: number) {
      const i = Math.round((x + room.x) / CELL)
      const j = Math.round(y / CELL)
      return (
        (Math.max(0, Math.min(wide - 1, i)) +
          Math.max(0, Math.min(high - 1, j)) * wide) *
        2
      )
    },
  }
}

export function createMorningPile(
  radii: readonly number[],
  room: Room,
  wall: Wall | null,
  seed = 41,
) {
  const count = radii.length
  const at = new Float32Array(count * 3)
  const was = new Float32Array(count * 3)
  const turn = new Float32Array(count * 4)
  /** 0 not here yet, 1 loose. */
  const state = new Uint8Array(count)
  const nearest = wall ? bakeWall(wall, room) : null
  let solid = Boolean(wall)
  let held = -1
  let spare = 0
  let still = 0
  let awake = 0
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  for (let i = 0; i < count; i++) {
    const q = [0, 1, 2, 3].map(() => random() - 0.5)
    const size = Math.hypot(...q) || 1
    turn.set(
      q.map((v) => v / size),
      i * 4,
    )
  }
  const stir = () => {
    still = 0
    awake = 0
  }

  const roll = (i: number, dx: number, dz: number) => {
    const far = Math.hypot(dx, dz)
    if (far < 1e-6) return
    const half = far / radii[i] / 2
    const s = Math.sin(half) / far
    const [ax, az, aw] = [dz * s, -dx * s, Math.cos(half)]
    const n = i * 4
    const [x, y, z, w] = [turn[n], turn[n + 1], turn[n + 2], turn[n + 3]]
    turn[n] = aw * x + ax * w - az * y
    turn[n + 1] = aw * y + az * x - ax * z
    turn[n + 2] = aw * z + ax * y + az * w
    turn[n + 3] = aw * w - ax * x - az * z
    const size = Math.hypot(turn[n], turn[n + 1], turn[n + 2], turn[n + 3]) || 1
    for (let k = 0; k < 4; k++) turn[n + k] /= size
  }

  const inside = (i: number) => {
    const n = i * 3
    const r = radii[i]
    if (nearest && wall && solid && at[n + 1] < room.top) {
      const k = nearest.index(at[n], at[n + 1])
      const dx = at[n] - nearest.near[k]
      const dy = at[n + 1] - nearest.near[k + 1]
      const dz = at[n + 2]
      const need = r + wall.r
      const d2 = dx * dx + dy * dy + dz * dz
      if (d2 < need * need) {
        const d = Math.sqrt(d2)
        // Dead centre: out towards the reader.
        if (d < 1e-5) at[n + 2] = need
        else {
          const push = need / d
          at[n] = nearest.near[k] + dx * push
          at[n + 1] = nearest.near[k + 1] + dy * push
          at[n + 2] = dz * push
        }
      }
    }
    at[n] = Math.max(-room.x + r, Math.min(room.x - r, at[n]))
    at[n + 1] = Math.max(r, at[n + 1])
    at[n + 2] = Math.max(room.z0 + r, Math.min(room.z1 - r, at[n + 2]))
  }

  const once = () => {
    for (let i = 0; i < count; i++) {
      if (state[i] !== 1 || i === held) continue
      for (let k = 0; k < 3; k++) {
        const n = i * 3 + k
        const v = (at[n] - was[n]) * 0.987
        was[n] = at[n]
        at[n] += v - (k === 1 ? GRAVITY * STEP * STEP : 0)
      }
      if (room.lean) at[i * 3] += Math.sign(at[i * 3]) * room.lean * STEP * STEP
    }
    for (let pass = 0; pass < 5; pass++) {
      for (let i = 0; i < count; i++) {
        if (!state[i]) continue
        for (let j = i + 1; j < count; j++) {
          if (!state[j]) continue
          const [a, b] = [i * 3, j * 3]
          const need = radii[i] + radii[j]
          const dx = at[b] - at[a]
          if (dx > need || dx < -need) continue
          const dy = at[b + 1] - at[a + 1]
          const dz = at[b + 2] - at[a + 2]
          const d2 = dx * dx + dy * dy + dz * dz
          if (d2 >= need * need || d2 === 0) continue
          const d = Math.sqrt(d2)
          const ha = i === held ? 0 : 1
          const hb = j === held ? 0 : 1
          if (!ha && !hb) continue
          const push = (need - d) / d / (ha + hb)
          at[a] -= dx * push * ha
          at[a + 1] -= dy * push * ha
          at[a + 2] -= dz * push * ha
          at[b] += dx * push * hb
          at[b + 1] += dy * push * hb
          at[b + 2] += dz * push * hb
        }
      }
      for (let i = 0; i < count; i++) if (state[i] === 1) inside(i)
    }
    let most = 0
    for (let i = 0; i < count; i++) {
      if (state[i] !== 1) continue
      const n = i * 3
      const [dx, dy, dz] = [
        at[n] - was[n],
        at[n + 1] - was[n + 1],
        at[n + 2] - was[n + 2],
      ]
      const fast = Math.hypot(dx, dy, dz)
      // On ground that leans nothing rests in the middle.
      const resting =
        fast < 0.0004 && !(room.lean && Math.abs(at[n]) < room.x * 0.6)
      if (resting) for (let k = 0; k < 3; k++) at[n + k] = was[n + k]
      else roll(i, dx, dz)
      // Lying on something, a thing loses its way sideways.
      if (at[n + 1] < radii[i] * 1.05) {
        was[n] += dx * 0.03
        was[n + 2] += dz * 0.03
      }
      most = Math.max(most, fast)
    }
    still = most < 0.0005 ? still + 1 : 0
  }

  return {
    at,
    turn,
    state,
    radii,
    count,
    /** Move on by `dt` seconds. True while anything still moves. */
    step(dt: number) {
      if (held < 0 && (still > 16 || awake > PATIENCE)) return false
      awake += dt
      spare = Math.min(spare + dt, 0.04)
      while (spare >= STEP) {
        once()
        spare -= STEP
      }
      return true
    },
    /** Let everything come to rest before anyone sees it. */
    settle() {
      stir()
      for (let i = 0; i < 700 && still <= 16; i++) once()
      still = 17
    },
    drop(i: number, x: number, y: number, z: number) {
      state[i] = 1
      at.set([x, y, z], i * 3)
      was.set([x + (random() - 0.5) * 0.012, y + 0.02, z], i * 3)
      stir()
    },
    clear() {
      state.fill(0)
      held = -1
    },
    /** The letters are only a wall once they have stood up. */
    solid(next: boolean) {
      solid = next && Boolean(wall)
    },
    /** A hand goes through at x, y, moving by vx, vy. */
    sweep(x: number, y: number, vx: number, vy: number, reach: number) {
      let hit = false
      for (let i = 0; i < count; i++) {
        if (state[i] !== 1 || i === held) continue
        const n = i * 3
        const d = Math.hypot(at[n] - x, at[n + 1] - y)
        const k = 1 - d / (reach + radii[i])
        if (k <= 0) continue
        was[n] -= vx * k * 0.35
        was[n + 1] -= Math.abs(vy) * k * 0.3 + Math.abs(vx) * k * 0.12
        hit = true
      }
      if (hit) stir()
      return hit
    },
    /** The nearest one to the front under a point, or -1. */
    find(x: number, y: number) {
      let best = -1
      let front = -Infinity
      for (let i = 0; i < count; i++) {
        if (state[i] !== 1) continue
        const n = i * 3
        if (Math.hypot(at[n] - x, at[n + 1] - y) > radii[i] * 1.15) continue
        if (at[n + 2] > front) [front, best] = [at[n + 2], i]
      }
      return best
    },
    /** Carry one. It keeps the speed of the hand when it is let go. */
    hold(i: number, x: number, y: number) {
      held = i
      const n = i * 3
      for (let k = 0; k < 3; k++) was[n + k] = at[n + k]
      const far = Math.hypot(x - at[n], y - at[n + 1])
      const most = 0.12
      const k = far > most ? most / far : 1
      at[n] += (x - at[n]) * k
      at[n + 1] += (y - at[n + 1]) * k
      at[n + 2] += (room.z1 * 0.8 - at[n + 2]) * 0.2
      inside(i)
      stir()
    },
    release(vx = 0, vy = 0) {
      if (held < 0) return
      const n = held * 3
      const cap = (v: number) => Math.max(-0.045, Math.min(0.045, v))
      was.set([at[n] - cap(vx), at[n + 1] - cap(vy), at[n + 2]], n)
      held = -1
      stir()
    },
    /** A thump on the ground: everything hops, most near x. */
    knock(x: number, size = 1) {
      for (let i = 0; i < count; i++) {
        if (state[i] !== 1) continue
        const n = i * 3
        const k = size / (1 + Math.abs(at[n] - x) * 1.6)
        was[n + 1] -= (0.018 + random() * 0.012) * k
        was[n] += (random() - 0.5) * 0.01 * k
      }
      stir()
    },
  }
}
export type MorningPile = ReturnType<typeof createMorningPile>

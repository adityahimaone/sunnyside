/** What the shop sells, and how buying works. No React, no DOM. */

export type Pack =
  | 'can'
  | 'riceball'
  | 'carton'
  | 'camera'
  | 'bottle'
  | 'caramel'
  | 'energy'
  | 'yoghurt'

const PACKS: Record<string, Pack> = {
  'Developer tools': 'can',
  Utility: 'riceball',
  'Design system': 'carton',
  Photography: 'camera',
  Corporate: 'bottle',
  Learning: 'caramel',
  Web3: 'energy',
  DeFi: 'energy',
  Biotech: 'yoghurt',
}
export const packOf = (genre: string): Pack => PACKS[genre] ?? 'can'

/** A1 to D4, and on down if a seventeenth release arrives. */
export const codeOf = (index: number, across = 4) =>
  `${String.fromCharCode(65 + Math.floor(index / across))}${(index % across) + 1}`

export const TONES = [
  '#3d53d6',
  '#ff6a2b',
  '#ffd23f',
  '#ffb6e1',
  '#b7e4c7',
  '#a9c8ff',
] as const
export const toneOf = (index: number) => TONES[index % TONES.length]
/** Ink on the pale packs, cream on the deep ones. */
export const inkOn = (tone: string) =>
  tone === '#3d53d6' || tone === '#ff6a2b' ? '#fffaf1' : '#191a2e'

export type Purchase = {
  phase: 'idle' | 'dropping' | 'ready'
  item: string | null
}
export type Action =
  | { type: 'press'; slug: string }
  | { type: 'landed' }
  | { type: 'take' }
export type Step = {
  state: Purchase
  /** Goes in the bag now. */
  bag?: string
  /** Show this one's pop-up now. */
  open?: string
  /** A new item has started to fall. */
  drop?: string
}

const IDLE: Purchase = { phase: 'idle', item: null }

/** Presses are never ignored. */
export function buy(state: Purchase, action: Action): Step {
  if (action.type === 'landed')
    return state.phase === 'dropping'
      ? { state: { ...state, phase: 'ready' } }
      : { state }
  if (action.type === 'take')
    return state.phase === 'ready' && state.item
      ? { state: IDLE, bag: state.item, open: state.item }
      : { state }
  // Pressing what is already on its way or waiting is "just show me".
  if (state.item === action.slug)
    return { state: IDLE, bag: action.slug, open: action.slug }
  return {
    state: { phase: 'dropping', item: action.slug },
    bag: state.item ?? undefined,
    drop: action.slug,
  }
}

/** A capsule nobody has had yet; once all are found, any of them. */
export function drawCapsule(
  all: readonly string[],
  found: readonly string[],
  random: () => number = Math.random,
) {
  const fresh = all.filter((id) => !found.includes(id))
  const from = fresh.length ? fresh : all
  return from[Math.floor(random() * from.length)]
}

export const isLucky = (random: () => number = Math.random) => random() < 1 / 7

import type { Disc } from './print'
import { faces } from './print'
import type { Series } from './print-capsule'
import { buildCapsuleMachine, type CapsuleMachine } from './capsule-machine'
import { buildDiscMachine, type DiscMachine } from './disc-machine'
import { createStage, type Rect, type View } from './stage'
import { viewAt } from './views'

const DISC_AT = [-0.62, 0, 0] as const
const CAPSULE_AT = [0.74, 0.2, 0] as const

export type Places = {
  cds: Rect[]
  flap: Rect
  handles: Rect[]
  doors: Rect[]
}
export type Arcade = {
  disc: DiscMachine
  capsule: CapsuleMachine
  /** Where the reader is, in screens into Work. */
  at: (screens: number) => void
  setLive: (live: boolean) => void
  dispose: () => void
}

/** Lets the page draw a frame, so scrolling goes on while this is built. */
const breathe = () => new Promise((done) => setTimeout(done, 40))

/**
 * Both machines on one stage, and the walk past them. Built in pieces with a
 * pause after each, because the reader is scrolling towards it meanwhile.
 */
export async function mountArcade(
  host: HTMLElement,
  goods: {
    discs: readonly Disc[]
    series: readonly Series[]
    counts: readonly number[]
    tones: readonly string[]
  },
  on: {
    ready: () => void
    lost: () => void
    moved: (places: Places) => void
    quarter: (unit: number, n: number) => void
    dropped: (unit: number, tone: string) => void
  },
): Promise<Arcade | null> {
  const tall = () => host.clientWidth < host.clientHeight * 0.8
  let screens = 0
  let asked = -1
  const view = (): View => viewAt(screens, tall())
  const stage = createStage(host, view(), {
    ready: on.ready,
    lost: on.lost,
    moved: () => on.moved({ ...disc.places(), ...capsule.places() }),
  })
  if (!stage) return null
  await breathe()
  const disc = buildDiscMachine(stage, DISC_AT, goods.discs)
  await breathe()
  const capsule = buildCapsuleMachine(stage, CAPSULE_AT, goods, on)
  const print = async () => {
    const f = await faces()
    if (stage.gone) return
    disc.print(f)
    await breathe()
    if (stage.gone) return
    capsule.print(f)
    await breathe()
    if (stage.gone) return
    await stage.compile()
    if (stage.gone) return
    stage.view(view())
    stage.start()
  }
  void print()
  return {
    disc,
    capsule,
    at(next) {
      screens = next
      stage.view(view())
      // Whoever scrolls on gets the camera back.
      if (!stage.asking()) asked = -1
      else if (asked < 0) asked = next
      else if (Math.abs(next - asked) > 0.12) {
        stage.ask(null)
        asked = -1
      }
    },
    setLive: stage.setLive,
    dispose: stage.dispose,
  }
}

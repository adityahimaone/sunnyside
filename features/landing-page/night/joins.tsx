'use client'

import type { CSSProperties } from 'react'

import { Join } from './join'
import { play } from './sound'
import styles from './joins.module.css'

/** Sets the sun dock's costume once the join has passed `at`. */
const sunAt =
  (stops: readonly (readonly [number, string])[]) =>
  (p: number, el: HTMLElement) => {
    const dock = el.querySelector<HTMLElement>('[data-sun]')
    if (!dock) return
    let form = stops[0][1]
    for (const [from, next] of stops) if (p >= from) form = next
    dock.dataset.sun = form
  }

/** A sound as the reader passes `at`, going forward only. */
const soundAt = (at: number, name: Parameters<typeof play>[0]) => {
  let before = 0
  return (p: number) => {
    if (before < at && p >= at) play(name)
    before = p
  }
}

const both =
  (...fns: ((p: number, el: HTMLElement) => void)[]) =>
  (p: number, el: HTMLElement) =>
    fns.forEach((fn) => fn(p, el))

/** J1: the sun drops into the ticket gate, and the hole in the ticket is the next page. */
export function TicketJoin() {
  return (
    <Join
      name="ticket"
      onProgress={both(
        sunAt([
          [0, 'face'],
          [0.3, 'hidden'],
        ]),
        soundAt(0.3, 'gate'),
      )}
    >
      <span className={styles.dusk} />
      <span className={styles.sunDrop} data-sun="face" />
      <div className={styles.gate}>
        <span className={styles.gateSlot} />
        <span className={styles.gateSign}>ひなた · HINATA 17:42</span>
      </div>
      <div className={styles.ticket}>
        <span className={styles.ticketLine}>HINATA → HOME</span>
        <b>17:42</b>
        <span className={styles.ticketSmall}>one way · one sun · ひなた線</span>
        <span className={styles.punch} />
      </div>
      <span className={styles.through} />
    </Join>
  )
}

/** J2: the carriage doors close, and open on the alley. */
export function DoorsJoin() {
  return (
    <Join
      name="doors"
      onProgress={both(
        sunAt([
          [0, 'face'],
          [0.55, 'lantern'],
        ]),
        soundAt(0.5, 'chime'),
      )}
    >
      {(['left', 'right'] as const).map((side) => (
        <div key={side} className={styles.door} data-side={side}>
          <span className={styles.pane}>
            <span className={styles.paneText}>
              {side === 'left' ? '次は 横丁' : 'Next · Lantern Alley'}
            </span>
          </span>
          <span className={styles.handle} />
          <span className={styles.caution}>ドアに注意 · mind the doors</span>
        </div>
      ))}
      <span className={styles.doorSun} data-sun="face" />
    </Join>
  )
}

/** J3: shutters down, lanterns out, and one far white rectangle that turns out to be a shop. */
export function LightsJoin() {
  return (
    <Join
      name="lights"
      onProgress={both(
        sunAt([
          [0, 'lantern'],
          [0.5, 'face'],
          [0.7, 'coin'],
        ]),
        soundAt(0.34, 'thunk'),
      )}
    >
      <span className={styles.night} />
      <span className={styles.shutter} />
      <div className={styles.string}>
        {['ま', 'た', 'あ', 'し', 'た', 'ね'].map((word, i) => (
          <span
            key={i}
            className={styles.lamp}
            style={{ '--off': 0.3 + (5 - i) * 0.035 } as CSSProperties}
          >
            {word}
          </span>
        ))}
      </div>
      <div className={styles.farShop}>
        <span className={styles.farSign}>HIMA MART 暇</span>
        <span className={styles.farDoor} />
      </div>
      <span className={styles.lightSun} data-sun="lantern" />
    </Join>
  )
}

/** J4: into the coin slot, where the inside of the machine draws itself. */
export function SlotJoin() {
  return (
    <Join
      name="slot"
      onProgress={both(
        sunAt([
          [0, 'coin'],
          [0.36, 'hidden'],
          [0.64, 'ball'],
        ]),
        soundAt(0.34, 'coin'),
      )}
    >
      <span className={styles.plate}>
        <span className={styles.slit} />
        <span className={styles.plateText}>投入口 · insert one sun</span>
      </span>
      <span className={styles.inside} />
      <svg
        className={styles.draft}
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
      >
        {[
          'M80 120H1120V700H80Z',
          'M80 300H760L860 360H1120',
          'M80 500H420L520 440H1120',
          'M240 120V300M620 300V500M900 500V700',
          'M300 210a60 60 0 1 0 .1 0M760 600a70 70 0 1 0 .1 0',
        ].map((d) => (
          <path key={d} d={d} pathLength={1} />
        ))}
        <text x="96" y="150">
          FIG. 0 · 内部構造 · INSIDE THE MACHINE
        </text>
        <text x="330" y="232">
          COIN CHECKER
        </text>
        <text x="96" y="340">
          COILS + SHELVES
        </text>
        <text x="96" y="540">
          SPRINGS + GEARS
        </text>
        <text x="646" y="676">
          ENGINE ROOM
        </text>
      </svg>
      <span className={styles.slotSun} data-sun="coin" />
    </Join>
  )
}

/** J5: out of the coin return, onto a postcard. */
export function ChangeJoin() {
  return (
    <Join
      name="change"
      onProgress={both(
        sunAt([
          [0, 'ball'],
          [0.58, 'coin'],
        ]),
        soundAt(0.56, 'ting'),
      )}
    >
      <span className={styles.predawn} />
      <span className={styles.chute} />
      <span className={styles.changeSun} data-sun="ball" />
      <div className={styles.tray}>
        <span>おつり · your change</span>
        <b>チン！</b>
      </div>
    </Join>
  )
}

/** J6: the postbox slot stretches into the horizon, and the sun comes up through it. */
export function HorizonJoin() {
  return (
    <Join
      name="horizon"
      onProgress={both(
        sunAt([
          [0, 'stamp'],
          [0.3, 'hidden'],
          [0.5, 'rise'],
        ]),
      )}
    >
      <span className={styles.dawnGlow} />
      <span className={styles.horizonLine} />
      <span className={styles.earth} />
      <span className={styles.riseSun} data-sun="stamp" />
      <span className={styles.horizonTime}>05:30 · 始発 first train</span>
    </Join>
  )
}

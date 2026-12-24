'use client'

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'

import { useHaul } from '../night/haul'
import { play } from '../night/sound'
import { clamp } from '../obi/maths'
import { Hanko } from '../obi/parts'
import { Beat, Delay, Sleeve, useFrame } from '../obi/sleeve'
import { SunPath } from '../obi/sun-path'
import { SLEEVES } from '../obi/theme'
import { Opener } from '../obi/type/opener'
import { useSoundWord } from '../obi/type/sound-word'
import { Stretch } from '../obi/type/stretch'
import { NextDay } from '../post/next-day'
import { Out } from '../side-a/out'
import { Stickers } from '../side-a/stickers'
import { ScriptWord } from '../studio/script-word'
import { CHAPTERS, CONTACT, SOCIALS } from '../studio/studio-data'
import { Direct, Parts, Slip, type Draft } from './counter'
import { PartDrawing, PileDrawing, PostDrawing } from './drawings'
import { HARD_PARTS, partOf, type PartId } from './letter'
import type { MorningScene } from './model/morning'
import type { PostScene } from './model/post'
import styles from './ending.module.css'

/* All in screens since the pink sleeve covered the page. */
const RUN = 4.5
/** The heavy words land on the machine here. */
const LANDS = 0.8
/** The machine comes up from below. */
const RISE = [0.42, 0.76] as const
/** The pink sheet goes up. */
const LIFT = [2.4, 3.3] as const
/** The parcel drops out from under it, and is taken back below this. */
const FALL = 2.82
const AGAIN = 2.5
/** 朝 starts to land. */
const WORD = 2.95
/** Where to scroll to, to use the counter or read the morning. */
const STOP = { night: 1.35, morning: 4.2 } as const

const TITLE = ['Bring me the', 'hard part.']
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

type Built = 'flat' | 'loading' | 'live'

/** Builds a 3D scene when it comes near, and goes back to flat if it cannot. */
function useScene<T extends { dispose: () => void }>(
  mount: (
    host: HTMLElement,
    on: { ready: () => void; lost: () => void },
  ) => Promise<T | null>,
) {
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<T | null>(null)
  const [built, setBuilt] = useState<Built>('flat')
  const start = useRef(mount)
  useEffect(() => {
    const el = host.current
    if (!el || calm()) return
    let gone = false
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        setBuilt('loading')
        start
          .current(el, {
            ready: () => !gone && setBuilt('live'),
            lost: () => !gone && setBuilt('flat'),
          })
          .then((made) => {
            if (gone) made?.dispose()
            else if (made) scene.current = made
            else setBuilt('flat')
          })
          .catch((error) => {
            console.warn('The ending stays flat', error)
            if (!gone) setBuilt('flat')
          })
      },
      { rootMargin: '250% 0px' },
    )
    near.observe(el)
    return () => {
      gone = true
      near.disconnect()
      scene.current?.dispose()
      scene.current = null
    }
  }, [])
  return { host, scene, built }
}

/** One half of the scene. Tabbing into the hidden half scrolls to it. */
function Half({
  stop,
  className,
  half,
  onPointerMove,
  children,
}: {
  stop: number
  onPointerMove?: (event: React.PointerEvent) => void
  className: string
  half: React.RefObject<HTMLDivElement | null>
  children: ReactNode
}) {
  return (
    <div
      ref={half}
      className={className}
      data-on="true"
      onPointerMove={onPointerMove}
      onFocusCapture={(event) => {
        const el = half.current
        if (el?.dataset.on !== 'false' || calm()) return
        if (!event.target.matches(':focus-visible')) return
        const sleeve = el.closest<HTMLElement>('[data-sleeve]')!
        window.scrollTo({
          top:
            sleeve.getBoundingClientRect().top +
            window.scrollY +
            stop * window.innerHeight,
          behavior: 'instant',
        })
      }}
    >
      {children}
    </div>
  )
}

function Scene() {
  const haul = useHaul()
  const [part, setPart] = useState<PartId | null>(null)
  const [open, setOpen] = useState(false)
  const [posted, setPosted] = useState<PartId | null>(null)
  const [draft, setDraft] = useState<Draft>({ name: '', message: '' })
  const [word, say] = useSoundWord()
  const [noted, setNoted] = useState(false)
  const night = useRef<HTMLDivElement>(null)
  const morning = useRef<HTMLDivElement>(null)
  const machine = useRef<HTMLDivElement>(null)
  const spots = useRef<(HTMLLabelElement | null)[]>([])
  const tag = useRef<HTMLDivElement>(null)
  const sun = useRef<SVGSVGElement>(null)
  const taken = useRef<(HTMLLIElement | null)[]>([])
  const wanted = useRef<PartId | null>(null)
  const was = useRef(0)
  const awake = useRef(false)

  const items = haul.items.slice(-6)
  /** What falls: what was posted, or lies on the scale, or the cube. */
  const falls = posted ?? part ?? 'rescue'
  const now = useRef({ falls, items })
  useEffect(() => {
    now.current = { falls, items }
  })

  const {
    host: postHost,
    scene: postScene,
    built: postBuilt,
  } = useScene<PostScene>(async (host, on) => {
    const { mountPost } = await import('./model/post')
    return mountPost(host, {
      ...on,
      moved: (rects) =>
        rects.forEach((r, i) => {
          const el = spots.current[i]
          if (!el) return
          el.style.transform = `translate(${r.x.toFixed(1)}px, ${r.y.toFixed(1)}px)`
          el.style.width = `${r.w.toFixed(1)}px`
          el.style.height = `${r.h.toFixed(1)}px`
        }),
    })
  })
  const {
    host: dawnHost,
    scene: dawnScene,
    built: dawnBuilt,
  } = useScene<MorningScene>(async (host, on) => {
    const { mountMorning } = await import('./model/morning')
    return mountMorning(host, {
      ...on,
      landed: () => {
        play('thunk')
        say('pop')
      },
      moved: (solved, things) => {
        // Not there yet: out of sight, and out of the way of the Tab key.
        const put = (el: HTMLElement | null, at: { x: number; y: number }) => {
          if (!el) return
          el.style.visibility = at.x < -900 ? 'hidden' : ''
          el.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px)`
        }
        put(tag.current, solved)
        taken.current.forEach((el, i) =>
          put(el, things[i] ?? { x: -999, y: 0 }),
        )
      },
    })
  })

  // Built late, or something else was posted: put the morning right.
  useEffect(() => {
    if (dawnBuilt === 'live' && awake.current)
      dawnScene.current?.settle(now.current.falls, now.current.items)
  }, [dawnBuilt, dawnScene])
  useEffect(() => {
    postScene.current?.write(open)
    // The small sun has a new place to be.
    window.dispatchEvent(new Event('sunny:wake'))
  }, [open, postBuilt, postScene])

  useFrame(({ screens }) => {
    const [a, b] = [night.current, morning.current]
    if (!a || !b) return
    const still = calm()
    const lift = clamp((screens - LIFT[0]) / (LIFT[1] - LIFT[0]))
    a.style.translate = still ? '' : `0 ${(-lift * 104).toFixed(2)}%`
    a.style.visibility = lift === 1 && !still ? 'hidden' : ''
    a.dataset.on = String(still || lift < 0.35)
    a.dataset.lifting = String(lift > 0)
    b.dataset.on = String(still || lift > 0.65)
    b.style.setProperty(
      '--dawn',
      still ? '1' : clamp((screens - FALL) / 0.9).toFixed(3),
    )
    postScene.current?.setLive(lift < 1)
    dawnScene.current?.setLive(lift > 0)
    if (machine.current && !still) {
      const up = clamp((screens - RISE[0]) / (RISE[1] - RISE[0]))
      machine.current.style.translate = `0 ${((1 - up) ** 3 * 74).toFixed(2)}svh`
    }
    // Down only: the words land on it once each time they fall.
    if (was.current < LANDS && screens >= LANDS && screens < LANDS + 0.6)
      postScene.current?.jolt()

    const { falls, items } = now.current
    if (!awake.current && screens >= FALL) {
      awake.current = true
      b.dataset.awake = 'true'
      // Someone who jumped here finds the morning as it is.
      const jumped = was.current < LIFT[0] - 0.4 || screens > LIFT[1] + 0.5
      if (jumped) dawnScene.current?.settle(falls, items)
      else dawnScene.current?.fall(falls, items)
    } else if (awake.current && screens < AGAIN) {
      awake.current = false
      b.dataset.awake = 'false'
      dawnScene.current?.sleep()
    }
    was.current = screens
  })

  /** The big sun looks where the hand is. */
  const watch = (event: React.PointerEvent) => {
    const el = sun.current
    if (!el) return
    const b = el.getBoundingClientRect()
    const dx = event.clientX - b.left - b.width / 2
    const dy = event.clientY - b.top - b.height / 2
    const far = Math.max(1, Math.hypot(dx, dy))
    const k = Math.min(1, far / 300) * 4
    el.style.setProperty('--look-x', `${((dx / far) * k).toFixed(2)}px`)
    el.style.setProperty('--look-y', `${((dy / far) * k).toFixed(2)}px`)
  }

  const pick = async (id: PartId) => {
    wanted.current = id
    setPart(id)
    const scene = postScene.current
    if (scene) {
      if (id !== part) setOpen(false)
      await scene.pick(id, partOf(id).dial)
      if (wanted.current !== id) return
    }
    if (id !== part) {
      play('thunk')
      say('drop')
    }
    setOpen(true)
  }
  const back = () => {
    const id = part
    wanted.current = null
    setOpen(false)
    setPart(null)
    postScene.current?.back()
    const i = HARD_PARTS.findIndex((each) => each.id === id)
    spots.current[Math.max(0, i)]
      ?.querySelector('input')
      ?.focus({ preventScroll: true })
  }
  const send = () => {
    setPosted(part)
    play('thunk')
    say('stamp')
    void postScene.current?.post()
  }

  return (
    <>
      <Half half={night} stop={STOP.night} className={styles.night}>
        <Opener theme={SLEEVES.contact} />
        <Beat from={0} to={0.55} stay className={styles.title}>
          <Stretch id="contact-title" lines={TITLE} drop={1} most={158} />
        </Beat>
        <div
          ref={machine}
          className={styles.counter}
          data-built={postBuilt}
          data-writing={open}
        >
          <div className={styles.post}>
            <PostDrawing dial={part ? partOf(part).dial : undefined} />
          </div>
          <div ref={postHost} className={styles.canvas} aria-hidden="true" />
          <Parts
            value={part}
            posted={posted}
            live={postBuilt === 'live'}
            spots={spots}
            onPick={(id) => void pick(id)}
            onLook={(id) => postScene.current?.look(id)}
          />
          <Direct onHello={() => void pick('hi')} />
        </div>
        {/* The small sun makes room for the slip on a phone. */}
        {open && part && window.innerWidth <= 760 ? (
          <i hidden data-sun="hidden" data-sun-lead />
        ) : null}
        {open && part ? (
          <Slip
            id={part}
            posted={posted === part}
            draft={draft}
            onDraft={setDraft}
            onPost={send}
            onStamp={() => say('stamp')}
            onBack={back}
          />
        ) : null}
      </Half>
      <Half
        half={morning}
        stop={STOP.morning}
        className={styles.morning}
        onPointerMove={watch}
      >
        <svg
          ref={sun}
          className={styles.sun}
          viewBox="-60 -60 120 120"
          aria-hidden="true"
          focusable="false"
        >
          <g className={styles.rays}>
            {Array.from({ length: 14 }, (_, i) => (
              <path
                key={i}
                d="M-5 -43L0 -58L5 -43Z"
                transform={`rotate(${(i * 360) / 14})`}
              />
            ))}
          </g>
          <circle r="37" />
          <g className={styles.eyes}>
            <ellipse cx="-12" cy="-6" rx="3.6" ry="5.4" />
            <ellipse cx="12" cy="-6" rx="3.6" ry="5.4" />
          </g>
          <path d="M-15 9Q0 24 15 9" />
        </svg>
        <Delay by={WORD}>
          <Opener theme={SLEEVES.back} />
        </Delay>
        <div className={styles.field} data-built={dawnBuilt}>
          <div className={styles.flat}>
            <ScriptWord text="himaone" className={styles.name} />
            <span className={styles.solvedFlat}>
              <PartDrawing id={falls} solved />
            </span>
            <PileDrawing />
          </div>
          <div ref={dawnHost} className={styles.canvas} aria-hidden="true" />
          <Stickers taken={dawnBuilt !== 'live'} />
          {dawnBuilt === 'live' ? (
            <>
              <div ref={tag} className={styles.tag} data-open={noted}>
                <button
                  type="button"
                  aria-expanded={noted}
                  aria-label={`${partOf(falls).name}, in the morning`}
                  onClick={() => {
                    setNoted(!noted)
                    dawnScene.current?.nudge()
                  }}
                >
                  <Hanko />
                </button>
                <p hidden={!noted}>{partOf(falls).note}</p>
              </div>
              {items.length ? (
                <ul className={styles.taken} aria-label="What you took">
                  {items.map((item, i) => (
                    <li
                      key={item.id}
                      ref={(node) => {
                        taken.current[i] = node
                      }}
                      style={{ '--tone': item.color } as CSSProperties}
                    >
                      <Out href={item.href}>{item.title}</Out>
                    </li>
                  ))}
                </ul>
              ) : null}
            </>
          ) : null}
        </div>
        <footer className={styles.foot} role="contentinfo">
          <h2 id="outro-title" className="sr-only">
            Good morning
          </h2>
          <nav aria-label="Sections">
            {CHAPTERS.filter((c) => c.id !== 'home').map((chapter) => (
              <a key={chapter.id} href={`#${chapter.id}`}>
                {chapter.label}
              </a>
            ))}
          </nav>
          <p>
            <a href={CONTACT.href}>Email</a>
            {SOCIALS.map((social) => (
              <Out key={social.label} href={social.href}>
                {social.label}
              </Out>
            ))}
            <span>Designed and built by Aditya Himawan, Jakarta</span>
          </p>
          <NextDay className={styles.again} label="Play side A again" />
        </footer>
      </Half>

      {word}
      <SunPath
        stops={[
          { at: 0, x: 0.88, y: 0.16, size: 84, form: 'face' },
          {
            at: 1.2,
            x: 0.9,
            y: 0.17,
            tall: [0.84, 0.79],
            size: 74,
            form: 'face',
          },
          {
            at: LIFT[0],
            x: 0.9,
            y: 0.17,
            tall: [0.84, 0.79],
            size: 74,
            form: 'face',
          },
          { at: LIFT[0] + 0.45, x: 0.72, y: 1.12, size: 120, form: 'face' },
          { at: LIFT[0] + 0.5, x: 0.72, y: 1.2, size: 120, form: 'hidden' },
        ]}
      />
    </>
  )
}

/**
 * The end of the page: Contact, and the morning under it. At night a hard part
 * is posted; the pink sleeve goes up like a sheet, and it lands solved. See
 * `plan.md`, section 18.
 */
export function Ending() {
  return (
    <div className={styles.ending}>
      <Sleeve id="contact" theme={SLEEVES.contact} run={RUN} last>
        <Scene />
      </Sleeve>
      {/* Where the morning is, for links and for the header. */}
      <span
        id="outro"
        className={styles.outro}
        style={{ top: `${LIFT[1] * 100}svh` }}
      />
    </div>
  )
}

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
import { PileDrawing, PostboxDrawing } from './drawings'
import type { MorningScene } from './model/morning'
import type { PostboxScene, Words } from './model/postbox'
import { Direct, Note, Postcard, type Draft } from './postcard'
import { Sky, Sunrise, type SunriseHandle } from './sunrise/sunrise'
import styles from './ending.module.css'

/* All in screens since the pink sleeve covered the page. */
const RUN = 4.4
/** The postbox and the card come up from below. */
const RISE = [0.42, 0.76] as const
/** The heavy words land here, and everything hops. */
const LANDS = 0.8
/** From here the sun is the stamp. */
const STAMP = 0.95
/** The pink sheet goes up. */
const LIFT = [2.2, 3.1] as const
/** The first train leaves, and the letter with it; below AGAIN it all rewinds. */
const DEPART = 2.6
const AGAIN = 2.3
/** 朝 starts to land. */
const WORD = 2.75
/** The name stands up. */
const NAME = 3
/** Where to scroll to, to write or to read the morning. */
const STOP = { night: 1.35, morning: 4.1 } as const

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
  onPointerDown,
  children,
}: {
  stop: number
  onPointerMove?: (event: React.PointerEvent) => void
  onPointerDown?: (event: React.PointerEvent) => void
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
      onPointerDown={onPointerDown}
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
  /** Being written, in the air, or in the box. */
  const [card, setCard] = useState<'open' | 'going' | 'gone'>('open')
  const [draft, setDraft] = useState<Draft>({ name: '', message: '' })
  const [word, say] = useSoundWord()
  const night = useRef<HTMLDivElement>(null)
  const morning = useRef<HTMLDivElement>(null)
  const counter = useRef<HTMLDivElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const city = useRef<SunriseHandle>(null)
  const taken = useRef<(HTMLLIElement | null)[]>([])
  const was = useRef(0)
  const awake = useRef(false)
  const risen = useRef(false)
  const light = useRef(0)

  const items = haul.items.slice(-6)
  const posted = useRef(false)
  const now = useRef({ items })
  useEffect(() => {
    now.current = { items }
  })

  const {
    host: boxHost,
    scene: boxScene,
    built: boxBuilt,
  } = useScene<PostboxScene>(async (host, on) => {
    const { mountPostbox } = await import('./model/postbox')
    return mountPostbox(host, on)
  })
  const {
    host: dawnHost,
    scene: dawnScene,
    built: dawnBuilt,
  } = useScene<MorningScene>(async (host, on) => {
    const { mountMorning } = await import('./model/morning')
    return mountMorning(host, {
      ...on,
      moved: (things) =>
        taken.current.forEach((el, i) => {
          if (!el) return
          const { x, y } = things[i] ?? { x: -999, y: 0 }
          // Not there yet: out of sight, and out of the way of the Tab key.
          el.style.visibility = x < -900 ? 'hidden' : ''
          el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
        }),
    })
  })

  // Built after the reader got there: put the morning right.
  useEffect(() => {
    if (dawnBuilt !== 'live') return
    dawnScene.current?.light(light.current)
    if (risen.current) dawnScene.current?.settle(now.current.items)
  }, [dawnBuilt, dawnScene])
  // The sun has somewhere else to be.
  useEffect(() => {
    window.dispatchEvent(new Event('sunny:wake'))
  }, [card])
  useEffect(
    () => () => void document.documentElement.style.removeProperty('--grain'),
    [],
  )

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
    const dawn = still ? 1 : clamp((screens - DEPART) / 0.95)
    b.style.setProperty('--dawn', dawn.toFixed(3))
    const up = still ? 1 : clamp((screens - LIFT[0]) / 1.05)
    city.current?.at(1 - (1 - up) ** 2, dawn)
    light.current = dawn
    dawnScene.current?.light(dawn)
    // Paper grain is for paper. On a glossy name it looks like dust.
    const page = document.documentElement.style
    if (lift > 0.5 && !still) page.setProperty('--grain', '0')
    else if (was.current > LIFT[0] - 0.5) page.removeProperty('--grain')

    boxScene.current?.setLive(lift < 1)
    boxScene.current?.door(lift > 0 && posted.current ? 1 : 0)
    dawnScene.current?.setLive(lift > 0)
    city.current?.setLive(lift > 0)
    if (counter.current && !still) {
      const k = clamp((screens - RISE[0]) / (RISE[1] - RISE[0]))
      counter.current.style.translate = `0 ${((1 - k) ** 3 * 84).toFixed(2)}svh`
    }
    a
      .querySelector('[data-stamp]')
      ?.toggleAttribute('data-sun-lead', still || screens > STAMP)
    // Down only: the words land beside it once each time they fall.
    if (was.current < LANDS && screens >= LANDS && screens < LANDS + 0.6)
      boxScene.current?.jolt()

    if (still) {
      was.current = screens
      return
    }
    const jumped = screens - was.current > 0.8
    if (!awake.current && screens >= DEPART) {
      awake.current = true
      const exit = boxScene.current?.exit()
      city.current?.depart(
        posted.current,
        jumped || !exit
          ? null
          : new DOMRect(
              exit.x,
              Math.max(-60, (1 - lift) * window.innerHeight - 90),
            ),
      )
    } else if (awake.current && screens < AGAIN) {
      awake.current = false
      city.current?.close()
    }
    if (!risen.current && screens >= NAME) {
      risen.current = true
      b.dataset.awake = 'true'
      // Someone who jumped here finds the morning as it is.
      if (jumped) dawnScene.current?.settle(now.current.items)
      else dawnScene.current?.rise(now.current.items)
    } else if (risen.current && screens < WORD - 0.1) {
      risen.current = false
      b.dataset.awake = 'false'
      dawnScene.current?.sleep()
    }
    was.current = screens
  })

  const send = async (words: Words) => {
    const el = form.current
    if (!el || card !== 'open') return
    posted.current = true
    play('thunk')
    say('stamp')
    const from = el.getBoundingClientRect()
    // The box round a tilted card is larger than the card.
    const rect = new DOMRect(
      from.x + (from.width - el.offsetWidth) / 2,
      from.y + (from.height - el.offsetHeight) / 2,
      el.offsetWidth,
      el.offsetHeight,
    )
    setCard('going')
    if (calm()) return setCard('gone')
    if (boxScene.current && boxBuilt === 'live')
      await boxScene.current.post(rect, -2, words)
    else await new Promise((done) => setTimeout(done, 520))
    play('thunk')
    setCard('gone')
  }
  const again = () => {
    setDraft({ ...draft, message: '' })
    setCard('open')
    requestAnimationFrame(() =>
      form.current?.querySelector('textarea')?.focus({ preventScroll: true }),
    )
  }

  return (
    <>
      <Half half={night} stop={STOP.night} className={styles.night}>
        <Opener theme={SLEEVES.contact} />
        <Beat from={0} to={0.55} stay className={styles.title}>
          <Stretch id="contact-title" lines={TITLE} drop={1} most={118} />
        </Beat>
        <div
          ref={counter}
          className={styles.counter}
          data-built={boxBuilt}
          data-card={card}
        >
          <PostboxDrawing className={styles.box} />
          <div className={styles.desk}>
            {card === 'gone' ? (
              <Note onAgain={again} />
            ) : (
              <Postcard
                ref={form}
                flying={card === 'going'}
                draft={draft}
                onDraft={setDraft}
                onKey={() => boxScene.current?.tap()}
                onPost={(words) => void send(words)}
                onStamp={() => say('stamp')}
              />
            )}
          </div>
          {/* Over the card, so the card can fly; it lets every press through. */}
          <div ref={boxHost} className={styles.canvas} aria-hidden="true" />
          <Direct />
        </div>
      </Half>

      <Half
        half={morning}
        stop={STOP.morning}
        className={styles.morning}
        onPointerMove={(event) => city.current?.watch(event)}
        onPointerDown={(event) => {
          if (city.current?.hits(event.clientX, event.clientY)) play('chime')
        }}
      >
        <Sky />
        <Delay by={WORD}>
          <Opener theme={SLEEVES.back} />
        </Delay>
        <div className={styles.field} data-built={dawnBuilt}>
          <Sunrise handle={city} />
          <div className={styles.flat}>
            <ScriptWord text="himaone" className={styles.name} />
            <PileDrawing className={styles.heap} />
            <PileDrawing className={styles.heap} />
          </div>
          <div ref={dawnHost} className={styles.canvas} aria-hidden="true" />
          <Stickers taken={dawnBuilt !== 'live'} />
          {dawnBuilt === 'live' && items.length ? (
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
          {
            at: 0,
            x: 0.6,
            y: 0.17,
            tall: [0.82, 0.24],
            size: 84,
            form: 'face',
          },
          {
            at: 1,
            x: 0.6,
            y: 0.17,
            tall: [0.82, 0.24],
            size: 84,
            form: 'face',
          },
        ]}
      />
    </>
  )
}

/**
 * The end of the page: Contact, and the morning under it. At night a card is
 * posted; the pink sleeve goes up like a sheet, and the letter leaves on the
 * first train. See `plan.md`, section 19.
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

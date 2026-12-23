'use client'

import Link from 'next/link'
import { Volume2, VolumeX } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { WORK_PROJECTS } from '@/data/projects'
import { DESIGN_CASES, type DesignCase } from '@/features/case-library/cases'

import { take, useHaul, winGold } from '../night/haul'
import { play, setSound, useSound } from '../night/sound'
import { clamp, prefersStill, useProgress } from '../night/use-progress'
import { buy, isLucky, toneOf, type Action, type Purchase } from './catalogue'
import { Fit } from './fit'
import { Gachapon } from './gachapon'
import { DOORS, GACHA, MACHINE, shotAt } from './layout'
import { Machine } from './machine'
import type { MartScene } from './model/mart-scene'
import { CollectionPopup, ProjectPopup, SystemPopup } from './popups'
import { Receipt } from './receipt'
import styles from './mart.module.css'

const FALL = 820
type Open =
  | { kind: 'project'; slug: string }
  | { kind: 'system'; slug: string }
  | { kind: 'card' }
  | null

/**
 * 00:00 — Work. The only light left on is a shop: a vending machine full of
 * releases, two capsule machines full of design systems, and a receipt.
 */
export function Mart({
  designCases = DESIGN_CASES,
}: {
  designCases?: readonly DesignCase[]
}) {
  const projects = WORK_PROJECTS
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLElement>(null)
  const scene = useRef<MartScene | null>(null)
  const at = useRef(0)
  const settle = useRef(0)
  const drawn = useRef('')
  const [still, setStill] = useState(false)
  const [built, setBuilt] = useState(false)
  const [open, setOpen] = useState<Open>(null)
  const [lucky, setLucky] = useState('')
  // The last customer left the newest release in the slot.
  const [purchase, setPurchase] = useState<Purchase>({
    phase: 'ready',
    item: projects[0].slug,
  })
  const held = useRef(purchase)
  const timers = useRef<number[]>([])
  const sound = useSound()
  const haul = useHaul()
  const found = haul.items
    .filter((item) => item.kind === 'system')
    .map((item) => item.id.slice(2))

  const bagProject = useCallback(
    (slug: string) => {
      const index = projects.findIndex((p) => p.slug === slug)
      take({
        id: `p:${slug}`,
        kind: 'project',
        title: projects[index].title,
        href: `/projects/${slug}`,
        color: toneOf(index),
      })
    },
    [projects],
  )

  const act = useCallback(
    function act(action: Action) {
      const step = buy(held.current, action)
      held.current = step.state
      setPurchase(step.state)
      if (step.bag) bagProject(step.bag)
      if (step.open) setOpen({ kind: 'project', slug: step.open })
      if (!step.drop) return
      setLucky('')
      play('coin')
      // The sun is the coin: it goes in, and drops back out.
      const coin = stage.current?.querySelector<HTMLElement>('[data-sun]')
      if (coin) {
        coin.dataset.sun = 'hidden'
        window.dispatchEvent(new Event('sunny:wake'))
      }
      const slug = step.drop
      timers.current.forEach((t) => window.clearTimeout(t))
      timers.current = [
        window.setTimeout(
          () => {
            if (held.current.item === slug) act({ type: 'landed' })
            const won = isLucky()
            const digit = () => Math.floor(Math.random() * 10)
            setLucky(won ? '7777' : `${digit()}${digit()}${digit()}${digit()}`)
            if (won) {
              winGold()
              play('chime')
            }
          },
          prefersStill() ? 0 : FALL,
        ),
        window.setTimeout(() => {
          if (coin) coin.dataset.sun = 'coin'
          window.dispatchEvent(new Event('sunny:wake'))
        }, FALL + 250),
      ]
    },
    [bagProject],
  )
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  /** Put the camera, both the flat one and the 3D one, at `p`. */
  const frame = useCallback((p: number) => {
    at.current = p
    const el = stage.current
    if (!el || prefersStill()) return
    const [vw, vh] = [document.documentElement.clientWidth, window.innerHeight]
    const shot = shotAt(p, vw, vh)
    if (heading.current)
      heading.current.style.opacity = String(clamp(1 - (p - 0.12) * 14))
    const to = `translate(${vw / 2 - shot.x * shot.s}px, ${vh / 2 - shot.y * shot.s}px) scale(${shot.s})`
    if (to !== drawn.current) {
      drawn.current = to
      // While the camera moves, scale the picture already drawn; redraw it
      // sharp once the camera rests.
      el.style.willChange = 'transform'
      el.style.transform = to
      window.clearTimeout(settle.current)
      settle.current = window.setTimeout(() => {
        el.style.willChange = ''
      }, 160)
    }
    scene.current?.view(shot, vw, vh)
    if (section.current)
      section.current.dataset.view =
        p < 0.2 ? 'shop' : p < 0.62 ? 'machine' : 'capsules'
    window.dispatchEvent(new Event('sunny:wake'))
  }, [])
  useProgress(section, frame, 0, false)

  useEffect(() => {
    const reduced = prefersStill()
    const media = requestAnimationFrame(() => setStill(reduced))
    const again = () => frame(at.current)
    window.addEventListener('resize', again)
    frame(at.current)
    return () => {
      cancelAnimationFrame(media)
      window.removeEventListener('resize', again)
    }
  }, [frame])

  /* The 3D shop is built as the reader gets near, and drawn only while seen. */
  useEffect(() => {
    const el = section.current
    if (!el || prefersStill()) return
    let gone = false
    let loading = false
    let visible = false
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || loading) return
        loading = true
        void import('./model/mart-scene').then(({ mountMart }) => {
          if (gone || !host.current) return
          scene.current = mountMart(host.current, () => setBuilt(false))
          if (!scene.current) return
          setBuilt(true)
          frame(at.current)
          scene.current.setLive(visible)
        })
      },
      { rootMargin: '150% 0px' },
    )
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      scene.current?.setLive(visible)
    })
    near.observe(el)
    seen.observe(el)
    return () => {
      gone = true
      near.disconnect()
      seen.disconnect()
      scene.current?.dispose()
      scene.current = null
    }
  }, [frame])

  const machine = (
    <Machine
      projects={projects}
      purchase={purchase}
      lucky={lucky}
      onPress={(slug) => act({ type: 'press', slug })}
      onTake={() => act({ type: 'take' })}
    />
  )
  const gachapon = (
    <Gachapon
      cases={designCases}
      found={found}
      onCard={() => setOpen({ kind: 'card' })}
      onDraw={(slug) => {
        const index = designCases.findIndex((c) => c.slug === slug)
        take({
          id: `s:${slug}`,
          kind: 'system',
          title: designCases[index].name,
          href: designCases[index].href,
          color: toneOf(index),
        })
        setOpen({ kind: 'system', slug })
      }}
    />
  )
  const system =
    open?.kind === 'system'
      ? designCases.find((c) => c.slug === open.slug)
      : undefined

  return (
    <section
      ref={section}
      id="work"
      className={styles.mart}
      data-still={still}
      data-3d={built}
      data-view="shop"
      data-sun-stage
      aria-labelledby="work-title"
    >
      <div className={styles.pin}>
        <div ref={host} className={styles.world} aria-hidden="true" />

        <header ref={heading} className={styles.heading}>
          <p>00:00 · 深夜 HIMA MART, open all night</p>
          <h2 id="work-title">Work that shipped.</h2>
          <p className={styles.sub}>
            {projects.length} releases in the machine, {designCases.length}{' '}
            design systems in the capsules. Press one, then take it.
          </p>
        </header>

        {still ? (
          <div className={styles.flow}>
            <Fit width={MACHINE.w} height={MACHINE.h}>
              {machine}
            </Fit>
            <Fit width={GACHA.w} height={GACHA.h}>
              {gachapon}
            </Fit>
            <Link className={styles.browse} href="/projects">
              Browse all projects ↗
            </Link>
          </div>
        ) : (
          <div ref={stage} className={styles.stage}>
            <div className={styles.flat} aria-hidden="true">
              <span className={styles.flatShop} />
              <span className={styles.flatSign}>
                HIMA MART 暇 <i>24</i>
              </span>
              <span className={styles.flatLamp} />
              <span className={styles.flatGround} />
            </div>
            <Link
              href="/projects"
              className={styles.doors}
              style={{
                left: DOORS.x,
                top: DOORS.y,
                width: DOORS.w,
                height: DOORS.h,
              }}
              onPointerEnter={() => {
                scene.current?.setDoors(true)
                play('chime')
              }}
              onPointerLeave={() => scene.current?.setDoors(false)}
              onFocus={() => scene.current?.setDoors(true)}
              onBlur={() => scene.current?.setDoors(false)}
            >
              <span>Browse all projects ↗</span>
            </Link>
            <div
              className={styles.spot}
              style={{ left: MACHINE.x, top: MACHINE.y }}
            >
              {machine}
            </div>
            <div
              className={styles.spot}
              style={{ left: GACHA.x, top: GACHA.y }}
            >
              {gachapon}
            </div>
          </div>
        )}

        <div className={styles.tools}>
          <button
            type="button"
            aria-pressed={sound}
            onClick={() => {
              setSound(!sound)
              if (!sound) play('chime')
            }}
          >
            {sound ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
            <span>Sound {sound ? 'on' : 'off'}</span>
          </button>
          <details data-lenis-prevent>
            <summary>Whole list</summary>
            <div>
              <ul>
                {projects.map((project) => (
                  <li key={project.slug}>
                    <Link href={`/projects/${project.slug}`}>
                      {project.title}
                    </Link>{' '}
                    <span>
                      {project.genre}, {project.year}
                    </span>
                  </li>
                ))}
              </ul>
              <ul>
                {designCases.map((item) => (
                  <li key={item.slug}>
                    <a href={item.href}>{item.name}</a>{' '}
                    <span>design system</span>
                  </li>
                ))}
              </ul>
            </div>
          </details>
        </div>
        <Receipt />
      </div>

      {open?.kind === 'project' ? (
        <ProjectPopup
          projects={projects}
          slug={open.slug}
          onClose={() => {
            const slug = open.slug
            setOpen(null)
            // The slot is empty now: give focus back to that shelf.
            requestAnimationFrame(() =>
              section.current
                ?.querySelector<HTMLElement>(`[data-slug="${slug}"]`)
                ?.focus({ preventScroll: true }),
            )
          }}
          onStep={(slug) => {
            bagProject(slug)
            setOpen({ kind: 'project', slug })
          }}
        />
      ) : null}
      {system ? (
        <SystemPopup
          item={system}
          tone={toneOf(designCases.indexOf(system))}
          onClose={() => setOpen(null)}
        />
      ) : null}
      {open?.kind === 'card' ? (
        <CollectionPopup
          cases={designCases}
          found={found}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </section>
  )
}

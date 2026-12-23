'use client'

import dynamic from 'next/dynamic'
import { useRef } from 'react'

import type { DesignCase } from '@/features/case-library'
import { DESIGN_CASES } from '@/features/case-library/cases'

import { CityHero } from '../hero/city-hero'
import {
  ChangeJoin,
  DoorsJoin,
  HorizonJoin,
  LightsJoin,
  SlotJoin,
  TicketJoin,
} from '../night/joins'
import { Sun } from '../night/sun'
import { ChapterRail } from './chapter-rail'
import { SiteFooter } from './site-footer'
import { SiteHeader } from './site-header'
import { useLandingMotion } from './use-landing-motion'
import { usePagePosition } from './use-page-position'
import styles from './studio.module.css'

/* Every scene is rendered on the server, so its words are in the page's HTML;
   its own code is split off the critical path. */
const Carriage = dynamic(() =>
  import('../carriage/carriage').then((mod) => mod.Carriage),
)
const Alley = dynamic(() => import('../alley/alley').then((mod) => mod.Alley))
const Mart = dynamic(() => import('../mart/mart').then((mod) => mod.Mart))
const Works = dynamic(() => import('../works/works').then((mod) => mod.Works))
const Post = dynamic(() => import('../post/post').then((mod) => mod.Post))
const Morning = dynamic(() =>
  import('../post/morning').then((mod) => mod.Morning),
)

/**
 * The Sun's Night Off: after the hero the sun clocks off, and every scene is
 * where it goes next, until it rises again behind the footer. See `docs/night-off-plan.md`.
 */
export default function Studio({
  designCases,
}: {
  designCases?: readonly DesignCase[]
} = {}) {
  const { active, scrolled, footerVisible } = usePagePosition()
  const rootRef = useRef<HTMLDivElement>(null)
  useLandingMotion(rootRef)

  return (
    <div ref={rootRef} className={`${styles.root} ${styles.grain}`}>
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:rounded-full focus:bg-[var(--butter)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--ink)]"
      >
        Skip to content
      </a>

      <SiteHeader
        active={active}
        scrolled={scrolled}
        footerVisible={footerVisible}
      />
      {footerVisible ? null : <ChapterRail active={active} />}

      <main>
        <CityHero systems={designCases?.length ?? DESIGN_CASES.length} />
        <TicketJoin />
        <Carriage />
        <DoorsJoin />
        <Alley />
        <LightsJoin />
        <Mart designCases={designCases} />
        <SlotJoin />
        <Works />
        <ChangeJoin />
        <Post />
        <HorizonJoin />
      </main>

      <div data-sun-stage>
        <Morning />
        <SiteFooter />
      </div>
      <Sun />
    </div>
  )
}

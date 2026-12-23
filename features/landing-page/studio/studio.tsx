'use client'

import dynamic from 'next/dynamic'

import type { DesignCase } from '@/features/case-library'
import { DESIGN_CASES } from '@/features/case-library/cases'

import { CityHero } from '../hero/city-hero'
import { Sun } from '../night/sun'
import { ChapterRail } from './chapter-rail'
import { SiteHeader } from './site-header'
import { usePagePosition } from './use-page-position'
import styles from './studio.module.css'

/* Rendered on the server, so its words are in the page's HTML; its own code is
   split off the critical path. */
const SideA = dynamic(() => import('../side-a/side-a').then((mod) => mod.SideA))

/** The hero, then one record: six sleeves under one sun. See `plan.md`. */
export default function Studio({
  designCases,
}: {
  designCases?: readonly DesignCase[]
} = {}) {
  const { active, scrolled, footerVisible } = usePagePosition()

  return (
    <div className={`${styles.root} ${styles.grain}`}>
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
        <SideA cases={designCases ?? DESIGN_CASES} />
      </main>
      <Sun />
    </div>
  )
}

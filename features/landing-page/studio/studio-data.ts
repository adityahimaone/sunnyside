import { WORK_PROJECTS } from '@/data/projects'
import { DESIGN_CASES } from '@/features/case-library/cases'

import { HIDDEN } from '../journey/stops'

/**
 * The landing page is one continuous side: a studio wall the reader scrolls
 * past. The colours are shared with the sticker-slap footer at the bottom, so
 * the last frame is already in the first one.
 */
export const PALETTE = {
  paper: '#f3ecdf',
  paperHi: '#fffaf1',
  paperLo: '#e9dfcf',
  ink: '#191a2e',
  muted: '#5f5b6e',
  line: 'rgba(25, 26, 46, 0.16)',
  cobalt: '#3d53d6',
  cobaltInk: '#2c3cae',
  cobaltWash: '#e8ebff',
  tangerine: '#ff6a2b',
  butter: '#ffd23f',
  pink: '#ffb6e1',
  mint: '#b7e4c7',
  sky: '#a9c8ff',
} as const

export const CONTACT = {
  email: 'adityahimaone@gmail.com',
  href: 'mailto:adityahimaone@gmail.com',
  location: 'Jakarta, Indonesia',
  timezone: 'GMT+7',
  resume: '/resume.pdf',
  resumeFallback:
    'https://drive.google.com/file/d/1Vq0a4tlHm4N0BVWSjitHHcppUvX5J_09/view?usp=sharing',
} as const

export const SOCIALS = [
  { label: 'GitHub', href: 'https://github.com/adityahimaone' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/adityahimaone' },
  { label: 'X', href: 'https://x.com/adityahimaone' },
] as const

const ALL_CHAPTERS = [
  { id: 'home', label: 'Intro', number: '00', time: '17:42' },
  { id: 'about', label: 'About', number: '01', time: '18:10' },
  { id: 'showcase', label: 'Show & tell', number: '02', time: '20:30' },
  { id: 'work', label: 'Work', number: '03', time: '00:00' },
  { id: 'skills', label: 'Skills', number: '04', time: '02:00' },
  { id: 'contact', label: 'Contact', number: '05', time: '04:50' },
] as const

export type ChapterId = (typeof ALL_CHAPTERS)[number]['id']

export const CHAPTERS = ALL_CHAPTERS.filter(
  (chapter) => !HIDDEN.includes(chapter.id),
)

/** Every piece on the shelf: shipped releases plus the documented systems. */
export const CATALOGUE_SIDES = WORK_PROJECTS.length + DESIGN_CASES.length

export const HERO_FACTS = [
  { value: '4+', label: 'years professional experience' },
  { value: '15k+', label: 'people using the work' },
  { value: String(CATALOGUE_SIDES), label: 'sides in the catalogue' },
] as const

/**
 * The day job, opened up. The row above says what the title is; these say where
 * it was earned. Nothing here repeats the paragraphs, so the list stays a
 * roster and not a second résumé.
 */
export const JOBS = [
  {
    company: 'Fast 8 Group (PT Fatiha Sakti)',
    role: 'Frontend SaaS Developer',
    place: 'Jakarta',
    period: 'Oct 2022 to now',
  },
  {
    company: '80&Company',
    role: 'Fullstack Developer',
    place: 'Kyoto',
    period: 'Apr to Sep 2024',
  },
  {
    company: 'PT Unzyp Solusi Teknologi',
    role: 'Frontend ReactJS Developer',
    place: 'Jakarta',
    period: 'Jun to Sep 2022',
  },
] as const

export const ABOUT_FACTS = [
  {
    key: 'Day job',
    value:
      'Frontend SaaS Developer at Fast 8 Group (PT Fatiha Sakti), working on product interfaces.',
  },
  {
    key: 'Practice',
    value:
      'React, TypeScript, and Next.js. Mostly design systems, UI architecture, and interactive motion built straight in code.',
  },
  {
    key: 'Home',
    value:
      'Jakarta, GMT+7. Remote-friendly, chronically online at reasonable hours.',
  },
  {
    key: 'Off-screen',
    value: 'Watching movies, listening to music, coffee in reach.',
  },
] as const

export const PRINCIPLES = [
  {
    number: '01',
    title: 'Keep screens obvious.',
    line: "If a new teammate can't tell what a screen does in a few seconds, it needs another pass.",
  },
  {
    number: '02',
    title: 'Motion with a job.',
    line: "Animations should clarify state changes or give feedback when you click something. If it's only there to look busy, I cut it.",
  },
  {
    number: '03',
    title: 'Easy for the next person.',
    line: "Whoever opens this file next won't have my context. Clear types, shared tokens, and plain naming save everyone time.",
  },
] as const

export type ShowcaseStudy = {
  id: string
  title: string
  year: string
  tags: readonly string[]
  blurb: string
  madeWith: string
  favourite: string
}

export const SHOWCASE_STUDIES: readonly ShowcaseStudy[] = [
  {
    id: 'sun-club',
    title: 'Sun Club',
    year: '2026',
    tags: ['poster', 'type', 'colour'],
    blurb:
      'A membership card for a club that only exists on this page. Built to test how loud a single warm colour can be when the type stays quiet.',
    madeWith: 'CSS gradients, repeating conic rays, and a single circle',
    favourite:
      'The rays are one repeated gradient. Change a single custom property and the whole poster swings.',
  },
  {
    id: 'peel-here',
    title: 'Peel Here',
    year: '2026',
    tags: ['stickers', 'print', 'system'],
    blurb:
      'A sticker sheet drawn in code: nine die-cut shapes with a shared white outline and dashed cut lines.',
    madeWith: 'Inline SVG, a shared clipping technique, no image files',
    favourite:
      'The white border is the same 11px stroke on every shape, so a heart and a bolt feel like siblings.',
  },
  {
    id: 'type-tray',
    title: 'Type Tray',
    year: '2025',
    tags: ['type', 'specimen', 'layout'],
    blurb:
      'A type specimen for the three fonts on this site: display headings, body copy, and small mono labels.',
    madeWith: 'Syne, Geist and Geist Mono, set in the browser',
    favourite:
      'The mono labels are deliberately tiny. They should read like a ruler, not a headline.',
  },
  {
    id: 'spring-study',
    title: 'Spring Study',
    year: '2025',
    tags: ['motion', 'interaction', 'curves'],
    blurb:
      'A quick test comparing three curves over the same distance to see when bounce feels lively and when it feels slow.',
    madeWith: 'CSS transitions, three curves, a lot of watching dots',
    favourite:
      'The loose curve is the most fun to watch and the worst choice for a real button.',
  },
]

export type SkillGroup = {
  id: string
  eyebrow: string
  title: string
  line: string
  skills: readonly string[]
  tone: 'cobalt' | 'butter' | 'pink' | 'paper'
}

export const SKILL_GROUPS: readonly SkillGroup[] = [
  {
    id: 'build',
    eyebrow: 'Daily drivers',
    title: 'Build',
    line: 'My day-to-day stack. I spend just as much time on typed APIs, clear loading states, and usable error screens as I do on the happy path.',
    skills: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Node.js'],
    tone: 'cobalt',
  },
  {
    id: 'motion',
    eyebrow: 'Interaction',
    title: 'Motion',
    line: 'Springs, scroll transitions, and UI feedback built with Motion for React, GSAP, and native browser APIs.',
    skills: ['Motion', 'GSAP', 'CSS transitions', 'WAAPI'],
    tone: 'butter',
  },
  {
    id: 'systems',
    eyebrow: 'Foundations',
    title: 'Systems',
    line: 'Design tokens, accessible components, and performance checks so interfaces hold up outside my own laptop.',
    skills: ['Design systems', 'Accessibility', 'Performance', 'Playwright'],
    tone: 'pink',
  },
  {
    id: 'also',
    eyebrow: 'Supporting tools',
    title: 'The rest',
    line: 'Design files, git workflows, deployments, databases, and tests. Enough of the surrounding stack to ship features end to end.',
    skills: ['Figma', 'Git', 'Cloudflare', 'PostgreSQL', 'Vitest', 'Go'],
    tone: 'paper',
  },
]

export const WORK_NOTES = [
  'Product interfaces built for real data and edge cases',
  'Design systems and component libraries teams can maintain',
  'Interactive motion and state transitions in React',
  'Frontend refactors and bug fixes, backed by tests',
] as const

/**
 * Scroll to a chapter. A sleeve says how far past its opener to land, in
 * screens, so a link arrives with the title already in place.
 */
export function scrollToSection(id: string, reduced: boolean) {
  const target = document.getElementById(id)
  if (!target) return
  const land = reduced ? 0 : Number(target.dataset.land ?? 0)
  window.scrollTo({
    top:
      target.getBoundingClientRect().top +
      window.scrollY +
      land * window.innerHeight,
    behavior: reduced ? 'auto' : 'smooth',
  })
}

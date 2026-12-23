'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'

import { WORK_PROJECTS } from '@/data/projects'
import type { DesignCase } from '@/features/case-library/cases'

import { seriesOf, SERIES } from '../machines/series'
import { codeOf, inkOn, toneOf } from '../mart/catalogue'
import { listNames, mailtoWithHaul, sentence, useHaul } from '../night/haul'
import { Glide } from '../obi/glide'
import { Flag, Obi, Sheet } from '../obi/parts'
import { Beat, Passage, Sleeve } from '../obi/sleeve'
import { SunPath } from '../obi/sun-path'
import { SLEEVES } from '../obi/theme'
import { ActOut } from '../obi/type/act'
import { Opener } from '../obi/type/opener'
import { Sentence } from '../obi/type/sentence'
import { SheetOver } from '../obi/type/sheet-over'
import { useSoundWord } from '../obi/type/sound-word'
import { Stretch } from '../obi/type/stretch'
import { NextDay } from '../post/next-day'
import { Atom, Sun as SunMark } from '../studio/doodles'
import { ScriptWord } from '../studio/script-word'
import {
  ABOUT_FACTS,
  CHAPTERS,
  CONTACT,
  PRINCIPLES,
  SKILL_GROUPS,
  SOCIALS,
  WORK_NOTES,
} from '../studio/studio-data'
import { Names } from './names'
import { Platforms } from './platforms'
import base from '../obi/base.module.css'
import styles from './side-a.module.css'

const TITLES = {
  about: ['I make the', 'interface and', 'the thing', 'behind it.'],
  aboutTall: ['I make', 'the inter-', 'face and', 'the thing', 'behind it.'],
  showcase: ['Small studies,', 'made after', 'hours.'],
  showcaseTall: ['Small', 'studies,', 'made', 'after', 'hours.'],
  work: ['Work that', 'shipped.'],
  workTall: ['Work', 'that', 'shipped.'],
  skills: ['What I', 'reach for.'],
  skillsTall: ['What I', 'reach', 'for.'],
  contact: ['Bring me the', 'hard part.'],
  contactTall: ['Bring', 'me the', 'hard', 'part.'],
}

const NUMBERS = [
  'No',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
]
const TENS = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
]
/** Counts come from the data and are written as words. */
export const inWords = (n: number) =>
  n < 20
    ? NUMBERS[n]
    : n < 100
      ? `${TENS[Math.floor(n / 10)]}${n % 10 ? `-${NUMBERS[n % 10].toLowerCase()}` : ''}`
      : String(n)

const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a
    href={href}
    {...(href.startsWith('http')
      ? { target: '_blank', rel: 'noopener noreferrer' }
      : {})}
  >
    {children}
  </a>
)

function About() {
  const theme = SLEEVES.about
  const [home, practice, off] = [ABOUT_FACTS[2], ABOUT_FACTS[1], ABOUT_FACTS[3]]
  return (
    <Sleeve id="about" theme={theme} run={4.35}>
      <Opener theme={theme} />
      <SunPath
        stops={[
          { at: 0, x: 0.86, y: 0.16, size: 86, form: 'face' },
          { at: 1.1, x: 0.9, y: 0.84, size: 74, form: 'face' },
          { at: 2.25, x: 0.9, y: 0.84, size: 74, form: 'face' },
          { at: 2.8, x: 0.8, y: 0.3, size: 92, form: 'face' },
          { at: 3.3, x: 0.9, y: 0.86, size: 74, form: 'face' },
          {
            at: 4.3,
            x: 0.88,
            y: 0.72,
            tall: [0.86, 0.74],
            size: 84,
            form: 'face',
          },
        ]}
      />
      <Beat from={0} to={0.55}>
        <Stretch
          id="about-title"
          lines={TITLES.about}
          tall={TITLES.aboutTall}
          accent={{ from: 3, color: '#3d53d6' }}
          tallAccent={{ from: 4, color: '#3d53d6' }}
        />
      </Beat>
      <Beat from={0.55} to={1.15}>
        <Sentence
          size="huge"
          pieces={[
            'I’m Aditya',
            {
              key: 'me',
              art: (
                <Image
                  src="/memoji-1.webp"
                  alt=""
                  width={110}
                  height={110}
                  className={styles.memoji}
                />
              ),
            },
            'a design engineer in Jakarta',
            { key: 'sun', art: <SunMark /> },
            'six years into React',
            { key: 'atom', art: <Atom /> },
          ]}
        />
      </Beat>
      <Beat from={1.15} to={1.8}>
        <SheetOver
          giant={<ScriptWord text="hello!" className={styles.hello} />}
        >
          <Sheet
            tape
            obi={<Obi code="A-01" word="人" pattern="ray" color="#ffb6e1" />}
          >
            <p className={styles.read}>
              Over the past several years I&apos;ve built product interfaces for
              teams in manufacturing, developer tools, and finance, mostly where
              a design has to hold up against messy data, real browsers, and
              tight deadlines. I prototype directly in code, shape the component
              API and state behind the UI, and hand off working pull requests
              instead of static specs.
            </p>
            <dl className={styles.facts}>
              {[home, practice, off].map((fact) => (
                <div key={fact.key}>
                  <dt>{fact.key}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
            <p className={styles.links}>
              <Out href="https://letterboxd.com/adityahimaone/">Letterboxd</Out>
              <Out href="https://open.spotify.com/user/212nmrqpklzmvpntgorzpavgq">
                Spotify
              </Out>
            </p>
          </Sheet>
        </SheetOver>
      </Beat>
      <Beat from={1.8} to={2.6} className={styles.full}>
        <Platforms />
      </Beat>
      {PRINCIPLES.map((principle, i) => {
        const cut = [2, 1, 3][i]
        const words = principle.title.split(' ')
        return (
          <Beat
            key={principle.number}
            from={2.6 + i * 0.4}
            to={3 + i * 0.4}
            stay={i === 2}
          >
            <ActOut
              act={(['clear', 'push', 'hand'] as const)[i]}
              lead={words.slice(0, cut).join(' ')}
              rest={words.slice(cut).join(' ')}
            />
          </Beat>
        )
      })}
    </Sleeve>
  )
}

function Studies() {
  const theme = SLEEVES.showcase
  return (
    <Sleeve id="showcase" theme={theme} run={2.75}>
      <Opener theme={theme} />
      <SunPath
        stops={[
          { at: 0, x: 0.88, y: 0.16, size: 84, form: 'lantern' },
          { at: 1.1, x: 0.9, y: 0.8, size: 74, form: 'lantern' },
          {
            at: 1.35,
            x: 0.92,
            y: 0.13,
            tall: [0.88, 0.9],
            size: 78,
            form: 'lantern',
          },
        ]}
      />
      <Beat from={0} to={0.55}>
        <Stretch
          id="showcase-title"
          lines={TITLES.showcase}
          tall={TITLES.showcaseTall}
          accent={{ from: 2, color: '#ff6a2b' }}
          tallAccent={{ from: 4, color: '#ff6a2b' }}
        />
      </Beat>
      <Beat from={0.55} to={2.05} stay>
        <Names />
      </Beat>
    </Sleeve>
  )
}

const Disc = () => (
  <svg viewBox="-50 -50 100 100">
    <circle r="49" fill="#fff" />
    <circle r="43" fill="#ff6a2b" />
    <path d="M0 0L30 -31A43 43 0 0 1 43 0Z" fill="#ffd23f" />
    <circle r="14" fill="#fff" />
    <circle r="6" fill="#191a2e" />
  </svg>
)
const Capsule = ({ color = '#ffb6e1' }: { color?: string }) => (
  <svg viewBox="-50 -50 100 100">
    <circle r="49" fill="#fff" />
    <circle r="41" fill="#fffaf1" />
    <path d="M-41 0a41 41 0 0 0 82 0Z" fill={color} />
    <path d="M-41 0H41" stroke="#191a2e" strokeWidth="6" />
    <circle r="41" fill="none" stroke="#191a2e" strokeWidth="6" />
  </svg>
)

function Work({ cases }: { cases: readonly DesignCase[] }) {
  const theme = SLEEVES.work
  return (
    <Sleeve id="work" theme={theme} run={3.7}>
      <Opener theme={theme} />
      {/* The quiet before the peak: only the sun, falling like a coin. */}
      <SunPath
        stops={[
          { at: 0.45, x: 0.5, y: -0.12, size: 96, form: 'coin' },
          { at: 0.95, x: 0.88, y: 0.84, size: 84, form: 'coin' },
          { at: 1.6, x: 0.88, y: 0.84, size: 84, form: 'coin' },
          {
            at: 2,
            x: 0.93,
            y: 0.13,
            tall: [0.9, 0.94],
            size: 64,
            form: 'coin',
          },
        ]}
      />
      <Beat from={0.1} to={0.75}>
        <Stretch
          id="work-title"
          lines={TITLES.work}
          tall={TITLES.workTall}
          accent={{ from: 1, color: '#ffd23f' }}
          tallAccent={{ from: 2, color: '#ffd23f' }}
          most={210}
        />
      </Beat>
      <Beat from={0.75} to={1.4}>
        <Sentence
          pieces={[
            `${inWords(WORK_PROJECTS.length)} releases`,
            { key: 'cd', art: <Disc /> },
            `in one machine. ${inWords(cases.length)} systems`,
            { key: 'capsule', art: <Capsule /> },
            'in four more.',
          ]}
        />
      </Beat>
      <Beat from={1.4} to={2.25}>
        <p className={styles.stand}>
          HIMA DISC, the vending machine. A plain block for now.
        </p>
        <ul className={styles.discs}>
          {WORK_PROJECTS.map((project, i) => (
            <li key={project.slug}>
              <Link href={`/projects/${project.slug}`}>
                <i
                  style={{ background: toneOf(i), color: inkOn(toneOf(i)) }}
                  aria-hidden="true"
                >
                  {codeOf(i)}
                </i>
                <span>{project.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Beat>
      <Beat from={2.25} to={3} stay>
        <p className={styles.stand}>
          HIMA CAPSULE, four gachapon. Plain blocks for now.
        </p>
        <div className={styles.capsules}>
          {SERIES.map((series) => {
            const inside = cases.filter((item) => seriesOf(item) === series.id)
            return (
              <section key={series.id} style={{ background: series.color }}>
                <h3>
                  {series.name} <small>{inside.length}</small>
                </h3>
                <ul>
                  {inside.map((item) => (
                    <li key={item.slug}>
                      <Out href={item.href}>{item.name}</Out>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
        <p className={styles.all}>
          <Link className={base.button} href="/projects">
            Browse all projects
          </Link>
        </p>
      </Beat>
    </Sleeve>
  )
}

const FOOD = ['#fffaf1', '#ffb6e1', '#b7e4c7', '#a9c8ff']

function Skills() {
  const theme = SLEEVES.skills
  return (
    <Sleeve id="skills" theme={theme} run={2.2}>
      <Opener theme={theme} />
      <SunPath
        stops={[
          { at: 0, x: 0.88, y: 0.16, size: 84, form: 'face' },
          { at: 1.1, x: 0.88, y: 0.84, size: 84, form: 'face' },
          {
            at: 1.5,
            x: 0.9,
            y: 0.84,
            tall: [0.88, 0.95],
            size: 88,
            form: 'face',
          },
        ]}
      />
      <Beat from={0} to={0.6}>
        <Stretch
          id="skills-title"
          lines={TITLES.skills}
          tall={TITLES.skillsTall}
          accent={{ from: 1, color: '#2c3cae' }}
          most={200}
        />
      </Beat>
      <Beat from={0.6} to={1.5} stay>
        <div className={styles.bento}>
          {SKILL_GROUPS.map((group, i) => (
            <section key={group.id}>
              <h3>{group.title}</h3>
              <p>{group.line}</p>
              <ul aria-label={`${group.title} tools`}>
                {group.skills.map((skill) => (
                  <li key={skill}>
                    <Flag color={FOOD[i]}>{skill}</Flag>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Beat>
    </Sleeve>
  )
}

function Contact() {
  const theme = SLEEVES.contact
  const haul = useHaul()
  const [copied, setCopied] = useState(false)
  const [word, say] = useSoundWord()
  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2400)
    return () => window.clearTimeout(timer)
  }, [copied])
  const href = mailtoWithHaul(CONTACT.href, haul)
  const seen = listNames(haul.items.slice(-4).map((item) => item.title))
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.email)
      setCopied(true)
      say('stamp')
    } catch {
      window.location.href = href
    }
  }
  return (
    <Sleeve id="contact" theme={theme} flow>
      <Opener theme={theme} early />
      <div className={styles.letter}>
        <Passage>
          <Stretch
            id="contact-title"
            lines={TITLES.contact}
            tall={TITLES.contactTall}
            most={200}
          />
        </Passage>
        <div className={styles.card}>
          <Sheet tilt={-1.6}>
            <span
              className={styles.stamp}
              data-sun="stamp"
              data-mood={copied ? 'wince' : ''}
              aria-hidden="true"
            />
            <p className={styles.lead}>
              {seen
                ? `I was looking at ${sentence(seen)}`
                : 'Open to product work, design systems, and frontend rescues.'}
            </p>
            <p className={styles.read}>
              Send over a short summary of what you&apos;re building,
              what&apos;s getting in the way, and your timeline. I read every
              email and usually reply within a day or two.
            </p>
            <ul className={styles.read}>
              {WORK_NOTES.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
            <p className={styles.actions}>
              <a className={base.button} data-loud href={href}>
                Email me <ArrowUpRight aria-hidden="true" />
              </a>
              <button type="button" className={base.button} onClick={copy}>
                {copied ? 'Copied, talk soon' : 'Copy email'}
              </button>
              <span className="sr-only" role="status" aria-live="polite">
                {copied ? 'Email address copied to the clipboard' : ''}
              </span>
            </p>
            <p className={styles.links}>
              {SOCIALS.map((social) => (
                <Out key={social.label} href={social.href}>
                  {social.label}
                </Out>
              ))}
              <Link href="/resume">Résumé (PDF)</Link>
            </p>
          </Sheet>
          {word}
        </div>
      </div>
    </Sleeve>
  )
}

function BackCover() {
  const theme = SLEEVES.back
  return (
    <Sleeve id="outro" theme={theme} run={0.95} last>
      <Opener theme={theme} />
      <SunPath
        stops={[
          { at: 0, x: 0.8, y: 1.15, size: 120, form: 'rise' },
          {
            at: 0.9,
            x: 0.78,
            y: 0.3,
            tall: [0.78, 0.6],
            size: 210,
            form: 'rise',
          },
        ]}
      />
      <Beat from={0} to={0.3} stay className={styles.back}>
        <h2 id="outro-title">Side A</h2>
        <ol className={styles.tracks}>
          {CHAPTERS.filter((c) => c.id !== 'home').map((chapter) => (
            <li key={chapter.id}>
              <a href={`#${chapter.id}`}>
                <span>{chapter.label}</span>
                <i aria-hidden="true" />
                <time>{chapter.time}</time>
              </a>
            </li>
          ))}
        </ol>
        <ScriptWord text="himaone" className={styles.mark} label="himaone" />
        <footer className={styles.credits}>
          <p>
            {CONTACT.location} · {CONTACT.timezone} ·{' '}
            <a href={CONTACT.href}>{CONTACT.email}</a>
          </p>
          <NextDay className={base.button} label="Play side A again" />
        </footer>
      </Beat>
    </Sleeve>
  )
}

/** Everything after the hero: one record, six sleeves. See `plan.md`. */
export function SideA({ cases }: { cases: readonly DesignCase[] }) {
  return (
    <div className={`${base.base} ${base.after}`}>
      <Glide />
      <About />
      <Studies />
      <Work cases={cases} />
      <Skills />
      <Contact />
      <BackCover />
    </div>
  )
}

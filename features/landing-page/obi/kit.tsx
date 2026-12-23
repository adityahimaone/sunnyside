'use client'

import Image from 'next/image'
import { useState } from 'react'

import { Atom, Burst, Daisy, Smiley, Sun } from '../studio/doodles'
import { ScriptWord } from '../studio/script-word'
import { Glide } from './glide'
import { Flag, Hanko, Obi, Pattern, Sheet } from './parts'
import { Beat, Passage, Sleeve } from './sleeve'
import { SLEEVES } from './theme'
import { ActOut } from './type/act'
import { Opener } from './type/opener'
import { Sentence } from './type/sentence'
import { SheetOver } from './type/sheet-over'
import { SOUNDS, useSoundWord, type SoundName } from './type/sound-word'
import { Stretch } from './type/stretch'
import base from './base.module.css'
import styles from './kit.module.css'

const ABOUT = ['I make the', 'interface and', 'the thing', 'behind it.']
const ABOUT_TALL = [
  'I make',
  'the inter-',
  'face and',
  'the thing',
  'behind it.',
]
const STUDIES = ['Small studies,', 'made after', 'hours.']
const STUDIES_TALL = ['Small', 'studies,', 'made', 'after', 'hours.']
const WORK = ['Work that', 'shipped.']
const WORK_TALL = ['Work', 'that', 'shipped.']
const SKILLS = ['What I', 'reach for.']
const SKILLS_TALL = ['What I', 'reach', 'for.']
const HARD = ['Bring me the', 'hard part.']
const HARD_TALL = ['Bring', 'me the', 'hard', 'part.']
const MORNING = ['Side A,', 'again.']

const memoji = (
  <Image
    src="/memoji-1.webp"
    alt=""
    width={96}
    height={96}
    className={styles.memoji}
  />
)

/** The theme and all seven type moves on one page, to be judged by scrolling. */
export function ObiKit() {
  const [pulled, setPulled] = useState(false)
  const [taken, setTaken] = useState(false)
  const [word, say] = useSoundWord()

  return (
    <main className={base.base}>
      <Glide />

      <Sleeve id="about" theme={SLEEVES.about} run={4}>
        <Opener theme={SLEEVES.about} />
        <Beat from={0} to={1}>
          <Stretch
            id="about-title"
            lines={ABOUT}
            tall={ABOUT_TALL}
            tallAccent={{ from: 4, color: '#3d53d6' }}
            accent={{ from: 3, color: '#3d53d6' }}
          />
        </Beat>
        <Beat from={1} to={2.2}>
          <Sentence
            size="huge"
            pieces={[
              'I’m Aditya',
              { key: 'me', art: memoji },
              'a design engineer in Jakarta',
              { key: 'sun', art: <Sun /> },
              'six years into React',
              { key: 'atom', art: <Atom /> },
            ]}
          />
        </Beat>
        <Beat from={2.2} to={3.4} stay>
          <SheetOver
            giant={<ScriptWord text="hello!" className={styles.hello} />}
          >
            <Sheet
              tape
              obi={<Obi code="A-01" word="人" pattern="ray" color="#ffb6e1" />}
            >
              <p className={styles.read}>
                Over the past several years I&apos;ve built product interfaces
                for teams in manufacturing, developer tools, and finance, mostly
                where a design has to hold up against messy data, real browsers,
                and tight deadlines.
              </p>
              <p className={styles.read}>
                I prototype directly in code, shape the component API and state
                behind the UI, and hand off working pull requests instead of
                static specs.
              </p>
            </Sheet>
          </SheetOver>
        </Beat>
      </Sleeve>

      <Sleeve id="showcase" theme={SLEEVES.showcase} run={4.7}>
        <Opener theme={SLEEVES.showcase} />
        <Beat from={0} to={1}>
          <Stretch
            id="showcase-title"
            lines={STUDIES}
            tall={STUDIES_TALL}
            tallAccent={{ from: 4, color: '#ff6a2b' }}
            accent={{ from: 2, color: '#ff6a2b' }}
          />
        </Beat>
        <Beat from={1} to={2.1}>
          <ActOut act="clear" lead="Keep screens" rest="obvious." />
        </Beat>
        <Beat from={2.1} to={3.1}>
          <ActOut act="push" lead="Motion" rest="with a job." />
        </Beat>
        <Beat from={3.1} to={4.1} stay>
          <ActOut act="hand" lead="Easy for the" rest="next person." />
        </Beat>
      </Sleeve>

      <Sleeve id="work" theme={SLEEVES.work} run={3.9}>
        <Opener theme={SLEEVES.work} />
        <Beat from={0} to={1}>
          <Stretch
            id="work-title"
            lines={WORK}
            tall={WORK_TALL}
            tallAccent={{ from: 2, color: '#ffd23f' }}
            accent={{ from: 1, color: '#ffd23f' }}
            most={210}
          />
        </Beat>
        <Beat from={1} to={2.2}>
          <Sentence
            pieces={[
              'Sixteen releases',
              { key: 'cd', art: <Disc /> },
              'in one machine. Twenty-seven systems',
              { key: 'capsule', art: <Capsule /> },
              'in four more.',
            ]}
          />
        </Beat>
        <Beat from={2.2} to={3.3} stay>
          <div className={styles.bench}>
            <div className={styles.cd}>
              <Sheet
                tilt={-2.2}
                obi={
                  <Obi
                    code="A1"
                    word="道具"
                    line="2026"
                    pattern="ray"
                    color="#ff6a2b"
                    pulled={pulled}
                  />
                }
              >
                <Image
                  src="/work/switchyard-cover.webp"
                  alt="Switchyard"
                  width={480}
                  height={300}
                />
                <b>Switchyard</b>
              </Sheet>
            </div>
            <div>
              <button
                type="button"
                className={base.button}
                aria-pressed={pulled}
                onClick={() => setPulled((v) => !v)}
              >
                {pulled ? 'Put the obi back' : 'Pull the obi'}
              </button>
              <p className={styles.note}>Or press a sound:</p>
              <div className={styles.row}>
                {(Object.keys(SOUNDS) as SoundName[]).map((name) => (
                  <button
                    key={name}
                    type="button"
                    className={base.button}
                    onClick={() => say(name)}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Beat>
        {word}
      </Sleeve>

      <Sleeve id="skills" theme={SLEEVES.skills} run={2.7}>
        <Opener theme={SLEEVES.skills} />
        <Beat from={0} to={1}>
          <Stretch
            id="skills-title"
            lines={SKILLS}
            tall={SKILLS_TALL}
            accent={{ from: 1, color: '#2c3cae' }}
            most={200}
          />
        </Beat>
        <Beat from={1} to={2.1} stay>
          <div className={styles.parts}>
            <div className={styles.lying}>
              <Obi
                size="lying"
                code="A-04"
                word="弁当"
                line="for the sun"
                pattern="check"
                color="#3d53d6"
                ink="#fffaf1"
              />
            </div>
            <div className={styles.row}>
              <Flag color="#fffaf1">React</Flag>
              <Flag color="#b7e4c7">Design systems</Flag>
              <Flag color="#ffb6e1">GSAP</Flag>
              <Flag color="#a9c8ff">Go</Flag>
              <button
                type="button"
                className={base.button}
                aria-pressed={taken}
                onClick={() => setTaken((v) => !v)}
              >
                Stamp it
              </button>
              <Hanko on={taken} />
            </div>
            <div className={styles.swatches}>
              {(
                [
                  ['wave', '#3d53d6'],
                  ['ray', '#ff6a2b'],
                  ['ring', '#ffb6e1'],
                  ['check', '#b7e4c7'],
                ] as const
              ).map(([name, color]) => (
                <span key={name} style={{ background: color }}>
                  <Pattern name={name} />
                </span>
              ))}
            </div>
            <div className={styles.row}>
              <Smiley className={styles.sticker} />
              <Daisy className={styles.sticker} />
              <Burst text="hi!" className={styles.sticker} />
            </div>
          </div>
        </Beat>
      </Sleeve>

      <Sleeve id="contact" theme={SLEEVES.contact} flow>
        <Opener theme={SLEEVES.contact} early />
        <div className={styles.letter}>
          <Passage>
            <Stretch
              id="contact-title"
              lines={HARD}
              tall={HARD_TALL}
              most={190}
            />
          </Passage>
          <Sheet tilt={2}>
            <p className={styles.read}>
              Open to product work, design systems, and frontend rescues. I read
              every email and usually reply within a day or two.
            </p>
          </Sheet>
        </div>
      </Sleeve>

      <Sleeve id="back" theme={SLEEVES.back} run={1} last>
        <Opener theme={SLEEVES.back} />
        <Beat from={0} to={0.4} stay>
          <Stretch
            id="back-title"
            lines={MORNING}
            accent={{ from: 1, color: '#ffd23f' }}
            most={210}
          />
          <p className={styles.note}>
            <a className={base.button} href="#about">
              Back to the first sleeve ↑
            </a>
          </p>
        </Beat>
      </Sleeve>
    </main>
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
const Capsule = () => (
  <svg viewBox="-50 -50 100 100">
    <circle r="49" fill="#fff" />
    <circle r="41" fill="#fffaf1" />
    <path d="M-41 0a41 41 0 0 0 82 0Z" fill="#ffb6e1" />
    <path d="M-41 0H41" stroke="#191a2e" strokeWidth="6" />
    <circle r="41" fill="none" stroke="#191a2e" strokeWidth="6" />
  </svg>
)

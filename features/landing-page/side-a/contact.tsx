'use client'

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { useEffect, useState } from 'react'

import { listNames, mailtoWithHaul, sentence, useHaul } from '../night/haul'
import { play } from '../night/sound'
import base from '../obi/base.module.css'
import { Passage, Sleeve } from '../obi/sleeve'
import { SLEEVES } from '../obi/theme'
import { Opener } from '../obi/type/opener'
import { useSoundWord } from '../obi/type/sound-word'
import { Stretch } from '../obi/type/stretch'
import { CONTACT, SOCIALS, WORK_NOTES } from '../studio/studio-data'
import { Out } from './out'
import styles from './contact.module.css'

const TITLE = ['Bring me the', 'hard part.']
const TITLE_TALL = ['Bring', 'me the', 'hard', 'part.']

/** One postcard on flat pink. It slides over the words and stops. */
export function Contact() {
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
      play('thunk')
      say('stamp')
    } catch {
      window.location.href = href
    }
  }
  return (
    <Sleeve id="contact" theme={theme} flow>
      <Opener theme={theme} early />
      <div className={styles.letter}>
        <div className={styles.words}>
          <Passage>
            <Stretch
              id="contact-title"
              lines={TITLE}
              tall={TITLE_TALL}
              drop={1}
              tallDrop={2}
              most={230}
            />
          </Passage>
        </div>
        <div className={styles.card}>
          <div className={styles.top} aria-hidden="true">
            <span className={styles.stamp}>
              <i
                data-sun="stamp"
                data-mood={copied ? 'wince' : ''}
                className={styles.sun}
              />
              {copied ? (
                <svg className={styles.postmark} viewBox="0 0 200 100">
                  <circle cx="50" cy="50" r="43" />
                  <circle cx="50" cy="50" r="31" />
                  <path d="M20 50H80M94 26q13-9 26 0t26 0 26 0 26 0M94 42q13-9 26 0t26 0 26 0 26 0M94 58q13-9 26 0t26 0 26 0 26 0M94 74q13-9 26 0t26 0 26 0 26 0" />
                </svg>
              ) : null}
            </span>
            {/* Three boxes and four, for the postcode. */}
            <span className={styles.code}>
              {Array.from({ length: 7 }, (_, i) => (
                <i key={i} />
              ))}
            </span>
          </div>
          <div className={styles.body}>
            <p className={styles.lead}>
              {seen
                ? `I was looking at ${sentence(seen)}`
                : 'Open to product work, design systems, and frontend rescues.'}
            </p>
            <p>
              Send over a short summary of what you&apos;re building,
              what&apos;s getting in the way, and your timeline. I read every
              email and usually reply within a day or two.
            </p>
            <ul>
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
              {/* It answers with a file, so there is nothing to fetch ahead. */}
              <Link href="/resume" prefetch={false}>
                Résumé (PDF)
              </Link>
            </p>
          </div>
          {word}
        </div>
      </div>
    </Sleeve>
  )
}

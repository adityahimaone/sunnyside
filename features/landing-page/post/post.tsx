'use client'

import { ArrowUpRight } from 'lucide-react'
import { useEffect, useState } from 'react'

import { listNames, mailtoWithHaul, sentence, useHaul } from '../night/haul'
import { play } from '../night/sound'
import { CONTACT, SOCIALS, WORK_NOTES } from '../studio/studio-data'
import styles from './post.module.css'

/**
 * 04:50 — Contact. The counter outside the shop, blue before dawn. The sun
 * paid for the stamp, and the card already says what you were looking at.
 */
export function Post() {
  const haul = useHaul()
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    window.dispatchEvent(new Event('sunny:wake'))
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
    } catch {
      window.location.href = href
    }
  }

  return (
    <section
      id="contact"
      className={styles.post}
      aria-labelledby="contact-title"
      data-sun-stage
    >
      <div className={styles.shell}>
        <div className={styles.words}>
          <p className={styles.kicker}>04:50 · 郵便 last post before dawn</p>
          <h2 id="contact-title">
            Bring me the <em>hard part.</em>
          </h2>
          <p className={styles.lead}>
            Open to product work, design systems, and frontend rescues.
          </p>
          <p>
            If you have a UI breaking under real data, a slow workflow, or a
            frontend that needs cleanup, send over a short summary of what
            you&apos;re building, what&apos;s getting in the way, and your
            timeline. I read every email and usually reply within a day or two.
          </p>
          <div className={styles.actions}>
            <a className={styles.send} href={href}>
              Email me <ArrowUpRight aria-hidden />
            </a>
            <button type="button" className={styles.copy} onClick={copy}>
              {copied ? 'Copied, talk soon' : 'Copy email'}
            </button>
            <span className="sr-only" role="status" aria-live="polite">
              {copied ? 'Email address copied to the clipboard' : ''}
            </span>
          </div>
          <p className={styles.small}>
            {CONTACT.email} · Direct email, no contact form
          </p>
          <ul className={styles.notes}>
            {WORK_NOTES.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
          <ul className={styles.socials}>
            {SOCIALS.map((social) => (
              <li key={social.label}>
                <a href={social.href} target="_blank" rel="noopener noreferrer">
                  {social.label} <ArrowUpRight aria-hidden />
                </a>
              </li>
            ))}
            <li>
              <a href="/resume" target="_blank" rel="noopener noreferrer">
                Résumé (PDF) <ArrowUpRight aria-hidden />
              </a>
            </li>
          </ul>
        </div>

        <div className={styles.counter}>
          <div className={styles.card} data-stamped={copied}>
            <div className={styles.cardTop}>
              <span>
                Airmail · par avion
                <br />
                <b>Side A · HIMA MART</b>
              </span>
              <span className={styles.stamp}>
                <span data-sun="stamp" data-mood={copied ? 'wince' : ''} />
              </span>
            </div>
            <p className={styles.hello}>say hi</p>
            <p className={styles.line}>
              {seen
                ? `I was looking at ${sentence(seen)}`
                : 'I have a stubborn problem and a short story about it.'}
            </p>
            <p className={styles.to}>
              To: Aditya
              <br />
              Jakarta · GMT+7
            </p>
            {copied ? (
              <span className={styles.postmark} aria-hidden>
                Jakarta
                <br />
                04:50
              </span>
            ) : null}
          </div>
          <span className={styles.can} aria-hidden>
            <b>HIMA</b>
            <i>coffee</i>
          </span>
          <span className={styles.box} aria-hidden>
            <b>〒</b>
            <i>POST</i>
          </span>
        </div>
      </div>
    </section>
  )
}

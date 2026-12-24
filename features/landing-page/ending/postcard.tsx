'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type Ref } from 'react'
import { ArrowUpRight } from 'lucide-react'

import { useHaul } from '../night/haul'
import { play } from '../night/sound'
import base from '../obi/base.module.css'
import { Out } from '../side-a/out'
import { CONTACT, SOCIALS } from '../studio/studio-data'
import { LONGEST, opening, writeLetter } from './letter'
import type { Words } from './model/postbox'
import styles from './ending.module.css'

export type Draft = { name: string; message: string }

/** Break the text the way the card on the page has it, near enough. */
const wrap = (text: string, wide = 33) =>
  text.split('\n').flatMap((line) => {
    const out = ['']
    for (const word of line.split(' ')) {
      if (`${out.at(-1)} ${word}`.trim().length > wide) out.push('')
      out[out.length - 1] = `${out.at(-1)} ${word}`.trim()
    }
    return out
  })

/** The card is the form: what is written on it goes by the reader's own email. */
export function Postcard({
  ref,
  draft,
  onDraft,
  onKey,
  onPost,
  onStamp,
  flying,
}: {
  flying: boolean
  ref: Ref<HTMLFormElement>
  draft: Draft
  onDraft: (draft: Draft) => void
  onKey: () => void
  onPost: (words: Words) => void
  onStamp: () => void
}) {
  const haul = useHaul()
  const [copied, setCopied] = useState(false)
  const { name, message } = draft
  const letter = writeLetter(CONTACT.href, { name, message, haul })
  const first = opening(haul)
  const left = LONGEST - message.length

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2600)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(
        `${CONTACT.email}\n${letter.subject}\n\n${letter.text}`,
      )
      setCopied(true)
      play('thunk')
      onStamp()
    } catch {
      window.location.href = letter.href
    }
  }

  return (
    <form
      ref={ref}
      className={styles.card}
      aria-label="Write to Aditya"
      onSubmit={(event) => {
        event.preventDefault()
        // The email first: nothing makes anybody wait for a picture.
        window.location.href = letter.href
        onPost({
          lines: ['Hi Aditya,', ...wrap(first), ...wrap(message)].filter(
            Boolean,
          ),
          name,
        })
      }}
    >
      <div className={styles.write}>
        <p>Hi Aditya,{first ? ` ${first}` : ''}</p>
        <textarea
          aria-label="Your message"
          maxLength={LONGEST}
          value={message}
          onChange={(event) => {
            onDraft({ ...draft, message: event.target.value })
            onKey()
          }}
          placeholder="What you’re building, what’s stuck, and by when…"
        />
        <p className={styles.hint} role="status">
          {copied
            ? 'Copied, with my address. Paste it anywhere.'
            : letter.cut
              ? 'Long for a link: Copy keeps all of it.'
              : left < 100
                ? `${left} letters left`
                : 'Post it opens your email app.'}
        </p>
      </div>
      <div className={styles.address}>
        <span className={styles.code} aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <i key={i} />
          ))}
        </span>
        <span className={styles.stamp} aria-hidden="true">
          <i data-sun={flying ? 'hidden' : 'stamp'} data-stamp />
        </span>
        <label>
          <span>From</span>
          <input
            type="text"
            autoComplete="name"
            maxLength={80}
            value={name}
            onChange={(event) =>
              onDraft({ ...draft, name: event.target.value })
            }
            placeholder="Your name"
          />
        </label>
        <p className={styles.actions}>
          <button type="submit" className={base.button} data-loud>
            Post it <ArrowUpRight aria-hidden="true" />
          </button>
          <button type="button" className={styles.copy} onClick={copy}>
            {copied ? 'Copied' : 'Copy'}
          </button>
        </p>
      </div>
    </form>
  )
}

/** What lies there once the card has gone. */
export function Note({ onAgain }: { onAgain: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => ref.current?.focus({ preventScroll: true }), [])
  return (
    <div ref={ref} tabIndex={-1} className={styles.note} role="status">
      <i data-sun="face" data-sun-lead aria-hidden="true" />
      <div>
        <h3>Ready in your email app.</h3>
        <p>
          Press send there and it’s on its way. I read every email and usually
          reply within a day or two.
        </p>
        <button type="button" className={base.button} onClick={onAgain}>
          Write another
        </button>
      </div>
    </div>
  )
}

/** For people who came for one thing. */
export const Direct = () => (
  <p className={styles.direct}>
    <a href={CONTACT.href}>{CONTACT.email}</a>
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
)

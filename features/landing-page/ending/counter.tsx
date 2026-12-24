'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState, type RefObject } from 'react'
import { ArrowUpRight, X } from 'lucide-react'

import { useHaul } from '../night/haul'
import { play } from '../night/sound'
import base from '../obi/base.module.css'
import { Hanko } from '../obi/parts'
import { Out } from '../side-a/out'
import { CONTACT, SOCIALS } from '../studio/studio-data'
import { PartDrawing } from './drawings'
import {
  HARD_PARTS,
  LONGEST,
  opening,
  partOf,
  writeLetter,
  type PartId,
} from './letter'
import styles from './ending.module.css'

/** The four things to put on the scale. Over the 3D ones, or drawn. */
export function Parts({
  value,
  posted,
  live,
  spots,
  onPick,
  onLook,
}: {
  value: PartId | null
  posted: PartId | null
  live: boolean
  spots: RefObject<(HTMLLabelElement | null)[]>
  onPick: (id: PartId) => void
  onLook: (id: PartId | null) => void
}) {
  const name = useId()
  return (
    <fieldset className={styles.parts} data-live={live}>
      <legend className="sr-only">Which part is hard?</legend>
      {HARD_PARTS.map((part, i) => (
        <label
          key={part.id}
          ref={(node) => {
            spots.current[i] = node
          }}
          data-on={value === part.id}
          onPointerEnter={() => onLook(part.id)}
          onPointerLeave={() => onLook(null)}
        >
          <input
            type="radio"
            name={name}
            value={part.id}
            checked={value === part.id}
            // A press always counts, also on the one that is chosen already or
            // was before the page woke up. Arrow keys press too.
            onChange={() => {}}
            onClick={() => onPick(part.id)}
            onFocus={() => onLook(part.id)}
            onBlur={() => onLook(null)}
          />
          <span className={styles.art}>
            <PartDrawing id={part.id} />
          </span>
          <span className={styles.partName}>{part.name}</span>
          {posted === part.id ? <Hanko /> : null}
        </label>
      ))}
    </fieldset>
  )
}

export type Draft = { name: string; message: string }

/** What HIMA POST prints: a real form, whose post goes by the reader's own email. */
export function Slip({
  id,
  posted,
  draft,
  onDraft,
  onPost,
  onStamp,
  onBack,
}: {
  id: PartId
  posted: boolean
  /** Kept outside, so putting a part back loses nothing. */
  draft: Draft
  onDraft: (draft: Draft) => void
  onPost: () => void
  onStamp: () => void
  onBack: () => void
}) {
  const haul = useHaul()
  const { name, message } = draft
  const [copied, setCopied] = useState(false)
  const box = useRef<HTMLTextAreaElement>(null)
  const part = partOf(id)
  const letter = writeLetter(CONTACT.href, id, { name, message, haul })
  const first = opening(haul)
  const left = LONGEST - message.length

  useEffect(() => {
    // Straight into writing, but no keyboard popping up on a phone.
    if (window.matchMedia('(hover: hover)').matches)
      box.current?.focus({ preventScroll: true })
  }, [])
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
      className={styles.slip}
      aria-label={`Write to Aditya: ${part.name}`}
      onSubmit={(event) => {
        event.preventDefault()
        onPost()
        window.location.href = letter.href
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onBack()
      }}
    >
      <header>
        <span>{id === 'hi' ? 'Hello' : 'The hard part'}</span>
        <button type="button" onClick={onBack} aria-label="Put it back">
          <X aria-hidden="true" />
        </button>
      </header>
      <h3>{part.name}</h3>
      {first ? <p className={styles.first}>{first}</p> : null}
      <label>
        <span>
          {id === 'hi' ? 'Your message' : 'What’s in the way?'}
          {left < 100 ? <em>{left} left</em> : null}
        </span>
        <textarea
          ref={box}
          rows={4}
          maxLength={LONGEST}
          value={message}
          onChange={(event) =>
            onDraft({ ...draft, message: event.target.value })
          }
          placeholder={
            id === 'hi'
              ? 'Hi! I liked the trains.'
              : 'What you’re building, what’s stuck, and by when'
          }
        />
      </label>
      <label>
        <span>Your name, if you like</span>
        <input
          type="text"
          autoComplete="name"
          maxLength={80}
          value={name}
          onChange={(event) => onDraft({ ...draft, name: event.target.value })}
        />
      </label>
      <p className={styles.actions}>
        <button type="submit" className={base.button} data-loud>
          Post it <ArrowUpRight aria-hidden="true" />
        </button>
        <button type="button" className={base.button} onClick={copy}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </p>
      <p className={styles.after} role="status">
        {copied
          ? 'Copied with my address. Paste it anywhere.'
          : posted
            ? 'Ready in your email app. I usually reply within a day or two.'
            : letter.cut
              ? 'That is long for a link. Copy keeps all of it.'
              : 'Opens your email app with this filled in.'}
      </p>
    </form>
  )
}

/** For people who came for one thing. */
export function Direct({ onHello }: { onHello: () => void }) {
  return (
    <p className={styles.direct}>
      <button type="button" className={base.button} onClick={onHello}>
        Just say hi
      </button>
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
}

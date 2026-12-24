import { listNames, sentence, type Haul } from '../night/haul'
import { WORK_NOTES } from '../studio/studio-data'

export type PartId = 'data' | 'system' | 'motion' | 'rescue' | 'hi'
export type HardPart = {
  id: PartId
  name: string
  /** What the scale makes of it. */
  dial: string
  subject: string
  /** What the solved one says in the morning. */
  note: string
}

/** The four kinds of work, as things you can put on a scale. */
export const HARD_PARTS: readonly HardPart[] = [
  {
    id: 'data',
    name: 'Messy data',
    dial: 'knotty',
    subject: 'The hard part: messy data',
    note: WORK_NOTES[0],
  },
  {
    id: 'system',
    name: 'A design system',
    dial: 'awkward',
    subject: 'The hard part: a design system',
    note: WORK_NOTES[1],
  },
  {
    id: 'motion',
    name: 'Motion',
    dial: 'shaky',
    subject: 'The hard part: motion',
    note: WORK_NOTES[2],
  },
  {
    id: 'rescue',
    name: 'A rescue',
    dial: 'heavy',
    subject: 'The hard part: a rescue',
    note: WORK_NOTES[3],
  },
]
const HELLO: HardPart = {
  id: 'hi',
  name: 'Just saying hi',
  dial: 'light',
  subject: 'Hi Aditya',
  note: 'I read every email and usually reply within a day or two',
}
export const partOf = (id: PartId) =>
  HARD_PARTS.find((part) => part.id === id) ?? HELLO

export const LONGEST = 600
/** Some email apps cut a longer link. */
const LINK = 1900

/** What the machine writes above the reader's own words. */
export const opening = (haul: Haul) =>
  haul.items.length
    ? `I was looking at ${sentence(listNames(haul.items.slice(-4).map((item) => item.title)))}`
    : ''

/** The email: its subject, its text, and a link that opens it. */
export function writeLetter(
  to: string,
  id: PartId,
  { name, message, haul }: { name: string; message: string; haul: Haul },
) {
  const { subject } = partOf(id)
  const text = (words: string) =>
    ['Hi Aditya,', opening(haul), words.trim(), name.trim()]
      .filter(Boolean)
      .join('\n\n')
  const link = (words: string) =>
    `${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${text(words)}\n`)}`
  // Whole characters only: half an emoji cannot be put in a link.
  let kept = [...message]
  while (kept.length && link(kept.join('')).length > LINK)
    kept = kept.slice(0, Math.floor(kept.length * 0.92))
  return {
    subject,
    text: text(message),
    href: link(kept.join('')),
    /** The link could not hold all of it. */
    cut: kept.length < [...message].length,
  }
}

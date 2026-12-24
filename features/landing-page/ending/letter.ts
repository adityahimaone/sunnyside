import { listNames, sentence, type Haul } from '../night/haul'

export const LONGEST = 600
/** Some email apps cut a longer link. */
const LINK = 1900

/** What is already on the card, above the reader's own words. */
export const opening = (haul: Haul) =>
  haul.items.length
    ? `I was looking at ${sentence(listNames(haul.items.slice(-4).map((item) => item.title)))}`
    : ''

/** The first few words, whole, so the email can be found again. */
export const subjectOf = (message: string) => {
  const words = message.trim().split(/\s+/).filter(Boolean)
  let short = ''
  for (const word of words) {
    if ([...`${short} ${word}`].length > 46) break
    short = `${short} ${word}`.trim()
  }
  if (!short) return 'Hello from your site'
  const all = short.split(' ').length === words.length
  return `The hard part: ${all ? short.replace(/[.,;:!?]+$/, '') : `${short}…`}`
}

/** The email: its subject, its text, and a link that opens it. */
export function writeLetter(
  to: string,
  { name, message, haul }: { name: string; message: string; haul: Haul },
) {
  const subject = subjectOf(message)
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

import { useSyncExternalStore } from 'react'

/**
 * What the visitor took tonight. The vending machine and the gachapon put
 * things in; the receipt, the postcard and the morning footer read it. It
 * lasts for this visit only.
 */
export type HaulItem = {
  id: string
  kind: 'project' | 'system'
  title: string
  href: string
  color: string
}

export type Haul = { items: readonly HaulItem[]; gold: boolean }

export const EMPTY_HAUL: Haul = { items: [], gold: false }

/** Newest last, and never the same thing twice. */
export const addToHaul = (haul: Haul, item: HaulItem): Haul =>
  haul.items.some((held) => held.id === item.id)
    ? haul
    : { ...haul, items: [...haul.items, item] }

/** "A", "A and B", "A, B and C". */
export const listNames = (names: readonly string[]) =>
  names.length < 2
    ? (names[0] ?? '')
    : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`

/** One full stop, even after a name that ends in one. */
export const sentence = (words: string) => `${words.replace(/\.$/, '')}.`

/** An email that already says what the reader was looking at. */
export const mailtoWithHaul = (href: string, haul: Haul) => {
  if (!haul.items.length) return href
  const seen = listNames(haul.items.slice(-4).map((item) => item.title))
  const query = [
    `subject=${encodeURIComponent('Saw your work at HIMA MART')}`,
    `body=${encodeURIComponent(`Hi Aditya,\n\nI was looking at ${sentence(seen)}\n\n`)}`,
  ].join('&')
  return `${href}?${query}`
}

let current = EMPTY_HAUL
const listeners = new Set<() => void>()
const set = (next: Haul) => {
  if (next === current) return
  current = next
  listeners.forEach((listener) => listener())
}
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const take = (item: HaulItem) => set(addToHaul(current, item))
export const winGold = () => set({ ...current, gold: true })

export const useHaul = () =>
  useSyncExternalStore(
    subscribe,
    () => current,
    () => EMPTY_HAUL,
  )

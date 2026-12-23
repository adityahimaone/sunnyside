import { useSyncExternalStore } from 'react'

import { STOPS, type StopId } from './stops'

/**
 * The stamp rally. Stations in Japan leave a rubber stamp out for visitors;
 * this one has six. Kept in localStorage because it is only ever a souvenir:
 * if storage is off, the stamps last for the visit.
 */
const KEY = 'sunnyside-stamps'
let held: readonly StopId[] = []
let loaded = false
const listeners = new Set<() => void>()
const NONE: readonly StopId[] = []

function load() {
  if (loaded) return
  loaded = true
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    if (Array.isArray(raw)) {
      held = STOPS.map((s) => s.id).filter((id) => raw.includes(id))
    }
  } catch {
    // No storage, or something else wrote there. Start with an empty card.
  }
}

export function collectStamp(id: StopId) {
  load()
  if (held.includes(id)) return
  held = [...held, id]
  try {
    localStorage.setItem(KEY, JSON.stringify(held))
  } catch {
    // Still stamped for this visit.
  }
  listeners.forEach((listener) => listener())
}

export function useStamps() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    () => {
      load()
      return held
    },
    () => NONE,
  )
}

/** The souvenir: six stamps on a sheet, as a standalone SVG. */
export function stampSheet() {
  const tones = [
    '#ffd23f',
    '#ff6a2b',
    '#ffb6e1',
    '#a9c8ff',
    '#b7e4c7',
    '#3d53d6',
  ]
  const cells = STOPS.map((stop, i) => {
    const x = 170 + (i % 3) * 280
    const y = 190 + Math.floor(i / 3) * 290
    const fg = i === 5 ? '#fffaf1' : '#191a2e'
    const name = stop.name.replace('&', '&amp;')
    return `<g transform="translate(${x} ${y}) rotate(${[-6, 4, -3, 5, -4, 7][i]})"><circle r="118" fill="#fffaf1"/><circle r="106" fill="${tones[i]}" stroke="${fg}" stroke-width="5"/><circle r="92" fill="none" stroke="${fg}" stroke-width="2" stroke-dasharray="3 7"/><text text-anchor="middle" y="-34" font-family="monospace" font-size="20" fill="${fg}">H ${stop.code}</text><text text-anchor="middle" y="8" font-family="Syne,Arial Black,sans-serif" font-weight="800" font-size="${name.length > 9 ? 25 : 34}" fill="${fg}">${name}</text><text text-anchor="middle" y="46" font-family="sans-serif" font-weight="700" font-size="26" fill="${fg}">${stop.ja.text}</text></g>`
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 680"><rect width="900" height="680" rx="36" fill="#3d53d6"/>${cells}<text x="450" y="652" text-anchor="middle" font-family="monospace" font-size="16" letter-spacing="3" fill="#fffaf1">SUNNYSIDE LINE / HIMAONE</text></svg>`
}

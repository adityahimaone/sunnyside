import { useSyncExternalStore } from 'react'

/**
 * Seven small sounds, made on the spot: no files. Silent until the reader
 * turns them on.
 */
export type Sound =
  | 'gate'
  | 'coil'
  | 'thunk'
  | 'handle'
  | 'coin'
  | 'chime'
  | 'ting'

/** [frequency, start, length, shape, loudness] */
type Note = readonly [number, number, number, OscillatorType, number]

const NOTES: Record<Sound, readonly Note[]> = {
  gate: [
    [220, 0, 0.05, 'square', 0.08],
    [330, 0.07, 0.07, 'square', 0.08],
  ],
  coil: Array.from(
    { length: 6 },
    (_, i) => [140 + i * 6, i * 0.09, 0.05, 'sawtooth', 0.04] as const,
  ),
  thunk: [
    [110, 0, 0.14, 'sine', 0.3],
    [62, 0.02, 0.2, 'triangle', 0.25],
  ],
  handle: [
    [260, 0, 0.03, 'square', 0.06],
    [190, 0.09, 0.03, 'square', 0.06],
    [260, 0.18, 0.03, 'square', 0.06],
  ],
  coin: [
    [1320, 0, 0.06, 'triangle', 0.12],
    [1760, 0.05, 0.14, 'triangle', 0.1],
  ],
  // Our own four notes, not any shop's.
  chime: [
    [659, 0, 0.18, 'sine', 0.12],
    [880, 0.16, 0.18, 'sine', 0.12],
    [784, 0.32, 0.18, 'sine', 0.12],
    [1047, 0.48, 0.34, 'sine', 0.12],
  ],
  ting: [[2093, 0, 0.4, 'sine', 0.1]],
}

let on = false
let audio: AudioContext | null = null
const listeners = new Set<() => void>()

export function setSound(next: boolean) {
  on = next
  if (next) {
    audio ??= new AudioContext()
    void audio.resume()
  }
  listeners.forEach((listener) => listener())
}

export function play(sound: Sound) {
  if (!on || !audio) return
  for (const [frequency, at, length, type, loud] of NOTES[sound]) {
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()
    const start = audio.currentTime + at
    oscillator.type = type
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(loud, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    oscillator.connect(gain).connect(audio.destination)
    oscillator.start(start)
    oscillator.stop(start + length)
  }
}

export const useSound = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    () => on,
    () => false,
  )

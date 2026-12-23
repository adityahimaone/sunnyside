'use client'

import { useEffect } from 'react'

import { isMouseWheel } from './maths'

/**
 * A light ease for mouse wheels, and nothing else. Trackpads, touch, keys,
 * links and reduced motion keep the browser's own scrolling.
 */
export function Glide() {
  useEffect(() => {
    const quiet = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mouse = window.matchMedia('(hover: hover) and (pointer: fine)')
    if (quiet.matches || !mouse.matches) return
    let stop = () => {}
    let gone = false
    void import('lenis').then(({ default: Lenis }) => {
      if (gone) return
      const lenis = new Lenis({
        autoRaf: true,
        lerp: 0.16,
        smoothWheel: true,
        syncTouch: false,
        prevent: (node) => node.hasAttribute('data-lenis-prevent'),
        virtualScroll: ({ event }) =>
          event instanceof WheelEvent && isMouseWheel(event),
      })
      stop = () => lenis.destroy()
    })
    return () => {
      gone = true
      stop()
    }
  }, [])
  return null
}

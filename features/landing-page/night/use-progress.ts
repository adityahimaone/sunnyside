import { useEffect, useRef, type RefObject } from 'react'

export const clamp = (v: number, lo = 0, hi = 1) =>
  Math.min(hi, Math.max(lo, v))

/** 0 to 1 while `v` goes from `a` to `b`, eased at both ends. */
export const between = (v: number, a: number, b: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export const prefersStill = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * One number per scene, from native scrolling: 0 when its top reaches the top
 * of the screen, 1 when its bottom reaches the bottom. It is written to `--p`,
 * so CSS can draw from it, and handed to `onChange` for anything CSS cannot.
 * Only scenes near the screen are read. Reduced motion holds `still`. A scene
 * with a heavy subtree passes `write: false` and moves the one element itself,
 * so the number does not restyle everything inside it.
 */
export function useProgress(
  ref: RefObject<HTMLElement | null>,
  onChange?: (p: number, el: HTMLElement) => void,
  still = 0.5,
  write = true,
) {
  const changed = useRef(onChange)
  useEffect(() => {
    changed.current = onChange
  })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduced = prefersStill()
    let frame = 0
    let near = false
    let last = -1

    const read = () => {
      frame = 0
      const box = el.getBoundingClientRect()
      const run = box.height - window.innerHeight
      const p = reduced ? still : run > 0 ? clamp(-box.top / run) : 0
      if (Math.abs(p - last) < 0.0005) return
      last = p
      if (write) el.style.setProperty('--p', p.toFixed(4))
      el.dataset.live = String(p > 0 && p < 1)
      changed.current?.(p, el)
    }
    const schedule = () => {
      if (near && !frame) frame = requestAnimationFrame(read)
    }
    const watch = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting
        if (!frame) frame = requestAnimationFrame(read)
      },
      { rootMargin: '20% 0px' },
    )
    watch.observe(el)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    read()
    return () => {
      cancelAnimationFrame(frame)
      watch.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [ref, still, write])
}

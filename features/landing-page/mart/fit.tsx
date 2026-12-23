'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/** Holds something drawn at a fixed size and scales it to the space there is. */
export function Fit({
  width,
  height,
  children,
}: {
  width: number
  height: number
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const watch = new ResizeObserver(() =>
      setScale(Math.min(1, el.clientWidth / width)),
    )
    watch.observe(el)
    return () => watch.disconnect()
  }, [width])
  return (
    <div
      ref={ref}
      style={{
        width: '100%',
        maxWidth: width,
        height: height * scale,
        marginInline: 'auto',
      }}
    >
      <div
        style={{
          width,
          height,
          transform: `scale(${scale})`,
          transformOrigin: '0 0',
        }}
      >
        {children}
      </div>
    </div>
  )
}

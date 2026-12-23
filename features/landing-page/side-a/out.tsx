import type { ReactNode } from 'react'

/** A link that leaves the page opens beside it. */
export const Out = ({
  href,
  children,
}: {
  href: string
  children: ReactNode
}) => (
  <a
    href={href}
    {...(href.startsWith('http')
      ? { target: '_blank', rel: 'noopener noreferrer' }
      : {})}
  >
    {children}
  </a>
)

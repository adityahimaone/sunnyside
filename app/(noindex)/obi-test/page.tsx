import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ObiKit } from '@/features/landing-page/obi/kit'

export const metadata: Metadata = { title: 'Side A Obi: theme and type kit' }

/** Local review page for step 1 of `plan.md`. It does not exist in production. */
export default function ObiTestPage() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <ObiKit />
}

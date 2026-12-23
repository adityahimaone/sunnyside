import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { DiscLab } from '@/features/landing-page/machines/disc-lab'

export const metadata: Metadata = { title: 'HIMA DISC look test' }

/** Local review page for step 3 of `plan.md`. It does not exist in production. */
export default function DiscTestPage() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <DiscLab />
}

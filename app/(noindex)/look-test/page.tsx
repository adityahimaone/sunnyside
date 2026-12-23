import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { WORK_PROJECTS } from '@/data/projects'
import { LookTest } from '@/features/landing-page/city/model/look-test'

export const metadata: Metadata = { title: 'Hinata look test' }

const PROJECTS = WORK_PROJECTS.slice(0, 6).map(({ title, genre }) => ({
  title,
  genre,
}))

/** Local review page for ADR 0010. It does not exist in production. */
export default function LookTestPage() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <LookTest projects={PROJECTS} />
}

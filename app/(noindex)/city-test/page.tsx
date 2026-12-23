import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { WORK_PROJECTS } from '@/data/projects'
import { CityReview } from '@/features/landing-page/city/model/city-review'

export const metadata: Metadata = { title: 'Hinata city review' }

const PROJECTS = WORK_PROJECTS.slice(0, 6).map(({ title, genre }) => ({
  title,
  genre,
}))

/** Local review page for ADR 0010. It does not exist in production. */
export default function CityTestPage() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <CityReview projects={PROJECTS} />
}

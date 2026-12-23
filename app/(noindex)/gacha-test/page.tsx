import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getDesignCases } from '@/features/case-library'
import { CapsuleLab } from '@/features/landing-page/machines/capsule-lab'

export const metadata: Metadata = { title: 'HIMA CAPSULE look test' }

/** Local review page for step 4 of `plan.md`. It does not exist in production. */
export default async function GachaTestPage() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <CapsuleLab cases={await getDesignCases()} />
}

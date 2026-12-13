import type { Metadata } from 'next'
import { Portal } from '@/components/portal/portal'

export const metadata: Metadata = {
  title: 'P Yungin Management',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

export default function AdminPage() {
  return <Portal />
}

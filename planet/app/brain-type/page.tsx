import { publicPageMetadata } from '@/lib/seo'
import { getLiveContent } from '@/lib/notion/liveContent'
import { LiveContentRefresh } from '@/components/LiveContentRefresh'
import type { Metadata } from 'next'
import Link from 'next/link'
import { BrainTypeProfiler } from '@/components/BrainTypeProfiler'
import { QuizPage } from '@/components/reflections/shared/QuizPage'

export const metadata: Metadata = publicPageMetadata({
  "title": "Brain Type Test: How Does Your Brain Work?",
  "description": "Take the free brain type test: twelve questions about how you work, start and recover, then tools to try. A 2-minute reflection, not a diagnosis.",
  "path": "/brain-type"
})

export const dynamic = 'force-dynamic'

export default async function BrainTypePage() {
  const snapshot = await getLiveContent('Tool').catch(() => null)
  return (
    <QuizPage slug="brain-type">
      <LiveContentRefresh />
      <BrainTypeProfiler publishedToolSlugs={snapshot?.tools ?? []} toolsAvailable={snapshot !== null} />
      <p className="s7g-back print:hidden"><Link href="/tools">Explore the toolbox →</Link></p>
    </QuizPage>
  )
}

import { publicPageMetadata } from '@/lib/seo'
import { getLiveContent } from '@/lib/notion/liveContent'
import { LiveContentRefresh } from '@/components/LiveContentRefresh'
import type { Metadata } from 'next'
import Link from 'next/link'
import { BrainTypeProfiler } from '@/components/BrainTypeProfiler'
import { S7Page } from '@/components/page/ContentPage'

export const metadata: Metadata = publicPageMetadata({
  "title": "Brain Sorter reflection: find your starting point",
  "description": "Explore how you work, start and recover with twelve reflection questions and suggestions for published tools to try. A reflection, not a diagnosis.",
  "path": "/brain-type"
})

export const dynamic = 'force-dynamic'

export default async function BrainTypePage() {
  const snapshot = await getLiveContent('Tool').catch(() => null)
  return (
    <S7Page backHref="https://www.sor7ed.com/#quizzes" backLabel="SOR7ED hub">
      <LiveContentRefresh />
      <BrainTypeProfiler publishedToolSlugs={snapshot?.tools ?? []} toolsAvailable={snapshot !== null} />
      <p className="s7g-back print:hidden"><Link href="/tools">Explore the toolbox →</Link></p>
    </S7Page>
  )
}

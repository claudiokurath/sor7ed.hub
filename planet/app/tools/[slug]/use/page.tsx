import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { PublicTool } from '@/components/PublicTool'
import { isContentPublished } from '@/lib/notion/liveContent'
import { INTERACTIVE_TOOL_ROUTES } from '@/lib/standaloneRoutes'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Use a tool — SOR7ED', robots: { index: false, follow: true } }

/** Publication is checked server-side; no account, grant or messaging is needed. */
export default async function PublicToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!Object.hasOwn(INTERACTIVE_TOOL_ROUTES, slug) || !await isContentPublished(slug, 'Tool')) notFound()
  return <PublicTool slug={slug} />
}

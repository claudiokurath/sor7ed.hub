import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import {createServerClient} from '@/lib/supabase/server'
import {getCmsPage} from '@/lib/cms/pages'
import {PublicPageCopyProvider} from '@/components/page/PublicPageCopy'
import { PublicTool } from '@/components/PublicTool'
import { isContentPublished } from '@/lib/notion/liveContent'
import { INTERACTIVE_TOOL_ROUTES } from '@/lib/standaloneRoutes'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Use a tool — SOR7ED', robots: { index: false, follow: true } }

/** Publication is checked server-side; no account, grant or messaging is needed. */
export default async function PublicToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!Object.hasOwn(INTERACTIVE_TOOL_ROUTES, slug) || !await isContentPublished(slug, 'Tool')) notFound()
  const [{data},copy] = await Promise.all([
    createServerClient().from('protocols').select('title,category,summary,excerpt').eq('slug',slug).eq('type','Tool').eq('status','Published').single(),
    getCmsPage(`tools/${slug}`, 'Planet Sorted', true),
  ])
  if (!data) notFound()
  return <PublicPageCopyProvider value={{title:data.title,category:data.category,lede:data.summary || data.excerpt || '',...copy,artSlug:slug}}><PublicTool slug={slug} /></PublicPageCopyProvider>
}

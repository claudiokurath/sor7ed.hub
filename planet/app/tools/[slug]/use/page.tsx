import {verifyToolGrant} from '@/lib/button/toolGrant'
import {ResourceGate} from '@/components/ResourceGate'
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

/** A central Button access grant is required before rendering the working tool. */
export default async function PublicToolPage({ params,searchParams }: { params: Promise<{ slug: string }>;searchParams:Promise<{access?:string}> }) {
  const { slug } = await params
  if (!Object.hasOwn(INTERACTIVE_TOOL_ROUTES, slug) || !await isContentPublished(slug, 'Tool')) notFound()
  const [{data},copy] = await Promise.all([
    createServerClient().from('protocols').select('title,category,summary,excerpt').eq('slug',slug).eq('type','Tool').eq('status','Published').single(),
    getCmsPage(`tools/${slug}`, 'Planet Sorted', true),
  ])
  if (!data) notFound()
  const {access}=await searchParams
  if(!verifyToolGrant((process.env.NATIVE_RESOURCE_SECRET || process.env.BUTTON_RELAY_SECRET),slug,access))return <ResourceGate slug={slug} title={data.title} category={data.category} description={data.summary || data.excerpt} context="tool" />
  return <PublicPageCopyProvider value={{title:data.title,category:data.category,lede:data.summary || data.excerpt || '',...copy,artSlug:slug,resourceGrant:access}}><PublicTool slug={slug} /></PublicPageCopyProvider>
}

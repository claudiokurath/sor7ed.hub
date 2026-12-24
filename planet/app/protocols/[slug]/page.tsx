import {verifyProtocolGrant} from '@/lib/button/toolGrant'
import {ResourceGate} from '@/components/ResourceGate'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { GuideArticle } from '@/components/page/GuideArticle'
import { S7Body } from '@/components/page/ContentPage'
import { parseGuidePost } from '@/lib/guidePost'
import { getPublishedProtocolAudio } from '@/lib/notion/contentSync'
import { isContentPublished } from '@/lib/notion/liveContent'
import { createServerClient } from '@/lib/supabase/server'
import { isStage1Review } from '@/lib/preview/stage1Review'
export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Read the protocol — SOR7ED', robots: { index: false, follow: true } }
export default async function ProtocolPage({ params,searchParams }: { params: Promise<{ slug: string }>; searchParams:Promise<{access?:string}> }) {
  const { slug } = await params
  if (!/^[a-z0-9-]{1,100}$/.test(slug)) notFound()
  if (isStage1Review() || !await isContentPublished(slug, 'Article')) notFound()
  const { data, error } = await createServerClient().from('protocols')
    .select('title,category,excerpt,summary').eq('slug', slug).eq('type', 'Article').eq('status', 'Published').single()
  if (error || !data) notFound()
  const {access}=await searchParams
  if(!verifyProtocolGrant((process.env.NATIVE_RESOURCE_SECRET || process.env.BUTTON_RELAY_SECRET),slug,access))return <ResourceGate slug={slug} title={data.title} category={data.category} description={data.summary || data.excerpt} context="article" />
  const {data:body,error:bodyError}=await createServerClient().from('protocols').select('protocol').eq('slug',slug).eq('type','Article').eq('status','Published').single()
  if(bodyError || !body?.protocol?.trim())notFound()
  const { blocks, minutes } = parseGuidePost(body.protocol)
  let audio: string | null = null
  try {
    const url = new URL(getPublishedProtocolAudio(slug) || '')
    if (url.protocol === 'https:' && !url.username && !url.password) audio = url.href
  } catch { /* Optional audio. */ }
  return <GuideArticle slug={slug} title={data.title} category={data.category} description={data.excerpt || data.summary} minutes={minutes} audio={audio} protocolPage>
    <S7Body blocks={blocks} />
  </GuideArticle>
}

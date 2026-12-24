import { isStage1Review } from '@/lib/preview/stage1Review'
import { readStage1PublicContent } from '@/lib/notion/contentSync'
import { publicPageMetadata, seoText, contentStructuredData, structuredDataJson } from '@/lib/seo'
import { isContentPublished } from '@/lib/notion/liveContent'
import { LiveContentRefresh } from '@/components/LiveContentRefresh'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ContentPage } from '@/components/page/ContentPage'
import { createServerClient } from '@/lib/supabase/server'
import type { Protocol } from '@/lib/types/database'

interface Props {
  params: Promise<{ slug: string }>
}

export const dynamic = 'force-dynamic'


export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  if (isStage1Review()) {
    const item=(await readStage1PublicContent('Tool')).find(row=>row.slug===slug)
    if (!item) notFound()
    return publicPageMetadata({title:item.seo_title||item.title,description:seoText(item.meta_description||item.excerpt||item.summary),path:`/tools/${slug}`})
  }
  if (!await isContentPublished(slug, 'Tool')) notFound()
  const supabase = createServerClient()
  const { data: tool } = await supabase
    .from('protocols')
    .select('title, seo_title, meta_description, excerpt, summary, cover_image')
    .eq('slug', slug)
    .eq('type', 'Tool')
    .eq('status', 'Published')
    .single()

  if (!tool) return {}

  const { ogImageForContent } = await import('@/lib/og/imageUrl')
  const title = tool.seo_title || tool.title
  const description = seoText(tool.meta_description || tool.excerpt || tool.summary) || `Explore ${tool.title.toLowerCase()} and find a practical next step with SOR7ED.`
  const imageUrl = ogImageForContent(tool.cover_image, tool.title, description)
  return publicPageMetadata({ title, description, path: `/tools/${slug}`, image: imageUrl })

}

export default async function ToolPage({ params }: Props) {
  const { slug } = await params
  if (isStage1Review()) {
    const item=(await readStage1PublicContent('Tool')).find(row=>row.slug===slug)
    if (!item) notFound()
    return <><LiveContentRefresh /><ContentPage kind="tool" slug={slug} title={item.title} description={item.summary || item.excerpt} body={item.problem||null} coverImage={item.cover_image} audioUrl={item.deep_dive_audio_url??null} /></>
  }
  if (!await isContentPublished(slug, 'Tool')) notFound()
  const supabase = createServerClient()
  
  const { data: tool } = await supabase
    .from('protocols')
    .select('slug,title,category,summary,excerpt,meta_description,problem,cover_image,deep_dive_audio_url')
    .eq('slug', slug)
    .eq('type', 'Tool')
    .eq('status', 'Published')
    .single()

  if (!tool) {
    notFound()
  }

  return <><LiveContentRefresh /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredDataJson(contentStructuredData(tool.title, tool.meta_description || tool.excerpt || tool.summary, `/tools/${slug}`, 'Tool', tool.cover_image)) }} /><ContentPage kind="tool" slug={slug} category={tool.category} title={tool.title} description={tool.summary || tool.excerpt} body={(tool as Protocol).problem ?? null} coverImage={tool.cover_image} audioUrl={(tool as Protocol).deep_dive_audio_url ?? null} /></>
}

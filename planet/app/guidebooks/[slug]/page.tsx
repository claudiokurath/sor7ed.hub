import { isStage1Review } from '@/lib/preview/stage1Review'
import { readStage1PublicContent } from '@/lib/notion/contentSync'
import { publicPageMetadata, seoText, contentStructuredData, structuredDataJson } from '@/lib/seo'
import { isContentPublished } from '@/lib/notion/liveContent'
import { LiveContentRefresh } from '@/components/LiveContentRefresh'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import { ContentPage } from '@/components/page/ContentPage'
import type { Protocol } from '@/lib/types/database'

interface Props {
  params: Promise<{ slug: string }>
}

export const dynamic = 'force-dynamic'


export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  if (isStage1Review()) {
    const item=(await readStage1PublicContent('Article')).find(row=>row.slug===slug)
    if (!item) notFound()
    return publicPageMetadata({title:item.seo_title||item.title,description:seoText(item.meta_description||item.excerpt||item.summary),path:`/guidebooks/${slug}`})
  }
  if (!await isContentPublished(slug, 'Article')) notFound()
  const supabase = createServerClient()
  const { data } = await supabase
    .from('protocols')
    .select('title, seo_title, meta_description, excerpt, summary, cover_image, slug')
    .eq('slug', slug)
    .eq('type', 'Article')
    .eq('status', 'Published')
    .single()

  const row = data as Pick<Protocol, 'title' | 'seo_title' | 'meta_description' | 'excerpt' | 'summary' | 'cover_image' | 'slug'> | null
  if (!row) return {}

  const { ogImageForContent } = await import('@/lib/og/imageUrl')
  const title = row.seo_title || row.title
  const description = seoText(row.meta_description || row.excerpt || row.summary) || `Read ${row.title.toLowerCase()} and explore practical support for neurodivergent adults.`
  const imageUrl = ogImageForContent(row.cover_image, row.title, description)
  return publicPageMetadata({ title, description, path: `/guidebooks/${slug}`, image: imageUrl, type: 'article' })

}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  if (isStage1Review()) {
    const item=(await readStage1PublicContent('Article')).find(row=>row.slug===slug)
    if (!item) notFound()
    return <><LiveContentRefresh /><ContentPage kind="guide" slug={slug} title={item.title} category={item.category} description={item.excerpt||item.summary} body={item.problem||null} coverImage={item.cover_image} audioUrl={item.deep_dive_audio_url??null} /></>
  }
  if (!await isContentPublished(slug, 'Article')) notFound()
  const supabase = createServerClient()

  const { data: rawProtocol } = await supabase
    .from('protocols')
    .select('title, summary, category, cover_image, excerpt, meta_description, slug, problem')
    .eq('slug', slug)
    .eq('type', 'Article')
    .eq('status', 'Published')
    .single()

  const item = rawProtocol as Protocol | null
  if (!item) notFound()

  const description = item.excerpt?.trim() || item.summary?.trim() || item.meta_description?.trim()

  // Read separately so the page still renders before the deep dive column exists.
  const { data: audioRow } = await supabase
    .from('protocols')
    .select('deep_dive_audio_url')
    .eq('slug', slug)
    .eq('type', 'Article')
    .eq('status', 'Published')
    .maybeSingle()
  const audioUrl = (audioRow as Pick<Protocol, 'deep_dive_audio_url'> | null)?.deep_dive_audio_url ?? null

  // 14 Dec 2026 (owner decision): the public guide is the Notion "Blog Post"
  // text rendered natively. The private Protocol Gamma is never queried here;
  // it is only sent through the WhatsApp button.
  return <>
    <LiveContentRefresh />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredDataJson(contentStructuredData(item.title, description || '', `/guidebooks/${slug}`, 'Article', item.cover_image)) }} />
    <ContentPage kind="guide" slug={slug} title={item.title} category={item.category} description={item.excerpt||item.summary} body={item.problem ?? null} coverImage={item.cover_image} audioUrl={audioUrl} />
  </>
}

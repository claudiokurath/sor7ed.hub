import { getLiveContent } from '@/lib/notion/liveContent'
import { LiveContentRefresh } from '@/components/LiveContentRefresh'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {CatalogBrowser} from '@/components/CatalogBrowser'
import {S7Page,S7Cover,S7ActionCard} from '@/components/page/ContentPage'
import {getCmsPage} from '@/lib/cms/pages'
import { createServerClient } from '@/lib/supabase/server'
import { CATEGORY_LIST, getCategoryBySlug } from '@/lib/categoryStyles'
import { publicPageMetadata } from '@/lib/seo'
import { cache } from 'react'

interface Props {
  params: Promise<{ slug: string }>
}

const loadCategory = cache(async (label: string) => {
  const snapshot = await getLiveContent()
  const { data, error } = await createServerClient().from('protocols')
    .select('slug, title, summary, excerpt, cover_image, read_time, category, type, status')
    .eq('category', label).eq('status', 'Published').order('updated_at', { ascending: false })
  if (error) throw new Error('Published category content is unavailable')
  return {
    tools: (data ?? []).filter(item => item.type === 'Tool' && snapshot.tools.includes(item.slug)),
    articles: (data ?? []).filter(item => item.type === 'Article' && snapshot.articles.includes(item.slug)),
  }
})

export function generateStaticParams() {
  return CATEGORY_LIST.map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const category = getCategoryBySlug(slug)
  if (!category) return {}

  const { tools, articles } = await loadCategory(category.label)
  return publicPageMetadata({
    title: `${category.label}: neurodivergent tools and guides`,
    description: `${category.tagline}. Practical ${category.label.toLowerCase()} tools and plain-language guides for neurodivergent adults from SOR7ED.`,
    path: `/category/${category.slug}`,
    noIndex: tools.length + articles.length === 0,
  })
}

export const dynamic = 'force-dynamic'

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params
  const category = getCategoryBySlug(slug)

  if (!category) {
    notFound()
  }

  const { tools, articles } = await loadCategory(category.label)

  const currentIndex = CATEGORY_LIST.findIndex((c) => c.slug === category.slug)
  const nextCategory = CATEGORY_LIST[(currentIndex + 1) % CATEGORY_LIST.length]

  const copy=await getCmsPage(`category/${slug}`, 'Planet Sorted', true)
  return <S7Page wide>
    <LiveContentRefresh />
    <S7Cover title={copy?.title || category.label} eyebrow={copy?.tag || 'Explore SOR7ED'} lede={copy?.lede || category.tagline} />
    <div className="s7g-catalog">
      {tools.length ? <section><h2 className="s7g-h">Tools</h2><CatalogBrowser items={tools} type="Tool" /></section> : null}
      {articles.length ? <section><h2 className="s7g-h">Guides</h2><CatalogBrowser items={articles} type="Article" /></section> : null}
      {!tools.length && !articles.length ? <p>Nothing published in {category.label} yet. Explore the other tools and guides.</p> : null}
    </div>
    <S7ActionCard tag="Keep exploring" heading={copy?.cardHeading || `Explore ${nextCategory.label}`} text={copy?.cardText || 'Find another practical starting point.'}>
      <Link className="s7g-btn" href={copy?.buttonLink || `/category/${nextCategory.slug}`}>{copy?.buttonText || `Explore ${nextCategory.label}`} →</Link>
    </S7ActionCard>
  </S7Page>
}

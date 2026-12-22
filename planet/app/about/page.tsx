import { publicPageMetadata } from '@/lib/seo'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ABOUT_COPY } from '@/lib/content/aboutCopy'
import { S7Page, S7Cover, S7Text, S7Summary, S7ActionCard } from '@/components/page/ContentPage'
import { getCmsPage } from '@/lib/cms/pages'
import { CmsPage } from '@/components/page/CmsPage'

export const metadata: Metadata = publicPageMetadata({
  "title": "About SOR7ED and Planet Sorted",
  "description": "Discover why SOR7ED exists: practical, shame-free tools and guides that help neurodivergent adults take one clear next step.",
  "path": "/about"
})

export default async function AboutPage() {
  const cms = await getCmsPage('about')
  if (cms) return <CmsPage page={cms} />
  const { story, differences, branches } = ABOUT_COPY
  return (
    <S7Page>
      <S7Cover title={story.title} eyebrow="About · Planet SOR7ED" lede={story.paragraphs[0]} />
      <S7Text>
        {story.paragraphs.slice(1).map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        <S7Summary label="Our approach">
          <p>{differences.title}</p>
          <ul>{differences.items.map(item => <li key={item.title}><strong>{item.title}.</strong> {item.body}</li>)}</ul>
        </S7Summary>
        <h2>{branches.title}</h2>
        <p>Everyday life, all of it.</p>
        <ul>{branches.items.map(item => <li key={item.slug}><Link href={`/category/${item.slug}`}><strong>{item.title}</strong></Link> — {item.body}</li>)}</ul>
      </S7Text>
      <S7ActionCard tag="Start here" heading="Not sure where to begin?">
        <Link href="/brain-type" className="s7g-btn">Find your starting point</Link>
      </S7ActionCard>
    </S7Page>
  )
}

import Link from 'next/link'
import { parseGuidePost } from '@/lib/guidePost'
import type { CmsPage as CmsPageData } from '@/lib/cms/pages'
import { S7Page, S7Cover, S7Body, S7ActionCard } from './ContentPage'

/** A Website Pages row from Notion, built from the same parts as a Guide page. */
export function CmsPage({ page }: { page: CmsPageData }) {
  const { blocks, minutes } = parseGuidePost(page.body)
  const external = /^https?:/i.test(page.buttonLink)
  return (
    <S7Page workshop minutes={blocks.length > 8 ? minutes : undefined}>
      <S7Cover title={page.title} eyebrow={page.tag || undefined} lede={page.lede || undefined} />
      <S7Body blocks={blocks} />
      {page.cardHeading && page.buttonText && page.buttonLink ? (
        <S7ActionCard tag={page.cardTag || 'Next step'} heading={page.cardHeading} text={page.cardText || undefined}>
          {external || page.buttonLink.startsWith('mailto:')
            ? <a className="s7g-btn" href={page.buttonLink}>{page.buttonText}</a>
            : <Link className="s7g-btn" href={page.buttonLink}>{page.buttonText}</Link>}
        </S7ActionCard>
      ) : null}
    </S7Page>
  )
}

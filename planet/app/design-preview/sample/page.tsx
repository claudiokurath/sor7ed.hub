import { notFound } from 'next/navigation'
import { isStage1Review } from '@/lib/preview/stage1Review'
import { GuideArticle } from '@/components/page/GuideArticle'
import { S7Body } from '@/components/page/ContentPage'
import type { GuideBlock } from '@/lib/guidePost'
import reference from '@/lib/preview/referenceGuide.json'
export default function ReferenceSample() {
  if (!isStage1Review()) notFound()
  return <GuideArticle slug="financial-avoidance-trauma-response" title={reference.title} category={reference.category} description={reference.description} minutes={reference.minutes}>
    <S7Body blocks={reference.blocks as GuideBlock[]} />
  </GuideArticle>
}

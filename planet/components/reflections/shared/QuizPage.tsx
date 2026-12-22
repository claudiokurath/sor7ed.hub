import type {ReactNode} from 'react'
import {S7Page, S7ActionCard} from '@/components/page/ContentPage'
import {PublicPageCopyProvider} from '@/components/page/PublicPageCopy'
import {getLiveContent} from '@/lib/notion/liveContent'
import {getCmsPage} from '@/lib/cms/pages'
import './quiz-page.css'

export async function QuizPage({children,slug}:{children:ReactNode;slug:string}) {
  const [copy,published] = await Promise.all([getCmsPage(slug, 'Planet Sorted', true),getLiveContent().catch(()=>null)])
  return <S7Page backHref="https://www.sor7ed.com/#quizzes" backLabel="SOR7ED hub"><div className="s7q">
    <PublicPageCopyProvider value={{...copy,publishedTools:published?.tools || [],publishedGuides:published?.articles || []}}>{children}</PublicPageCopyProvider>
    <S7ActionCard tag={copy?.cardTag || 'Keep exploring'} heading={copy?.cardHeading || 'Find your next useful step'} text={copy?.cardText || 'Explore practical tools and guides at your own pace.'}>
      <a className="s7g-btn" href={copy?.buttonLink || '/tools'}>{copy?.buttonText || 'Explore the tools'} →</a>
      <a className="s7g-btn" href="/guidebooks">Read the guides →</a>
    </S7ActionCard>
  </div></S7Page>
}

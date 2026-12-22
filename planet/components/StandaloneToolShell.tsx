'use client'
import {Inline} from '@/components/page/RichText'
import type {ReactNode} from 'react'
import {guideBody} from '@/components/page/fonts'
import {referenceFonts} from '@/components/page/referenceFonts'
import {ReadingProgress} from '@/components/page/ReadingProgress'
import {usePublicPageCopy} from '@/components/page/PublicPageCopy'
import {cardArt} from '@/lib/content/cardArt'
import '@/components/page/s7.css'
import '@/components/page/workshop-handoff.css'

/** Shared presentation only; the original tools retain their inputs and calculations. */
export function StandaloneToolShell({title,category,children}:{title:string;category:string;children:ReactNode}) {
  const copy=usePublicPageCopy()
  const art=cardArt(copy.artSlug || title.toLowerCase().replaceAll(' ','-'),copy.category || category)
  return <div className={`s7g s7g-tool s7g-workshop ${guideBody.variable} ${referenceFonts}`}>
    <ReadingProgress workshop backHref="/tools" backLabel="Tools" />
    <div className="public-tool-rail">
      <header className="public-tool-cover"><span>{copy.tag || `${copy.category || category} · Tool`}</span><h1>{copy.title || title}</h1><svg aria-hidden="true" viewBox="0 0 500 500" dangerouslySetInnerHTML={{__html:art.svg}} /></header>
      <section className="public-tool-summary" aria-label="About this tool"><p><Inline text={copy.lede || 'Use this practical tool at your own pace. Choose a small step, try it, and return whenever you need to.'} /></p></section>
      <div className="sorted-tool-app">{children}</div>
      <section className="public-tool-ending"><h2>{copy.cardHeading || 'Find your next useful step'}</h2><p>{copy.cardText || 'Explore more tools or read a guide that helps with your next step.'}</p><a href={copy.buttonLink || '/tools'}>{copy.buttonText || 'Explore the tools'} →</a><a href="/guidebooks">Read the guides →</a></section>
    </div>
  </div>
}

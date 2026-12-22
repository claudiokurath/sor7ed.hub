'use client'
import {Inline} from '@/components/page/RichText'
import { Children, type ReactNode, type Ref } from 'react'
import {usePublicPageCopy} from '@/components/page/PublicPageCopy'
import {cardArt} from '@/lib/content/cardArt'
import artwork from './quiz-artwork.json'

/** Presentation only: each reflection owns its original questions and scoring. */
export function QuizIntro({tag,title,art,children,headingRef}:{tag:string;title:ReactNode;art:keyof typeof artwork|'money';children:ReactNode;headingRef?:Ref<HTMLHeadingElement>}) {
  const copy = usePublicPageCopy()
  const [explanation, ...activity] = Children.toArray(children)
  return <div className="quiz-intro">
    <header className="quiz-intro-cover">
      <span className="quiz-intro-tag">{copy.tag || tag}</span>
      <h1 ref={headingRef} tabIndex={headingRef ? -1 : undefined}>{copy.title || title}</h1>
      <span className="quiz-intro-art" aria-hidden="true" dangerouslySetInnerHTML={{__html:art === 'money' ? `<svg viewBox="0 0 500 500">${cardArt('adhd-tax-calculator').svg}</svg>` : artwork[art]}} />
    </header>
    <section className="quiz-intro-body" aria-label="About this reflection">{copy.lede ? <p><Inline text={copy.lede} /></p> : explanation}</section>
    <section className="quiz-intro-activity" aria-label="How the reflection works">{activity}</section>
  </div>
}

import type { ReactNode, Ref } from 'react'
import artwork from './quiz-artwork.json'

/** Presentation only: each reflection owns its original questions and scoring. */
export function QuizIntro({tag,title,art,children,headingRef}:{tag:string;title:ReactNode;art:keyof typeof artwork;children:ReactNode;headingRef?:Ref<HTMLHeadingElement>}) {
  return <div className="quiz-intro">
    <header className="quiz-intro-cover">
      <span className="quiz-intro-tag">{tag}</span>
      <h1 ref={headingRef} tabIndex={headingRef ? -1 : undefined}>{title}</h1>
      <span className="quiz-intro-art" aria-hidden="true" dangerouslySetInnerHTML={{__html:artwork[art]}} />
    </header>
    <section className="quiz-intro-body" aria-label="About this reflection">{children}</section>
  </div>
}

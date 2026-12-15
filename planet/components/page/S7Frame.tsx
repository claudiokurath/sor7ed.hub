import type { ReactNode } from 'react'
import { guideBody } from './fonts'
import { referenceFonts } from './referenceFonts'
import { ReadingProgress } from './ReadingProgress'
import './s7.css'
import './workshop-handoff.css'

/** The page frame without server-only parts, for client pages such as the error screen. */
export function S7Frame({ children }: { children: ReactNode }) {
  return <div className={`s7g s7g-workshop ${guideBody.variable} ${referenceFonts}`}><ReadingProgress workshop backHref="https://www.sor7ed.com/" backLabel="SOR7ED hub" />{children}</div>
}

export function S7TitleCard({ tag, title, lede, id }: { tag?: string; title: ReactNode; lede?: ReactNode; id?: string }) {
  return (
    <div className="s7g-titlecard">
      {tag ? <p className="s7g-titlecard-tag">{tag}</p> : null}
      <h1 id={id}>{title}</h1>
      {lede ? <p className="s7g-titlecard-lede">{lede}</p> : null}
    </div>
  )
}

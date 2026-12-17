import type {ReactNode} from 'react'
import {S7Page} from '@/components/page/ContentPage'
import './quiz-page.css'

export function QuizPage({children}:{children:ReactNode}) {
  return <S7Page backHref="https://www.sor7ed.com/#quizzes" backLabel="SOR7ED hub"><div className="s7q">{children}</div></S7Page>
}

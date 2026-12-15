import { publicPageMetadata } from '@/lib/seo'
import HiddenStrengthApp from '@/components/reflections/HiddenStrengthApp'
import { S7Page } from '@/components/page/ContentPage'

export const metadata = publicPageMetadata({title:'Hidden Strength: five short challenges',description:'Predict, try five untimed challenges and reflect on enjoyment and effort. A playful snapshot, not a test of intelligence. Nothing is saved.',path:'/hidden-strength'})
export default function Page() { return <S7Page backHref="https://www.sor7ed.com/#quizzes" backLabel="SOR7ED hub"><HiddenStrengthApp /></S7Page> }

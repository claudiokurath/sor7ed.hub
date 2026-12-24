import { publicPageMetadata } from '@/lib/seo'
import HiddenStrengthApp from '@/components/reflections/HiddenStrengthApp'
import { QuizPage } from '@/components/reflections/shared/QuizPage'

export const metadata = publicPageMetadata({title:'Hidden Strength Test: 5 Short Challenges',description:"A free hidden strengths test: predict, try five untimed challenges, then reflect on enjoyment and effort. Playful, not a test of intelligence.",path:'/hidden-strength'})
export default function Page() { return <QuizPage slug="hidden-strength"><HiddenStrengthApp /></QuizPage> }

import { publicPageMetadata } from '@/lib/seo'
import ProcrastinationAnimalApp from '@/components/reflections/ProcrastinationAnimalApp'
import { QuizPage } from '@/components/reflections/shared/QuizPage'

export const metadata = publicPageMetadata({
  title: 'Procrastination Quiz: Which Animal Are You?',
  description: "A free procrastination quiz: six quick questions, four animals and one small step to try today. A playful reflection, not a diagnosis.",
  path: '/procrastination-animal',
})

export default function Page() { return <QuizPage slug="procrastination-animal"><ProcrastinationAnimalApp /></QuizPage> }

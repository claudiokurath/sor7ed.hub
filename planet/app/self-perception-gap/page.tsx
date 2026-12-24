import { publicPageMetadata } from '@/lib/seo'
import { SelfPerceptionExperience } from '@/components/reflections/ReflectionApps'
import { QuizPage } from '@/components/reflections/shared/QuizPage'

export const metadata = publicPageMetadata({title:'Self-Perception Gap Test',description:"How well do you know yourself? Predict, play six short rounds and compare. A free personal reflection, not a measure of intelligence.",path:'/self-perception-gap'})
export default function Page() { return <QuizPage slug="self-perception-gap"><SelfPerceptionExperience /></QuizPage> }

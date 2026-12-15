import { publicPageMetadata } from '@/lib/seo'
import { SelfPerceptionExperience } from '@/components/reflections/ReflectionApps'
import { S7Page } from '@/components/page/ContentPage'

export const metadata = publicPageMetadata({title:'The Self-Perception Gap',description:'Predict, play and compare your expectations with six short rounds. A personal reflection on this session, not a measure of intelligence.',path:'/self-perception-gap'})
export default function Page() { return <S7Page backHref="https://www.sor7ed.com/#quizzes" backLabel="SOR7ED hub"><SelfPerceptionExperience /></S7Page> }

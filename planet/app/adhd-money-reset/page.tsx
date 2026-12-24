import { publicPageMetadata } from '@/lib/seo'
import { MoneyResetExperience } from '@/components/reflections/ReflectionApps'
import {QuizPage} from '@/components/reflections/shared/QuizPage'

export const metadata = publicPageMetadata({title:'ADHD Money Reset: Plan Bills and Budget',description:"ADHD money management in small steps: organise income, bills and money leaks, then build a practical plan. Stays in your browser. Not financial advice.",path:'/adhd-money-reset'})
export default function Page() { return <QuizPage slug="adhd-money-reset"><MoneyResetExperience /></QuizPage> }

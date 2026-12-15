import { publicPageMetadata } from '@/lib/seo'
import { MoneyResetExperience } from '@/components/reflections/ReflectionApps'
import { S7Page } from '@/components/page/ContentPage'

export const metadata = publicPageMetadata({title:'ADHD Money Reset',description:'Organise your income, bills and money leaks, then build a practical plan. Your answers stay in your browser. Not financial advice.',path:'/adhd-money-reset'})
export default function Page() { return <S7Page backHref="https://www.sor7ed.com/#quizzes" backLabel="SOR7ED hub"><MoneyResetExperience /></S7Page> }

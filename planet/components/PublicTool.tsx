import {ToneCheck} from './ToneCheck'
import { StandaloneAdhdTaxApp } from './StandaloneAdhdTaxApp'
import { BiometricStateApp } from './BiometricStateApp'
import { BrainDumpSorterApp } from './BrainDumpSorterApp'
import { DecisionParalysisApp } from './DecisionParalysisApp'
import { FinancialAutopilotApp } from './FinancialAutopilotApp'
import { WeeklyWinsApp } from './WeeklyWinsApp'

/** Public tools use the existing local interactions, without a Button save action. */
export function PublicTool({ slug }: { slug: string }) {
  switch (slug) {
    case 'tone-check': return <ToneCheck />
    case 'adhd-tax-calculator': return <StandaloneAdhdTaxApp allowLibrarySave={false} />
    case 'biometric-state-tracker': return <BiometricStateApp />
    case 'brain-dump-sorter': return <BrainDumpSorterApp />
    case 'decision-paralysis-solver': return <DecisionParalysisApp allowLibrarySave={false} />
    case 'financial-autopilot': return <FinancialAutopilotApp />
    case 'weekly-wins-generator': return <WeeklyWinsApp />
    default: return null
  }
}

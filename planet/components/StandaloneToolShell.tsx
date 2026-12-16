import type { ReactNode } from 'react'
import { guideBody } from '@/components/page/fonts'
import { referenceFonts } from '@/components/page/referenceFonts'
import '@/components/page/s7.css'
import '@/components/page/workshop-handoff.css'
import { ReadingProgress } from '@/components/page/ReadingProgress'

interface StandaloneToolShellProps {
  title: string
  category: string
  children: ReactNode
}

/** Every WhatsApp tool sits in the shared SOR7ED frame. The tool's own opening block (data-s7-hero) becomes the yellow title card. */
export function StandaloneToolShell({ children }: StandaloneToolShellProps) {
  return (
    <div className={`s7g s7g-tool s7g-workshop ${guideBody.variable} ${referenceFonts}`}>
      <ReadingProgress workshop backHref="/tools" backLabel="Tools" />
      <div className="sorted-tool-app">{children}</div>
    </div>
  )
}

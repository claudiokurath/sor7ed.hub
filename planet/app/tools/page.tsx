import { publicPageMetadata } from '@/lib/seo'
import type { Metadata } from 'next'
import { GammaCollectionPage } from '@/components/GammaCollectionPage'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = publicPageMetadata({
  "title": "Free ADHD Tools for Adults",
  "description": "Free ADHD tools for adults: an ADHD tax calculator, brain dump sorter, decision paralysis solver and tone check. Plain, practical and shame-free.",
  "path": "/tools"
})

export default function ToolboxPage() {
  return <GammaCollectionPage collection="toolbox" />
}

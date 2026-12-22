import { publicPageMetadata } from '@/lib/seo'
import type { Metadata } from 'next'
import { GammaCollectionPage } from '@/components/GammaCollectionPage'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = publicPageMetadata({
  "title": "Free tools for neurodivergent adults",
  "description": "Explore practical tools for brain dumps, decision paralysis and the ADHD tax. Use published tools directly on the website, at your own pace.",
  "path": "/tools",
  "image": "/images/collections/toolbox-cover.png",
  "imageWidth": 1344,
  "imageHeight": 896
})

export default function ToolboxPage() {
  return <GammaCollectionPage collection="toolbox" />
}

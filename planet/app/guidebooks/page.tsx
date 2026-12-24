import { publicPageMetadata } from '@/lib/seo'
import type { Metadata } from 'next'
import { GammaCollectionPage } from '@/components/GammaCollectionPage'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = publicPageMetadata({
  "title": "ADHD Guides for Adults, in Plain Language",
  "description": "Plain-language ADHD and neurodivergent guides on routines, masking, late diagnosis, money, relationships and admin. Short reads, no shame, one small step.",
  "path": "/guidebooks"
})

export default function GuidebookPage() {
  return <GammaCollectionPage collection="guidebook" />
}

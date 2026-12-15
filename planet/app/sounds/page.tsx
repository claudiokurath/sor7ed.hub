import { publicPageMetadata } from '@/lib/seo'
import type { Metadata } from 'next'
import Link from 'next/link'
import { S7Page, S7Cover, S7Text, S7ActionCard } from '@/components/page/ContentPage'
import { getCmsPage } from '@/lib/cms/pages'
import { CmsPage } from '@/components/page/CmsPage'

const KLOUDAI_URL = 'https://kloudai-music.rare-pearl-4148.chatgpt.site'

export const metadata: Metadata = publicPageMetadata({
  "title": "Sounds",
  "description": "Explore Planet Sorted Sounds and its independent music project.",
  "path": "/sounds",
  "noIndex": true
})

export default async function SoundsPage() {
  const cms = await getCmsPage('sounds')
  if (cms) return <CmsPage page={cms} />
  return (
    <S7Page>
      <S7Cover title="Sounds" eyebrow="PLANET SOR7ED PRESENTS" lede="New artists. Big feeling. No background noise." />
      <S7Text>
        <h2>Artist 001: <span className="s7g-hl">KLOUDAI.</span></h2>
        <p><em>Independent AI music artist · Live now</em></p>
        <p>Human feeling. Machine imagination. Anthems for people who refuse to fade into the background.</p>
        <p>Featuring “You Won’t Silence Me”.</p>
        <p className="s7g-close">One new voice is only the start. More signals soon.</p>
      </S7Text>
      <S7ActionCard tag="Live now" heading="Listen to KLOUDAI" note={<Link href="/contact" className="s7g-btn-quiet">Get in touch →</Link>}>
        <a href={KLOUDAI_URL} className="s7g-btn">Enter KLOUDAI <span aria-hidden="true">↗</span></a>
      </S7ActionCard>
    </S7Page>
  )
}

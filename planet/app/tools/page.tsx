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
  return <>
    <section className="mx-auto max-w-5xl px-6 pt-10 pb-4 text-center" aria-labelledby="tone-check-feature">
      <p className="text-sm text-[#FFBA2E]">NEW IN THE WORKSHOP · CONNECTION</p>
      <h2 id="tone-check-feature" className="font-bebas text-4xl uppercase mt-3">The Tone Check</h2>
      <p className="mx-auto mt-4 max-w-xl text-neutral-300">A pause before you hit send. Get direct, warm and concise suggestions for your draft. Nothing is sent for you.</p>
      <a href="/tone-check" className="inline-block mt-5 rounded-full bg-[#FFBA2E] px-6 py-3 font-medium text-black">Try The Tone Check →</a>
    </section>
    <GammaCollectionPage collection="toolbox" />
  </>
}

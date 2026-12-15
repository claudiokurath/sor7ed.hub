import { publicPageMetadata } from '@/lib/seo'
import type { Metadata } from 'next'
import Link from 'next/link'
import { S7Page, S7Cover, S7Text, S7ActionCard } from '@/components/page/ContentPage'
import { getCmsPage } from '@/lib/cms/pages'
import { CmsPage } from '@/components/page/CmsPage'

export const metadata: Metadata = publicPageMetadata({
  "title": "Frequently asked questions",
  "description": "How PLANET SOR7ED tools, free guides, accounts and optional WhatsApp delivery work. Clear answers for neurodivergent adults.",
  "path": "/faq"
})

export default async function FAQPage() {
  const cms = await getCmsPage('faq')
  if (cms) return <CmsPage page={cms} />
  const faqs = [
    {
      q: 'What is PLANET SOR7ED?',
      a: 'PLANET SOR7ED provides practical tools, templates and plain-language protocols for neurodivergent adults. Explore the guidebook, try a tool, or use the brain-type reflection to find a starting point.'
    },
    {
      q: 'Do I need to install an app?',
      a: 'No new app is needed. Tools run in your browser. WhatsApp is optional: connect your number if you want to receive a tool or protocol on your phone.'
    },
    {
      q: 'How does WhatsApp work with SOR7ED?',
      a: 'Sign in and verify your number in account settings, then use the SOR7ED button on an item to send it to your own WhatsApp. Everything starts on planetsorted.com; texting the business number does not run tools. Reply STOP at any time to opt out.'
    },
    {
      q: 'Is PLANET SOR7ED free?',
      a: 'Core tools and guidebook content are available without a paid membership. A free account lets you keep saved items together. Review membership details before choosing any paid option.'
    },
    {
      q: 'Is the brain-type reflection a diagnosis?',
      a: 'No. It is a short reflection on how you approach everyday life, followed by tools you might find useful. It does not diagnose ADHD, autism or any other condition.'
    },
    {
      q: 'Where are my saved items?',
      a: 'Sign in and open Account, then Saved library. Only items you have saved appear there. An empty library means you have not saved anything yet.'
    }
  ]

  return (
    <S7Page>
      <S7Cover title="Frequently asked questions" eyebrow="SOR7ED" lede="The useful answers, without the small print." />
      <S7Text>
        {faqs.map(faq => <div key={faq.q} className="sorted-faq-item"><h2>{faq.q}</h2><p>{faq.a}</p></div>)}
      </S7Text>
      <S7ActionCard tag="Still need help?" heading="Get in touch">
        <Link href="/contact" className="s7g-btn">Contact SOR7ED</Link>
      </S7ActionCard>
    </S7Page>
  )
}

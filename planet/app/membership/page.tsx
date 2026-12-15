import { publicPageMetadata } from '@/lib/seo'
import type { Metadata } from 'next'
import Link from 'next/link'
import { S7Page, S7Cover, S7Text, S7Summary, S7ActionCard } from '@/components/page/ContentPage'
import { getCmsPage } from '@/lib/cms/pages'
import { CmsPage } from '@/components/page/CmsPage'

export const metadata: Metadata = publicPageMetadata({
  "title": "Membership and free access",
  "description": "Explore SOR7ED without a paid membership, and review the available Plus subscription information.",
  "path": "/membership"
})

const QUESTIONS = [
  {
    question: 'What can I use without a membership?',
    answer: 'Explore the tools, read guidebook protocols and try the core tools in your browser. A free account lets you keep saved items together.',
  },
  {
    question: 'Do I need WhatsApp?',
    answer: 'WhatsApp is optional. Tools run on the website. If you want an item on your phone, sign in, verify your number and use its SOR7ED button.',
  },
  {
    question: 'How do I get help with a subscription?',
    answer: 'For questions about an existing subscription, billing or cancellation, email hello@planetsorted.com.',
  },
  {
    question: 'How is my information used?',
    answer: 'Your answers are used to generate your result. Read the privacy policy for details about what is stored, how it is used and how to request deletion.',
  },
]

export default async function MembershipPage() {
  const cms = await getCmsPage('membership')
  if (cms) return <CmsPage page={cms} />
  return (
    <S7Page>
      <S7Cover title="Start with what helps" eyebrow="SOR7ED" lede="Core help is available without a paid membership." />
      <S7Text>
        <h2>Start free</h2>
        <p>Read protocols, try tools and find one useful next step. Sign in when you want to save an item or connect WhatsApp.</p>
        <S7Summary label="Plus membership">
          <p>£5.99 per month</p>
          <p>Membership is optional. Review the subscription details and the price shown in checkout before you decide. <Link href="/r/upgrade">Review Plus</Link></p>
        </S7Summary>
        <h2 id="membership-questions">Questions</h2>
        {QUESTIONS.map(item => <div key={item.question}><h3>{item.question}</h3><p>{item.answer}</p></div>)}
        <p><Link href="/contact">Contact SOR7ED</Link> · <Link href="/privacy">Privacy policy</Link></p>
      </S7Text>
      <S7ActionCard tag="Start free" heading="Find one useful next step">
        <Link id="membership-explore-free" href="/tools" className="s7g-btn">Explore the tools</Link>
      </S7ActionCard>
    </S7Page>
  )
}

import type { Metadata } from 'next'
import Link from 'next/link'
import { S7Page, S7Cover, S7Text, S7ActionCard } from '@/components/page/ContentPage'
import { getCmsPage } from '@/lib/cms/pages'
import { CmsPage } from '@/components/page/CmsPage'

export const metadata: Metadata = {
  title: 'Start Here — Planet Sorted',
  description:
    'Choose the closest match to what would help right now. Planet Sorted will point you to the right tool.',
}

const CARDS = [
  {
    id: 'start-task',
    emoji: '🎯',
    heading: 'Help me start a task',
    body: 'Break a task you\'re avoiding into a first step you can work with.',
    cta: 'Break down a task',
    href: '/task-breakdown-wizard',
  },
  {
    id: 'start-admin',
    emoji: '📋',
    heading: 'Help me deal with life admin',
    body: 'Choose one thing to deal with and work out where to begin.',
    cta: 'Find an admin tool',
    href: '/embed/brain-dump-sorter',
  },
  // Guide card hidden until ≥5 solid guides exist
  // {
  //   id: 'start-understand',
  //   emoji: '📖',
  //   heading: 'Help me understand something',
  //   body: 'Find a plain-English explanation and something practical to try.',
  //   cta: 'Explore guides',
  //   href: '/guidebooks',
  // },
] as const

export default async function StartHerePage() {
  const cms = await getCmsPage('start')
  if (cms) return <CmsPage page={cms} />
  return (
    <S7Page>
      <S7Cover title="What would help right now?" eyebrow="Start here" lede="Choose the closest match. You can change direction whenever you need to." />
      <S7Text>
        {CARDS.map(card => (
          <section key={card.id} id={card.id}>
            <h2>{card.heading}</h2>
            <p>{card.body}</p>
            <p><Link href={card.href}>{card.cta} →</Link></p>
          </section>
        ))}
      </S7Text>
      <S7ActionCard tag="Nothing quite fits?" heading="Browse all topics">
        <Link id="start-browse-all" href="/tools" className="s7g-btn">See all tools</Link>
      </S7ActionCard>
    </S7Page>
  )
}

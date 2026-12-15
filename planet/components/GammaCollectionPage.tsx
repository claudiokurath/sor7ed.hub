import Link from 'next/link'
import { CollectionCatalog } from '@/components/CollectionCatalog'
import { S7ActionCard, S7Page } from '@/components/page/ContentPage'
import { S7TitleCard } from '@/components/page/S7Frame'
import { WorkshopIntro } from '@/components/page/WorkshopIntro'

export function GammaCollectionPage({ collection }: { collection: 'guidebook' | 'toolbox' }) {
  const guides = collection === 'guidebook'
  return <S7Page wide>
    <WorkshopIntro />
    <S7TitleCard tag={`Workshop · ${guides ? 'Guides' : 'Tools'}`}
      title={guides ? 'Guides for brains that work differently' : 'Tools for brains that work differently'}
      lede={guides ? 'Read it online. Keep the protocol on WhatsApp.' : 'One small step. Something you can actually use.'} />
    <div className="s7g-catalog"><CollectionCatalog type={guides ? 'Article' : 'Tool'} hideHeading /></div>
    <S7ActionCard tag="A place to start" heading={guides ? 'Too much in your head?' : 'Not sure where to start?'}
      text={guides ? 'Try the Brain Sorter. Get the useful bit out of your head and take one manageable next step.' : 'Explore a guide at your pace. Take what helps and leave the rest.'}>
      <Link className="s7g-btn" href={guides ? '/tools/brain-dump-sorter' : '/guidebooks'}>{guides ? 'Try the Brain Sorter' : 'Explore the guides'} <span aria-hidden="true">→</span></Link>
    </S7ActionCard>
  </S7Page>
}

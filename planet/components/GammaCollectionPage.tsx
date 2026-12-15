import Link from 'next/link'
import { CollectionCatalog } from '@/components/CollectionCatalog'
import { S7ActionCard, S7Page } from '@/components/page/ContentPage'
import { S7TitleCard } from '@/components/page/S7Frame'
import { WorkshopIntro } from '@/components/page/WorkshopIntro'

export function GammaCollectionPage({ collection }: { collection: 'guidebook' | 'toolbox' }) {
  const guides = collection === 'guidebook'
  return <S7Page wide workshop>
    <WorkshopIntro />
    <S7TitleCard tag={`Workshop · ${guides ? 'Guides' : 'Tools'}`}
      title={guides ? 'Guides for brains that work differently' : 'Where do you even start?'}
      lede={guides ? 'Read it online. Keep the protocol on WhatsApp.' : 'Tools that land in your WhatsApp. Use them at your pace.'} />
    <div className="s7g-catalog"><CollectionCatalog type={guides ? 'Article' : 'Tool'} hideHeading /></div>
    <S7ActionCard tag={guides ? 'Start here' : 'Prefer to read?'} heading={guides ? 'Not sure where to start?' : 'Read the guides'}
      text={guides ? 'Empty your head first. The Brain Sorter turns a messy list into tasks, ideas and feelings.' : 'Plain explanations of the everyday stuff that gets in the way.'}>
      <Link className="s7g-btn" href={guides ? '/tools/brain-dump-sorter' : '/guidebooks'}>{guides ? 'Try the Brain Sorter' : 'Open the guides'} <span aria-hidden="true">→</span></Link>
    </S7ActionCard>
  </S7Page>
}

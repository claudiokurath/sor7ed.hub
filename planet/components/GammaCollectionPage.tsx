import {getCmsPage} from '@/lib/cms/pages'
import Link from 'next/link'
import { CollectionCatalog } from '@/components/CollectionCatalog'
import { S7ActionCard, S7Page, Inline } from '@/components/page/ContentPage'
import { S7TitleCard } from '@/components/page/S7Frame'
import { WorkshopIntro } from '@/components/page/WorkshopIntro'

export async function GammaCollectionPage({ collection }: { collection: 'guidebook' | 'toolbox' }) {
  const guides = collection === 'guidebook'
  const copy = await getCmsPage(guides ? 'guidebooks' : 'tools', 'Planet Sorted', true)
  return <S7Page wide workshop>
    <WorkshopIntro />
    <S7TitleCard tag={copy?.tag || `Workshop · ${guides ? 'Guides' : 'Tools'}`}
      title={copy?.title || (guides ? 'For the things you thought were just you.' : 'Less advice. More help with the actual thing.')}
      lede={copy?.lede ? <Inline text={copy.lede} /> : guides ? <>Our guides go straight at the stuff that’s hard to explain: the burnout a weekend off won’t fix, the weight of masking, the grief of a late diagnosis and the ADHD tax quietly adding up.<br /><br /><strong>Honest, plain-language reading that helps you understand what’s happening and why it matters.</strong> And when there’s a supported resource you want to keep, SOR7ED can help you save it to WhatsApp and your account for later.</> : <>You probably don’t need another person telling you to “just get organised”. The Toolbox is for the messy middle: when a decision won’t make itself, a task feels enormous or the numbers aren’t adding up.<br /><br /><strong>Explore practical tools designed to help you work through a problem</strong> — whether that means breaking something down, making a plan or seeing the situation more clearly. No shame if your brain needs a different way in.</>} />
    <div className="s7g-catalog"><CollectionCatalog type={guides ? 'Article' : 'Tool'} hideHeading /></div>
    <S7ActionCard tag={copy?.cardTag || (guides ? 'Start here' : 'Prefer to read?')} heading={copy?.cardHeading || (guides ? 'Not sure where to start?' : 'Read the guides')}
      text={copy?.cardText || (guides ? 'Empty your head first. The Brain Sorter turns a messy list into tasks, ideas and feelings.' : 'Plain explanations of the everyday stuff that gets in the way.')}>
      <Link className="s7g-btn" href={copy?.buttonLink || (guides ? '/tools/brain-dump-sorter' : '/guidebooks')}>{copy?.buttonText || (guides ? 'Try the Brain Sorter' : 'Open the guides')} <span aria-hidden="true">→</span></Link>
    </S7ActionCard>
  </S7Page>
}

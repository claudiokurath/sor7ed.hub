import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { isStage1Review } from '@/lib/preview/stage1Review'
import { readStage1PublicContent } from '@/lib/notion/contentSync'
import { stage1Conflicts } from '@/lib/preview/stage1Conflicts'
export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title:'Stage 1 review — SOR7ED', robots:{index:false,follow:false} }
export default async function Stage1Review() {
  if (!isStage1Review()) notFound()
  const guides=await readStage1PublicContent('Article').catch(()=>[])
  const example=guides.find(guide=>guide.problem.trim())??guides[0]
  return <article style={{maxWidth:1100,margin:'0 auto',padding:'40px 24px',color:'#fff'}}>
    <p style={{color:'#FFBA2E'}}>STAGE 1 · REVIEW ONLY</p>
    <h1 style={{fontFamily:'var(--font-anton)',fontSize:'clamp(32px,5vw,56px)',lineHeight:1.1}}>Planet source and Guide design import</h1>
    <p>Nothing here has been merged or promoted to production. Saving, sign-in, payments and messaging are disabled.</p>
    <h2 style={{marginTop:32,fontSize:28,color:'#FFBA2E'}}>Open the preview</h2>
    <ul style={{lineHeight:2.2,listStyle:'square',paddingLeft:24}}>
      {example ? <li><Link href={`/guidebooks/${encodeURIComponent(example.slug)}`}>Guide detail — {example.title}</Link></li> : <li>Guide content is unavailable; no unpublished fallback is shown.</li>}
      <li><Link href="/about">About — imported shared page frame</Link></li>
      <li><Link href="/brain-type">Brain Type — imported quiz frame</Link></li>
      <li><Link href="/tools">Tools catalogue — supplied Workshop design</Link></li>
      <li><Link href="/guidebooks">Guides catalogue — supplied Workshop design</Link></li>
      <li><Link href="/privacy">Privacy — current analytics disclosures retained</Link></li>
    </ul>
    <p>This review reads Published Notion content directly because database credentials are production-only. It does not sync content or copy media to live storage.</p>
    <h2 style={{marginTop:32,fontSize:28,color:'#FFBA2E'}}>Conflicts to review</h2>
    <p>18 files conflicted. Three naming-only cases follow your Tools / Guides rule. The original fifteen file decisions remain listed below. The newly supplied Workshop design now replaces the catalogue and reading presentation; policy text and functional error handling remain unchanged. The live hub WhatsApp webhook stays unchanged, as confirmed.</p>
    <p>The old handover was stale about deployment: Planet already deploys from the hub repository. Stage 1 changes no domains, credentials or production aliases.</p>
    <div style={{display:'grid',gap:16,marginTop:24}}>
      {stage1Conflicts.map(item=><section key={item.path} style={{border:'1px solid #FFBA2E',padding:20,overflowWrap:'anywhere'}}>
        <h3 style={{fontFamily:'var(--font-anton)',fontSize:24}}>{item.path}</h3>
        <p><strong>Hub:</strong> {item.hub}</p><p><strong>Design:</strong> {item.incoming}</p>
        <p style={{color:'#FFBA2E'}}>{item.status}</p>
      </section>)}
    </div>
    <p style={{marginTop:32}}>The owner has approved the supplied Workshop page system for this preview, including its #FDBA2F accent, spacing, card artwork and animations. The Notion Pages CMS and production rollout have not started.</p>
  </article>
}

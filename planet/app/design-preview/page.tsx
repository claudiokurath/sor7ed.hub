import Link from 'next/link'
import { notFound } from 'next/navigation'
import { isStage1Review } from '@/lib/preview/stage1Review'
import { readStage1PublicContent } from '@/lib/notion/contentSync'
export const dynamic = 'force-dynamic'
export default async function DesignPreview() {
  if (!isStage1Review()) notFound()
  const guides = await readStage1PublicContent('Article').catch(() => [])
  const guide = guides.find(g => g.slug === 'financial-avoidance-trauma-response') ?? guides.find(g => g.problem.trim())
  return <div style={{maxWidth:1000,margin:'0 auto',padding:'40px 24px',color:'#fff'}}>
    <h1 style={{fontFamily:'var(--font-anton)',fontSize:40,lineHeight:1.1}}>Supplied guide reference</h1>
    <p style={{margin:'24px 0'}}>The new guide reader follows SOR7ED-Design-System.zip. The supplied reference now governs the whole site. This Planet preview includes guide readers, catalogues and shared page/tool frames; the hub preview includes Home, Links, Workshop, About and the account shell. Existing videos and card shapes are preserved. Saving, sign-in and messaging are disabled in this preview.</p>
    <ul style={{lineHeight:2.5}}>
      <li><Link href="/design-preview/sample">Open the reference-matched sample (same text as your HTML)</Link></li>
      {guide ? <li><Link href={`/guidebooks/${guide.slug}`}>Open the implemented guide</Link></li> : null}
      <li><a href="/design-system/reference-blog-post.html">Open your supplied reference (button disabled)</a></li>
    </ul>
    <p style={{marginTop:24}}>The owner explicitly confirmed this page as the site-wide visual master. Its measurements and typography now apply across pages; existing content and destinations are retained.</p>
  </div>
}

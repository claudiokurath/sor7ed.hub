import {GuideArticle} from '@/components/page/GuideArticle'
import {StandaloneToolShell} from '@/components/StandaloneToolShell'
import {PublicPageCopyProvider} from '@/components/page/PublicPageCopy'
import {ToolWhatsAppCta} from '@/components/ToolWhatsAppCta'

type Props={slug:string;title:string;category?:string|null;description?:string|null;context:'article'|'tool'}
/** The gate receives public metadata only. Protected text and tool components are never rendered here. */
export function ResourceGate({slug,title,category,description,context}:Props){
 const kind=context==='article'?'protocol':'tool'
 const gate=<section className="resource-unlock" aria-labelledby="resource-unlock-heading">
  <h2 id="resource-unlock-heading">Unlock this {kind}</h2>
  <p>Use the SOR7ED Button to sign in, keep this resource in your account and request it on WhatsApp.</p>
  <ToolWhatsAppCta slug={slug} context={context} label={`Unlock this ${kind}`} openOnAccepted />
  <p>Guides remain free to read. This {kind} opens through your Button account, with no Gamma subscription.</p>
 </section>
 if(context==='article')return <GuideArticle slug={slug} title={title} category={category} description={description} minutes={0} protocolPage>{gate}</GuideArticle>
 return <PublicPageCopyProvider value={{title,category,lede:description || 'A practical tool to help you take your next step.',artSlug:slug}}><StandaloneToolShell title={title} category={category || 'Mind'}>{gate}</StandaloneToolShell></PublicPageCopyProvider>
}

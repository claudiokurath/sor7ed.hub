import {getCmsPage} from '@/lib/cms/pages'
import {PublicPageCopyProvider} from '@/components/page/PublicPageCopy'
import { ToneCheck } from '@/components/ToneCheck'
import { publicPageMetadata } from '@/lib/seo'
export const metadata = publicPageMetadata({
  title: 'The Tone Check',
  description:
    'A pause before you hit send. Check how your draft might come across and choose a direct, warm or concise rewrite. Nothing is sent for you.',
  path: '/tone-check',
})
export default async function ToneCheckPage() {
  const copy=await getCmsPage('tools/tone-check', 'Planet Sorted', true)
  return <PublicPageCopyProvider value={{artSlug:'tone-check',lede:'Paste your draft, choose what you want to happen, and get direct, warm or concise suggestions. Nothing is sent for you. Your draft is shared with OpenAI only when you ask for suggestions.',...copy}}><ToneCheck /></PublicPageCopyProvider>
}

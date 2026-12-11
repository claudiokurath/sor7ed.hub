import { ToneCheck } from '@/components/ToneCheck'
import { publicPageMetadata } from '@/lib/seo'
export const metadata = publicPageMetadata({
  title: 'The Tone Check',
  description:
    'A pause before you hit send. Check how your draft might come across and choose a direct, warm or concise rewrite. Nothing is sent for you.',
  path: '/tone-check',
})
export default function ToneCheckPage() {
  return <ToneCheck />
}

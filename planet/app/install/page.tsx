import {S7Page,S7Cover,S7Text,S7ActionCard} from '@/components/page/ContentPage'
import Link from 'next/link'
import { AppInstall } from '@/components/AppInstall'
import { publicPageMetadata } from '@/lib/seo'
import { getCmsPage } from '@/lib/cms/pages'
import { CmsPage } from '@/components/page/CmsPage'

export const metadata = publicPageMetadata({ title: 'SOR7ED on your phone', path: '/install', description: 'Add SOR7ED to your iPhone or Android home screen for quick access to tools and guides.' })

export default async function InstallPage() {
  const cms = await getCmsPage('install')
  if (cms) return <CmsPage page={cms} />
  return <S7Page>
    <S7Cover title="One tap. One clear next step." eyebrow="SOR7ED on your phone" lede="Keep the tools and guides on your home screen, with your SOR7ED scribble icon. Free to add. No app-store download needed." />
    <S7Text><AppInstall /><p>This is the live website in a home-screen app. You need an internet connection. WhatsApp opens separately. Sign in inside this version if needed; a sign-in link opened in another browser may only sign in that browser.</p></S7Text>
    <S7ActionCard tag="Start here" heading="Find your starting point"><Link className="s7g-btn" href="/brain-type">Try a reflection →</Link></S7ActionCard>
  </S7Page>
}

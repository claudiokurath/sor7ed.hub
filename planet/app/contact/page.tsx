import { publicPageMetadata } from '@/lib/seo'
import type { Metadata } from 'next'
import Link from 'next/link'
import { S7Page, S7Cover, S7Text, S7ActionCard } from '@/components/page/ContentPage'
import { getCmsPage } from '@/lib/cms/pages'
import { CmsPage } from '@/components/page/CmsPage'

export const metadata: Metadata = publicPageMetadata({
  "title": "Contact SOR7ED",
  "description": "Contact SOR7ED about its tools, guides or your Planet Sorted account. Find the support email and WhatsApp contact details.",
  "path": "/contact"
})

export default async function ContactPage() {
  const cms = await getCmsPage('contact')
  if (cms) return <CmsPage page={cms} />
  return (
    <S7Page>
      <S7Cover title="Contact us" eyebrow="SOR7ED" lede="Questions, feedback or help with your account." />
      <S7Text>
        <p>Have a question or something to share? Use the contact details below.</p>
        <p>For quick answers, visit our <Link href="/faq">FAQ</Link>. You can connect your WhatsApp number in <a href="https://www.sor7ed.com/account">account settings</a>.</p>
      </S7Text>
      <S7ActionCard tag="Get in touch" heading="Email or WhatsApp" text="Tools run on the website. Use the SOR7ED button on an item to receive it on your own WhatsApp."
        note={<>WhatsApp: <a href="https://wa.me/447591922247" target="_blank" rel="noopener noreferrer" className="s7g-btn-quiet">+44 7591 922247<span className="sr-only"> (opens in a new tab)</span></a></>}>
        <a href="mailto:hello@planetsorted.com" className="s7g-btn">hello@planetsorted.com</a>
      </S7ActionCard>
    </S7Page>
  )
}

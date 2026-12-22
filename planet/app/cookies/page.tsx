import {getCmsPage} from '@/lib/cms/pages'
import {CmsPage} from '@/components/page/CmsPage'
import {S7Page,S7Cover,S7Text,S7ActionCard} from '@/components/page/ContentPage'
import { publicPageMetadata } from '@/lib/seo'
import type { Metadata } from 'next'

export const metadata: Metadata = publicPageMetadata({
  "title": "Cookie policy",
  "description": "How Planet Sorted uses cookies and similar technology to support the website and your account.",
  "path": "/cookies"
})

export default async function CookiesPage() {
  const copy = await getCmsPage('cookies')
  if (copy) return <CmsPage page={copy} />
  return (
    <S7Page><S7Cover title="Cookie Policy" eyebrow="Legal" lede="What this website stores in your browser and how to manage your choices." /><S7Text>

      <p className="mb-8 text-sm text-neutral-500">Last updated: 14 December 2026</p>

      <p className="mb-6 text-lg leading-relaxed text-neutral-300">
        We believe in keeping things simple, fast, and secure. That applies to how we use cookies, too.
      </p>

      <h2 className="mt-8 mb-4 text-xl font-medium text-white">Essential Cookies</h2>
      <p>
        SOR7ED only uses <strong>strictly necessary session cookies</strong>. These are required to keep you securely signed in to your dashboard using your magic link. Without these cookies, the site would not be able to remember your login session as you navigate between pages.
      </p>

      <h2 className="mt-8 mb-4 text-xl font-medium text-white">Optional Google Analytics</h2>
      <p>
        If you choose Allow analytics, we load Google Analytics on public information, tool-preview and guide pages to understand visits. Google may set cookies such as <code>_ga</code> and <code>_ga_*</code>. We do not load this tag before your choice or after you choose Essential only. Advertising storage, advertising personalisation and Google signals are disabled by this integration.
      </p>
      <p className="mt-4">
        Our page-view events use a public page address without query strings or fragments. Sign-in, account, embedded member tools, quiz and protocol routes are excluded. This website tag is separate from Chrome Web Store installation reporting.
      </p>
      <h2 className="mt-8 mb-4 text-xl font-medium text-white">Your choice</h2>
      <p>
        Both choices keep the website usable. We remember your selection in this browser’s local storage for up to 180 days, then ask again. Use Analytics preferences in the footer to change it. Choosing Essential only stops this tag and removes its accessible Google Analytics cookies; it does not delete data Google has already received. If browser storage is unavailable, analytics stays off.
      </p>

      <p className="mt-10 text-sm text-neutral-500">
        If you have any questions, feel free to email us at <a href="mailto:hello@planetsorted.com" className="text-[#FFBA2E] underline">hello@planetsorted.com</a>.
      </p>
    </S7Text><S7ActionCard tag="Need help?" heading="Ask us a question" text="Contact us about this policy or explore the website."><a className="s7g-btn" href="/contact">Contact us →</a></S7ActionCard></S7Page>
  )
}

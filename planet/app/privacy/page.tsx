import {getCmsPage} from '@/lib/cms/pages'
import {CmsPage} from '@/components/page/CmsPage'
import {S7Page,S7Cover,S7Text,S7ActionCard} from '@/components/page/ContentPage'
import { publicPageMetadata } from '@/lib/seo'
import type { Metadata } from 'next'

export const metadata: Metadata = publicPageMetadata({
  "title": "Privacy policy",
  "description": "How Planet Sorted and SOR7ED LIMITED handle account information, saved items and WhatsApp data, and how to exercise your privacy rights.",
  "path": "/privacy"
})

export default async function PrivacyPage() {
  const copy = await getCmsPage('privacy')
  if (copy) return <CmsPage page={copy} />
  return (
    <S7Page><S7Cover title="Privacy Policy" eyebrow="Legal" lede="How we handle your information and how to exercise your rights." /><S7Text>

      <p className="mb-8 text-sm text-neutral-500">Last updated: 15 December 2026</p>

      <p className="mb-6 text-lg leading-relaxed text-neutral-300">
        We believe privacy policies should be written in plain English, not legalese. Here is exactly how we handle your data, what we collect, and why.
      </p>

      <h2 className="mt-8 mb-4 text-xl font-medium text-white">The Tone Check</h2>
      <p>When you choose Check the tone, your draft, selected goal and recipient category are sent through our server to OpenAI to generate suggestions. Nothing is sent to your recipient or WhatsApp. We do not save your draft or rewrites in your account, browser storage or our database, or include them in application logs. Your hosting provider processes the request in transit, and OpenAI may retain API data under its own processing and abuse-monitoring terms; this is not a promise of zero provider retention. We request that responses are not stored as saved API responses. We keep temporary keyed usage counters for rate limiting, without raw IP addresses or draft text. This tool is optional; avoid pasting sensitive personal details. <a href="https://platform.openai.com/docs/guides/your-data" className="text-[#FFBA2E] underline" rel="noopener noreferrer">OpenAI API data information</a>.</p>

      <h2 className="mt-8 mb-4 text-xl font-medium text-white">Who we are</h2>
      <p>
        planetsorted.com is operated by <strong>SOR7ED LIMITED</strong> (trading as SOR7ED), a company registered in England and Wales (Company Number: 16398701).
      </p>

      <h2 className="mt-8 mb-4 text-xl font-medium text-white">What we collect & why</h2>
      <p>We only collect data that is strictly necessary to run your account and deliver your protocols:</p>
      <ul className="list-disc space-y-2 pl-6">
        <li><strong>Email address:</strong> Used exclusively to send you secure passwordless sign-in links (magic links) and system updates.</li>
        <li><strong>First name:</strong> Used to personalize your dashboard and WhatsApp notifications.</li>
        <li><strong>WhatsApp number:</strong> Used only if you opt in to verify your phone. This enables you to send commands to save articles, run templates, or receive Tuesday broadcasts.</li>
      </ul>

      <h2 className="mt-8 mb-4 text-xl font-medium text-white">Consent & WhatsApp</h2>
      <p>
        We only message you on WhatsApp if you explicitly initiate a request (like texting a save trigger or request code) or if you opt in to our Tuesday morning broadcasts. You can unsubscribe from everything at any time by texting <strong>STOP</strong>, or unsubscribe from just the weekly broadcasts by texting <strong>STOPWEEKLY</strong>.
      </p>

      <h2 className="mt-8 mb-4 text-xl font-medium text-white">How we store data</h2>
      <p>
        Your personal data and saved library items are stored securely on Supabase servers located within the UK/EU.
      </p>

      <h2 className="mt-8 mb-4 text-xl font-medium text-white">Optional website analytics</h2>
      <p>
        With your permission, Google Analytics measures visits to public Planet Sorted pages using page-view events and browser/device information. Google receives technical request information when its tag loads and may process information outside the UK. Our page-view events exclude query strings, fragments and personal tool results. Account, sign-in, quiz, embedded member-tool and protocol routes are excluded from this integration. We do not configure advertising storage, advertising personalisation or Google signals.
      </p>
      <p className="mt-4">
        You can decline analytics and still use the website. Change or withdraw your choice using Analytics preferences in the footer. Withdrawal stops future collection by this tag; it does not erase previously collected data. See our <a href="/cookies" className="text-[#FFBA2E] underline">cookie policy</a> and <a href="https://policies.google.com/privacy" className="text-[#FFBA2E] underline" rel="noopener noreferrer">Google’s privacy policy</a> for more information.
      </p>
      <h2 className="mt-8 mb-4 text-xl font-medium text-white">Service providers</h2>
      <p>
        We do not sell your personal data. Providers process information needed to operate the service, and Google receives analytics information only when you allow this optional tag.
      </p>

      <h2 className="mt-8 mb-4 text-xl font-medium text-white">Your rights & GDPR Deletion</h2>
      <p>
        You have the right to access your data or delete it at any time. We support instant, complete deletion. You can click <strong>Permanently Delete My Account</strong> directly inside your dashboard settings. This instantly purges all of your settings, library cards, credits, and linked contact profiles from our database.
      </p>

      <p className="mt-10 text-sm text-neutral-500">
        If you have any questions about this policy, drop us an email at <a href="mailto:hello@planetsorted.com" className="text-[#FFBA2E] underline">hello@planetsorted.com</a>.
      </p>
    </S7Text><S7ActionCard tag="Need help?" heading="Ask us a question" text="Contact us about this policy or explore the website."><a className="s7g-btn" href="/contact">Contact us →</a></S7ActionCard></S7Page>
  )
}

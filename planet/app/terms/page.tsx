import {getCmsPage} from '@/lib/cms/pages'
import {CmsPage} from '@/components/page/CmsPage'
import { publicPageMetadata } from '@/lib/seo'
import type { Metadata } from 'next'
import { S7Page, S7Cover, S7Text, S7Summary, S7ActionCard } from '@/components/page/ContentPage'

export const metadata: Metadata = publicPageMetadata({
  "title": "Terms of service",
  "description": "Terms for using Planet Sorted educational tools, guides, accounts and optional WhatsApp delivery, operated by SOR7ED LIMITED.",
  "path": "/terms"
})

export default async function TermsPage() {
  const copy = await getCmsPage('terms')
  if (copy) return <CmsPage page={copy} />
  return (
    <S7Page>
      <S7Cover title="Terms of Service" eyebrow="Legal" lede="The terms for using Planet SOR7ED’s website, tools and guides." />
      <S7Text>
      <p><em>Last updated: August 2026</em></p>

      <p>
        Welcome to SOR7ED. These terms define how you may use our educational tools, templates, and protocols at planetsorted.com.
      </p>

      <h2>Educational Tools, Not Professional Advice</h2>
      <p>
        SOR7ED provides educational templates, tools, checklists, and practical protocols. <strong>None of our content is medical, clinical, legal, or financial advice.</strong> It is not a substitute for professional diagnosis, therapy, or treatment.
      </p>

      <h2>Emergency & Crisis Services Disclaimer</h2>
      <p>
        <strong>SOR7ED is not a crisis service.</strong> We cannot provide clinical assessment or human support if you are in distress.
      </p>
      <S7Summary label="Need help now?">
        <p>If you are in immediate danger or need to talk to someone right now:</p>
        <ul>
          <li>In the UK: Call <strong>999</strong> for emergency services.</li>
          <li>For immediate mental health support: Text <strong>SHOUT to 85258</strong> (free, 24/7).</li>
          <li>To talk to someone at Samaritans: Call <strong>116 123</strong> (free, 24/7).</li>
        </ul>
      </S7Summary>

      <h2>Acceptable Use</h2>
      <p>
        Our tools are designed to help neurodivergent brains manage day-to-day chaos. You may use them for personal, non-commercial purposes. You agree not to use our WhatsApp webhook to send spam, scripts, automated bot messages, or abusive content.
      </p>

      <h2>Warranties & Liability</h2>
      <p>
        We build our protocols to be practical and helpful, but we provide them &quot;as is&quot; without any warranty of accuracy or completeness. We are not liable for decisions, outcomes, or financial calculations resulting from your use of our guides and tools.
      </p>

      <p>
        If you have questions about these terms, contact us at <a href="mailto:hello@planetsorted.com">hello@planetsorted.com</a>.
      </p>
      </S7Text>
      <S7ActionCard tag="Need help?" heading="Ask us a question"><a className="s7g-btn" href="/contact">Contact us →</a></S7ActionCard>
    </S7Page>
  )
}

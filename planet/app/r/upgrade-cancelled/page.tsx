import Link from 'next/link'
import { S7Page, S7Cover, S7Text, S7ActionCard } from '@/components/page/ContentPage'

export const metadata = {
  title: 'Upgrade Cancelled — Planet Sorted',
  description: 'You remain on the free tier.',
}

export default function UpgradeCancelledPage() {
  const disclaimer = `Planet Sorted provides educational information, templates, and practical tools. It is not medical, clinical, legal, or financial advice, and not a substitute for professional support. It is not a crisis service. If you are in immediate danger in the UK, call 999. If you are at risk of harming yourself, text SHOUT to 85258.`

  return (
    <S7Page>
      <S7Cover title="No problem." eyebrow="Membership" lede="You're still on the free tier. You can upgrade any time from your dashboard — no pressure." />
      <S7Text><p className="s7g-fine">{disclaimer}</p></S7Text>
      <S7ActionCard tag="Your account" heading="Nothing has changed">
        <Link href="/dashboard" className="s7g-btn">Return to My Dashboard</Link>
      </S7ActionCard>
    </S7Page>
  )
}

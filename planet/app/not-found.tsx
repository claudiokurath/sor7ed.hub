import Link from 'next/link'
import { S7Frame, S7TitleCard } from '@/components/page/S7Frame'

export const metadata = { title: 'Page not found | PLANET SOR7ED', robots: { index: false, follow: false } }

export default function NotFound() {
  return (
    <S7Frame>
      <S7TitleCard tag="SOR7ED" title="Let’s find your next step." lede="This page may have moved, or the link may be incomplete." />
      <section className="s7g-proto" aria-label="Where to go next">
        <Link href="/brain-type" className="s7g-btn">Find your starting point</Link>
        <p className="s7g-proto-note"><Link href="/" className="s7g-btn-quiet">Home</Link></p>
      </section>
    </S7Frame>
  )
}

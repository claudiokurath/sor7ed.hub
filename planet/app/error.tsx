'use client'

import Link from 'next/link'
import { S7Frame, S7TitleCard } from '@/components/page/S7Frame'

export default function PageError({ reset }: { reset: () => void }) {
  return (
    <S7Frame>
      <S7TitleCard tag="SOR7ED" title="We couldn’t load this page." lede="Please try again. If it keeps happening, you can return home or contact us for help." />
      <section className="s7g-proto" aria-label="What to do next">
        <button type="button" onClick={reset} className="s7g-btn">Try again</button>
        <p className="s7g-proto-note"><Link href="/" className="s7g-btn-quiet">Home</Link> · <Link href="/contact" className="s7g-btn-quiet">Contact us</Link></p>
      </section>
    </S7Frame>
  )
}

import type { ReactNode } from 'react'
import { ReadingProgress } from './ReadingProgress'
import Link from 'next/link'
import { AudioPlayer } from './AudioPlayer'
import { referenceFonts } from './referenceFonts'
import { cardArt } from '@/lib/content/cardArt'
import styles from './GuideArticle.module.css'

/** The supplied reference-blog-post.html structure, using real public CMS content. */
export function GuideArticle({ slug, title, category, description, minutes, audio, hasProtocol, protocolPage = false, children }: {
  slug: string; title: string; category?: string | null; description?: string | null;
  minutes: number; audio?: string | null; hasProtocol?: boolean; protocolPage?: boolean; children: ReactNode;
}) {
  const artwork = cardArt(slug, category)
  return <div className={`${styles.reader} ${referenceFonts}`}>
    <ReadingProgress workshop backHref="/guidebooks" backLabel="Guides" minutes={minutes} />
    <div className={styles.column}>
      <section className={styles.titlecard}>
        <span className={styles.tag}>{protocolPage ? 'Protocol' : 'Guide'}{category ? ` · ${category}` : ''}</span>
        <h1>{title}</h1>
        <span className={styles.artwork} aria-hidden="true"><svg viewBox="0 0 500 500" dangerouslySetInnerHTML={{__html:artwork.svg}} /></span>
      </section>
      <section className={styles.introduction} aria-label={protocolPage ? 'About this protocol' : 'About this guide'}>
        {description ? <p>{description}</p> : null}
        <p className={styles.meta}>{minutes} min read · SOR7ED</p>
        {audio ? <details className={styles.listen}><summary>{protocolPage ? 'Listen to this protocol' : 'Listen to this guide'}</summary><AudioPlayer src={audio} title={title} /></details> : null}
      </section>
      {children}
      <p className={styles.signoff}>One small step. <span>Your pace.</span></p>
      <section className={styles.next} data-guide-ending aria-labelledby="guide-next-heading">
        <span className={styles.tag}>{protocolPage ? 'Your next step' : hasProtocol ? 'The protocol' : 'Keep exploring'}</span>
        <h2 id="guide-next-heading">{protocolPage ? 'One step is enough for now' : hasProtocol ? 'Try the step-by-step version' : 'Find your next useful step'}</h2>
        <p>{protocolPage ? 'Choose one practical step and return whenever you need to. Revisit the guide below.' : hasProtocol ? 'Open the practical protocol and work through it at your own pace. No account or WhatsApp connection needed.' : 'Explore more guides and practical tools. No account needed.'}</p>
        <Link className={styles.directAction} href={protocolPage ? `/guidebooks/${slug}` : hasProtocol ? `/protocols/${slug}` : '/guidebooks'}>{protocolPage ? 'Return to the guide' : hasProtocol ? 'Read the protocol' : 'Explore the guides'} <span aria-hidden="true">→</span></Link>
      </section>
    </div>
  </div>
}

import type { ReactNode } from 'react'
import { ReadingProgress } from './ReadingProgress'
import Link from 'next/link'
import {ToolWhatsAppCta} from '@/components/ToolWhatsAppCta'
import {Inline} from './RichText'
import { AudioPlayer } from './AudioPlayer'
import { referenceFonts } from './referenceFonts'
import { cardArt } from '@/lib/content/cardArt'
import styles from './GuideArticle.module.css'

/** The supplied reference-blog-post.html structure, using real public CMS content. */
export function GuideArticle({ slug, title, category, description, minutes, audio, hasProtocol, protocolPage = false, related, children }: {
  slug: string; title: string; category?: string | null; description?: string | null;
  minutes: number; audio?: string | null; hasProtocol?: boolean; protocolPage?: boolean; related?: ReactNode; children: ReactNode;
}) {
  const artwork = cardArt(slug, category)
  return <div className={`${styles.reader} ${referenceFonts}`}>
    <ReadingProgress workshop backHref="/guidebooks" backLabel="Guides" minutes={minutes} />
    <div className={styles.column}>
      <section className={styles.titlecard}>
        <span className={styles.tag}>{protocolPage ? 'Protocol' : 'Guide'}{category ? ` · ${category}` : ''}</span>
        <h1>{title}</h1>
        <p className={styles.meta}>{minutes} min read · SOR7ED</p>
        <span className={styles.artwork} aria-hidden="true"><svg viewBox="0 0 500 500" dangerouslySetInnerHTML={{__html:artwork.svg}} /></span>
      </section>
      {description ? <section className={styles.introduction} aria-label="The short version"><p><Inline text={description} /></p></section> : null}
      {audio ? <section className={styles.introduction} aria-label={protocolPage ? 'Protocol audio' : 'Guide audio'}>
        <AudioPlayer src={audio} title={title} controlsOnly />
      </section> : null}
      {children}
      {related}
      <p className={styles.signoff}>One small step. <span>Your pace.</span></p>
      <section className={styles.next} data-guide-ending aria-labelledby="guide-next-heading">
        <span className={styles.tag}>{protocolPage ? 'Your next step' : hasProtocol ? 'The protocol' : 'Keep exploring'}</span>
        <h2 id="guide-next-heading">{protocolPage ? 'One step is enough for now' : hasProtocol ? 'Try the step-by-step version' : 'Find your next useful step'}</h2>
        <p>{protocolPage ? 'Choose one practical step and return whenever you need to. Revisit the guide below.' : hasProtocol ? 'Keep the practical protocol in your Button account and request it on WhatsApp. Open it here at your own pace.' : 'Explore more public guides and discover practical tools.'}</p>
        {!protocolPage && hasProtocol ? <ToolWhatsAppCta slug={slug} context="article" label="Unlock this protocol" openOnAccepted /> : <Link className={styles.directAction} href={protocolPage ? `/guidebooks/${slug}` : hasProtocol ? `/protocols/${slug}` : '/guidebooks'}>{protocolPage ? 'Return to the guide' : hasProtocol ? 'Read the protocol' : 'Explore the guides'} <span aria-hidden="true">→</span></Link>}
      </section>
    </div>
  </div>
}

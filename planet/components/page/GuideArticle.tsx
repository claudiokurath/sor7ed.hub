import type { ReactNode } from 'react'
import { ReadingProgress } from './ReadingProgress'
import { ToolWhatsAppCta } from '@/components/ToolWhatsAppCta'
import { AudioPlayer } from './AudioPlayer'
import { referenceFonts } from './referenceFonts'
import { cardArt } from '@/lib/content/cardArt'
import { GuideStickyAction } from './GuideStickyAction'
import styles from './GuideArticle.module.css'

/** The supplied reference-blog-post.html structure, using real public CMS content. */
export function GuideArticle({ slug, title, category, description, minutes, audio, children }: {
  slug: string; title: string; category?: string | null; description?: string | null;
  minutes: number; audio?: string | null; children: ReactNode;
}) {
  const artwork = cardArt(slug, category)
  return <div className={`${styles.reader} ${referenceFonts}`}>
    <ReadingProgress workshop backHref="/guidebooks" backLabel="Guides" minutes={minutes} />
    <div className={styles.column}>
      <section className={styles.titlecard}>
        <span className={styles.tag}>Guide{category ? ` · ${category}` : ''}</span>
        <h1>{title}</h1>
        <span className={styles.artwork} aria-hidden="true"><svg viewBox="0 0 500 500" dangerouslySetInnerHTML={{__html:artwork.svg}} /></span>
      </section>
      <section className={styles.introduction} aria-label="About this guide">
        {description ? <p>{description}</p> : null}
        <p className={styles.meta}>{minutes} min read · SOR7ED</p>
        {audio ? <details className={styles.listen}><summary>Listen to this guide</summary><AudioPlayer src={audio} title={title} /></details> : null}
      </section>
      {children}
      <p className={styles.signoff}>See it. Send it. <span>SOR7ED.</span></p>
      <section className={styles.next} data-guide-ending aria-labelledby="guide-next-heading">
        <span className={styles.tag}>Protocol · WhatsApp</span>
        <h2 id="guide-next-heading">The protocol lands in your WhatsApp</h2>
        <p>The step-by-step version is sent to your chat, so it is there when you need it.</p>
        <ToolWhatsAppCta slug={slug} context="article" label="Get the protocol on WhatsApp" markSrc="/design-system/assets/tangle.png" />
      </section>
    </div>
    <GuideStickyAction slug={slug} />
  </div>
}

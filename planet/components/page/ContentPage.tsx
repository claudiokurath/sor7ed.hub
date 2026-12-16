import Image from 'next/image'
import { GuideArticle } from './GuideArticle'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { parseGuidePost, parseInline, type GuideBlock } from '@/lib/guidePost'
import { ToolWhatsAppCta } from '@/components/ToolWhatsAppCta'
import { AudioPlayer } from './AudioPlayer'
import { ReadingProgress } from './ReadingProgress'
import { guideBody } from './fonts'
import { referenceFonts } from './referenceFonts'
import './s7.css'
import './workshop-handoff.css'

/** Only https covers load; the site's own Storage copies go through the optimiser. */
function coverSource(src: string | null): { src: string; optimize: boolean } | null {
  if (!src) return null
  if (src.startsWith('/') && !src.startsWith('//')) return { src, optimize: true }
  try {
    const url = new URL(src)
    if (url.protocol !== 'https:' || url.username || url.password) return null
    return { src, optimize: url.hostname === 'wyxvbzbqbznqjftbgcxc.supabase.co' && url.pathname.startsWith('/storage/v1/object/public/') }
  } catch { return null }
}

/** Only https or site audio plays; anything else hides the player. */
function audioSource(src: string | null): string | null {
  if (!src) return null
  if (src.startsWith('/') && !src.startsWith('//')) return src
  try { return new URL(src).protocol === 'https:' ? src : null } catch { return null }
}

function Inline({ text }: { text: string }) {
  return <>{parseInline(text).map((part, i) => {
    if (part.type === 'strong') return <strong key={i}>{part.value}</strong>
    if (part.type === 'em') return <em key={i}>{part.value}</em>
    if (part.type === 'link') {
      const external = /^https?:\/\//i.test(part.href)
      return <a key={i} href={part.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{part.value}</a>
    }
    return <span key={i}>{part.value}</span>
  })}</>
}

function Highlighted({ text, highlight }: { text: string; highlight: string }) {
  return <>{text}{text && highlight ? ' ' : ''}{highlight ? <span className="s7g-hl">{highlight}</span> : null}</>
}

function Loop({ block }: { block: Extract<GuideBlock, { kind: 'diagram' }> }) {
  const n = block.steps.length
  const angle = (i: number) => -90 + (i * 360) / n
  return (
    <figure className="s7g-loop" aria-label={`${block.label}: ${block.steps.join(', ')}, and round again.`}>
      <p className="s7g-lab">{block.label}</p>
      <div className="s7g-ring" aria-hidden="true">
        <div className="s7g-circle" />
        {block.steps.map((_, i) => <div key={`t${i}`} className="s7g-tip" style={{ '--a': `${angle(i) + 180 / n}deg` } as React.CSSProperties} />)}
        {block.steps.map((step, i) => (
          <div key={i} className={`s7g-node${i === block.highlight ? ' s7g-hot' : ''}`} style={{ '--a': `${angle(i)}deg` } as React.CSSProperties}>
            <b>{String(i + 1).padStart(2, '0')}</b><span>{step}</span>
          </div>
        ))}
        <div className="s7g-mid">{block.centre}{block.centreNote ? <small>{block.centreNote}</small> : null}</div>
      </div>
      <ol className="s7g-stack" aria-hidden="true">
        {block.steps.map((step, i) => <li key={i} className={i === block.highlight ? 's7g-hot' : undefined}>{step}</li>)}
      </ol>
      {block.caption ? <figcaption>{block.caption}</figcaption> : null}
    </figure>
  )
}

function Block({ block }: { block: GuideBlock }) {
  switch (block.kind) {
    case 'tldr': return (
      <div className="s7g-tldr">
        <p className="s7g-lab">{block.label}</p>
        {block.paragraphs.map((p, i) => <p key={i}><Inline text={p} /></p>)}
      </div>
    )
    case 'h2': return <h2><Highlighted text={block.text} highlight={block.highlight} /></h2>
    case 'p': return <p><Inline text={block.text} /></p>
    case 'beat': return <p className="s7g-beat"><Inline text={block.text} /></p>
    case 'ul': return <ul className="s7g-list">{block.items.map((item, i) => <li key={i}><Inline text={item} /></li>)}</ul>
    case 'quote': return <blockquote className="s7g-quote"><p><Inline text={block.text} /></p></blockquote>
    case 'pull': return <blockquote className="s7g-pull"><p><Highlighted text={block.text} highlight={block.highlight} /></p></blockquote>
    case 'diagram': return <Loop block={block} />
    case 'close': return <p className="s7g-close"><Inline text={block.text} /></p>
  }
}

/** The shared SOR7ED page frame: black ground, one centred column, Roboto Light body. */
/** wide: list pages put the bar, title card and card grid on the wide 1240px rail. */
export function S7Page({ children, backHref, backLabel, minutes, wide, workshop = true }: { children: ReactNode; backHref?: string; backLabel?: string; minutes?: number; wide?: boolean; workshop?: boolean }) {
  return (
    <div className={`s7g${wide ? ' s7g-wide' : ''}${workshop ? ' s7g-workshop' : ''} ${guideBody.variable} ${referenceFonts}`}>
      <ReadingProgress workshop minutes={minutes} backHref={backHref ?? 'https://www.sor7ed.com/'} backLabel={backLabel ?? (backHref ? 'Back' : 'SOR7ED hub')} />
      {children}
    </div>
  )
}

/** The cover image is the visible title; without one, a yellow title card stands in. */
export function S7Cover({ src, title, eyebrow, lede }: { src?: string | null; title: string; eyebrow?: string; lede?: ReactNode }) {
  const cover = coverSource(src ?? null)
  if (cover) return (
    <>
      <h1 className="sr-only">{title}</h1>
      <div className="s7g-cover">
        <Image src={cover.src} alt={title} width={1600} height={1000} priority unoptimized={!cover.optimize}
          sizes="(max-width: 728px) 92vw, 680px" referrerPolicy="no-referrer" />
      </div>
    </>
  )
  return (
    <div className="s7g-titlecard">
      {eyebrow ? <p className="s7g-titlecard-tag">{eyebrow}</p> : null}
      <h1>{title}</h1>
      {lede ? <p className="s7g-titlecard-lede">{lede}</p> : null}
    </div>
  )
}

/** Notion Blog Post text rendered as article blocks. */
export function S7Body({ blocks }: { blocks: GuideBlock[] }) {
  return <article className="s7g-article">{blocks.map((block, i) => <Block key={i} block={block} />)}</article>
}

/** Article-width text wrapper for hand-written page content. */
export function S7Text({ children }: { children: ReactNode }) {
  return <div className="s7g-article">{children}</div>
}

/** Two-colour heading: white words, then the yellow phrase. */
export function S7Heading({ text, highlight, as: Tag = 'h2' }: { text: string; highlight?: string; as?: 'h2' | 'h3' }) {
  return <Tag className="s7g-h"><Highlighted text={text} highlight={highlight ?? ''} /></Tag>
}

/** The summary panel: yellow outline, yellow mono label. */
export function S7Summary({ label, children }: { label: string; children: ReactNode }) {
  return <div className="s7g-tldr"><p className="s7g-lab">{label}</p>{children}</div>
}

/** A grid of white cards (links turn yellow on hover). */
export function S7Cards({ children }: { children: ReactNode }) {
  return <div className="s7g-cards">{children}</div>
}

/** A yellow content block with black text. */
export function S7Yellow({ children, label }: { children: ReactNode; label?: string }) {
  return <section className="s7g-yellow" aria-label={label}>{children}</section>
}

/** The white action card that closes a page. */
export function S7ActionCard({ id, tag, heading, text, note, children }: { id?: string; tag: string; heading: ReactNode; text?: ReactNode; note?: ReactNode; children?: ReactNode }) {
  const headingId = `${id ?? 's7g-action'}-h`
  return (
    <section id={id} className="s7g-proto print:hidden" aria-labelledby={headingId}>
      <p className="s7g-tag">{tag}</p>
      <h2 id={headingId}>{heading}</h2>
      {text ? <p className="s7g-proto-txt">{text}</p> : null}
      {children}
      {note ? <p className="s7g-proto-note">{note}</p> : null}
    </section>
  )
}

const KINDS = {
  guide: {
    base: '/guidebooks', back: 'Guides', all: '← All guides', context: 'article' as const,
    tag: 'The protocol', heading: <>There is a <span className="s7g-nowrap">step-by-step</span> fix for this</>,
    text: 'The guide explains why it happens. The protocol walks you through what to do, one small step at a time, sent straight to your WhatsApp.',
    label: 'Get the protocol on WhatsApp', note: 'Tap the button and we send it to your WhatsApp thread.',
  },
  tool: {
    base: '/tools', back: 'Tools', all: '← All tools', context: 'tool' as const,
    tag: 'The tool', heading: <>Use it on your phone</>,
    text: 'This page explains what the tool does. The tool itself opens from your WhatsApp, so it is there whenever you need it.',
    label: 'Get the tool on WhatsApp', note: 'Tap the button and we send it to your WhatsApp thread.',
  },
}

/** A Guide or Tool page built from its Notion row. */
export function ContentPage({ kind, slug, title, body, coverImage, audioUrl, category, description }: { kind: keyof typeof KINDS; slug: string; title: string; body: string | null; coverImage: string | null; audioUrl: string | null; category?: string | null; description?: string | null }) {
  const k = KINDS[kind]
  const { blocks, minutes } = parseGuidePost(body)
  const audio = audioSource(audioUrl)
  if (kind === 'guide') {
    const firstDiagram = blocks.findIndex(block => block.kind === 'diagram')
    const publicBlocks = blocks.filter((block, index) => block.kind !== 'diagram' || index === firstDiagram)
      .map(block => block.kind === 'tldr' ? { ...block, label: 'The short version' } : block)
    return <GuideArticle slug={slug} title={title} category={category} description={description} minutes={minutes} audio={audio}>
      <S7Body blocks={publicBlocks} />
    </GuideArticle>
  }
  return (
    <S7Page workshop backHref={k.base} backLabel={k.back} minutes={minutes}>
      <S7Cover src={coverImage} title={title} eyebrow="Tool" />
      {audio ? <AudioPlayer src={audio} title={title} /> : null}
      <S7Body blocks={blocks} />
      <S7ActionCard id="get-sor7ed" tag={k.tag} heading={k.heading} text={k.text} note={k.note}>
        <ToolWhatsAppCta slug={slug} returnPath={`${k.base}/${slug}`} context={k.context} label={k.label} />
      </S7ActionCard>
      <p className="s7g-back"><Link href={k.base}>{k.all}</Link></p>
    </S7Page>
  )
}

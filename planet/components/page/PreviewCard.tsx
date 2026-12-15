import Link from 'next/link'
import { cardArt } from '@/lib/content/cardArt'

const KEEP_CAPS = /^(ADHD|AUDHD|UK|RSD|ND|NHS|PTO|SOR7ED|II|III)$/i

/** "WHY FACING MONEY CAN FEEL UNSAFE" -> "Why facing money can feel unsafe", keeping ADHD, UK and similar in capitals. */
export function sentenceCase(text: string) {
  const words = text.toLowerCase().split(/(\s+)/).map(word => {
    const bare = word.replace(/[^a-z]/gi, '')
    if (!bare) return word
    if (/^audhd$/i.test(bare)) return word.replace(/audhd/i, 'AuDHD')
    return KEEP_CAPS.test(bare) ? word.toUpperCase() : word
  })
  const joined = words.join('')
  return joined.charAt(0).toUpperCase() + joined.slice(1)
}

/** Split a Notion title at its colon: the headline, then the smaller subline. */
export function splitTitle(title: string) {
  const at = title.indexOf(':')
  if (at < 0) return { head: title.trim(), sub: '' }
  return { head: title.slice(0, at).trim(), sub: sentenceCase(title.slice(at + 1).trim()) }
}

function plainIntro(text?: string | null) {
  return (text ?? '')
    .replace(/<br\s*\/?\s*>/gi, '\n').replace(/<[^>]*>/g, '')
    .replace(/^#{1,6}\s+.*$/gm, '').replace(/\*\*/g, '')
    .replace(/^\s*(tl;?dr|summary)\s*:?.*$/gim, '')
    .trim().split(/\n\s*\n/)[0]?.trim() ?? ''
}

interface Props {
  href: string
  kind: 'tool' | 'guide'
  title: string
  category?: string | null
  intro?: string | null
  slug: string
}

/** The yellow preview card: headline tightens, intro rises in, the drawing wakes up on hover (or when scrolled into view on a phone). */
export function PreviewCard({ href, kind, title, category, intro, slug }: Props) {
  const { head, sub } = splitTitle(title)
  const art = cardArt(slug, category)
  const text = plainIntro(intro)
  const long = head.length > 24
  return (
    <Link href={href} className={`s7p-card${sub ? '' : ' s7p-nosub'}${long ? ' s7p-long' : ''}`} data-s7p-card>
      <span className="s7p-tag">{kind === 'tool' ? 'Tool' : 'Guide'}{category ? ` · ${category}` : ''}</span>
      <h3 className="s7p-h">{head}</h3>
      {sub || text ? <span className="s7p-text">
        {sub ? <span className="s7p-sub">{sub}</span> : null}
        {text ? <span className="s7p-intro">{text}</span> : null}
      </span> : null}
      <span className="s7p-cta"><span className="s7p-pill">{kind === 'tool' ? 'Try it' : 'Read it'} <b aria-hidden="true">→</b></span><span className="s7p-aside">{kind === 'tool' ? 'Free to use.' : 'Takes a few minutes.'}</span></span>
      <span className={`s7p-art s7p-m-${art.motion}`} aria-hidden="true">
        <svg viewBox="0 0 500 500" dangerouslySetInnerHTML={{ __html: art.svg }} />
      </span>
    </Link>
  )
}

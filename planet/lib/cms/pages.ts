/**
 * Website Pages CMS (owner decision, 15 December 2026).
 * Each Published row in the Notion "Website Pages" database becomes a page built from the
 * shared Guide parts: title card, optional summary, text, one white next-step card.
 * Read straight from Notion and cached for 5 minutes. Any failure returns null, so the page
 * falls back to its built-in copy and visitors never see an error.
 */
export const PAGES_DATABASE_ID = process.env.NOTION_PAGES_DB_ID ?? '4370d6014acc819587bbc72b766f6e6c'

export interface CmsPage {
  slug: string
  title: string
  tag: string
  lede: string
  body: string
  cardTag: string
  cardHeading: string
  cardText: string
  buttonText: string
  buttonLink: string
  metaDescription: string
}

type RichText = { plain_text: string; href?: string | null; annotations?: { bold?: boolean; italic?: boolean } }
type NotionProp = { type?: string; title?: RichText[]; rich_text?: RichText[]; url?: string | null }

/** Notion keeps bold, italic and links as formatting, so they are turned back into the Blog Post markup. */
function markup(items: RichText[]): string {
  return items.map(t => {
    let v = t.plain_text
    if (!v.trim()) return v
    const lead = v.match(/^\s*/)![0], tail = v.match(/\s*$/)![0]; v = v.trim()
    if (t.annotations?.bold) v = `**${v}**`
    if (t.annotations?.italic) v = `*${v}*`
    if (t.href) v = `[${v}](${t.href})`
    return lead + v + tail
  }).join('')
}

function text(prop: NotionProp | undefined): string {
  if (!prop) return ''
  if (prop.type === 'title') return (prop.title ?? []).map(t => t.plain_text).join('').trim()
  if (prop.type === 'rich_text') return markup(prop.rich_text ?? []).trim()
  if (prop.type === 'url') return (prop.url ?? '').trim()
  return ''
}

/** Only site-relative paths, https and mailto links are used for the button. */
export function safeLink(href: string): string {
  if (/^\/(?!\/)/.test(href) || /^https:\/\//i.test(href) || /^mailto:/i.test(href)) return href
  return ''
}

export function toCmsPage(properties: Record<string, NotionProp>, presentationOnly = false): CmsPage | null {
  const page: CmsPage = {
    slug: text(properties['Slug']).replace(/^\/+|\/+$/g, ''),
    title: text(properties['Title']),
    tag: text(properties['Tag']),
    lede: text(properties['Lede']),
    body: text(properties['Body']),
    cardTag: text(properties['Card Tag']),
    cardHeading: text(properties['Card Heading']),
    cardText: text(properties['Card Text']),
    buttonText: text(properties['Button Text']),
    buttonLink: safeLink(text(properties['Button Link'])),
    metaDescription: text(properties['Meta Description']),
  }
  if (!page.slug || !page.title || (!presentationOnly && !page.body)) return null
  return page
}

export async function getCmsPage(slug: string, site: 'Planet Sorted' | 'SOR7ED' = 'Planet Sorted', presentationOnly = false): Promise<CmsPage | null> {
  const secret = process.env.NOTION_SECRET
  if (!secret) return null
  try {
    const res = await fetch(`https://api.notion.com/v1/databases/${PAGES_DATABASE_ID}/query`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${secret}`, 'Notion-Version': '2022-06-28', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filter: { and: [
          { property: 'Slug', rich_text: { equals: slug } },
          { property: 'Status', select: { equals: 'Published' } },
          { property: 'Site', select: { equals: site } },
        ] },
        page_size: 2,
      }),
      next: { revalidate: 300, tags: ['cms-pages'] },
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return null
    const data = await res.json() as { results?: { properties: Record<string, NotionProp> }[] }
    const row = data.results?.length === 1 ? data.results[0] : null
    return row ? toCmsPage(row.properties, presentationOnly) : null
  } catch {
    return null
  }
}

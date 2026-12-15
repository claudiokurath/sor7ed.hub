import type { Protocol } from '../types/database'
export type ReviewPublicContent = Pick<Protocol, 'slug'|'title'|'summary'|'excerpt'|'problem'|'category'|'status'|'type'|'cover_image'|'meta_description'|'seo_title'|'deep_dive_audio_url'>
const categories = new Set(['Mind','Wealth','Body','Tech','Connection','Impression','Growth'])
function text(prop: any): string {
  const parts = prop?.type === 'title' ? prop.title : prop?.type === 'rich_text' ? prop.rich_text : []
  return Array.isArray(parts) ? parts.map(part => part.plain_text ?? part.text?.content ?? '').join('') : ''
}
function media(prop: any): string | null {
  const first = prop?.files?.[0]
  const value = first?.file?.url ?? first?.external?.url ?? prop?.url
  if (typeof value !== 'string') return null
  try { const u=new URL(value); return u.protocol==='https:' && !u.username && !u.password ? u.href : null } catch { return null }
}
/** Strict public-field projection: no Protocol text, member link or private Gamma. */
export function reviewPublicPage(page: { properties: Record<string, any> }, type: 'Article'|'Tool'): ReviewPublicContent | null {
  const p=page.properties
  if ((p.Status?.status?.name ?? p.Status?.select?.name) !== 'Published') return null
  const contentType=p['Content Type']?.select?.name
  if (contentType==='Quiz' || (type==='Tool' ? contentType!=='Tool' : contentType==='Tool')) return null
  const slug=text(p.Slug).trim()
  if (!slug) return null
  const category=p.Category?.select?.name
  return {
    slug, title:text(p.Title)||text(p.Name)||slug, type, status:'Published',
    summary:text(p.Summary),excerpt:text(p.Excerpt),problem:text(p['Blog Post']),
    category:categories.has(category)?category:'',cover_image:media(p['Cover Image']??p['Cover Image 1']),
    meta_description:text(p['Meta Description']),seo_title:text(p['SEO Title']),
    deep_dive_audio_url:media(p['Deep Dive Audio']),
  }
}

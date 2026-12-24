import Link from 'next/link'
import { createServerClient } from '@/lib/supabase/server'
import { getLiveContent } from '@/lib/notion/liveContent'
import { publishedSeoEntries } from '@/lib/seo'
import { pickRelated, relatedPath, type RelatedItem } from '@/lib/content/related'
import styles from './RelatedLinks.module.css'

async function loadRelated(slug: string, category?: string | null): Promise<RelatedItem[]> {
  try {
    const [tools, articles, { data }] = await Promise.all([
      getLiveContent('Tool'), getLiveContent('Article'),
      createServerClient().from('protocols').select('slug, title, type, category').eq('status', 'Published'),
    ])
    const rows = publishedSeoEntries(data ?? [], { tools: tools.tools, articles: articles.articles })
    return pickRelated(rows as RelatedItem[], { slug, category })
  } catch {
    // These links are extra; the page itself must still load.
    return []
  }
}

/** Links between published guides and tools, for readers and search engines. */
export async function RelatedLinks({ slug, category }: { slug: string; category?: string | null }) {
  const items = await loadRelated(slug, category)
  if (!items.length) return null
  return <nav className={styles.related} aria-labelledby="related-heading">
    <h2 id="related-heading">You might also like</h2>
    <ul>{items.map(item => <li key={relatedPath(item)}>
      <Link href={relatedPath(item)}><span>{item.type === 'Tool' ? 'Tool' : 'Guide'}{item.category ? ` · ${item.category}` : ''}</span>{item.title}</Link>
    </li>)}</ul>
  </nav>
}

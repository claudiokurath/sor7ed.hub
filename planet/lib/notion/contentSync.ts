import 'server-only'
import { createContentDatabaseQuery, CONTENT_NOTION_VERSION } from '@/lib/notion/contentDatabaseQuery'
import { reviewPublicPage, type ReviewPublicContent } from '@/lib/preview/stage1PublicContent'
import { isStage1Review, reviewPublishedSnapshot } from '@/lib/preview/stage1Review'
import { Client } from '@notionhq/client'
import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/types/database'
import { buildVersionedCoverPath } from '@/lib/content/coverStorage'
import { DEEP_DIVE_BUCKET, audioContentType, audioExtension, deepDiveAudioPath } from '@/lib/content/audioStorage'
import { getNotionProperty } from '@/lib/content/notionProperties'

let _notion: Client | null = null
function getNotion(): Client {
  if (!_notion) _notion = new Client({ auth: process.env.NOTION_SECRET, timeoutMs: 10000, logger: () => {} })
  return _notion
}

let _modernNotion: Client | null = null
function getModernNotion(): Client {
  if (!_modernNotion) _modernNotion = new Client({ auth: process.env.NOTION_SECRET, notionVersion: CONTENT_NOTION_VERSION, timeoutMs: 10000, logger: () => {} })
  return _modernNotion
}
const queryContentDatabase = createContentDatabaseQuery({
  legacyQuery: query => getNotion().databases.query(query as any),
  modernRequest: request => getModernNotion().request(request),
  configuredSourceId: () => process.env.NOTION_BLOG_DATA_SOURCE_ID,
})

let _supabase: ReturnType<typeof createClient<Database>> | null = null
function getSupabase() {
  if (!_supabase) _supabase = createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
  return _supabase
}

const protocolAudio = new Map<string, string | null>()

/** Read only after a successful current Article publication check. */
export function getPublishedProtocolAudio(slug: string): string | null {
  return protocolAudio.get(slug) ?? null
}

const LEGACY_CATEGORIES: Record<string, string> = {
  'Keep Going': 'Mind',
  'Spend Smart': 'Wealth',
  'Feel Good': 'Body',
  'Plan Ahead': 'Tech',
  'Be Connected': 'Connection',
  'Be Yourself': 'Impression',
  'Level Up': 'Growth',
}

interface SyncSource {
  databaseId: string
  type: 'Article' | 'Tool'
}

/**
 * Tools and guidebooks live in ONE Notion database (Blog). The "Content Type"
 * select keeps them apart: Tool rows become tools, Quiz rows are skipped
 * (quizzes are coded pages), and every other row — Guidebook or untyped — is
 * an article. The old separate Tools database (NOTION_TOOLS_DB_ID) is retired.
 */
export const CONTENT_TYPE_PROPERTY = 'Content Type'

function contentDatabaseId(): string | undefined {
  return process.env.NOTION_BLOG_DB_ID ?? process.env.NOTION_ARTICLES_DB_ID
}

export async function syncPublishedContent(type?: SyncSource['type']): Promise<{ tools: string[]; articles: string[] }> {
  const databaseId = contentDatabaseId()
  if (!process.env.NOTION_SECRET) throw new Error('Notion content is not configured')
  if (!databaseId) throw new Error('Notion content is not configured')
  if (isStage1Review()) return reviewPublishedSnapshot(type, async sourceType => {
    return (await readStage1PublicContent(sourceType)).map(page => page.slug)
  })
  if (type === 'Tool') {
    const result = await reconcilePublishedContent({ databaseId, type })
    return { tools: result.slugs, articles: [] }
  }
  if (type === 'Article') {
    const result = await reconcilePublishedContent({ databaseId, type })
    return { tools: [], articles: result.slugs }
  }
  const results = await Promise.all([
    reconcilePublishedContent({ databaseId, type: 'Article' }),
    reconcilePublishedContent({ databaseId, type: 'Tool' }),
  ])
  return { tools: results[1].slugs, articles: results[0].slugs }
}

const reviewContent = new Map<string, { rows: ReviewPublicContent[]; expires: number }>()
const reviewPending = new Map<string, Promise<ReviewPublicContent[]>>()
/** Review-only, fresh Published Notion data; never reads private fields into UI or writes storage/DB. */
export async function readStage1PublicContent(type: 'Article'|'Tool'): Promise<ReviewPublicContent[]> {
  if (!isStage1Review()) throw new Error('This data reader is available only in the review preview')
  const databaseId = contentDatabaseId()
  if (!databaseId || !process.env.NOTION_SECRET) throw new Error('Notion content is not configured')
  const cached=reviewContent.get(type)
  if (cached && cached.expires>Date.now()) return cached.rows
  const pending=reviewPending.get(type)
  if (pending) return pending
  const request=queryAllPublishedPages(databaseId,type).then(pages=>{
    const rows=pages.map(page=>reviewPublicPage(page,type)).filter((row): row is ReviewPublicContent=>row!==null)
    reviewContent.set(type,{rows,expires:Date.now()+30_000});return rows
  }).catch(error=>{reviewContent.delete(type);throw error}).finally(()=>reviewPending.delete(type))
  reviewPending.set(type,request);return request
}

/** Notion filter for one content type inside the shared Blog database. */
export function publishedFilter(type: SyncSource['type']) {
  const published = { property: 'Status', status: { equals: 'Published' } }
  if (type === 'Tool') {
    return { and: [published, { property: CONTENT_TYPE_PROPERTY, select: { equals: 'Tool' } }] }
  }
  return {
    and: [
      published,
      { property: CONTENT_TYPE_PROPERTY, select: { does_not_equal: 'Tool' } },
      { property: CONTENT_TYPE_PROPERTY, select: { does_not_equal: 'Quiz' } },
    ],
  }
}

async function queryAllPublishedPages(databaseId: string, type: SyncSource['type']) {
  const pages: any[] = []
  let startCursor: string | undefined

  do {
    const response = await queryContentDatabase({
      database_id: databaseId,
      filter: publishedFilter(type) as any,
      start_cursor: startCursor,
      page_size: 100,
    })

    pages.push(...response.results)
    startCursor = response.has_more ? (response.next_cursor ?? undefined) : undefined
  } while (startCursor)

  return pages as Array<{ properties: Record<string, any> }>
}

async function unpublishStaleRows(type: SyncSource['type'], publishedSlugs: string[]) {
  const { data, error } = await getSupabase()
    .from('protocols')
    .select('slug')
    .eq('type', type)
    .eq('status', 'Published')

  if (error) throw error

  const publishedSet = new Set(publishedSlugs)
  const staleSlugs = (data ?? [])
    .map((row) => row.slug)
    .filter((slug): slug is string => Boolean(slug) && !publishedSet.has(slug))

  if (staleSlugs.length === 0) return

  const { error: updateError } = await getSupabase()
    .from('protocols')
    .update({ status: 'Draft', updated_at: new Date().toISOString() })
    .eq('type', type)
    .in('slug', staleSlugs)

  if (updateError) throw updateError
}

// Reconciliation pass: verify all published Notion pages are in DB
// This runs hourly and catches any webhooks that may have been missed
async function reconcilePublishedContent(source: SyncSource) {
  const pages = await queryAllPublishedPages(source.databaseId, source.type)
  const publishedSlugs: string[] = []
  const reconciled: string[] = []
  let failures = 0

  for (const page of pages) {
    const props = page.properties
    const slug = getText(props['Slug']).trim()
    if (!slug) continue

    publishedSlugs.push(slug)

    if (source.type === 'Article') {
      const audio = await getDeepDiveAudio(`protocols/${slug}`, getNotionProperty(props, 'Protocol Audio'))
      // Never substitute the guide audio or retain a removed protocol recording.
      protocolAudio.set(slug, audio ?? null)
    }

    // Check if this page is already in DB and recently synced
    const { data: existing } = await getSupabase()
      .from('protocols')
      .select('slug, status, last_synced_at, sync_status')
      .eq('slug', slug)
      .single()

    if (existing) {
      // Page exists in DB
      const lastSyncedAt = new Date(existing.last_synced_at || 0)
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000)

      if (existing.status !== 'Published' || new Date((page as any).last_edited_time || 0) > lastSyncedAt || lastSyncedAt < fiveMinutesAgo || existing.sync_status === 'failed') {
        // Webhook may have been missed or failed — re-sync now
        try {
          await syncPageFromNotion(page, source.type)
          reconciled.push(slug)
          console.log(`[Notion cron] Reconciled ${source.type}: ${slug}`)
        } catch (err) {
          failures++
          console.error(`[Notion cron] Failed to reconcile ${source.type} "${slug}":`, err)
        }
      }
    } else {
      // Page not in DB yet — add it
      try {
        await syncPageFromNotion(page, source.type)
        reconciled.push(slug)
        console.log(`[Notion cron] Added missing ${source.type}: ${slug}`)
      } catch (err) {
        failures++
        console.error(`[Notion cron] Failed to add ${source.type} "${slug}":`, err)
      }
    }
  }

  if (source.type === 'Article') {
    const current = new Set(publishedSlugs)
    for (const slug of protocolAudio.keys()) if (!current.has(slug)) protocolAudio.delete(slug)
  }
  await unpublishStaleRows(source.type, publishedSlugs)
  if (failures) throw new Error('Some Notion content could not be synced')
  return { type: source.type, slugs: publishedSlugs, reconciled }
}

async function syncPageFromNotion(page: any, sourceType: 'Article' | 'Tool') {
  const props = page.properties
  const slug = getText(props['Slug']).trim()
  if (!slug) throw new Error('No slug found')

  // Tools now share the Blog schema; the legacy Tools names remain fallbacks.
  const coverProperty = props['Cover Image'] ?? props['Cover Image 1']
  const coverImage = await getCoverImage(slug, coverProperty)

  const sharedRow: Record<string, unknown> = {
    slug,
    type: sourceType,
    status: 'Published',
    summary: getText(props['Summary']),
    problem: getText(props['Blog Post']),
    keyword: getText(props['WhatsApp Trigger']),
    meta_description: getText(props['Meta Description']),
    updated_at: new Date().toISOString(),
    sync_status: 'synced',
    last_synced_at: new Date().toISOString(),
    sync_error: null,
  }

  if (coverImage !== undefined) {
    sharedRow.cover_image = coverImage
  }

  {
    const deepDiveAudio = await getDeepDiveAudio(slug, props['Deep Dive Audio'])
    if (deepDiveAudio !== undefined) sharedRow.deep_dive_audio_url = deepDiveAudio
  }

  const row: any = sourceType === 'Article'
    ? {
        ...sharedRow,
        title: getText(props['Title']),
        category: mapCategory(props['Category']?.select?.name),
        excerpt: getText(props['Excerpt']),
        cta: getText(props['CTA']),
        protocol: getText(props['Protocol']),
        gamma_url: getUrl(props['Protocol Gamma']),
        // One public "Gamma" property for guidebooks and tools (4 Dec 2026);
        // "Blog Post Gamma" is read only as a fallback until it is removed.
        blog_gamma_url: publicGamma(props),
        audio_url: getUrl(props['Deep Dive']),
        read_time: getText(props['Read Time']),
        seo_title: getText(props['SEO Title']),
      }
    : {
        ...sharedRow,
        title: getText(props['Title']) || getText(props['Name']),
        category: mapCategory(props['Category']?.select?.name ?? props['Category 1']?.select?.name),
        cta: getText(props['CTA']) || (props['CTA Text']?.select?.name ?? ''),
        // "Gamma" holds either a share link or the whole <iframe> snippet from
        // Gamma's embed dialog — gammaEmbedUrl normalises both, so store what
        // Notion has verbatim.
        gamma_url: publicGamma(props),
      }

  const { error } = await getSupabase().from('protocols').upsert(row, { onConflict: 'slug' })
  if (error) throw error
}

async function getCoverImage(slug: string, prop: any): Promise<string | null | undefined> {
  const firstFile = prop?.files?.[0]
  // No file property set in Notion — store null
  if (!firstFile) return null

  if (firstFile.type === 'external') return firstFile.external.url

  if (firstFile.type === 'file') {
    try {
      return await syncCoverImage(slug, firstFile.file.url)
    } catch (err) {
      // Notion's signed S3 URLs expire quickly. Return undefined so the caller
      // skips updating cover_image and preserves whatever is already in the DB.
      console.warn(`[Notion sync] Cover image download failed for "${slug}" (URL may have expired):`, err)
      return undefined
    }
  }

  return null
}

async function syncCoverImage(slug: string, notionUrl: string): Promise<string> {
  const response = await fetch(notionUrl)
  if (!response.ok) throw new Error(`Could not download the Notion cover for ${slug}.`)

  const bytes = new Uint8Array(await response.arrayBuffer())
  const contentType = response.headers.get('content-type') ?? 'image/jpeg'
  // The path includes a hash of the actual image bytes. Replacing a Notion
  // cover therefore produces a new URL, which prevents Supabase, Next Image,
  // and the member's browser from continuing to serve the old cached artwork.
  const path = buildVersionedCoverPath(slug, bytes, contentType)
  const { error } = await getSupabase().storage
    .from('public')
    .upload(path, bytes, {
      contentType,
      cacheControl: '31536000',
      upsert: true,
    })

  if (error) throw error
  return getSupabase().storage.from('public').getPublicUrl(path).data.publicUrl
}

/**
 * The Guide deep dive: a file uploaded to Notion is copied once to the
 * deep-dive-audio bucket; a direct external audio link is used as it is.
 * undefined keeps the stored value when a download fails, like covers.
 */
async function getDeepDiveAudio(slug: string, prop: any): Promise<string | null | undefined> {
  const file = prop?.files?.[0]
  if (!file) return null
  if (file.type === 'external') return /^https:\/\//i.test(file.external?.url ?? '') ? file.external.url : null
  if (file.type !== 'file') return null
  try {
    const notionUrl: string = file.file.url
    const named = audioExtension('', file.name ?? new URL(notionUrl).pathname)
    if (named) {
      const path = deepDiveAudioPath(slug, notionUrl, named)
      const folder = path.slice(0, path.lastIndexOf('/'))
      const { data: existing } = await getSupabase().storage.from(DEEP_DIVE_BUCKET).list(folder, { search: path.slice(folder.length + 1) })
      if (existing?.some(item => `${folder}/${item.name}` === path)) {
        return getSupabase().storage.from(DEEP_DIVE_BUCKET).getPublicUrl(path).data.publicUrl
      }
    }
    const response = await fetch(notionUrl)
    if (!response.ok) throw new Error(`Could not download the Notion deep dive for ${slug}.`)
    const extension = audioExtension(response.headers.get('content-type') ?? '', file.name ?? '')
    if (!extension) {
      console.warn(`[Notion sync] Deep Dive Audio for "${slug}" is not an audio file; skipped.`)
      return null
    }
    const bytes = new Uint8Array(await response.arrayBuffer())
    const path = deepDiveAudioPath(slug, notionUrl, extension)
    const { error } = await getSupabase().storage.from(DEEP_DIVE_BUCKET).upload(path, bytes, {
      contentType: audioContentType(extension),
      cacheControl: '31536000',
      upsert: true,
    })
    if (error) throw error
    return getSupabase().storage.from(DEEP_DIVE_BUCKET).getPublicUrl(path).data.publicUrl
  } catch (err) {
    console.warn(`[Notion sync] Deep dive audio copy failed for "${slug}":`, err)
    return undefined
  }
}

// Applied to Articles and Tools alike: a retired descriptive name left on any
// Notion row is normalised to the one-word taxonomy before it reaches the
// `category` column, so retired names can never become database values.
function mapCategory(category?: string): string {
  if (!category) return ''
  return LEGACY_CATEGORIES[category] ?? category
}

/** The public Gamma deck: "Gamma", falling back to the retired "Blog Post Gamma". */
function publicGamma(props: Record<string, any>): string | null {
  return getUrl(getNotionProperty(props, 'Gamma')) ?? getUrl(getNotionProperty(props, 'Blog Post Gamma'))
}

function getUrl(prop: any): string | null {
  if (!prop) return null
  if (prop.type === 'url') return prop.url ?? null
  return getText(prop) || null
}

function getText(prop: any): string {
  if (!prop) return ''
  if (prop.type === 'title') return prop.title.map((item: any) => item.plain_text).join('')
  if (prop.type === 'rich_text') return prop.rich_text.map((item: any) => item.plain_text).join('')
  return ''
}

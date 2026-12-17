/** Compatibility for a content database that gained additional Notion data sources.
 * Keep legacy single-source reads unchanged; never guess a table or query drafts.
 */
export const CONTENT_NOTION_VERSION = '2025-09-03'
type Query = { database_id: string; filter: Record<string, unknown>; start_cursor?: string; page_size: number }
type Result = { results: unknown[]; has_more: boolean; next_cursor?: string | null }
type ModernRequest = (request: { path: string; method: 'get' | 'post'; body?: Record<string, unknown> }) => Promise<any>

export function needsDataSourceApi(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const e = error as { status?: number; body?: string }
  if (e.status !== 400 || typeof e.body !== 'string') return false
  try { return JSON.parse(e.body)?.additional_data?.error_type === 'multiple_data_sources_for_database' } catch { return false }
}

function hasContentSchema(properties: Record<string, { type?: string }> = {}) {
  return properties.Title?.type === 'title' && properties.Slug?.type === 'rich_text'
    && properties.Status?.type === 'status' && properties['Content Type']?.type === 'select'
    && properties['Blog Post']?.type === 'rich_text'
}
const keyOf = (id: string) => id.replaceAll('-', '').toLowerCase()

export function createContentDatabaseQuery({ legacyQuery, modernRequest, configuredSourceId = () => undefined, now = Date.now }: {
  legacyQuery: (query: Query) => Promise<Result>
  modernRequest: ModernRequest
  configuredSourceId?: () => string | undefined
  now?: () => number
}) {
  const sources = new Map<string, { id: string; expires: number }>()
  const pending = new Map<string, Promise<string>>()
  async function resolve(databaseId: string, configured: string | undefined, key: string): Promise<string> {
    const inflight = pending.get(key)
    if (inflight) return inflight
    const operation = (async () => {
      const database = await modernRequest({ path: `databases/${encodeURIComponent(databaseId)}`, method: 'get' })
      const children: { id: string }[] = database.data_sources ?? []
      const candidates = configured ? children.filter(source => keyOf(source.id) === keyOf(configured)) : children
      if (!candidates.length) throw new Error('The configured content source is not in the Notion database')
      const matches: string[] = []
      // Sequential reads respect Notion's rate limit; empty extra tables cannot match.
      for (const source of candidates) {
        const schema = await modernRequest({ path: `data_sources/${encodeURIComponent(source.id)}`, method: 'get' })
        if (hasContentSchema(schema.properties)) matches.push(source.id)
      }
      if (matches.length !== 1) throw new Error('Notion content source is missing or ambiguous; set NOTION_BLOG_DATA_SOURCE_ID')
      sources.set(key, { id: matches[0], expires: now() + 5 * 60_000 })
      return matches[0]
    })().finally(() => pending.delete(key))
    pending.set(key, operation)
    return operation
  }
  return async function queryContentDatabase(query: Query): Promise<Result> {
    const configured = configuredSourceId()?.trim() || undefined
    const key = `${keyOf(query.database_id)}:${configured ? keyOf(configured) : ''}`
    const cached = sources.get(key)
    let sourceId = cached && cached.expires > now() ? cached.id : undefined
    if (!sourceId) {
      // Existing databases keep their exact API/filter/pagination behavior.
      // An explicit source opts into the modern API and must belong to this database.
      if (!configured) {
        try { return await legacyQuery(query) } catch (error) { if (!needsDataSourceApi(error)) throw error }
      }
      sourceId = await resolve(query.database_id, configured, key)
    }
    const { database_id: _databaseId, ...body } = query
    try {
      return await modernRequest({ path: `data_sources/${encodeURIComponent(sourceId)}/query`, method: 'post', body })
    } catch (error) { sources.delete(key); throw error }
  }
}

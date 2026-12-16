/** Deliberately limited to the owner-review branch and Vercel preview target. */
export function isStage1Review(env: Record<string, string | undefined> = process.env): boolean {
  return env.VERCEL_ENV === 'preview' && ['planet-merge', 'design/supplied-guide-reference'].includes(env.VERCEL_GIT_COMMIT_REF ?? '')
}

export function blockStage1Request(method: string, pathname: string, env: Record<string, string | undefined> = process.env): boolean {
  if (!isStage1Review(env)) return false
  if (!['GET', 'HEAD'].includes(method.toUpperCase())) return true
  let path: string
  try { path = decodeURIComponent(pathname) } catch { return true }
  if (['/auth','/go','/r','/dashboard','/admin','/upgrade','/account','/protocols'].some(prefix => path === prefix || path.startsWith(prefix + '/'))) return true
  if (path !== '/api' && !path.startsWith('/api/')) return false
  return !new Set(['/api/image-proxy', '/api/og', '/api/og/scribble-v2']).has(path)
}

/** Fresh Notion publication checks without reconciliation, uploads or DB writes. */
export async function reviewPublishedSnapshot(type: 'Tool' | 'Article' | undefined, readSlugs: (type: 'Tool' | 'Article') => Promise<string[]>) {
  const clean = (values: string[]) => [...new Set(values.map(value => value.trim()).filter(Boolean))]
  if (type === 'Tool') return { tools: clean(await readSlugs('Tool')), articles: [] as string[] }
  if (type === 'Article') return { tools: [] as string[], articles: clean(await readSlugs('Article')) }
  const [articles, tools] = await Promise.all([readSlugs('Article'), readSlugs('Tool')])
  return { tools: clean(tools), articles: clean(articles) }
}

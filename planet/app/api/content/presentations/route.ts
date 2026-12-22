import { NextRequest, NextResponse } from 'next/server'
import { getLiveContent } from '@/lib/notion/liveContent'
import { websiteSiteUrl } from '@/lib/siteUrl'
import { INTERACTIVE_TOOL_ROUTES } from '@/lib/standaloneRoutes'

export const dynamic = 'force-dynamic'
const headers = { 'Cache-Control': 'no-store' }

/** Public catalogue health: native routes only; never private bodies or grants. */
export async function GET(_request: NextRequest) {
  try {
    const published = await getLiveContent()
    const base = websiteSiteUrl()
    const entries = [
      ...published.tools.map(slug => ({ slug, type: 'Tool', src: `${base}/tools/${slug}`, native: Boolean(INTERACTIVE_TOOL_ROUTES[slug]) })),
      ...published.articles.map(slug => ({ slug, type: 'Article', src: `${base}/guidebooks/${slug}`, native: true })),
    ]
    return NextResponse.json({ mode: 'native-notion-content', configured: true, entries }, { headers })
  } catch { return NextResponse.json({ error: 'Content is temporarily unavailable.' }, { status: 503, headers }) }
}

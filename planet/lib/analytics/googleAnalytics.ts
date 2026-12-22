/** Public measurement ID supplied by the owner; this is not a credential. */
export const GOOGLE_ANALYTICS_ID = 'G-TQLRJZ4HCW'
export const ANALYTICS_CHOICE_KEY = 'sor7ed:analytics-choice:v1'
export const ANALYTICS_CHOICE_EVENT = 'sor7ed:analytics-choice'
const CHOICE_LIFETIME = 180 * 24 * 60 * 60 * 1000
const PUBLIC_PAGES = new Set(['/tools', '/guidebooks', '/about', '/contact', '/faq', '/membership', '/privacy', '/terms', '/cookies', '/install'])

export function analyticsPage(raw: string): string | null {
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:' || !['sor7ed.com', 'www.sor7ed.com', 'planetsorted.com', 'www.planetsorted.com'].includes(url.hostname) || url.username || url.password) return null
    // App/access/search parameters and fragments do not belong in analytics.
    if (url.hash || [...url.searchParams.keys()].some(key => !['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].includes(key))) return null
    const path = url.pathname.replace(/\/$/, '') || '/'
    if (!PUBLIC_PAGES.has(path) && !/^\/(tools|guidebooks)\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path)) return null
    return `https://www.sor7ed.com${path}`
  } catch { return null }
}

export function readAnalyticsChoice(value: string | null, now = Date.now()): boolean | null {
  try {
    const choice = JSON.parse(value ?? 'null')
    if (!choice || typeof choice.allowed !== 'boolean' || typeof choice.savedAt !== 'number' || choice.savedAt > now || now - choice.savedAt >= CHOICE_LIFETIME) return null
    return choice.allowed
  } catch { return null }
}

/** Expire only this integration's GA cookies, including the apex-domain form. */
export function clearAnalyticsCookies(doc: Pick<Document, 'cookie'>, hostname: string) {
  for (const cookie of doc.cookie.split(';')) {
    const name = cookie.trim().split('=')[0]
    if (name !== '_ga' && !name.startsWith('_ga_')) continue
    for (const domain of ['', hostname, hostname.endsWith('sor7ed.com') ? '.sor7ed.com' : '.planetsorted.com']) {
      doc.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax${domain ? `; Domain=${domain}` : ''}`
    }
  }
}

export const analyticsConfig = (page: string, firstView: boolean) => ({
  send_page_view: firstView, page_location: page, page_referrer: '',
  page_title: 'PLANET SOR7ED', allow_google_signals: false,
  allow_ad_personalization_signals: false,
})

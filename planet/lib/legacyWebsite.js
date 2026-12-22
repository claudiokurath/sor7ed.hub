const LEGACY_HOSTS = new Set(['planetsorted.com', 'www.planetsorted.com'])
const PREFIXES = new Set(['guidebooks', 'tools', 'protocols', 'category', 'intelligence', 'r', 'go', 'embed'])
const PAGES = new Set(['/', '/about', '/workshop', '/brain-type', '/hidden-strength', '/hidden-strength-test', '/self-perception-gap', '/procrastination-animal', '/adhd-money-reset', '/quizzes-and-tools', '/tone-check', '/start', '/membership', '/privacy', '/terms', '/cookies', '/contact', '/faq', '/sounds', '/install', '/brain-dump-sorter', '/financial-autopilot', '/decision-paralysis-solver', '/biometric-state-tracker', '/adhd-tax-calculator', '/weekly-wins-generator', '/task-breakdown-wizard', '/sitemap.xml', '/robots.txt'])

/** Keep APIs, callbacks, legacy saved cards and backend aliases operational.
 * @param {string} raw
 * @returns {string|null}
 */
export function legacyWebsiteDestination(raw) {
  const url = new URL(raw)
  if (!LEGACY_HOSTS.has(url.hostname)) return null
  const path = url.pathname.replace(/\/$/, '') || '/'
  if (!PAGES.has(path) && !PREFIXES.has(path.split('/')[1])) return null
  const target = new URL(`${url.pathname}${url.search}${url.hash}`, 'https://www.sor7ed.com')
  // Historical content names have an exact native equivalent.
  if (path === '/intelligence' || path.startsWith('/intelligence/')) target.pathname = url.pathname.replace('/intelligence', '/guidebooks')
  return target.href
}

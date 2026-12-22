import assert from 'node:assert/strict'
import { test } from 'node:test'
import { analyticsPage, readAnalyticsChoice, clearAnalyticsCookies } from './googleAnalytics.ts'

test('Google Analytics starts only with an unexpired explicit choice', () => {
  const now = Date.now()
  assert.equal(readAnalyticsChoice(null, now), null)
  assert.equal(readAnalyticsChoice('invalid', now), null)
  assert.equal(readAnalyticsChoice(JSON.stringify({ allowed: true, savedAt: now }), now), true)
  assert.equal(readAnalyticsChoice(JSON.stringify({ allowed: false, savedAt: now }), now), false)
  assert.equal(readAnalyticsChoice(JSON.stringify({ allowed: 'true', savedAt: now }), now), null)
  assert.equal(readAnalyticsChoice(JSON.stringify({ allowed: true, savedAt: now + 1 }), now), null)
  assert.equal(readAnalyticsChoice(JSON.stringify({ allowed: true, savedAt: now - 180 * 86400_000 }), now), null)
})

test('only production public pages have sanitized analytics locations', () => {
  assert.equal(analyticsPage('https://planetsorted.com/tools?utm_source=campaign'), 'https://www.sor7ed.com/tools')
  assert.equal(analyticsPage('https://www.planetsorted.com/guidebooks/adhd-tax/'), 'https://www.sor7ed.com/guidebooks/adhd-tax')
  assert.equal(analyticsPage('https://www.sor7ed.com/tools'), 'https://www.sor7ed.com/tools')
  for (const url of [
    'https://www.planetsorted.com/embed/adhd-tax-calculator?access=private',
    'https://www.planetsorted.com/tools?token=private',
    'https://www.planetsorted.com/tools#private-result',
    'https://www.planetsorted.com/tools?q=private-search',
    'https://www.planetsorted.com/auth/callback?code=private',
    'https://www.planetsorted.com/brain-type',
    'https://www.planetsorted.com/adhd-tax-calculator',
    'https://www.planetsorted.com/dashboard',
    'https://www.planetsorted.com/protocols/private',
    'https://www.planetsorted.com/api/analytics/event',
    'https://preview.vercel.app/tools',
    'http://localhost:3000/tools',
    'https://user:password@www.planetsorted.com/tools',
  ]) assert.equal(analyticsPage(url), null, url)
})

test('withdrawal expires GA cookies without removing account or preference cookies', () => {
  const removed = []
  const doc = { get cookie() { return '_ga=visitor; _ga_TEST=session; auth_token=keep; preferences=keep' }, set cookie(value) { removed.push(value) } }
  clearAnalyticsCookies(doc, 'www.planetsorted.com')
  assert.equal(removed.length, 6)
  assert(removed.every(value => value.startsWith('_ga=;') || value.startsWith('_ga_TEST=;')))
  assert(removed.some(value => value.includes('Domain=.planetsorted.com')))
  assert(removed.every(value => value.includes('Max-Age=0')))
})

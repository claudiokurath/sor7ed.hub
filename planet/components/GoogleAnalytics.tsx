'use client'

import Script from 'next/script'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ANALYTICS_CHOICE_EVENT, ANALYTICS_CHOICE_KEY, GOOGLE_ANALYTICS_ID, analyticsConfig, analyticsPage, clearAnalyticsCookies, readAnalyticsChoice } from '@/lib/analytics/googleAnalytics'

type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void; [key: `ga-disable-${string}`]: boolean | undefined }

function readChoice() {
  try { return readAnalyticsChoice(localStorage.getItem(ANALYTICS_CHOICE_KEY)) } catch { return null }
}
function readPage() { return analyticsPage(window.location.href) }
function subscribe(notify: () => void) {
  window.addEventListener('storage', notify)
  window.addEventListener('popstate', notify)
  window.addEventListener('hashchange', notify)
  return () => { window.removeEventListener('storage', notify); window.removeEventListener('popstate', notify); window.removeEventListener('hashchange', notify) }
}
const serverSnapshot = () => null
const analyticsWindow = () => window as unknown as AnalyticsWindow

export function GoogleAnalytics() {
  const pathname = usePathname()
  const query = useSearchParams().toString()
  const allowed = useSyncExternalStore(subscribe, readChoice, serverSnapshot)
  const publicPage = useSyncExternalStore(subscribe, readPage, serverSnapshot)
  const [showChoice, setShowChoice] = useState(false)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const configured = useRef(false)

  useEffect(() => {
    const open = () => setShowChoice(true)
    window.addEventListener(ANALYTICS_CHOICE_EVENT, open)
    const changed = (event: StorageEvent) => {
      if (event.key === ANALYTICS_CHOICE_KEY || event.key === null) window.location.reload()
    }
    window.addEventListener('storage', changed)
    // Run before Google's history observer, including on client-side transitions.
    const update = (href: string) => {
      const page = analyticsPage(href)
      const target = analyticsWindow()
      target[`ga-disable-${GOOGLE_ANALYTICS_ID}`] = readChoice() !== true || !page
      if (page && configured.current) target.gtag?.('config', GOOGLE_ANALYTICS_ID, analyticsConfig(page, false))
    }
    const originalPush = history.pushState, originalReplace = history.replaceState
    const push: History['pushState'] = function (this: History, ...args) {
      if (args[2] != null) update(new URL(String(args[2]), location.href).href)
      return originalPush.apply(this, args)
    }
    const replace: History['replaceState'] = function (this: History, ...args) {
      if (args[2] != null) update(new URL(String(args[2]), location.href).href)
      return originalReplace.apply(this, args)
    }
    history.pushState = push; history.replaceState = replace
    const moved = () => update(location.href)
    window.addEventListener('popstate', moved); window.addEventListener('hashchange', moved)
    return () => {
      window.removeEventListener(ANALYTICS_CHOICE_EVENT, open); window.removeEventListener('storage', changed)
      window.removeEventListener('popstate', moved); window.removeEventListener('hashchange', moved)
      if (history.pushState === push) history.pushState = originalPush
      if (history.replaceState === replace) history.replaceState = originalReplace
    }
  }, [])

  useEffect(() => {
    const page = analyticsPage(window.location.href)
    const enabled = allowed === true && !!page
    const target = analyticsWindow()
    target[`ga-disable-${GOOGLE_ANALYTICS_ID}`] = !enabled
    if (!enabled || !ready) return
    // Only initial config sends a page view. Later navigation follows the
    // stream's history setting, without duplicate manual page-view events.
    target.gtag?.('config', GOOGLE_ANALYTICS_ID, analyticsConfig(page!, !configured.current))
    configured.current = true
  }, [allowed, ready, pathname, query, publicPage])

  function choose(next: boolean) {
    try { localStorage.setItem(ANALYTICS_CHOICE_KEY, JSON.stringify({ allowed: next, savedAt: Date.now() })) }
    catch { setError('Your browser could not remember this choice. Analytics stays off.'); return }
    if (!next) {
      analyticsWindow()[`ga-disable-${GOOGLE_ANALYTICS_ID}`] = true
      analyticsWindow().gtag?.('consent', 'update', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
      clearAnalyticsCookies(document, window.location.hostname)
    }
    // Reload removes any previously loaded tag after withdrawal and starts
    // accepted visits cleanly. No denied-consent Google requests are sent.
    window.location.reload()
  }

  return <>
    {allowed === true && publicPage ? <Script id="planet-google-analytics" src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_ID}`} strategy="afterInteractive" onReady={() => {
      const target = analyticsWindow()
      if (!analyticsPage(window.location.href)) return
      target.dataLayer ??= []
      target.gtag ??= function () {
        // Google's documented queue uses the arguments object.
        // eslint-disable-next-line prefer-rest-params
        target.dataLayer!.push(arguments)
      }
      target.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
      target.gtag('js', new Date())
      setReady(true)
    }} /> : null}
    {(showChoice || allowed === null) && publicPage ? <section aria-label="Analytics preferences" className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-2xl border border-[#FFBA2E] bg-[#141414] p-4 text-sm text-white shadow-lg sm:p-5">
      <h2 className="font-bebas text-2xl uppercase">Optional analytics</h2>
      <p className="mt-2">May we use Google Analytics to understand visits to our public pages? It is optional. Your tools work either way. <a href="/cookies" className="text-[#FFBA2E] underline">Cookie details</a></p>
      <div className="mt-3 flex flex-wrap gap-3">
        <button type="button" onClick={() => choose(false)} className="min-h-11 border border-white px-4 py-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Essential only</button>
        <button type="button" onClick={() => choose(true)} className="min-h-11 border border-white px-4 py-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Allow analytics</button>
        {allowed !== null ? <button type="button" onClick={() => setShowChoice(false)} className="min-h-11 px-4 py-2 underline">Keep current choice</button> : null}
      </div>
      {error ? <p role="alert" className="mt-2 text-[#FFBA2E]">{error}</p> : null}
    </section> : null}
  </>
}

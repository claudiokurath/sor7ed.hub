'use client'

import { useEffect, useRef } from 'react'
import { SortedSaveButton } from '@/components/SortedSaveButton'
import { BUTTON_ORIGIN, requestButtonResource } from '@/lib/button/popup'

interface Props {
  slug: string
  returnPath?: string
  context?: 'article' | 'tool'
  compact?: boolean
  label?: string
  badge?: string
  markSrc?: string
  openOnAccepted?: boolean
}

// Shared by the sticky and ending controls, including when browser storage fails.
const completedActions = new Set<string>()

/** Planet Sorted has no member session. The separate Button window handles it. */
export function ToolWhatsAppCta({ slug, context = 'tool', compact = false, label, badge, markSrc, openOnAccepted = false }: Props) {
  const action = useRef<string | null>(null)
  const navigation = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (navigation.current) clearTimeout(navigation.current) }, [])
  async function send() {
    const key = `sorted-button-request:${context}:${slug}`
    if (action.current && completedActions.has(action.current)) action.current = null
    if (!action.current) {
      try {
        const stored = JSON.parse(sessionStorage.getItem(key) ?? 'null') as { id?: string; expires?: number } | null
        if (stored?.id && !completedActions.has(stored.id) && /^[A-Za-z0-9_-]{16,100}$/.test(stored.id) && (stored.expires ?? 0) > Date.now()) action.current = stored.id
      } catch { /* Storage is optional. */ }
      action.current ??= crypto.randomUUID()
      try { sessionStorage.setItem(key, JSON.stringify({ id: action.current, expires: Date.now() + 30 * 60 * 1000 })) } catch {}
    }
    const id = action.current
    const result = await requestButtonResource(slug, context, id)
    if (result.deliveryStatus === 'accepted') {
      if(openOnAccepted) {
        const resource=new URL('/resource',BUTTON_ORIGIN)
        resource.search=new URLSearchParams({slug,context}).toString()
        navigation.current = setTimeout(()=>location.assign(resource.href),900)
      }
      completedActions.add(id)
      if (action.current === id) action.current = null
      try {
        const stored = JSON.parse(sessionStorage.getItem(key) ?? 'null') as { id?: string } | null
        // A second control may already have begun a different deliberate request.
        if (stored?.id === id) sessionStorage.removeItem(key)
      } catch { /* The in-memory completion still prevents reuse in this page. */ }
    }
    // Unconfirmed/failed/interrupted requests retain their ID for safe retries.
    return result
  }
  return <SortedSaveButton onSave={send} compact={compact} label={label} badge={badge} markSrc={markSrc} copy={{ lead: context === 'article' ? 'Get this protocol with your Button account' : 'Get this tool with your Button account', trail: 'receive it on WhatsApp and keep it in your library' }} />
}

/** No unspecified content is sent by the general Button-account link. */
export function WhatsAppConnectionCta(_props: { returnPath?: string }) {
  return <SortedSaveButton href={`${BUTTON_ORIGIN}/account`} copy={{ lead: 'Open your Button account', trail: 'your links, tools and protocols' }} />
}

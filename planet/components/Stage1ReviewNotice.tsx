'use client'
import { useLayoutEffect, useState } from 'react'

/** No credentials enter the browser. Scope is decided by the server layout. */
export function Stage1ReviewNotice({ title = 'STAGE 1 — NOT LIVE.', overview = '/stage-1-review' }: { title?: string; overview?: string }) {
  const [notice, setNotice] = useState('Read-only review: saving, sign-in, payments and WhatsApp delivery are disabled.')
  useLayoutEffect(() => {
    const originalFetch = window.fetch
    window.fetch = (input, init) => {
      const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
      if (!['GET', 'HEAD'].includes(method.toUpperCase())) return Promise.reject(new Error('This review preview cannot save data or send messages.'))
      return originalFetch(input, init)
    }
    const stop = (event: Event) => {
      const target = event.target instanceof Element ? event.target : null
      const anchor = target?.closest('a')
      const external = anchor && new URL(anchor.href, location.href).origin !== location.origin
      if (event.type === 'submit' || target?.closest('.sb') || external) {
        event.preventDefault(); event.stopImmediatePropagation()
        setNotice('Preview only: this action is disabled. Nothing was saved or sent.')
      }
    }
    document.addEventListener('click', stop, true)
    document.addEventListener('submit', stop, true)
    return () => {
      window.fetch = originalFetch
      document.removeEventListener('click', stop, true)
      document.removeEventListener('submit', stop, true)
    }
  }, [])
  return <aside aria-label="Stage 1 review" style={{ background:'#FFBA2E',color:'#000',padding:'12px 20px',fontFamily:'system-ui,sans-serif',fontSize:14,lineHeight:1.5,textAlign:'center' }}>
    <strong>{title}</strong> <a href={overview} style={{color:'#000',textDecoration:'underline'}}>Review overview</a>. <span role="status">{notice}</span>
  </aside>
}

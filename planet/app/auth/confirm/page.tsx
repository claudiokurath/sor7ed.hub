'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createBrowserClient } from '@/lib/supabase/client'
import { safeNext } from '@/lib/safeNext'
import { S7Frame } from '@/components/page/S7Frame'

// Fallback for the implicit flow only: the magic link came back with the
// session tokens in the URL hash (#access_token=…&refresh_token=…), which the
// server-side /auth/callback route cannot read. The Supabase browser client
// picks those up automatically on init (detectSessionInUrl); we just wait a
// beat and confirm a session exists.
//
// The PKCE / ?code= path is handled entirely server-side in /auth/callback now,
// so it never reaches this page.

function AuthConfirm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [expired, setExpired] = useState(false)

  useEffect(() => {
    const next = safeNext(searchParams.get('next'))
    const supabase = createBrowserClient()

    const timer = setTimeout(async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        router.replace(next)
        return
      }
      setExpired(true)
      setTimeout(() => router.replace('/signup?error=link-expired'), 2000)
    }, 600)

    return () => clearTimeout(timer)
  }, [router, searchParams])

  return (
    <p className="s7g-titlecard-lede" role="status">
      {expired
        ? 'That sign-in link has expired — taking you back to request a new one.'
        : 'Signing you in…'}
    </p>
  )
}

export default function AuthConfirmPage() {
  return (
    <S7Frame>
      <div className="s7g-titlecard">
        <p className="s7g-titlecard-tag">SOR7ED</p>
        <h1>Sign in</h1>
        <Suspense fallback={<p className="s7g-titlecard-lede">Loading…</p>}>
          <AuthConfirm />
        </Suspense>
      </div>
    </S7Frame>
  )
}

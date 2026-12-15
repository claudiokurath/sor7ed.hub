import { createHmac } from 'node:crypto'
import { createServiceClient } from '@/lib/supabase/server'

export function toneLimitBuckets(ip: string, secret: string) {
  const key = (value: string) =>
    createHmac('sha256', secret).update(`tone-check:v1:${value}`).digest('hex')
  return [
    { key: key(`minute:${ip}`), limit: 3, seconds: 60 },
    { key: key(`day:${ip}`), limit: 20, seconds: 86400 },
    { key: key('global-day'), limit: 200, seconds: 86400 },
  ]
}
// Reuse the existing generic atomic bucket reservation with a separate keyed
// namespace. No raw IP, draft, recipient or rewrite is written to the database.
export async function reserveToneCheck(headers: Headers) {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!secret || !process.env.NEXT_PUBLIC_SUPABASE_URL?.trim())
    throw new Error('Protection unavailable')
  const raw =
    process.env.VERCEL === '1' ? headers.get('x-vercel-forwarded-for') : null
  const ip = raw?.split(',')[0]?.trim().slice(0, 64) || 'unknown'
  const { data, error } = await createServiceClient()
    .rpc('reserve_signup_send', { buckets: toneLimitBuckets(ip, secret) })
    .abortSignal(AbortSignal.timeout(5000))
  if (error || !data || typeof data.allowed !== 'boolean')
    throw new Error('Protection unavailable')
  return {
    allowed: data.allowed,
    retryAfter: Math.min(86400, Math.max(1, Number(data.retry_after) || 60)),
  }
}

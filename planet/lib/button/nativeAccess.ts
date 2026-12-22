import type { ToneInput } from '../tools/toneCheck'

/** Renew access only after an explicit draft check is rejected before provider
 * work. Never retry network failures or provider errors with an uncertain result. */
export async function checkToneWithButtonAccess(input: ToneInput, access: string | undefined, fetcher: typeof fetch = fetch): Promise<{response:Response;access:string|undefined}> {
  const post = (grant: string | undefined) => fetcher('/api/tools/tone-check', {
    method: 'POST', cache: 'no-store',
    headers: { 'Content-Type': 'application/json', ...(grant ? {'x-sor7ed-tool-access': grant} : {}) },
    body: JSON.stringify(input), signal: AbortSignal.timeout(25000),
  })
  const response = await post(access)
  if (response.status !== 401) return {response, access}
  // This is a read-only account check, not another save or WhatsApp request.
  const renewed = await fetcher('https://api.sor7ed.com/api/planet-sorted/resource?slug=tone-check&context=tool', {
    credentials:'include', cache:'no-store', signal:AbortSignal.timeout(15000),
  })
  if (!renewed.ok) throw new Error('Open your Button account to renew access. Your draft is still here.')
  const resource = await renewed.json()
  const target = new URL(resource.openUrl)
  const grant = target.searchParams.get('access')
  if (!['https://www.sor7ed.com','https://www.planetsorted.com'].includes(target.origin) || target.username || target.password || !['/embed/tone-check','/tools/tone-check/use'].includes(target.pathname) || !grant || grant.length>2048) {
    throw new Error('We could not renew tool access. Your draft is still here.')
  }
  return {response:await post(grant),access:grant}
}

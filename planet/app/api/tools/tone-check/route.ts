import {verifyToolGrant} from '@/lib/button/toolGrant'
import {
  DRAFT_LIMIT,
  parseToneInput,
  parseToneResult,
  TONE_SYSTEM_PROMPT,
  TONE_RESPONSE_SCHEMA,
} from '@/lib/tools/toneCheck'
import { reserveToneCheck } from '@/lib/tools/toneCheckQuota'

export const runtime = 'nodejs'
export const maxDuration = 30
const PRIVATE_HEADERS = {
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
}
const respond = (
  body: object,
  status = 200,
  extra: Record<string, string> = {},
) => Response.json(body, { status, headers: { ...PRIVATE_HEADERS, ...extra } })
const unavailable = () =>
  respond(
    {
      error:
        'The Tone Check is temporarily unavailable. Your draft is still here. Please try again later.',
    },
    503,
  )
async function readInput(request: Request) {
  if (!request.body) return null
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let length = 0
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      length += value.byteLength
      if (length > 24000) {
        await reader.cancel()
        return null
      }
      chunks.push(value)
    }
    const body = new Uint8Array(length)
    let offset = 0
    for (const chunk of chunks) {
      body.set(chunk, offset)
      offset += chunk.length
    }
    return parseToneInput(
      JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(body)),
    )
  } catch {
    return null
  }
}
export async function POST(request: Request) {
  // There are no accounts, cookies, auto-sends or WhatsApp imports in this tool.
  // The browser submits only after the user explicitly asks for rewrites.
  try {
    if (
      new URL(request.headers.get('origin') || '').origin !==
      new URL(request.url).origin &&
      new URL(request.headers.get('origin') || '').origin !== 'https://www.sor7ed.com'
    )
      return respond(
        { error: 'Please open The Tone Check on this website and try again.' },
        403,
      )
  } catch {
    return respond(
      { error: 'Please open The Tone Check on this website and try again.' },
      403,
    )
  }
  if(!verifyToolGrant((process.env.NATIVE_RESOURCE_SECRET || process.env.BUTTON_RELAY_SECRET),'tone-check',request.headers.get('x-sor7ed-tool-access') || undefined))return respond({error:'Open The Tone Check through your Button account to continue. Your draft has not been sent.'},401)
  if (
    !/^application\/json(?:;|$)/i.test(
      request.headers.get('content-type') || '',
    )
  )
    return respond(
      { error: 'Please submit your draft as text using the form.' },
      415,
    )
  const input = await readInput(request)
  if (!input)
    return respond(
      {
        error: `Paste a draft of up to ${DRAFT_LIMIT.toLocaleString('en-GB')} characters and choose one of the available goals and recipients.`,
      },
      400,
    )
  const key = process.env.OPENAI_API_KEY?.trim()
  if (!key) return unavailable()
  let quota
  try {
    quota = await reserveToneCheck(request.headers)
  } catch {
    return unavailable()
  }
  if (!quota.allowed)
    return respond(
      {
        error:
          'The Tone Check has reached its current check limit. Your draft is still here. Please try again later.',
      },
      429,
      { 'Retry-After': String(quota.retryAfter) },
    )
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        store: false,
        temperature: 0.4,
        max_tokens: 1800,
        response_format: {
          type: 'json_schema',
          json_schema: TONE_RESPONSE_SCHEMA,
        },
        messages: [
          { role: 'system', content: TONE_SYSTEM_PROMPT },
          { role: 'user', content: JSON.stringify(input) },
        ],
      }),
    })
    if (!response.ok) return unavailable()
    const data = await response.json()
    const content = data?.choices?.[0]?.message?.content
    if (
      typeof content !== 'string' ||
      content.length > 14000 ||
      data?.choices?.[0]?.finish_reason === 'length'
    )
      return unavailable()
    const result = parseToneResult(JSON.parse(content))
    return result ? respond({ result }) : unavailable()
  } catch {
    return unavailable()
  }
}

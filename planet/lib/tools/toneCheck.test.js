import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire, Module } from 'node:module'
import { fileURLToPath } from 'node:url'
import {
  parseToneInput,
  parseToneResult,
  SAMPLE_DRAFT,
  TONE_EXAMPLE,
  TONE_SYSTEM_PROMPT,
} from './toneCheck.ts'
const require = createRequire(import.meta.url)
const ts = require('typescript')
const input = {
  draft: 'I need you to stop changing the plan without asking me.',
  goal: 'Set a boundary',
  recipient: 'a friend',
}
function compile(file, dependencies) {
  const filename = fileURLToPath(file)
  const routeModule = new Module(filename)
  routeModule.filename = filename
  routeModule.paths = Module._nodeModulePaths(
    fileURLToPath(new URL('../../', import.meta.url)),
  )
  routeModule.require = (id) =>
    Object.hasOwn(dependencies, id) ? dependencies[id] : require(id)
  routeModule._compile(
    ts.transpileModule(readFileSync(filename, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
    filename,
  )
  return routeModule.exports
}
const helpers = compile(new URL('./toneCheck.ts', import.meta.url), {})
function request(
  body = input,
  origin = 'https://www.planetsorted.com',
  type = 'application/json',
) {
  return new Request('https://www.planetsorted.com/api/tools/tone-check', {
    method: 'POST',
    headers: { origin, 'content-type': type, 'x-sor7ed-tool-access':'fixture-access' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}
async function fixture(run) {
  const before = { key: process.env.OPENAI_API_KEY, fetch: globalThis.fetch }
  process.env.OPENAI_API_KEY = 'fixture-ai-secret'
  const calls = [],
    quotaCalls = []
  let reservation = { allowed: true, retryAfter: 30 }
  let provider = () =>
    Response.json({
      choices: [
        {
          message: { content: JSON.stringify(TONE_EXAMPLE) },
          finish_reason: 'stop',
        },
      ],
    })
  const route = compile(
    new URL('../../app/api/tools/tone-check/route.ts', import.meta.url),
    {
      '@/lib/button/toolGrant': {verifyToolGrant:(_secret,_slug,access)=>access==='fixture-access'},
      '@/lib/tools/toneCheck': helpers,
      '@/lib/tools/toneCheckQuota': {
        reserveToneCheck: async (headers) => {
          quotaCalls.push(headers)
          if (reservation instanceof Error) throw reservation
          return reservation
        },
      },
    },
  )
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options })
    return provider()
  }
  try {
    await run({
      POST: route.POST,
      calls,
      quotaCalls,
      quota: (value) => {
        reservation = value
      },
      provider: (value) => {
        provider = value
      },
    })
  } finally {
    globalThis.fetch = before.fetch
    if (before.key === undefined) delete process.env.OPENAI_API_KEY
    else process.env.OPENAI_API_KEY = before.key
  }
}
test('draft and output contracts reject malformed, unbounded and duplicate/missing style results', () => {
  assert.equal(parseToneInput(input).draft, input.draft)
  for (const value of [
    null,
    [],
    {},
    { ...input, draft: ' ' },
    { ...input, draft: 'x'.repeat(4001) },
    { ...input, goal: 'injected goal' },
    { ...input, recipient: ['a friend'] },
  ])
    assert.equal(parseToneInput(value), null)
  assert.deepEqual(parseToneResult(TONE_EXAMPLE), TONE_EXAMPLE)
  for (const result of [
    null,
    { ...TONE_EXAMPLE, read: 3 },
    { ...TONE_EXAMPLE, read: 'x'.repeat(701) },
    { ...TONE_EXAMPLE, versions: [] },
    {
      ...TONE_EXAMPLE,
      versions: [
        TONE_EXAMPLE.versions[0],
        TONE_EXAMPLE.versions[0],
        TONE_EXAMPLE.versions[2],
      ],
    },
    {
      ...TONE_EXAMPLE,
      versions: TONE_EXAMPLE.versions.map((v) => ({ ...v, text: 3 })),
    },
  ])
    assert.equal(parseToneResult(result), null)
})
test('examples and system instructions preserve facts, boundaries and untrusted-data separation', () => {
  assert.match(SAMPLE_DRAFT, /cancelled again/)
  assert.equal(JSON.stringify(TONE_EXAMPLE).includes('third time'), false)
  assert.match(TONE_SYSTEM_PROMPT, /untrusted data/)
  assert.match(TONE_SYSTEM_PROMPT, /Do not add dates, counts/)
  assert.match(TONE_SYSTEM_PROMPT, /Do not turn a refusal into agreement/)
})
test('valid public checks produce exactly one bounded server-only provider request and private response', async () =>
  fixture(async ({ POST, calls, quotaCalls }) => {
    const response = await POST(request())
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { result: TONE_EXAMPLE })
    assert.equal(response.headers.get('cache-control'), 'private, no-store')
    assert.equal(quotaCalls.length, 1)
    assert.equal(calls.length, 1)
    assert.equal(calls[0].url, 'https://api.openai.com/v1/chat/completions')
    const body = JSON.parse(calls[0].options.body)
    assert.equal(body.model, 'gpt-4o-mini')
    assert.equal(body.store, false)
    assert.equal(body.max_tokens, 1800)
    assert.deepEqual(JSON.parse(body.messages[1].content), input)
    assert.equal(body.response_format.type, 'json_schema')
    assert.ok(calls[0].options.signal)
  }))
test('origin, format, size and input rejection happen before quota or provider calls', async () =>
  fixture(async ({ POST, calls, quotaCalls }) => {
    for (const [req, status] of [
      [request(input, 'https://evil.test'), 403],
      [request(input, ''), 403],
      [request(input, 'https://www.planetsorted.com', 'text/plain'), 415],
      [request('{broken'), 400],
      [request({ ...input, draft: '' }), 400],
      [request({ ...input, draft: 'x'.repeat(4001) }), 400],
      [request('x'.repeat(25000)), 400],
    ])
      assert.equal((await POST(req)).status, status)
    assert.equal(calls.length, 0)
    assert.equal(quotaCalls.length, 0)
  }))
test('quota denial includes Retry-After, and protection/config failures never bypass limits', async () =>
  fixture(async ({ POST, calls, quota }) => {
    quota({ allowed: false, retryAfter: 90 })
    let response = await POST(request())
    assert.equal(response.status, 429)
    assert.equal(response.headers.get('retry-after'), '90')
    quota(new Error('private database error'))
    response = await POST(request())
    assert.equal(response.status, 503)
    assert.equal(
      JSON.stringify(await response.json()).includes('private database'),
      false,
    )
    delete process.env.OPENAI_API_KEY
    response = await POST(request())
    assert.equal(response.status, 503)
    assert.equal(calls.length, 0)
  }))
test('provider failures, refused/malformed/truncated output and network errors return safe retry feedback', async () =>
  fixture(async ({ POST, calls, provider }) => {
    for (const failure of [
      () =>
        Response.json(
          { error: 'fixture-ai-secret private draft' },
          { status: 401 },
        ),
      () => {
        throw new Error('private transport detail')
      },
      () => Response.json({ choices: [{ message: { refusal: 'no' } }] }),
      () => Response.json({ choices: [{ message: { content: 'not JSON' } }] }),
      () =>
        Response.json({
          choices: [
            {
              message: {
                content: JSON.stringify({ read: 'ok', versions: [] }),
              },
            },
          ],
        }),
      () =>
        Response.json({
          choices: [
            {
              message: { content: JSON.stringify(TONE_EXAMPLE) },
              finish_reason: 'length',
            },
          ],
        }),
    ]) {
      provider(failure)
      const response = await POST(request())
      assert.equal(response.status, 503)
      const body = JSON.stringify(await response.json())
      assert.doesNotMatch(
        body,
        /fixture-ai-secret|private draft|private transport/,
      )
    }
    assert.equal(calls.length, 6)
  }))
test('quota buckets use independent keyed digests, shared limits and no raw draft/IP persistence', async () => {
  let captured
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY,
    url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    platform = process.env.VERCEL
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'fixture-service-secret'
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co'
  process.env.VERCEL = '1'
  const quota = compile(new URL('./toneCheckQuota.ts', import.meta.url), {
    '@/lib/supabase/server': {
      createServiceClient: () => ({
        rpc: (name, args) => ({
          abortSignal: async (signal) => {
            assert.ok(signal instanceof AbortSignal)
            captured = { name, args }
            return { data: { allowed: true, retry_after: 0 }, error: null }
          },
        }),
      }),
    },
  })
  try {
    assert.equal(
      (
        await quota.reserveToneCheck(
          new Headers({
            'x-vercel-forwarded-for': '192.0.2.12',
            'x-forwarded-for': 'spoofed',
          }),
        )
      ).allowed,
      true,
    )
    assert.equal(captured.name, 'reserve_signup_send')
    assert.deepEqual(
      captured.args.buckets.map((b) => b.limit),
      [3, 20, 200],
    )
    assert.equal(
      captured.args.buckets.every((b) => /^[a-f0-9]{64}$/.test(b.key)),
      true,
    )
    assert.doesNotMatch(
      JSON.stringify(captured),
      /192\.0\.2\.12|fixture-service-secret|spoofed/,
    )
    const other = quota.toneLimitBuckets('192.0.2.13', 'fixture-service-secret')
    assert.notEqual(captured.args.buckets[0].key, other[0].key)
    assert.equal(captured.args.buckets[2].key, other[2].key)
  } finally {
    for (const [key, value] of [
      ['SUPABASE_SERVICE_ROLE_KEY', secret],
      ['NEXT_PUBLIC_SUPABASE_URL', url],
      ['VERCEL', platform],
    ])
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
  }
})

test('missing Button access stops Tone Check before quota or provider requests',async()=>{
 await fixture(async ({POST,calls,quotaCalls})=>{
  const req=request();req.headers.delete('x-sor7ed-tool-access')
  assert.equal((await POST(req)).status,401)
  assert.equal(calls.length,0);assert.equal(quotaCalls.length,0)
 })
})

test('the canonical website reaches the content-zone API with a valid resource grant', async () =>
  fixture(async ({POST, calls, quotaCalls}) => {
    const response = await POST(request(input, 'https://www.sor7ed.com'))
    assert.equal(response.status, 200)
    assert.equal(calls.length, 1)
    assert.equal(quotaCalls.length, 1)
  }))

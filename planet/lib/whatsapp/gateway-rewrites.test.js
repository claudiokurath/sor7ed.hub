import { test } from 'node:test'
import assert from 'node:assert/strict'
import config from '../../next.config.ts'

test('only the public production project forwards messaging to the legacy gateway', async () => {
  const previousEnv=process.env.VERCEL_ENV, previousRole=process.env.SOR7ED_WHATSAPP_GATEWAY
  try {
    process.env.VERCEL_ENV='production';delete process.env.SOR7ED_WHATSAPP_GATEWAY
    assert.equal((await config.rewrites()).beforeFiles.length,2)
    process.env.SOR7ED_WHATSAPP_GATEWAY='1'
    assert.deepEqual((await config.rewrites()).beforeFiles,[],'gateway must handle its own routes without self-rewriting')
    process.env.VERCEL_ENV='preview';delete process.env.SOR7ED_WHATSAPP_GATEWAY
    assert.deepEqual((await config.rewrites()).beforeFiles,[])
  } finally {
    if(previousEnv===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=previousEnv
    if(previousRole===undefined)delete process.env.SOR7ED_WHATSAPP_GATEWAY;else process.env.SOR7ED_WHATSAPP_GATEWAY=previousRole
  }
})

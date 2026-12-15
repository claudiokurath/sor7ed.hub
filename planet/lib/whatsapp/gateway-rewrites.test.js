import { test } from 'node:test'
import assert from 'node:assert/strict'
import config from '../../next.config.ts'

test('only the public production project forwards messaging and authenticated CRM sync to the gateway', async () => {
  const previousEnv=process.env.VERCEL_ENV, previousRole=process.env.SOR7ED_WHATSAPP_GATEWAY
  try {
    process.env.VERCEL_ENV='production';delete process.env.SOR7ED_WHATSAPP_GATEWAY
    assert.deepEqual((await config.rewrites()).beforeFiles,[
      {source:'/api/whatsapp/webhook',destination:'https://planetsorted.vercel.app/api/whatsapp/webhook'},
      {source:'/api/button/whatsapp',destination:'https://planetsorted.vercel.app/api/button/whatsapp'},
      {source:'/api/cron/sync-crm',destination:'https://planetsorted.vercel.app/api/cron/sync-crm'},
    ])
    process.env.SOR7ED_WHATSAPP_GATEWAY='1'
    assert.deepEqual((await config.rewrites()).beforeFiles,[],'gateway must handle its own routes without self-rewriting')
    process.env.VERCEL_ENV='preview';delete process.env.SOR7ED_WHATSAPP_GATEWAY
    assert.deepEqual((await config.rewrites()).beforeFiles,[])
  } finally {
    if(previousEnv===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=previousEnv
    if(previousRole===undefined)delete process.env.SOR7ED_WHATSAPP_GATEWAY;else process.env.SOR7ED_WHATSAPP_GATEWAY=previousRole
  }
})

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isStage1Review, blockStage1Request, reviewPublishedSnapshot } from './stage1Review.ts'
const review = { VERCEL_ENV: 'preview', VERCEL_GIT_COMMIT_REF: 'planet-merge' }
test('stage-one isolation cannot activate in production or on another branch', () => {
  assert.equal(isStage1Review(review), true)
  for (const env of [{}, { ...review, VERCEL_ENV: 'production' }, { ...review, VERCEL_GIT_COMMIT_REF: 'main' }]) {
    assert.equal(isStage1Review(env), false)
    assert.equal(blockStage1Request('POST', '/api/save-to-phone', env), false)
  }
})
test('review blocks writes, cron, auth, webhook and delivery routes while allowing pages and images', () => {
  for (const [method, path] of [['POST','/api/save-to-phone'],['POST','/about'],['DELETE','/api/account/delete'],['GET','/api/cron/sync-notion'],['GET','/api/auth/start'],['GET','/auth/whatsapp-confirm'],['GET','/auth/callback'],['GET','/go/example'],['POST','/api/whatsapp/webhook'],['GET','/api/%63ron/sync-notion']]) assert.equal(blockStage1Request(method,path,review),true,path)
  for (const path of ['/about','/guidebooks/example','/stage-1-review','/_next/static/example.js','/api/image-proxy','/api/og']) assert.equal(blockStage1Request('GET',path,review),false,path)
})
test('review publication checks use only fresh requested-source reads and fail closed', async () => {
  const calls=[]
  const read = async type => { calls.push(type); return type==='Tool' ? [' tool-one ', 'tool-one', ''] : ['guide-one'] }
  assert.deepEqual(await reviewPublishedSnapshot('Tool',read),{tools:['tool-one'],articles:[]})
  assert.deepEqual(calls,['Tool'])
  calls.length=0
  assert.deepEqual(await reviewPublishedSnapshot(undefined,read),{tools:['tool-one'],articles:['guide-one']})
  assert.deepEqual(calls.sort(),['Article','Tool'])
  await assert.rejects(reviewPublishedSnapshot('Article',async()=>{throw Error('source unavailable')}),/source unavailable/)
})

test('supplied guide design preview is isolated from production', () => {
  const env = { VERCEL_ENV: 'preview', VERCEL_GIT_COMMIT_REF: 'design/supplied-guide-reference' }
  assert.equal(isStage1Review(env), true)
  assert.equal(blockStage1Request('POST', '/api/save-to-phone', env), true)
  assert.equal(blockStage1Request('GET', '/api/cron/sync-notion', env), true)
  assert.equal(isStage1Review({ ...env, VERCEL_ENV: 'production' }), false)
})

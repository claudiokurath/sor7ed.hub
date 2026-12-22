import {test} from 'node:test'
import assert from 'node:assert/strict'
import {checkToneWithButtonAccess} from './nativeAccess.ts'
const input={draft:'A draft kept in this tab.',goal:'Set a boundary',recipient:'a friend'}
test('an accepted draft check or uncertain provider/network result never repeats work',async()=>{
 for(const status of [200,429,502]){
  const calls=[];const fetcher=async(...args)=>{calls.push(args);return new Response('{}',{status})}
  const result=await checkToneWithButtonAccess(input,'existing-access',fetcher)
  assert.equal(result.response.status,status);assert.equal(calls.length,1)
 }
 let calls=0;await assert.rejects(checkToneWithButtonAccess(input,'old',async()=>{calls++;throw Error('offline')}),/offline/);assert.equal(calls,1)
})
test('expired access renews through a read-only account request and submits the exact draft once with fresh access',async()=>{
 const calls=[];const fetcher=async(url,options)=>{
  calls.push({url,options});
  if(calls.length===1)return new Response('{}',{status:401})
  if(calls.length===2)return Response.json({openUrl:'https://www.sor7ed.com/embed/tone-check?access=fresh-fixture-access'})
  return Response.json({result:{}})
 }
 const result=await checkToneWithButtonAccess(input,'expired',fetcher)
 assert.equal(result.access,'fresh-fixture-access');assert.equal(calls.length,3)
 assert.equal(calls[1].options.method,undefined);assert.equal(calls[1].options.credentials,'include');assert.equal(calls[1].options.body,undefined)
 assert.equal(calls[0].options.body,calls[2].options.body);assert.deepEqual(JSON.parse(calls[2].options.body),input)
 assert.equal(calls[2].options.headers['x-sor7ed-tool-access'],'fresh-fixture-access')
 assert.equal(calls.some(c=>c.url.includes('/saves')),false)
})
test('a missing account or untrusted/mismatched resource cannot renew a grant or submit the draft again',async()=>{
 for(const destination of [null,'https://evil.example/embed/tone-check?access=x','https://www.sor7ed.com/embed/other?access=x','https://user:pass@www.sor7ed.com/embed/tone-check?access=x','https://www.sor7ed.com/embed/tone-check']){
  let calls=0;const fetcher=async()=>{calls++;if(calls===1)return new Response('{}',{status:401});return destination===null?new Response('{}',{status:401}):Response.json({openUrl:destination})}
  await assert.rejects(checkToneWithButtonAccess(input,'expired',fetcher));assert.equal(calls,2)
 }
})

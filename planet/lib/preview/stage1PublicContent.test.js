import assert from 'node:assert/strict'
import { test } from 'node:test'
import { reviewPublicPage } from './stage1PublicContent.ts'
const rich=value=>({type:'rich_text',rich_text:[{plain_text:value}]})
const page=(status='Published',type='Guidebook')=>({properties:{Status:{status:{name:status}},Slug:rich('public-guide'),Title:{type:'title',title:[{plain_text:'Guide'}]},'Content Type':{select:{name:type}},'Blog Post':rich('Public explanation'),Protocol:rich('PRIVATE'), 'Protocol Gamma':{url:'https://private.example'},'Cover Image':{files:[{external:{url:'https://public.example/cover.jpg'}}]},Category:{select:{name:'Mind'}}}})
test('read-only preview excludes drafts, quizzes and wrong content types',()=>{
 assert.equal(reviewPublicPage(page('Draft'),'Article'),null)
 assert.equal(reviewPublicPage(page('Published','Quiz'),'Article'),null)
 assert.equal(reviewPublicPage(page('Published','Tool'),'Article'),null)
 assert.equal(reviewPublicPage(page(),'Tool'),null)
})
test('read-only preview exposes only public article fields and rejects unsafe media',()=>{
 const data=page();const row=reviewPublicPage(data,'Article')
 assert.equal(row.problem,'Public explanation');assert.equal(row.cover_image,'https://public.example/cover.jpg')
 assert.equal(JSON.stringify(row).includes('PRIVATE'),false);assert.equal('protocol' in row,false);assert.equal('gamma_url' in row,false)
 data.properties['Cover Image'].files[0].external.url='javascript:alert(1)'
 assert.equal(reviewPublicPage(data,'Article').cover_image,null)
})

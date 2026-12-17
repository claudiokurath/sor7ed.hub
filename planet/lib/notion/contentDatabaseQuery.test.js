import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createContentDatabaseQuery, needsDataSourceApi } from './contentDatabaseQuery.ts'
const filter = { and: [{property:'Status',status:{equals:'Published'}},{property:'Content Type',select:{does_not_equal:'Tool'}}] }
const input = { database_id:'workshop',filter,page_size:100 }
const multiSource = { status:400,body:JSON.stringify({additional_data:{error_type:'multiple_data_sources_for_database'}}) }
const schema = {Title:{type:'title'},Slug:{type:'rich_text'},Status:{type:'status'},'Content Type':{type:'select'},'Blog Post':{type:'rich_text'}}
function fixture({ children=['blank','content','other-blank'], configured, legacyError=multiSource }={}) {
 const calls=[];let failQuery=false,now=0
 const reader=createContentDatabaseQuery({
  now:()=>now,configuredSourceId:()=>configured,
  legacyQuery:async q=>{calls.push(['legacy',q]);if(legacyError)throw legacyError;return {results:[],has_more:false}},
  modernRequest:async req=>{
   calls.push([req.path,req.body]);
   if(req.path==='databases/workshop')return {data_sources:children.map(id=>({id}))}
   if(req.method==='get')return {properties:req.path==='data_sources/content'?schema:{Name:{type:'title'}}}
   if(failQuery)throw new Error('Notion unavailable')
   return {results:[{properties:{'Blog Post':{type:'rich_text',rich_text:[{plain_text:'Public guide body'}]}}}],has_more:!req.body.start_cursor,next_cursor:req.body.start_cursor?null:'next'}
  },
 })
 return {reader,calls,fail:()=>{failQuery=true},expire:()=>{now+=300001}}
}
test('single-source legacy reads are unchanged and never use the modern API',async()=>{
 const f=fixture({legacyError:null});assert.deepEqual(await f.reader(input),{results:[],has_more:false});assert.equal(f.calls.length,1)
})
test('multi-source content uses the unique content schema, never the first empty source, and keeps filters/pagination',async()=>{
 const f=fixture();const first=await f.reader(input);assert.equal(first.has_more,true)
 assert.deepEqual(f.calls.find(c=>c[0]==='data_sources/content/query')[1],{filter,page_size:100})
 const second=await f.reader({...input,start_cursor:first.next_cursor});assert.equal(second.has_more,false)
 assert.equal(f.calls.filter(c=>c[0]==='databases/workshop').length,1)
 assert.deepEqual(f.calls.at(-1),['data_sources/content/query',{filter,page_size:100,start_cursor:'next'}])
 assert.equal(first.results[0].properties['Blog Post'].rich_text[0].plain_text,'Public guide body')
})
test('ambiguous, empty and unrelated explicit sources fail before querying rows',async()=>{
 for (const options of [{children:['content','content']},{children:['blank']},{configured:'outside'}]){
  const f=fixture(options);await assert.rejects(f.reader(input),/ambiguous|not in/)
  assert.equal(f.calls.filter(c=>c[0].endsWith('/query')).length,0)
 }
 const pinned=fixture({children:['content','content-copy'],configured:'content'});await pinned.reader(input)
 assert.equal(pinned.calls.some(c=>c[0]==='legacy'),false)
})
test('authorization, missing-source, rate-limit and network errors never trigger a fallback or cached result',async()=>{
 for(const error of [{status:401},{status:404},{status:429},new Error('network')]){
  const f=fixture({legacyError:error});await assert.rejects(f.reader(input));assert.equal(f.calls.length,1)
 }
 const f=fixture();await f.reader(input);f.fail();await assert.rejects(f.reader(input),/unavailable/)
 f.expire();await assert.rejects(f.reader(input),/unavailable/)
 assert.equal(needsDataSourceApi({status:400,body:'invalid'}),false)
})
test('simultaneous article and tool reads share source discovery without mixing their filters',async()=>{
 const f=fixture();const tool={...input,filter:{property:'Content Type',select:{equals:'Tool'}}}
 await Promise.all([f.reader(input),f.reader(tool)])
 assert.equal(f.calls.filter(c=>c[0]==='databases/workshop').length,1)
 const reads=f.calls.filter(c=>c[0]==='data_sources/content/query');assert.equal(reads.length,2)
 assert.deepEqual(reads.map(c=>c[1].filter),[filter,tool.filter])
})

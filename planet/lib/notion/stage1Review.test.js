import * as contentDatabaseQuery from './contentDatabaseQuery.ts'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { createRequire, Module } from 'node:module'
import { fileURLToPath } from 'node:url'
import * as stage1Review from '../preview/stage1Review.ts'
import * as stage1PublicContent from '../preview/stage1PublicContent.ts'
const require = createRequire(import.meta.url)
const ts = require('typescript')
test('Stage 1 guide browsing reads fresh Notion status without constructing a database writer', async t => {
  const keys=['VERCEL_ENV','VERCEL_GIT_COMMIT_REF','NOTION_SECRET','NOTION_BLOG_DB_ID']
  const before=Object.fromEntries(keys.map(key=>[key,process.env[key]]))
  Object.assign(process.env,{VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'planet-merge',NOTION_SECRET:'test',NOTION_BLOG_DB_ID:'test-blog'})
  t.after(()=>{for(const key of keys){if(before[key]===undefined)delete process.env[key];else process.env[key]=before[key]}})
  let reads=0
  class Notion { databases={query:async()=>{reads++;return {results:[{properties:{Status:{status:{name:'Published'}},Slug:{type:'rich_text',rich_text:[{plain_text:'public-guide'}]}}}],has_more:false}}} }
  const name=fileURLToPath(new URL('./contentSync.ts',import.meta.url))
  const compiled=ts.transpileModule(readFileSync(name,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText
  const mod=new Module(name);mod.filename=name;mod.paths=Module._nodeModulePaths(fileURLToPath(new URL('../../',import.meta.url)))
  const stubs={'@/lib/notion/contentDatabaseQuery':contentDatabaseQuery,'server-only':{},'@/lib/preview/stage1Review':stage1Review,'@/lib/preview/stage1PublicContent':stage1PublicContent,'@notionhq/client':{Client:Notion},'@supabase/supabase-js':{createClient:()=>{throw Error('Database writer must never be created')}},'@/lib/content/coverStorage':{},'@/lib/content/audioStorage':{},'@/lib/content/notionProperties':{}}
  mod.require=id=>stubs[id]??require(id);mod._compile(compiled,name)
  assert.deepEqual(await mod.exports.syncPublishedContent('Article'),{tools:[],articles:['public-guide']})
  assert.equal(reads,1)
})

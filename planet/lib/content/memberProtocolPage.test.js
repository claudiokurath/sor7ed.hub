import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import Module, { createRequire } from 'node:module'
import ts from 'typescript'
import { parseGuidePost } from '../guidePost.ts'
import { gammaEmbedUrl } from './gammaEmbed.ts'

const require = createRequire(import.meta.url)
function fixture(path = '../../app/protocols/[slug]/page.tsx') {
  const state = { published: true, review: false, granted:true, reads: 0, filters: [], error: null,
    data: { title: 'Useful guide', protocol: '## First step\nChoose one small action.' } }
  const chain = { select() { state.reads++; return this }, eq(...args) { state.filters.push(args); return this },
    async single() { return { data: state.data, error: state.error } } }
  const filename = fileURLToPath(new URL(path, import.meta.url))
  const mod = new Module(filename)
  mod.require = name => {
    if (name === 'next/navigation') return { notFound() { throw Error('NOT_FOUND') } }
    if (name === 'next/link') return { __esModule: true, default: 'a' }
    if (name === '@/components/ResourceGate') return {ResourceGate:'resource-gate'}
    if (name === '@/lib/button/toolGrant') return {verifyToolGrant:(_s,_slug,access)=>state.granted && access==='fixture-access',verifyProtocolGrant:(_s,_slug,access)=>state.granted && access==='fixture-access'}
    if (name === '@/components/page/GuideArticle') return { GuideArticle: 'guide-article' }
    if (name === '@/components/page/ContentPage') return { S7Body: 'protocol-body' }
    if (name === '@/lib/guidePost') return { parseGuidePost }
    if (name === '@/lib/cms/pages') return {getCmsPage: async () => null}
    if (name === '@/components/page/PublicPageCopy') return {PublicPageCopyProvider: 'page-copy'}
    if (name === '@/components/PublicTool') return { PublicTool: 'public-tool' }
    if (name === '@/lib/standaloneRoutes') return { INTERACTIVE_TOOL_ROUTES: { 'adhd-tax-calculator': '/embed/adhd-tax-calculator' } }
    if (name === '@/lib/notion/contentSync') return { getPublishedProtocolAudio: () => 'https://audio.example/protocol.mp3' }
    if (name === '@/lib/notion/liveContent') return { isContentPublished: async () => state.published }
    if (name === '@/lib/preview/stage1Review') return { isStage1Review: () => state.review }
    if (name === '@/lib/supabase/server') return { createServerClient: () => ({ from: () => chain }) }

    if (name === '@/lib/content/gammaEmbed') return { gammaEmbedUrl }
    if (name.startsWith('@/')) throw Error('Unexpected service dependency: ' + name)
    return require(name)
  }
  mod._compile(ts.transpileModule(readFileSync(filename, 'utf8'), { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX,
  } }).outputText, filename)
  return { state, page: slug => mod.exports.default({ params: Promise.resolve({ slug }),searchParams:Promise.resolve({access:'fixture-access'}) }) }
}

test('an authorised Button grant opens the exact CMS protocol without sending again', async () => {
  const { state, page } = fixture()
  const result = await page('useful-guide')
  assert.equal(result.type, 'guide-article')
  assert.deepEqual(result.props.children.props.blocks, parseGuidePost(state.data.protocol).blocks)
  assert.equal(result.props.protocolPage, true)
  assert.equal(result.props.audio, 'https://audio.example/protocol.mp3')
  assert.deepEqual(state.filters, [...[['slug','useful-guide'],['type','Article'],['status','Published']],...[['slug','useful-guide'],['type','Article'],['status','Published']]])
})
test('invalid, unpublished and isolated-review protocols cannot expose CMS links', async () => {
  for (const mode of ['invalid', 'unpublished', 'review']) {
    const { state, page } = fixture()
    state.published = mode !== 'unpublished'
    state.review = mode === 'review'
    await assert.rejects(page(mode === 'invalid' ? '../private' : 'useful-guide'), /NOT_FOUND/)
    assert.equal(state.reads, 0)
  }
})
test('empty protocol does not substitute blog or Gamma content', async () => { const {state,page}=fixture(); state.data.protocol=''; await assert.rejects(page('useful-guide'), /NOT_FOUND/) })
test('CMS failures do not publish a stale protocol', async () => {
  const { state, page } = fixture()
  state.error = { message: 'offline' }
  await assert.rejects(page('useful-guide'), /NOT_FOUND/)
})
test('public interactive routes require a supported, currently published tool', async () => {
  const { state, page } = fixture('../../app/tools/[slug]/use/page.tsx')
  const tool = await page('adhd-tax-calculator')
  assert.equal(tool.props.children.type, 'public-tool')
  assert.equal(tool.props.value.title, state.data.title)
  assert.deepEqual(state.filters, [['slug','adhd-tax-calculator'],['type','Tool'],['status','Published']])
  state.published = false
  await assert.rejects(page('adhd-tax-calculator'), /NOT_FOUND/)
  state.published = true
  for (const slug of ['unknown', '__proto__', '../private']) await assert.rejects(page(slug), /NOT_FOUND/)
})

test('protocol guests see only the gate and no protected body query is made',async()=>{
 const {state,page}=fixture();state.granted=false
 const value=await page('useful-guide')
 assert.equal(value.type,'resource-gate');assert.equal(state.reads,1)
 assert.equal(JSON.stringify(value).includes('Choose one small action.'),false)
})
test('working tools are never rendered without a Button grant',async()=>{
 const {state,page}=fixture('../../app/tools/[slug]/use/page.tsx');state.granted=false
 const value=await page('adhd-tax-calculator');assert.equal(value.type,'resource-gate')
 assert.equal(JSON.stringify(value).includes('public-tool'),false)
})

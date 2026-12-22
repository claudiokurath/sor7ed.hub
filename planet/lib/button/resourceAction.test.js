import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRequire,Module} from 'node:module'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const require=createRequire(import.meta.url),ts=require('typescript')
function fixture(t,{unavailable=false}={}){
 const before=globalThis.sessionStorage,values=new Map(),calls=[],outcomes=[]
 globalThis.sessionStorage={getItem:k=>{if(unavailable)throw Error('blocked');return values.get(k)??null},setItem:(k,v)=>{if(unavailable)throw Error('blocked');values.set(k,v)},removeItem:k=>{if(unavailable)throw Error('blocked');values.delete(k)}}
 t.after(()=>{if(before===undefined)delete globalThis.sessionStorage;else globalThis.sessionStorage=before})
 const file=fileURLToPath(new URL('../../components/ToolWhatsAppCta.tsx',import.meta.url)),mod=new Module(file)
 mod.filename=file;mod.require=id=>{
  if(id==='react')return {useEffect:()=>{},useRef:value=>({current:value})}
  if(id==='react/jsx-runtime')return {jsx:(type,props)=>({type,props}),jsxs:(type,props)=>({type,props})}
  if(id==='@/components/SortedSaveButton')return {SortedSaveButton:()=>null}
  if(id==='@/lib/button/popup')return {BUTTON_ORIGIN:'https://www.sor7ed.com',requestButtonResource:async(slug,context,actionId)=>{calls.push({slug,context,actionId});const outcome=outcomes.shift()??'accepted';if(outcome instanceof Error)throw outcome;return {actionId,deliveryStatus:outcome,success:outcome==='accepted'}}}
  return require(id)
 }
 mod._compile(ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText,file)
 return {values,calls,outcomes,button:(slug='phone-guide')=>mod.exports.ToolWhatsAppCta({slug,context:'article'}).props.onSave}
}
test('a confirmed send finishes its action; a later deliberate click gets a fresh send identity',async t=>{
 const f=fixture(t),send=f.button();await send();const first=f.calls[0].actionId
 assert.equal(f.values.size,0);await send();assert.notEqual(f.calls[1].actionId,first)
})
test('unknown, skipped, failed and interrupted sends keep one identity until acceptance',async t=>{
 const f=fixture(t),send=f.button();f.outcomes.push('unknown','skipped','failed',new Error('closed'),'accepted')
 await send();await send();await send();await assert.rejects(send(),/closed/);await send()
 assert.equal(new Set(f.calls.map(c=>c.actionId)).size,1);await send();assert.notEqual(f.calls[5].actionId,f.calls[0].actionId)
})
test('sticky and ending controls share pending work but cannot replay a completed receipt',async t=>{
 const f=fixture(t),sticky=f.button(),ending=f.button();f.outcomes.push('unknown','accepted','accepted')
 await sticky();await ending();assert.equal(f.calls[0].actionId,f.calls[1].actionId)
 await sticky();assert.notEqual(f.calls[2].actionId,f.calls[0].actionId)
})
test('storage failure does not cause a successful action to be reused',async t=>{
 const f=fixture(t,{unavailable:true}),send=f.button();await send();await send();assert.notEqual(f.calls[0].actionId,f.calls[1].actionId)
})

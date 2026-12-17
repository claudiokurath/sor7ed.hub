import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRequire,Module} from 'node:module'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const require=createRequire(import.meta.url),ts=require('typescript')
const file=fileURLToPath(new URL('./popup.ts',import.meta.url)),mod=new Module(file)
mod.filename=file;mod._compile(ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,file)
const {requestButtonResource,BUTTON_ORIGIN}=mod.exports
function fixture(t,blocked=false){
 const names=['window','location','setInterval','clearInterval','setTimeout','clearTimeout'],before=Object.fromEntries(names.map(n=>[n,globalThis[n]]))
 const messages=[],listeners=new Map(),navigations=[];let opened
 const popup={closed:false,postMessage:(value,origin)=>messages.push({value,origin})}
 globalThis.window={open:(...args)=>{opened=args;return blocked?null:popup},addEventListener:(n,f)=>listeners.set(n,f),removeEventListener:(n)=>listeners.delete(n)}
 globalThis.location={origin:'https://www.planetsorted.com',assign:url=>navigations.push(url)}
 globalThis.setInterval=()=>1;globalThis.clearInterval=()=>{};globalThis.setTimeout=()=>2;globalThis.clearTimeout=()=>{}
 t.after(()=>{for(const n of names){if(before[n]===undefined)delete globalThis[n];else globalThis[n]=before[n]}})
 return {popup,messages,listeners,navigations,get opened(){return opened},send(data,origin=BUTTON_ORIGIN,source=popup){listeners.get('message')?.({data,origin,source})}}
}
const item={flowId:'fixture-resource-123456',slug:'phone-guide',context:'article'}
test('only the exact child window/resource gets approval, and approval is not a successful send',async t=>{
 const f=fixture(t);let completed=false;const p=requestButtonResource(item.slug,item.context,item.flowId).then(r=>{completed=true;return r})
 const ready={source:'sor7ed-save',type:'resource-ready',...item}
 f.send(ready,'https://evil.example');f.send(ready,BUTTON_ORIGIN,{});f.send({...ready,slug:'other'});assert.equal(f.messages.length,0)
 f.send(ready);assert.deepEqual(f.messages,[{origin:BUTTON_ORIGIN,value:{source:'sor7ed-planet-resource',type:'approve-resource',...item}}])
 await Promise.resolve();assert.equal(completed,false)
 f.send({source:'sor7ed-widget',type:'saved',flowId:item.flowId,deliveryStatus:'accepted'})
 assert.equal((await p).success,true);assert.equal(f.listeners.size,0)
})
test('failed or unconfirmed results never become success',async t=>{
 const f=fixture(t)
 for(const status of ['failed','skipped','unknown']){
  const p=requestButtonResource(item.slug,item.context,item.flowId)
  f.send({source:'sor7ed-widget',type:'save-status',flowId:item.flowId,deliveryStatus:status})
  assert.equal((await p).success,false)
 }
})
test('blocked popup navigates without putting an approval in the URL or claiming success',t=>{
 const f=fixture(t,true);void requestButtonResource(item.slug,item.context,item.flowId)
 const url=new URL(f.navigations[0]);assert.equal(url.origin,BUTTON_ORIGIN);assert.equal(url.searchParams.has('approve'),false);assert.equal(f.messages.length,0)
})

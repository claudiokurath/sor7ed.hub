import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire, Module } from 'node:module';
import { fileURLToPath } from 'node:url';
import { parseWhatsAppUrl } from './whatsapp-window.ts';
const require=createRequire(import.meta.url),ts=require('typescript');
const file=fileURLToPath(new URL('./signin-challenge.ts',import.meta.url));
const mod=new Module(file);mod.filename=file;mod.require=id=>id==='./whatsapp-window'?{parseWhatsAppUrl}:require(id);
mod._compile(ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,file);
const {signinChallenge,signinVerification}=mod.exports;
const now=1000000;
const valid={id:'11111111-1111-4111-8111-111111111111',token:'A'.repeat(48),proof:'b'.repeat(64),expiresAt:new Date(now+600000).toISOString(),whatsappUrl:'https://wa.me/447700900123?text=SIGNIN-'+('A'.repeat(48))};
test('resuming keeps only the complete unexpired browser-bound challenge',()=>{
 assert.deepEqual(signinChallenge({...valid,legacyFlag:true,oldCode:'123456'},now),valid);
 for(const value of [null,{}, {...valid,id:'invalid'}, {...valid,proof:undefined}, {...valid,token:'bad'}, {...valid,expiresAt:new Date(now).toISOString()}, {...valid,expiresAt:'not a date'}]) assert.equal(signinChallenge(value,now),null);
});
test('a cached WhatsApp link cannot change the token or leave the allowed WhatsApp origin',()=>{
 for(const whatsappUrl of ['https://evil.example/signin','javascript:alert(1)','https://wa.me/447700900123?text=SIGNIN-WRONG'])assert.equal(signinChallenge({...valid,whatsappUrl},now),null);
});
test('verification sends only the exact four fields accepted by the strict API schema',()=>{
 assert.deepEqual(signinVerification({...valid,legacyFlag:true},'123456'),{id:valid.id,token:valid.token,proof:valid.proof,code:'123456'});
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import config from '../../next.config.ts';
const require=createRequire(import.meta.url);
const {getPathMatch}=require('next/dist/shared/lib/router/utils/path-match');
const content=['/guidebooks','/guidebooks/phone-guide','/protocols/phone-guide','/tools','/tools/brain-dump-sorter/use','/embed/tone-check','/brain-type','/hidden-strength','/self-perception-gap','/procrastination-animal','/adhd-money-reset','/intelligence/old-guide','/go/old','/r/old','/manifest.webmanifest'];
test('all public content routes reach the prepared content deployment without stealing central account flows',async()=>{
 const {beforeFiles}=await config.rewrites();
 const matches=path=>beforeFiles.filter(r=>getPathMatch(r.source)(path));
 for(const path of content){const found=matches(path);assert.equal(found.length,1,path);assert.match(found[0].destination,/^https:\/\/planet-mauve-sigma\.vercel\.app\//);}
 for(const path of ['/','/workshop','/keepit','/account','/signin','/save','/s/partner','/resource','/widget.js'])assert.equal(matches(path).length,0,path);
 for(const path of ['/planet-static/_next/static/chunk.js','/planet-static/_next/image','/api/tools/tone-check','/api/og','/api/og/content','/api/image-proxy'])assert.equal(matches(path).length,1,path);
 const redirects=await config.redirects();assert.equal(redirects.some(r=>r.destination.includes('planetsorted.com')),false);
});
test('a section root is forwarded without a trailing slash, which the content app would redirect forever',async()=>{
 const {compile}=require('next/dist/compiled/path-to-regexp');
 const {beforeFiles,fallback}=await config.rewrites();
 for(const rule of [...beforeFiles,...fallback])assert.doesNotMatch(rule.source,/:path\*/,rule.source);
 for(const path of ['/tools','/guidebooks','/api/og','/tools/tone-check','/tools/tone-check/use','/content-assets/_next/static/chunks/app.css','/planet-static/_next/image']){
  const found=beforeFiles.filter(r=>getPathMatch(r.source)(path));assert.equal(found.length,1,path);
  const destination=new URL(found[0].destination);
  assert.equal(compile(destination.pathname)(getPathMatch(found[0].source)(path)),path);
 }
});
test('content owns its security headers while hub account pages keep their CSP',async()=>{
 const headers=await config.headers();
 const hub=headers.find(r=>r.headers.some(h=>h.key==='Content-Security-Policy') && r.source.startsWith('/(('));
 assert.ok(hub);
 const match=getPathMatch(hub.source);
 for(const path of content)assert.equal(Boolean(match(path)),false,path);
 for(const path of ['/','/account','/save','/resource','/keepit'])assert.equal(Boolean(match(path)),true,path);
});

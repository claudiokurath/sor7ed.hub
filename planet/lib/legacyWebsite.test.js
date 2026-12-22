import {test} from 'node:test'
import assert from 'node:assert/strict'
import {legacyWebsiteDestination} from './legacyWebsite.js'

test('old content pages redirect permanently to exact native paths with query and fragment intact',()=>{
 for(const path of ['/guidebooks/phone-guide','/tools/brain-dump-sorter','/tools/tone-check/use','/protocols/phone-guide','/brain-type','/self-perception-gap','/hidden-strength','/procrastination-animal','/adhd-money-reset','/r/phone-guide','/go/phone-guide','/embed/tone-check','/']) {
  assert.equal(legacyWebsiteDestination(`https://www.planetsorted.com${path}?access=fixture&utm_source=old#part`),`https://www.sor7ed.com${path}?access=fixture&utm_source=old#part`)
 }
 assert.equal(legacyWebsiteDestination('https://planetsorted.com/intelligence/old-guide?q=one'),'https://www.sor7ed.com/guidebooks/old-guide?q=one')
})
test('redirects never loop through the backend or hijack APIs, auth callbacks and legacy saved cards',()=>{
 for(const host of ['www.sor7ed.com','sor7ed.com','planet-mauve-sigma.vercel.app','preview.vercel.app','www.planetsorted.com.evil.example']) assert.equal(legacyWebsiteDestination(`https://${host}/guidebooks/example`),null)
 for(const path of ['/api/button/resource','/api/whatsapp/webhook','/api/cron/sync-notion','/auth/callback?code=fixture','/s/legacy-item','/planet-static/_next/static/app.js','/images/logo.png','/admin']) assert.equal(legacyWebsiteDestination(`https://www.planetsorted.com${path}`),null)
})

test('historical intelligence routes reach the canonical guide in one redirect',async()=>{
 const {default:config}=await import('../next.config.ts')
 const rule=(await config.redirects()).find(item=>item.source==='/intelligence/:path*')
 assert.equal(rule.destination,'https://www.sor7ed.com/guidebooks/:path*');assert.equal(rule.permanent,true)
})

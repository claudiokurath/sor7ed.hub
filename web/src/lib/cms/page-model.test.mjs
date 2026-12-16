import test from 'node:test';
import assert from 'node:assert/strict';
import {parseWebsitePage,safePageLink} from './page-model.ts';
const rt=value=>({type:'rich_text',rich_text:[{plain_text:value}]});
const base=()=>({Slug:rt('future-page'),Title:{type:'title',title:[{plain_text:'Useful things'}]},Body:rt('Plain text.\n\n## Next step'),Site:{select:{name:'SOR7ED'}},Status:{select:{name:'Published'}}});
test('CMS exposes only published SOR7ED pages matching the requested slug',()=>{
 const props=base();assert.equal(parseWebsitePage(props,'future-page').title,'Useful things');
 assert.equal(parseWebsitePage({...props,Status:{select:{name:'Draft'}}},'future-page'),null);
 assert.equal(parseWebsitePage({...props,Site:{select:{name:'Planet Sorted'}}},'future-page'),null);
 assert.equal(parseWebsitePage(props,'another-page'),null);
 assert.equal(parseWebsitePage({...props,Body:rt('')},'future-page'),null);
});
test('CMS rejects executable, protocol-relative, credential and backslash links',()=>{
 for(const url of ['javascript:alert(1)','data:text/html,test','//evil.example','/\\evil.example','https://user:password@example.com','https://example.com/\nscript'])assert.equal(safePageLink(url),'');
 assert.equal(safePageLink('/workshop'),'/workshop');assert.equal(safePageLink('https://www.sor7ed.com/links'),'https://www.sor7ed.com/links');
});
test('Malformed optional cards are isolated and unsafe cards are omitted',()=>{
 const props=base();assert.deepEqual(parseWebsitePage({...props,Cards:rt('{invalid')},'future-page').cards,[]);
 const cards=JSON.stringify([{title:'Keep it',href:'/links',image:'javascript:bad'},{title:'Unsafe',href:'javascript:bad'}]);
 const page=parseWebsitePage({...props,Cards:rt(cards)},'future-page');assert.equal(page.cards.length,1);assert.equal(page.cards[0].image,'');
});

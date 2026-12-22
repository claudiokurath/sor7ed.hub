import {test} from 'node:test';
import assert from 'node:assert/strict';
import {planetResourceKey,isPlanetResourceApproval} from './planet-resource-approval.ts';
const item={flowId:'resource-fixture-123456',slug:'phone-guide',context:'article'},origin='https://www.planetsorted.com',opener={};
const data={source:'sor7ed-planet-resource',type:'approve-resource',...item};
const event={origin,source:opener,data};
test('only the actual trusted Planet opener can approve the exact selected resource',()=>{
 assert.equal(isPlanetResourceApproval(event,opener,item,origin),true);
 for (const changed of [{origin:'https://evil.example'},{source:{}},{data:{...data,slug:'different-guide'}},{data:{...data,flowId:'other-action-123456'}},{data:{...data,context:'tool'}},{data:{...data,type:'saved'}},{data:null}]) assert.equal(isPlanetResourceApproval({...event,...changed},opener,item,origin),false);
 assert.equal(isPlanetResourceApproval(event,null,item,origin),false);
 assert.equal(isPlanetResourceApproval({...event,origin:'https://evil.example'},opener,item,'https://evil.example'),false);
});
test('changing the URL identity invalidates the prior approval and malformed or unrelated origins cannot opt in',()=>{
 assert.notEqual(planetResourceKey(item,origin),planetResourceKey({...item,slug:'other-guide'},origin));
 for(const bad of [{...item,flowId:'short'},{...item,context:'other'},{...item,slug:'../admin'}])assert.equal(planetResourceKey(bad,origin),null);
 for(const bad of [null,'https://www.planetsorted.com.evil.example','http://www.planetsorted.com'])assert.equal(planetResourceKey(item,bad),null);
});

test('the canonical SOR7ED content opener approves only its own exact request',()=>{
 const canonical='https://www.sor7ed.com';
 assert.equal(isPlanetResourceApproval({...event,origin:canonical},opener,item,canonical),true);
 assert.equal(isPlanetResourceApproval({...event,origin:canonical},opener,{...item,slug:'different'},canonical),false);
 assert.equal(isPlanetResourceApproval({...event,origin:'https://www.sor7ed.com.evil.example'},opener,item,canonical),false);
});

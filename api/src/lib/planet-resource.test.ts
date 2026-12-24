import {beforeEach,afterEach,it,expect,vi} from 'vitest';
const signing=vi.hoisted(()=>vi.fn((_secret:string)=> 'fixture-signature'));
vi.mock('@sor7ed/core',()=>({relaySignature:signing}));
import {resolvePlanetResource} from './planet-resource.js';
const response={title:'Phone protocol',url:'https://www.sor7ed.com/resource?slug=phone-guide&context=article',openUrl:'https://www.sor7ed.com/protocols/phone-guide?access=fixture-access',embedded:false};
beforeEach(()=>{vi.clearAllMocks();vi.stubEnv('NATIVE_RESOURCE_SECRET','fixture-native-resource-key');vi.stubEnv('WHATSAPP_RELAY_SECRET','fixture-working-messaging-key');vi.stubGlobal('fetch',vi.fn(async()=>Response.json(response)));});
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();});
it('uses the dedicated native key without changing or using the working messaging key',async()=>{
 expect(await resolvePlanetResource('phone-guide','article')).toEqual(response);
 expect(signing.mock.calls[0]?.[0]).toBe('fixture-native-resource-key');
 expect(process.env.WHATSAPP_RELAY_SECRET).toBe('fixture-working-messaging-key');
 expect(fetch).toHaveBeenCalledWith('https://www.planetsorted.com/api/button/resource',expect.objectContaining({method:'POST',redirect:'error',body:JSON.stringify({slug:'phone-guide',context:'article'})}));
});
it('retains existing installations that only configure the old relay key',async()=>{
 vi.stubEnv('NATIVE_RESOURCE_SECRET','');await resolvePlanetResource('phone-guide','article');expect(signing.mock.calls[0]?.[0]).toBe('fixture-working-messaging-key');
});
it('fails closed before any lookup when neither key is configured',async()=>{
 vi.stubEnv('NATIVE_RESOURCE_SECRET','');vi.stubEnv('WHATSAPP_RELAY_SECRET','');await expect(resolvePlanetResource('phone-guide','article')).rejects.toThrow('Resource connection unavailable');expect(fetch).not.toHaveBeenCalled();
});
it('never accepts a rejected resolver response as resource access',async()=>{
 vi.stubGlobal('fetch',vi.fn(async()=>new Response('{}',{status:401})));await expect(resolvePlanetResource('phone-guide','article')).rejects.toThrow('Resource unavailable');
});

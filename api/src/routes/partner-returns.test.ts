import Fastify from 'fastify';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
const f=vi.hoisted(()=>({report:vi.fn()}));
vi.mock('@sor7ed/core',()=>({reportPartnerReturn:f.report}));
import { partnerReturnRoutes } from './partner-returns.js';
beforeEach(()=>{f.report.mockReset();f.report.mockResolvedValue(true);});
afterEach(()=>vi.restoreAllMocks());
it('accepts a cookieless plain-text report only with a valid token, interaction and origin',async()=>{
 const app=Fastify();await partnerReturnRoutes(app);
 const report={token:'a'.repeat(48),partnerApiKey:'public-key',pageUrl:'https://publisher.example/article',interaction:'pointer'};
 const post=(body:unknown,origin:string|undefined='https://publisher.example')=>app.inject({method:'POST',url:'/api/partner-returns',headers:{'content-type':'text/plain',...(origin?{origin}:{})},payload:JSON.stringify(body)});
 try {
  expect((await post(report)).statusCode).toBe(204);
  expect(f.report).toHaveBeenCalledWith(report.token,report.partnerApiKey,'https://publisher.example',report.pageUrl);
  expect((await post({...report,interaction:'load'})).statusCode).toBe(400);
  expect((await post({...report,token:'guess'})).statusCode).toBe(400);
  const missingOrigin=await app.inject({method:'POST',url:'/api/partner-returns',headers:{'content-type':'text/plain'},payload:JSON.stringify(report)});
  expect(missingOrigin.statusCode).toBe(403);
  f.report.mockResolvedValueOnce(false);expect((await post(report)).statusCode).toBe(403);
  f.report.mockRejectedValueOnce(Error('Database unavailable'));expect((await post(report)).statusCode).toBe(503);
 } finally {await app.close();}
});

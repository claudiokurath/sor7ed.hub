import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { reportPartnerReturn } from '@sor7ed/core';
const report = z.object({ token:z.string().regex(/^[a-f0-9]{48}$/), partnerApiKey:z.string().min(1).max(500), pageUrl:z.string().url().max(2000), interaction:z.enum(['pointer','key']) }).strict();
export async function partnerReturnRoutes(app: FastifyInstance) {
  app.post('/api/partner-returns', { bodyLimit:5000, config:{rateLimit:{max:60,timeWindow:'1 minute'}} }, async (req,reply) => {
    reply.header('Cache-Control','no-store');
    let body=req.body;
    if(typeof body==='string') { try {body=JSON.parse(body);} catch {return reply.code(400).send({error:'Invalid return report.'});} }
    const parsed=report.safeParse(body);
    if(!parsed.success)return reply.code(400).send({error:'Invalid return report.'});
    if(!req.headers.origin)return reply.code(403).send({error:'Unknown report origin.'});
    try {
      const accepted=await reportPartnerReturn(parsed.data.token,parsed.data.partnerApiKey,req.headers.origin,parsed.data.pageUrl);
      return accepted ? reply.code(204).send() : reply.code(403).send({error:'Return report not accepted.'});
    } catch { return reply.code(503).send({error:'Return report unavailable.'}); }
  });
}

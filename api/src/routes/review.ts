import type { FastifyInstance } from 'fastify';
import { eq } from 'drizzle-orm';
import { db, users, partnerMembers } from '@sor7ed/core';
import { z } from 'zod';
import { parseBody } from '../schemas/validate.js';
import { reviewAccessConfig, reviewCredentialsMatch } from '../lib/review-access.js';
import { cookieBase } from './auth.js';

const credentials = z.object({ username: z.string().max(100), password: z.string().min(1).max(256) }).strict();
export async function reviewRoutes(app: FastifyInstance) {
  app.post('/api/review/signin', {
    config: { rateLimit: { max: 10, timeWindow: '15 minutes' } },
    preHandler: async (req, reply) => {
      reply.header('Cache-Control', 'private, no-store');
      if (req.headers.origin !== (process.env['WEB_ORIGIN'] ?? 'http://localhost:3000'))
        return reply.code(403).send({ error: 'Open SOR7ED to continue.' });
    },
  }, async (req, reply) => {
    const config = reviewAccessConfig();
    if (!config) return reply.code(404).send({ error: 'Review access is not available.' });
    const body = parseBody(credentials, req.body, reply);
    if (!body) return;
    if (!reviewCredentialsMatch(body.username, body.password))
      return reply.code(401).send({ error: 'Review sign-in details are incorrect.' });
    try {
      // The configured random ID and reserved, undeliverable email can never identify a customer.
      // Recreate this isolated account after reviewers test account deletion.
      await db.transaction(async tx => {
        await tx.insert(users).values({ id: config.userId, email: config.email, displayName: 'App reviewer' })
          .onConflictDoNothing();
        const [user] = await tx.select({ email: users.email, phone: users.whatsappNumber,
          googleId: users.googleId, verified: users.whatsappVerified }).from(users)
          .where(eq(users.id, config.userId)).for('update');
        if (!user || user.email !== config.email || user.phone || user.googleId || user.verified)
          throw new Error('Review account configuration does not match an isolated account');
        const [membership] = await tx.select({ id: partnerMembers.id }).from(partnerMembers)
          .where(eq(partnerMembers.userId, config.userId)).limit(1);
        if (membership) throw new Error('Review account must not have partner access');
      });
      const token = await reply.jwtSign({ sub: config.userId, review: true, reviewVersion: config.version }, { expiresIn: '24h' });
      reply.setCookie('sor7ed_session', token, cookieBase(86400));
      return { ok: true, reviewMode: true };
    } catch {
      return reply.code(503).send({ error: 'Review access is temporarily unavailable. Please try again.' });
    }
  });
}

import Fastify from 'fastify';
import { createHash } from 'node:crypto';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
vi.mock('@sor7ed/core', () => ({ getPartnerForUser: vi.fn(async () => ({ id: 'must-not-use' })) }));
import authPlugin from './auth.js';
import { reviewAccessConfig } from '../lib/review-access.js';
const reviewer = 'b6ae0029-2e56-4a67-b7c3-0ef47a53fe9e';
beforeEach(() => {
  vi.stubEnv('JWT_SECRET', 'fixture-session-secret');
  vi.stubEnv('REVIEW_ACCESS_USER_ID', reviewer);
  vi.stubEnv('REVIEW_ACCESS_USERNAME', 'app-review');
  vi.stubEnv('REVIEW_ACCESS_PASSWORD_HASH', createHash('sha256').update('fixture-review-password').digest('hex'));
});
afterEach(() => vi.unstubAllEnvs());
async function fixture() {
  const app = Fastify(); await app.register(authPlugin);
  app.get('/api/account', { preHandler: app.requireAuth }, async req => ({ id: req.userId, reviewMode: req.reviewMode }));
  app.post('/api/whatsapp/connect', { preHandler: app.requireAuth }, async () => ({ forbidden: true }));
  app.get('/publisher', { preHandler: app.requirePartnerAuth }, async () => ({ forbidden: true }));
  await app.ready();
  const cookie = (claims: { sub: string; review?: boolean; reviewVersion?: string }) => `sor7ed_session=${app.jwt.sign(claims)}`;
  return { app, cookie };
}
it('binds a review session to its configured identity and current credential version', async () => {
  const { app, cookie } = await fixture();
  try {
    const reviewVersion = reviewAccessConfig()!.version;
    const valid = cookie({ sub: reviewer, review: true, reviewVersion });
    expect((await app.inject({ url: '/api/account', headers: { cookie: valid } })).json()).toEqual({ id: reviewer, reviewMode: true });
    for (const claims of [{ sub: 'customer', review: true, reviewVersion }, { sub: reviewer }, { sub: reviewer, review: true, reviewVersion: 'old' }])
      expect((await app.inject({ url: '/api/account', headers: { cookie: cookie(claims) } })).statusCode).toBe(401);
    expect((await app.inject({ method: 'POST', url: '/api/whatsapp/connect', headers: { cookie: valid } })).statusCode).toBe(403);
    expect((await app.inject({ url: '/publisher', headers: { cookie: valid } })).statusCode).toBe(403);
    vi.stubEnv('REVIEW_ACCESS_PASSWORD_HASH', '');
    expect((await app.inject({ url: '/api/account', headers: { cookie: valid } })).statusCode).toBe(401);
  } finally { await app.close(); }
});
it('ordinary sessions keep their existing authentication behavior', async () => {
  const { app, cookie } = await fixture();
  try { expect((await app.inject({ url: '/api/account', headers: { cookie: cookie({ sub: 'customer' }) } })).json()).toEqual({ id: 'customer', reviewMode: false }); }
  finally { await app.close(); }
});

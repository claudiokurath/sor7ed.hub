// WhatsApp consent through the account profile route, against real Postgres.
// Uses its own random schema in the disposable API test database.
import { randomBytes, randomUUID } from 'node:crypto';
import Fastify, { type FastifyInstance } from 'fastify';
import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import * as schema from '@sor7ed/core/src/schema.js';

const testUrl = process.env['SOR7ED_API_TEST_DATABASE_URL'];
if (testUrl) {
  const url = new URL(testUrl);
  if (!['localhost', '127.0.0.1'].includes(url.hostname) || url.pathname !== '/sor7ed_api_tests') {
    throw new Error('API integration tests require the local disposable sor7ed_api_tests database');
  }
}
const testSchema = `profile_test_${randomBytes(8).toString('hex')}`;
const pool = testUrl ? new pg.Pool({ connectionString: testUrl, options: `-c search_path=${testSchema}`, max: 4 }) : null;
vi.mock('@sor7ed/core', () => ({
  db: pool ? drizzle(pool, { schema }) : null,
  users: schema.users, whatsappSigninChallenges: schema.whatsappSigninChallenges,
  savedItems: schema.savedItems, partnerMembers: schema.partnerMembers,
  createSigninChallenge: vi.fn(), consumeSigninChallenge: vi.fn(), claimPersonalSave: vi.fn(),
  getPersonalSaveUsage: vi.fn(), claimResend: vi.fn(), sendSaveCard: vi.fn(), updateSaveDelivery: vi.fn(),
  SaveActionError: class extends Error {}, WhatsAppSendError: class extends Error {},
}));
const { consumerRoutes } = await import('./consumer.js');

describe.skipIf(!testUrl)('account profile keeps WhatsApp consent explicit', () => {
  const origin = 'https://www.sor7ed.test';
  let admin: pg.Pool;
  let app: FastifyInstance;
  let userId: string;
  const save = (payload: Record<string, unknown>, user = userId) => app.inject({
    method: 'POST', url: '/api/account/profile', payload, headers: { origin, 'x-test-user': user },
  });
  const state = async () => (await pool!.query('SELECT display_name, whatsapp_opted_out_at FROM users WHERE id = $1', [userId])).rows[0];
  const stoppedAt = new Date('2026-11-01T09:00:00Z');

  beforeAll(async () => {
    process.env['WEB_ORIGIN'] = origin;
    admin = new pg.Pool({ connectionString: testUrl });
    await admin.query(`CREATE SCHEMA ${testSchema}`);
    await pool!.query(`CREATE TABLE users (
      id uuid PRIMARY KEY, display_name text, whatsapp_opted_out_at timestamptz)`);
    app = Fastify();
    app.decorateRequest('userId', null);
    app.decorateRequest('reviewMode', false);
    app.decorate('requireAuth', async (req, reply) => {
      const id = req.headers['x-test-user'];
      if (typeof id !== 'string') { await reply.code(401).send({ error: 'Sign in.' }); return; }
      req.userId = id;
    });
    await app.register(consumerRoutes);
  });
  beforeEach(async () => {
    userId = randomUUID();
    await pool!.query('TRUNCATE users');
    await pool!.query('INSERT INTO users (id, display_name) VALUES ($1, $2)', [userId, 'Before']);
  });
  afterAll(async () => {
    await app?.close();
    await pool?.end();
    if (admin) { await admin.query(`DROP SCHEMA IF EXISTS ${testSchema} CASCADE`); await admin.end(); }
  });

  it('saving a name never resumes messages paused by a WhatsApp STOP', async () => {
    await pool!.query('UPDATE users SET whatsapp_opted_out_at = $2 WHERE id = $1', [userId, stoppedAt]);
    const r = await save({ displayName: 'After' });
    expect(r.statusCode).toBe(200);
    expect(r.json()).toEqual({ ok: true, paused: true });
    expect(await state()).toEqual({ display_name: 'After', whatsapp_opted_out_at: stoppedAt });
  });

  it('a stale page cannot undo a STOP sent after it loaded', async () => {
    // The page loaded while messages were on; STOP arrived in WhatsApp; the
    // person then toggles the box on and off and saves, still showing "on".
    await pool!.query('UPDATE users SET whatsapp_opted_out_at = $2 WHERE id = $1', [userId, stoppedAt]);
    const r = await save({ displayName: 'After', paused: false, pausedWas: false });
    expect(r.statusCode).toBe(409);
    expect(await state()).toEqual({ display_name: 'Before', whatsapp_opted_out_at: stoppedAt });
  });

  it('an older page without pausedWas can pause but never resume', async () => {
    await pool!.query('UPDATE users SET whatsapp_opted_out_at = $2 WHERE id = $1', [userId, stoppedAt]);
    expect((await save({ displayName: 'Old page', paused: false })).json()).toEqual({ ok: true, paused: true });
    expect((await state()).whatsapp_opted_out_at).toEqual(stoppedAt);
    await pool!.query('UPDATE users SET whatsapp_opted_out_at = NULL WHERE id = $1', [userId]);
    expect((await save({ displayName: 'Old page', paused: true })).json()).toEqual({ ok: true, paused: true });
    expect((await state()).whatsapp_opted_out_at).not.toBeNull();
  });

  it('an explicit toggle against the current state pauses and resumes', async () => {
    expect((await save({ displayName: 'Me', paused: true, pausedWas: false })).json()).toEqual({ ok: true, paused: true });
    const paused = (await state()).whatsapp_opted_out_at;
    expect(paused).not.toBeNull();
    expect((await save({ displayName: 'Me', paused: false, pausedWas: true })).json()).toEqual({ ok: true, paused: false });
    expect((await state()).whatsapp_opted_out_at).toBeNull();
  });

  it('pausing again keeps the original opt-out time', async () => {
    await pool!.query('UPDATE users SET whatsapp_opted_out_at = $2 WHERE id = $1', [userId, stoppedAt]);
    expect((await save({ displayName: 'Me', paused: true })).statusCode).toBe(200);
    expect((await state()).whatsapp_opted_out_at).toEqual(stoppedAt);
  });

  it('a deleted account is asked to sign in, not told about WhatsApp', async () => {
    expect((await save({ displayName: 'Ghost' }, randomUUID())).statusCode).toBe(401);
  });
});

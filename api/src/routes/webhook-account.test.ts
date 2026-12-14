import Fastify from 'fastify';
import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { createHmac } from 'node:crypto';
const relaySignature = (secret: string, purpose: string, time: string, id: string, body: string) => createHmac('sha256', secret).update(`${purpose}\n${time}\n${id}\n${body}`).digest('hex');
const f = vi.hoisted(() => ({ verifyConnectionRequest: vi.fn(), NumberInUse: class WhatsAppNumberInUseError extends Error {}, sendWelcomeCard: vi.fn(), sendText: vi.fn(), updateLastInbound: vi.fn(), insert: vi.fn(), select: vi.fn(), optOut: vi.fn(), claims: new Set<string>() }));
vi.mock('@sor7ed/core', async () => {
  const { verifyRelay } = await vi.importActual<{ verifyRelay: (...args: unknown[]) => boolean }>('@sor7ed/core/src/relay-auth.js');
  return ({
  db: { insert: f.insert, select: f.select }, users: {}, savedItems: {}, buttonRateLimits: { table: 'receipts' },
  updateLastInbound: f.updateLastInbound, sendText: f.sendText, sendWelcomeCard: f.sendWelcomeCard, setWhatsAppOptOut: f.optOut,
  verifyRelay,
  processWebhookEvent: async (id: string, _payload: unknown, process: () => Promise<void>) => {
    if (f.claims.has(id)) return { duplicate: true };
    await process(); f.claims.add(id); return { duplicate: false };
  },
  verifyConnectionRequest: f.verifyConnectionRequest, WhatsAppNumberInUseError: f.NumberInUse, getRecentSaves: vi.fn(), searchSavedItems: vi.fn(),
  resolveItemFromQuotedMessage: vi.fn(), isLeanMode: () => true, prepareSigninCode: vi.fn(),
});
});
import { webhookRoutes, verifyTokenMatches } from './webhook.js';
const secret = 'fixture-relay-secret';
beforeEach(() => {
  vi.clearAllMocks(); f.claims.clear();
  vi.stubEnv('WHATSAPP_TRANSPORT', 'relay'); vi.stubEnv('WHATSAPP_RELAY_SECRET', secret); vi.stubEnv('VERCEL', '');
  f.insert.mockImplementation(() => ({ values: (row: { keyHash: string }) => ({ onConflictDoNothing: () => ({ returning: async () => {
    if (f.claims.has(row.keyHash)) return [];
    f.claims.add(row.keyHash); return [{ keyHash: row.keyHash }];
  } }) }) }));
});
afterEach(() => vi.unstubAllEnvs());
async function fixture() {
  const app = Fastify(); app.decorateRequest('rawBody', undefined);
  app.addContentTypeParser<Buffer>('application/json', { parseAs: 'buffer' }, (req, body, done) => { req.rawBody = body; done(null, JSON.parse(body.toString())); });
  await webhookRoutes(app);
  const send = (text = 'Hello', signatureValid = true, id = 'fixture_inbound_12345678', mode = 'command') => {
    const body = JSON.stringify({ mode, message: { id: 'wamid.fixture', from: '447000000000', type: 'text', text: { body: text } } });
    const time = String(Date.now());
    return app.inject({ method: 'POST', url: '/webhook/relay', payload: body, headers: {
      'content-type': 'application/json', 'x-sor7ed-id': id, 'x-sor7ed-ts': time,
      'x-sor7ed-signature': signatureValid ? relaySignature(secret, 'inbound', time, id, body) : 'invalid',
    } });
  };
  return { app, send };
}
it('signed greeting replies only with the Button account, once, without creating a customer', async () => {
  const { app, send } = await fixture();
  try {
    expect((await send()).statusCode).toBe(200);
    await vi.waitFor(() => expect(f.sendWelcomeCard).toHaveBeenCalledOnce());
    expect(f.sendWelcomeCard.mock.calls[0]![1]).toContain('https://www.sor7ed.com/account');
    expect(f.sendWelcomeCard.mock.calls[0]![1]).not.toMatch(/planet/i);
    expect(f.sendText).not.toHaveBeenCalled();
    expect(f.select).not.toHaveBeenCalled();
    expect(f.insert).not.toHaveBeenCalled();
    expect((await send()).json().duplicate).toBe(true);
    expect(f.sendWelcomeCard).toHaveBeenCalledOnce();
  } finally { await app.close(); }
});
it('invalid relay signature cannot trigger a greeting or update the session', async () => {
  const { app, send } = await fixture();
  try {
    expect((await send('Hello', false)).statusCode).toBe(401);
    expect(f.sendText).not.toHaveBeenCalled(); expect(f.sendWelcomeCard).not.toHaveBeenCalled(); expect(f.updateLastInbound).not.toHaveBeenCalled();
  } finally { await app.close(); }
});
it('consent session events still update opt-outs without a second acknowledgement', async () => {
  const { app, send } = await fixture();
  try {
    await send('STOP', true, 'fixture_consent_12345678', 'session');
    await vi.waitFor(() => expect(f.optOut).toHaveBeenCalledWith('447000000000', true));
    expect(f.sendText).not.toHaveBeenCalled();
  } finally { await app.close(); }
});

it('sign-out instructions stay text only and do not authenticate or revoke a browser', async () => {
  const { app, send } = await fixture();
  try {
    expect((await send('LOG OUT')).statusCode).toBe(200);
    await vi.waitFor(() => expect(f.sendText).toHaveBeenCalledOnce());
    expect(f.sendWelcomeCard).not.toHaveBeenCalled();
    expect(f.sendText.mock.calls[0]![1]).toContain('choose Sign out');
  } finally { await app.close(); }
});

it('a failed STOP is not acknowledged or consumed; retry persists the opt-out', async () => {
  const { app, send } = await fixture();
  f.optOut.mockRejectedValueOnce(new Error('database unavailable'));
  try {
    expect((await send('STOP', true, 'retry-stop-event-1234', 'session')).statusCode).toBe(503);
    expect(f.claims.size).toBe(0);
    expect((await send('STOP', true, 'retry-stop-event-1234', 'session')).statusCode).toBe(200);
    expect(f.optOut).toHaveBeenCalledTimes(2);
    expect((await send('STOP', true, 'retry-stop-event-1234', 'session')).json().duplicate).toBe(true);
    expect(f.optOut).toHaveBeenCalledTimes(2);
  } finally { await app.close(); }
});
it('direct Meta duplicates reply once; failed STOP retries before acknowledging', async () => {
  const { app } = await fixture();
  vi.stubEnv('META_APP_SECRET', 'fixture-meta');
  const direct = (text: string, id: string) => {
    const body = JSON.stringify({ object: 'whatsapp_business_account', entry: [{ changes: [{ value: { messages: [{ id, from: '447000000000', type: 'text', text: { body: text } }] } }] }] });
    return app.inject({ method:'POST', url:'/webhook/whatsapp', payload:body, headers:{'content-type':'application/json','x-hub-signature-256':'sha256='+createHmac('sha256','fixture-meta').update(body).digest('hex')} });
  };
  try {
    f.optOut.mockRejectedValueOnce(new Error('temporary database failure'));
    expect((await direct('STOP','wamid.stop')).statusCode).toBe(503);
    expect(f.sendText).not.toHaveBeenCalled();
    expect((await direct('STOP','wamid.stop')).statusCode).toBe(200);
    expect((await direct('STOP','wamid.stop')).statusCode).toBe(200);
    expect(f.sendText).toHaveBeenCalledOnce();
    expect((await direct('Hello','wamid.hello')).statusCode).toBe(200);
    expect((await direct('Hello','wamid.hello')).statusCode).toBe(200);
    expect(f.sendWelcomeCard).toHaveBeenCalledOnce();
  } finally { await app.close(); }
});

it('CONNECT for a number owned by another account replies once and is not retried', async () => {
  const { app, send } = await fixture();
  f.verifyConnectionRequest.mockRejectedValue(new f.NumberInUse());
  try {
    const first = await send('CONNECT-ABCDEF0123456789', true, 'connect-conflict-12345678');
    expect(first.statusCode).toBe(200);
    expect(f.verifyConnectionRequest).toHaveBeenCalledWith('ABCDEF0123456789', '447000000000');
    expect(f.sendText).toHaveBeenCalledOnce();
    expect(f.sendText.mock.calls[0]![1]).toContain('already belongs to another SOR7ED account');
    expect(f.sendText.mock.calls[0]![1]).toContain('https://www.sor7ed.com/account');
    expect((await send('CONNECT-ABCDEF0123456789', true, 'connect-conflict-12345678')).json().duplicate).toBe(true);
    expect(f.sendText).toHaveBeenCalledOnce();
  } finally { await app.close(); }
});
it('CONNECT database failures stay unacknowledged for a provider retry', async () => {
  const { app, send } = await fixture();
  f.verifyConnectionRequest.mockRejectedValueOnce(new Error('database unavailable'));
  try {
    expect((await send('CONNECT-ABCDEF0123456789', true, 'connect-failure-12345678')).statusCode).toBe(503);
    expect(f.sendText).not.toHaveBeenCalled();
  } finally { await app.close(); }
});
it('a malformed message is skipped and a failed one never holds back the rest of its batch', async () => {
  const { app } = await fixture();
  vi.stubEnv('META_APP_SECRET', 'fixture-meta');
  const batch = (messages: unknown[]) => {
    const body = JSON.stringify({ object: 'whatsapp_business_account', entry: [{ changes: [{ value: { messages } }] }] });
    return app.inject({ method:'POST', url:'/webhook/whatsapp', payload:body, headers:{'content-type':'application/json','x-hub-signature-256':'sha256='+createHmac('sha256','fixture-meta').update(body).digest('hex')} });
  };
  const text = (id: string, body: string, from = '447000000000') => ({ id, from, type: 'text', text: { body } });
  try {
    expect((await batch([text('wamid.bad', 'Hello', 'not-a-number'), text('wamid.after-bad', 'STOP')])).statusCode).toBe(200);
    expect(f.optOut).toHaveBeenCalledExactlyOnceWith('447000000000', true);

    f.optOut.mockRejectedValueOnce(new Error('temporary database failure'));
    const mixed = [text('wamid.stop-2', 'STOP'), text('wamid.hello-2', 'Hello')];
    expect((await batch(mixed)).statusCode).toBe(503);
    expect(f.sendWelcomeCard).toHaveBeenCalledOnce();
    expect((await batch(mixed)).statusCode).toBe(200);
    expect(f.optOut).toHaveBeenCalledTimes(3);
    expect(f.sendWelcomeCard).toHaveBeenCalledOnce();
  } finally { await app.close(); }
});

it('Meta verification never passes without a configured token', async () => {
  vi.stubEnv('META_WEBHOOK_VERIFY_TOKEN', '');
  delete process.env['META_WEBHOOK_VERIFY_TOKEN'];
  const { app } = await fixture();
  for (const url of [
    '/webhook/whatsapp?hub.mode=subscribe&hub.challenge=planted',
    '/webhook/whatsapp?hub.mode=subscribe&hub.verify_token=&hub.challenge=planted',
  ]) {
    const r = await app.inject({ url });
    expect(r.statusCode).toBe(403);
    expect(r.body).not.toContain('planted');
  }
  vi.stubEnv('META_WEBHOOK_VERIFY_TOKEN', '');
  expect((await app.inject({ url: '/webhook/whatsapp?hub.mode=subscribe&hub.verify_token=&hub.challenge=planted' })).statusCode).toBe(403);
  await app.close();
});
it('Meta verification echoes the challenge only for the configured token', async () => {
  vi.stubEnv('META_WEBHOOK_VERIFY_TOKEN', 'fixture-verify-token');
  const { app } = await fixture();
  const ok = await app.inject({ url: '/webhook/whatsapp?hub.mode=subscribe&hub.verify_token=fixture-verify-token&hub.challenge=1158201444' });
  expect(ok.statusCode).toBe(200);
  expect(ok.body).toBe('1158201444');
  expect(ok.headers['content-type']).toMatch(/^text\/plain/);
  for (const url of [
    '/webhook/whatsapp?hub.mode=subscribe&hub.verify_token=wrong&hub.challenge=1',
    '/webhook/whatsapp?hub.mode=subscribe&hub.verify_token=fixture-verify-token',
    '/webhook/whatsapp?hub.mode=unsubscribe&hub.verify_token=fixture-verify-token&hub.challenge=1',
    '/webhook/whatsapp?hub.mode=subscribe&hub.verify_token=fixture-verify-token&hub.verify_token=x&hub.challenge=1',
  ]) expect((await app.inject({ url })).statusCode, url).toBe(403);
  await app.close();
});
it('verifyTokenMatches', () => {
  expect(verifyTokenMatches(undefined, undefined)).toBe(false);
  expect(verifyTokenMatches('', '')).toBe(false);
  expect(verifyTokenMatches('a', undefined)).toBe(false);
  expect(verifyTokenMatches(['a'], 'a')).toBe(false);
  expect(verifyTokenMatches('ab', 'a')).toBe(false);
  expect(verifyTokenMatches('a', 'a')).toBe(true);
});

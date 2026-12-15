import { createHash } from 'node:crypto';
import { eq, lt, sql, and, isNotNull } from 'drizzle-orm';
import { db } from './client.js';
import { webhookInbox } from './schema.js';
import { WhatsAppSendError } from './whatsapp/client.js';
import { withInboundReplyIdentity } from './whatsapp/inbound-context.js';

function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, child]) => [key, canonical(child)]));
  return value;
}

export class WebhookBusyError extends Error {}
export class WebhookConflictError extends Error {}

// Each event in flight holds one pooled connection for its row lock and its
// handler needs at most one more at a time (client.ts sets max: 10). Without
// a bound, enough simultaneous events take every connection for their locks
// and then wait forever for one for their handlers. Four events use at most
// eight connections, leaving the rest of the API room. Keep this below half
// the pool size if the pool changes. A wait that runs out returns busy, which
// the routes answer with 503 so the provider retries; nothing is consumed.
const MAX_EVENTS_IN_FLIGHT = 4;
const SLOT_WAIT_MS = 2_000;
let eventsInFlight = 0;
const slotWaiters: Array<() => void> = [];

function releaseSlot() {
  eventsInFlight--;
  slotWaiters.shift()?.();
}

function acquireSlot(): Promise<boolean> {
  if (eventsInFlight < MAX_EVENTS_IN_FLIGHT) {
    eventsInFlight++;
    return Promise.resolve(true);
  }
  return new Promise(resolve => {
    const waiter = () => { clearTimeout(timer); eventsInFlight++; resolve(true); };
    const timer = setTimeout(() => {
      const index = slotWaiters.indexOf(waiter);
      if (index >= 0) slotWaiters.splice(index, 1);
      resolve(false);
    }, SLOT_WAIT_MS);
    slotWaiters.push(waiter);
  });
}

/** Acknowledge only after processing and its receipt commit. PostgreSQL's row
 * lock serializes duplicate deliveries across instances; no in-memory claims,
 * expiring leases or early HTTP acknowledgement can consume a failed event.
 * The in-process slot below only bounds connection use; it decides nothing. */
export async function processWebhookEvent(providerId: string, payload: unknown, process: () => Promise<void>): Promise<{ duplicate: boolean }> {
  if (!await acquireSlot()) throw new WebhookBusyError('Too many webhook events in flight');
  try {
    return await processWithSlot(providerId, payload, process);
  } finally {
    releaseSlot();
  }
}

async function processWithSlot(providerId: string, payload: unknown, process: () => Promise<void>): Promise<{ duplicate: boolean }> {
  const eventKey = createHash('sha256').update(`whatsapp:${providerId}`).digest('hex');
  const payloadHash = createHash('sha256').update(JSON.stringify(canonical(payload))).digest('hex');
  // Probe without a lock first. Duplicates must not occupy pool connections
  // waiting on INSERT conflict checks while the active handler needs the pool.
  const [known] = await db.select({ key: webhookInbox.eventKey }).from(webhookInbox).where(eq(webhookInbox.eventKey, eventKey)).limit(1);
  if (!known) await db.insert(webhookInbox).values({ eventKey, payloadHash, payload }).onConflictDoNothing();
  try {
    const result = await db.transaction(async tx => {
      const [event] = await tx.select().from(webhookInbox).where(eq(webhookInbox.eventKey, eventKey)).for('update', { noWait: true });
      if (!event || event.payloadHash !== payloadHash) throw new WebhookConflictError('Webhook identity mismatch');
      if (event.status === 'processed' || event.status === 'reply_unconfirmed') return { duplicate: true };
      await tx.update(webhookInbox).set({ attempts: sql`${webhookInbox.attempts} + 1`, lastAttemptAt: new Date() }).where(eq(webhookInbox.eventKey, eventKey));
      try {
        await withInboundReplyIdentity(providerId, process);
      } catch (error) {
        if (error instanceof WhatsAppSendError && error.outcome === 'unknown') {
          // Primary command/consent writes have completed before the reply.
          // Never automatically repeat a send that Meta may have accepted.
          await tx.update(webhookInbox).set({ status: 'reply_unconfirmed', processedAt: new Date(), payload: null }).where(eq(webhookInbox.eventKey, eventKey));
          return { duplicate: false, replyUnconfirmed: true };
        }
        // Commit the failed attempt rather than rolling away its retry record.
        // Keep content out of logs and retain pending payload for investigation.
        await tx.update(webhookInbox).set({ status: 'failed' }).where(eq(webhookInbox.eventKey, eventKey));
        return { failed: true };
      }
      // Completed receipts retain only hashes/timing; no phone, text or tokens.
      await tx.update(webhookInbox).set({ status: 'processed', processedAt: new Date(), payload: null }).where(eq(webhookInbox.eventKey, eventKey));
      return { duplicate: false };
    });
    if ('failed' in result) throw new Error('Webhook processing failed');
    return result;
  } catch (error) {
    // A concurrent delivery must retry, never acknowledge unfinished work.
    const code = (error as { code?: string; cause?: { code?: string } }).code ?? (error as { cause?: { code?: string } }).cause?.code;
    if (code === '55P03') throw new WebhookBusyError('Webhook is being processed');
    throw error;
  }
}

/** Keep deduplication beyond Meta's retry window, but minimise retained text.
 * Runs under the existing authenticated daily retention job. */
export async function pruneWebhookInbox() {
  await db.update(webhookInbox).set({ payload: null }).where(and(lt(webhookInbox.createdAt, new Date(Date.now() - 24 * 60 * 60_000)), isNotNull(webhookInbox.payload)));
  await db.delete(webhookInbox).where(lt(webhookInbox.createdAt, new Date(Date.now() - 8 * 24 * 60 * 60_000)));
}

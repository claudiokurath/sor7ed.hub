import { AsyncLocalStorage } from 'node:async_hooks';
import { createHash, randomUUID } from 'node:crypto';

const replies = new AsyncLocalStorage<{ eventId: string; sequence: number }>();
export function withInboundReplyIdentity<T>(eventId: string, process: () => Promise<T>): Promise<T> {
  return replies.run({ eventId, sequence: 0 }, process);
}
/** The existing relay's outbound receipt suppresses an uncertain send when
 * provider retries restart the same command. Normal outbound actions retain
 * their independent random identities. No message text appears in the ID. */
export function outboundRelayId(encodedBody: string): string {
  const current = replies.getStore();
  if (!current) return randomUUID();
  return createHash('sha256').update(JSON.stringify([current.eventId, current.sequence++, encodedBody])).digest('hex');
}

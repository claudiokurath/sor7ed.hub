import { expect, it } from 'vitest';
import { withInboundReplyIdentity, outboundRelayId } from './inbound-context.js';
it('reuses relay reply identities on inbound retries without merging distinct replies or commands', async () => {
  const attempt = (id: string) => withInboundReplyIdentity(id, async () => [outboundRelayId('same body'), outboundRelayId('same body')]);
  const first = await attempt('event-1');
  expect(await attempt('event-1')).toEqual(first);
  expect(first[0]).not.toBe(first[1]);
  expect(await attempt('event-2')).not.toEqual(first);
  expect(outboundRelayId('same body')).not.toBe(outboundRelayId('same body'));
});

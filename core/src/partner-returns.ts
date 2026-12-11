import { randomBytes } from 'node:crypto';
import { and, eq, gte, gt, isNull, sql, lt } from 'drizzle-orm';
import { db } from './client.js';
import { partners, savedItems, partnerReturnReferences as refs } from './schema.js';
import { isUrlAllowedForPartner } from './domain-check.js';

export const RETURN_PARAMETER = '__s7r';
const WINDOW_MS = 7 * 24 * 60 * 60_000;
const RETENTION_MS = 30 * 24 * 60 * 60_000;

/** Optional measurement must fail open to the original direct destination. */
export async function partnerReturnUrl(shortId: string, rawUrl: string, partnerId?: string | null): Promise<string> {
  if (!partnerId) return rawUrl;
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== 'https:' || url.searchParams.has(RETURN_PARAMETER)) return rawUrl;
    const [partner] = await db.select({ enabled: partners.returnTrackingEnabled, domains: partners.allowedDomains }).from(partners).where(eq(partners.id, partnerId));
    if (!partner?.enabled || !isUrlAllowedForPartner(url.href, partner.domains)) return rawUrl;
    const [item] = await db.select({ id: savedItems.id }).from(savedItems).where(and(eq(savedItems.shortId, shortId), eq(savedItems.partnerId, partnerId), eq(savedItems.url, rawUrl)));
    if (!item) return rawUrl;
    const token = randomBytes(24).toString('hex');
    url.search = url.search + (url.search ? "&" : "?") + RETURN_PARAMETER + "=" + token;
    if (url.href.length > 2000) return rawUrl;
    await db.insert(refs).values({ token, savedItemId: item.id, partnerId, expiresAt: new Date(Date.now() + WINDOW_MS) }).onConflictDoNothing();
    const [reference] = await db.select({ token: refs.token, expires: refs.expiresAt }).from(refs).where(eq(refs.savedItemId, item.id));
    if (!reference || reference.expires.getTime() <= Date.now()) return rawUrl;
    const destination = new URL(rawUrl);
    destination.search = destination.search + (destination.search ? "&" : "?") + RETURN_PARAMETER + "=" + reference.token;
    return destination.href;
  } catch { return rawUrl; }
}

/** Origin and destination checks bind this opaque reference to its publisher.
 * Browser interaction checks are a measurement filter, not an anti-fraud proof. */
export async function reportPartnerReturn(token: string, apiKey: string, origin: string, pageUrl: string): Promise<boolean> {
  const page = new URL(pageUrl);
  if (page.origin !== origin || page.protocol !== 'https:' || page.username || page.password || page.search || page.hash) return false;
  const [reference] = await db.select({ token: refs.token, destination: savedItems.url, domains: partners.allowedDomains }).from(refs)
    .innerJoin(partners, eq(partners.id, refs.partnerId)).innerJoin(savedItems, eq(savedItems.id, refs.savedItemId))
    .where(and(eq(refs.token, token), eq(partners.apiKey, apiKey), eq(partners.returnTrackingEnabled, true), gt(refs.expiresAt, new Date())));
  if (!reference || !isUrlAllowedForPartner(page.href, reference.domains)) return false;
  const destination = new URL(reference.destination);
  const host = (url: URL) => url.hostname.toLowerCase().replace(/^www\./, '');
  const path = (url: URL) => url.pathname.replace(/\/$/, '') || '/';
  if (host(page) !== host(destination) || page.port !== destination.port || path(page) !== path(destination)) return false;
  // A reference counts at most once, including concurrent reports and replays.
  await db.update(refs).set({ returnedAt: new Date() }).where(and(eq(refs.token, token), isNull(refs.returnedAt), gt(refs.expiresAt, new Date())));
  return true;
}

export async function partnerReturnMetrics(partnerId: string) {
  const [row] = await db.select({ instrumentedItems: sql<number>`count(*)::int`, observedReturns: sql<number>`count(${refs.returnedAt})::int` })
    .from(refs).where(and(eq(refs.partnerId, partnerId), gte(refs.issuedAt, new Date(Date.now() - RETENTION_MS))));
  return { instrumentedItems: row?.instrumentedItems ?? 0, observedReturns: row?.observedReturns ?? 0, windowDays: 7, retentionDays: 30 };
}
export async function prunePartnerReturns() {
  await db.delete(refs).where(lt(refs.issuedAt, new Date(Date.now() - RETENTION_MS)));
}

// Keeping these here, rather than inline in route handlers, means the
// compliance-critical session-window check lives in exactly one place —
// this is what the WhatsApp service calls before every outbound send.
import { partnerReturnMetrics } from "./partner-returns.js";
import { db } from "./client.js";
import { isLeanMode } from "./mode.js";
import {
  users,
  savedItems,
  whatsappConnectionRequests,
  partners,
  partnerMembers,
  savedItemClicks,
  partnerInvites,
} from "./schema.js";
import { eq, desc, and, gte, sql, count, countDistinct } from "drizzle-orm";
import { generateEmbedding } from "./ai.js";
import crypto from "node:crypto";

export async function isWhatsAppSessionOpen(userId: string): Promise<boolean> {
  const [row] = await db
    .select({ lastInbound: users.lastInboundMessageAt })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!row?.lastInbound) return false;
  const windowMs = 23 * 60 * 60 * 1000; // 23h buffer against clock skew
  return Date.now() - row.lastInbound.getTime() < windowMs;
}

export async function updateLastInbound(whatsappNumber: string): Promise<void> {
  await db
    .update(users)
    .set({ lastInboundMessageAt: new Date() })
    .where(eq(users.whatsappNumber, whatsappNumber));
}

// Single point of truth for opt-out state, mirroring isWhatsAppSessionOpen
// above — every outbound send must check this before dispatching (see
// whatsapp/service.ts). Meta's WhatsApp Business Platform policy requires
// honoring STOP/UNSUBSCRIBE; skipping this check risks the WABA itself
// being flagged, which is a total-outage risk for every partner at once.
export async function isWhatsAppOptedOut(userId: string): Promise<boolean> {
  const [row] = await db
    .select({ optedOutAt: users.whatsappOptedOutAt })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return row?.optedOutAt != null;
}

export async function setWhatsAppOptOut(whatsappNumber: string, optedOut: boolean): Promise<void> {
  await db
    .update(users)
    .set({ whatsappOptedOutAt: optedOut ? new Date() : null })
    .where(eq(users.whatsappNumber, whatsappNumber));
}

// Called right after sendSaveCard returns, so a later quote-reply to this
// exact WhatsApp message (see resolveItemFromQuotedMessage below) can be
// traced back to the item it concerns. Best-effort: a null messageId
// (opt-out, or Meta's response didn't include one) is written as-is —
// REMIND's fallback to "most recently saved" already covers that case.
export async function setSavedItemMessageId(itemId: string, messageId: string | null): Promise<void> {
  await db.update(savedItems).set({ whatsappMessageId: messageId }).where(eq(savedItems.id, itemId));
}

// Resolves a WhatsApp quote-reply's context.id (the message id being
// replied to) back to the specific saved item it was sent for — the
// mechanism that lets REMIND target "the item I'm actually swiping-reply
// to" instead of guessing at "whichever was saved most recently." Scoped
// to userId as well as the message id so one user can never accidentally
// (or maliciously, given message ids are not secret) resolve into another
// user's saved item.
export async function resolveItemFromQuotedMessage(
  userId: string,
  quotedMessageId: string
): Promise<{ id: string; title: string } | null> {
  const [row] = await db
    .select({ id: savedItems.id, title: savedItems.title })
    .from(savedItems)
    .where(and(eq(savedItems.userId, userId), eq(savedItems.whatsappMessageId, quotedMessageId)))
    .limit(1);
  return row ?? null;
}

// Records a genuine return visit: a person opening a saved item's short
// link (via WhatsApp, days after the original save) and being redirected
// back to the partner's page. Called only by the signed, explicit Continue
// POST action. Passive previews and crawler GETs never count. partnerId is
// denormalized onto the click row at write time so analytics never needs
// to join back through saved_items.
export async function recordSavedItemClick(savedItemId: string, partnerId: string | null): Promise<void> {
  await db.transaction(async tx => {
    await tx.update(savedItems).set({
      openedAt: sql`coalesce(${savedItems.openedAt}, now())`,
      reopenDelayMs: sql`coalesce(${savedItems.reopenDelayMs}, greatest(0, floor(extract(epoch from (now() - ${savedItems.createdAt})) * 1000))::bigint)`,
      reopenedWithin7d: sql`coalesce(${savedItems.reopenedWithin7d}, now() >= ${savedItems.createdAt} and now() <= ${savedItems.createdAt} + interval '7 days')`,
    }).where(eq(savedItems.id, savedItemId));
    await tx.insert(savedItemClicks).values({ savedItemId, partnerId });
  });
}

export async function getRecentSaves(userId: string, limit = 5) {
  return db
    .select({
      id: savedItems.id,
      shortId: savedItems.shortId,
      title: savedItems.title,
      url: savedItems.url,
      aiSummary: savedItems.aiSummary,
      createdAt: savedItems.createdAt,
    })
    .from(savedItems)
    .where(eq(savedItems.userId, userId))
    .orderBy(desc(savedItems.createdAt))
    .limit(limit);
}

export interface ClaimedReminder extends Record<string, unknown> {
  id: string;
  shortId: string;
  title: string;
  url: string;
  userId: string;
  userPhone: string | null;
  userWhatsappVerified: boolean;
  reminderAt: Date;
}

/** Claims due reminders, oldest first, by marking them sent BEFORE any send.
 * A reminder Meta may have accepted is therefore never sent twice, and one
 * that keeps failing cannot hold its place at the head of the queue. SKIP
 * LOCKED lets overlapping workers take different reminders. */
export async function claimDueReminders(limit = 50): Promise<ClaimedReminder[]> {
  const result = await db.execute<ClaimedReminder>(sql`
    UPDATE saved_items s SET reminder_sent = true
    FROM users u
    WHERE u.id = s.user_id AND s.id IN (
      SELECT id FROM saved_items
      WHERE reminder_sent = false AND reminder_at IS NOT NULL AND reminder_at < now()
      ORDER BY reminder_at, id
      LIMIT ${limit}
      FOR UPDATE SKIP LOCKED
    )
    RETURNING s.id, s.short_id AS "shortId", s.title, s.url, s.user_id AS "userId",
      u.whatsapp_number AS "userPhone", u.whatsapp_verified AS "userWhatsappVerified",
      s.reminder_at AS "reminderAt"`);
  return result.rows.map(row => ({ ...row, reminderAt: new Date(row.reminderAt) }));
}

/** Retry window for a reminder whose send never started (for example a
 * database error before sending). Older reminders are given up. */
export const REMINDER_RETRY_WINDOW_MS = 24 * 60 * 60 * 1000;

/** Returns a claim only when nothing can have been sent, and only for the
 * same due time: a REMIND that rescheduled it meanwhile is left alone. */
export async function releaseReminderClaim(id: string, reminderAt: Date): Promise<boolean> {
  if (Date.now() - reminderAt.getTime() > REMINDER_RETRY_WINDOW_MS) return false;
  const rows = await db.update(savedItems).set({ reminderSent: false })
    // JavaScript dates keep milliseconds; PostgreSQL keeps microseconds.
    // Matching within the claimed millisecond still refuses a REMIND that
    // moved the time, which must not be overwritten.
    .where(and(
      eq(savedItems.id, id),
      gte(savedItems.reminderAt, reminderAt),
      sql`${savedItems.reminderAt} < ${new Date(reminderAt.getTime() + 1)}`,
      eq(savedItems.reminderSent, true),
    ))
    .returning({ id: savedItems.id });
  return rows.length > 0;
}

// Reuse the current link instead of minting a new token on every request.
// Issuance, explicit refresh and verification all lock the user first, so
// they cannot race to create several live links or deadlock on opposite
// user/token lock ordering. No process-local mutex is needed across APIs.
export async function createOrReuseConnectionRequest(
  userId: string,
  refresh = false
): Promise<{ token: string; expiresAt: Date }> {
  return db.transaction(async (tx) => {
    const [user] = await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for("update");
    if (!user) throw new Error("Account is no longer available");

    const [pending] = refresh ? [] : await tx
      .select({ id: whatsappConnectionRequests.id, token: whatsappConnectionRequests.token, expiresAt: whatsappConnectionRequests.expiresAt })
      .from(whatsappConnectionRequests)
      .where(and(
        eq(whatsappConnectionRequests.userId, userId),
        eq(whatsappConnectionRequests.status, "pending"),
        sql`${whatsappConnectionRequests.expiresAt} > clock_timestamp()`
      ))
      .orderBy(desc(whatsappConnectionRequests.createdAt), desc(whatsappConnectionRequests.id))
      .limit(1);

    // Clear legacy duplicate/expired requests too. Only the link returned
    // by this transaction remains usable; refresh invalidates every old one.
    await tx.update(whatsappConnectionRequests).set({ status: "expired" }).where(and(
      eq(whatsappConnectionRequests.userId, userId),
      eq(whatsappConnectionRequests.status, "pending"),
      pending ? sql`${whatsappConnectionRequests.id} <> ${pending.id}` : sql`TRUE`
    ));

    if (pending) return { token: pending.token, expiresAt: pending.expiresAt };

    const [created] = await tx.insert(whatsappConnectionRequests).values({
      userId,
      token: crypto.randomBytes(8).toString("hex").toUpperCase(),
      status: "pending",
      expiresAt: sql`clock_timestamp() + INTERVAL '15 minutes'`,
    }).returning({ token: whatsappConnectionRequests.token, expiresAt: whatsappConnectionRequests.expiresAt });
    if (!created) throw new Error("Connection link could not be created");
    return created;
  });
}

/** The number already belongs to a different account. Nothing was changed:
 * accounts are never merged and the number is never moved automatically. */
export class WhatsAppNumberInUseError extends Error {
  constructor() {
    super("This WhatsApp number is already linked to another account");
    this.name = "WhatsAppNumberInUseError";
  }
}

function isWhatsAppNumberUniqueViolation(error: unknown): boolean {
  for (let e = error as { code?: string; constraint?: string; cause?: unknown } | undefined, depth = 0; e && depth < 3; e = e.cause as typeof e, depth++) {
    if (e.code === "23505" && /whatsapp_number|wa_number/.test(e.constraint ?? "")) return true;
  }
  return false;
}

// Claim exactly one pending, unexpired token AND link its user's number in
// one transaction. A repeated/concurrent webhook returns null rather than
// overwriting the number. A number owned by another account throws
// WhatsAppNumberInUseError and rolls back the token claim, so the webhook
// can reply instead of failing and being retried by the provider forever.
export async function verifyConnectionRequest(token: string, phoneNumber: string): Promise<string | null> {
  try {
    return await claimConnectionRequest(token, phoneNumber);
  } catch (error) {
    // A concurrent sign-in can claim the number after the check below.
    if (isWhatsAppNumberUniqueViolation(error)) throw new WhatsAppNumberInUseError();
    throw error;
  }
}

async function claimConnectionRequest(token: string, phoneNumber: string): Promise<string | null> {
  return db.transaction(async (tx) => {
    // This read only establishes lock order. The conditional UPDATE below
    // decides whether the token is still live after any competing refresh.
    const [owner] = await tx.select({ userId: whatsappConnectionRequests.userId })
      .from(whatsappConnectionRequests)
      .where(eq(whatsappConnectionRequests.token, token))
      .limit(1);
    if (!owner) return null;

    const [user] = await tx.select({ id: users.id }).from(users)
      .where(eq(users.id, owner.userId)).for("update");
    if (!user) return null;

    const [request] = await tx
      .update(whatsappConnectionRequests)
      .set({ status: "verified", verifiedAt: sql`clock_timestamp()` })
      .where(
        and(
          eq(whatsappConnectionRequests.token, token),
          eq(whatsappConnectionRequests.status, "pending"),
          sql`${whatsappConnectionRequests.expiresAt} > clock_timestamp()`
        )
      )
      .returning({ userId: whatsappConnectionRequests.userId });

    if (!request) return null;

    const [holder] = await tx.select({ id: users.id }).from(users)
      .where(and(eq(users.whatsappNumber, phoneNumber), sql`${users.id} <> ${request.userId}`))
      .limit(1);
    if (holder) throw new WhatsAppNumberInUseError();

    await tx
      .update(users)
      .set({ whatsappNumber: phoneNumber, whatsappVerified: true, lastInboundMessageAt: new Date() })
      .where(eq(users.id, request.userId));

    // Old clients could create several pending links for the same user.
    // Completing one connection invalidates every other link atomically,
    // even if the new issuance flow has never cleaned them up.
    await tx.update(whatsappConnectionRequests).set({ status: "expired" }).where(and(
      eq(whatsappConnectionRequests.userId, request.userId),
      eq(whatsappConnectionRequests.status, "pending")
    ));

    return request.userId;
  });
}

/** Membership creation and invitations lock the same user row. The unique
 * user index is a second line of defence for every database writer. */
export async function createPartnerForUser(userId: string, name: string, brandName?: string) {
  return db.transaction(async tx => {
    const [user] = await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for('update');
    if (!user) throw new Error('Account not found');
    const [membership] = await tx.select({ id: partnerMembers.id }).from(partnerMembers).where(eq(partnerMembers.userId, userId)).limit(1);
    if (membership) return null;
    const [partner] = await tx.insert(partners).values({ name, brandName: brandName ?? null, allowedDomains: [] }).returning();
    if (!partner) throw new Error('Partner creation failed');
    await tx.insert(partnerMembers).values({ userId, partnerId: partner.id, role: 'admin' });
    return partner;
  });
}

export async function getPartnerForUser(userId: string) {
  const [row] = await db
    .select({
      id: partners.id,
      name: partners.name,
      brandName: partners.brandName,
      brandColor: partners.brandColor,
      buttonLabel: partners.buttonLabel,
      returnTrackingEnabled: partners.returnTrackingEnabled,
      apiKey: partners.apiKey,
      plan: partners.plan,
      monthlySaveLimit: partners.monthlySaveLimit,
      savesThisMonth: isLeanMode() ? sql<number>`CASE WHEN ${partners.quotaPeriodStart} < date_trunc('month', now()) THEN 0 ELSE ${partners.savesThisMonth} END`.mapWith(Number) : partners.savesThisMonth,
      allowedDomains: partners.allowedDomains,
    })
    .from(partnerMembers)
    .innerJoin(partners, eq(partnerMembers.partnerId, partners.id))
    .where(eq(partnerMembers.userId, userId))
    .limit(1);
  return row ?? null;
}

// Everyone who can currently log into this partner's dashboard, plus who
// invited whom and when — the roster shown on the dashboard's team panel.
export async function listPartnerMembers(partnerId: string) {
  return db
    .select({
      id: partnerMembers.id,
      userId: partnerMembers.userId,
      email: users.email,
      role: partnerMembers.role,
      createdAt: partnerMembers.createdAt,
    })
    .from(partnerMembers)
    .innerJoin(users, eq(partnerMembers.userId, users.id))
    .where(eq(partnerMembers.partnerId, partnerId))
    .orderBy(partnerMembers.createdAt);
}

// Only pending, non-expired invites — accepted/revoked/expired ones are
// noise on the "who's outstanding" list the dashboard shows alongside
// the member roster.
export async function listPendingInvites(partnerId: string) {
  return db
    .select({ id: partnerInvites.id, email: partnerInvites.email, createdAt: partnerInvites.createdAt })
    .from(partnerInvites)
    .where(
      and(eq(partnerInvites.partnerId, partnerId), eq(partnerInvites.status, "pending"), sql`expires_at > NOW()`)
    )
    .orderBy(desc(partnerInvites.createdAt));
}

export async function createPartnerInvite(
  partnerId: string,
  email: string,
  invitedByUserId: string,
  token: string
): Promise<void> {
  await db.insert(partnerInvites).values({ partnerId, email, invitedByUserId, token });
}

export async function revokePartnerInvite(partnerId: string, inviteId: string): Promise<void> {
  await db
    .update(partnerInvites)
    .set({ status: "revoked" })
    .where(and(eq(partnerInvites.id, inviteId), eq(partnerInvites.partnerId, partnerId)));
}

// Accepts an invite for the currently-signed-in user. Transactional for
// the same reason as verifyConnectionRequest above: marking the invite
// used and creating the membership must succeed or fail together, so a
// duplicate webhook-style retry can never leave a used-but-memberless
// invite, or a membership with no corresponding consumed invite.
// onConflictDoNothing on the membership insert covers the case where the
// invited user is, unusually, already a member (e.g. they left and were
// re-invited then double-clicked) — acceptance should still succeed
// rather than throwing on the unique index.
export async function acceptPartnerInvite(
  token: string,
  userId: string
): Promise<{ partnerId: string; partnerName: string } | { error: "not_found" | "expired" | "identity_mismatch" | "other_partner" }> {
  return db.transaction(async (tx) => {
    const [invite] = await tx
      .select({
        id: partnerInvites.id,
        partnerId: partnerInvites.partnerId,
        status: partnerInvites.status,
        expiresAt: partnerInvites.expiresAt,
        email: partnerInvites.email,
      })
      .from(partnerInvites)
      .where(eq(partnerInvites.token, token))
      .limit(1)
      .for("update");

    if (!invite) return { error: "not_found" };
    if (invite.status !== "pending" || invite.expiresAt.getTime() <= Date.now()) return { error: "expired" };

    // Only Google-verified identities can accept an email invitation. A
    // forwarded link must not grant another signed-in user access.
    const [user] = await tx.select({ email: users.email, googleId: users.googleId })
      .from(users).where(eq(users.id, userId)).limit(1).for("update");
    if (!user?.googleId || user.email?.trim().toLowerCase() !== invite.email.trim().toLowerCase()) {
      return { error: "identity_mismatch" };
    }
    // Serialize membership changes for this partner with removals below.
    await tx.select({ id: partners.id }).from(partners).where(eq(partners.id, invite.partnerId)).for("update");
    const [membership] = await tx.select({ partnerId: partnerMembers.partnerId })
      .from(partnerMembers).where(eq(partnerMembers.userId, userId)).limit(1);
    if (membership && membership.partnerId !== invite.partnerId) return { error: "other_partner" };

    await tx
      .update(partnerInvites)
      .set({ status: "accepted", acceptedAt: new Date() })
      .where(eq(partnerInvites.id, invite.id));

    await tx
      .insert(partnerMembers)
      .values({ userId, partnerId: invite.partnerId, role: "admin" })
      .onConflictDoNothing();

    const [partner] = await tx
      .select({ name: partners.name })
      .from(partners)
      .where(eq(partners.id, invite.partnerId))
      .limit(1);

    return { partnerId: invite.partnerId, partnerName: partner?.name ?? "this account" };
  });
}

export async function removePartnerMember(
  partnerId: string, memberId: string, actorUserId: string
): Promise<{ error: "forbidden" | "last_admin" } | { removed: true }> {
  return db.transaction(async tx => {
    // One stable row lock serializes all removals even when each caller
    // deletes a different member. Recheck the caller after acquiring it.
    await tx.select({ id: partners.id }).from(partners).where(eq(partners.id, partnerId)).for("update");
    const members = await tx.select().from(partnerMembers).where(eq(partnerMembers.partnerId, partnerId));
    if (!members.some(member => member.userId === actorUserId && member.role === "admin")) return { error: "forbidden" };
    const target = members.find(member => member.id === memberId);
    if (target?.role === "admin" && members.filter(member => member.role === "admin").length <= 1) return { error: "last_admin" };
    await tx.delete(partnerMembers).where(and(eq(partnerMembers.id, memberId), eq(partnerMembers.partnerId, partnerId)));
    return { removed: true };
  });
}

// count()/countDistinct() apply .mapWith(Number) internally, converting
// Postgres's bigint COUNT(*) result (returned as a string by the pg driver
// to avoid silent precision loss) into a real JS number. A raw
// sql<number>`count(*)` cast would only lie to the type system — the
// runtime value would still be a string.
export async function getPartnerAnalytics(partnerId: string) {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [totals] = await db
    .select({
      totalSaves: count(savedItems.id),
      uniqueSavers: countDistinct(savedItems.userId),
    })
    .from(savedItems)
    .where(eq(savedItems.partnerId, partnerId));

  const [todayRow] = await db
    .select({ savesToday: count(savedItems.id) })
    .from(savedItems)
    .where(and(eq(savedItems.partnerId, partnerId), gte(savedItems.createdAt, todayStart)));

  // Historical explicit confirmations only. New opt-in card interactions
  // are measured separately and neither is divided by all saves.
  const [clickTotals] = await db
    .select({
      totalClicks: count(savedItemClicks.id),
      itemsClicked: countDistinct(savedItemClicks.savedItemId),
    })
    .from(savedItemClicks)
    .where(eq(savedItemClicks.partnerId, partnerId));

  // Grouping by url and title (rather than a separate page-metadata table)
  // is fine at this stage — if a partner's page title changes later, older
  // saves will show the old title, which is an acceptable MVP trade-off.
  const topPages = await db
    .select({ url: savedItems.url, title: savedItems.title, saves: count(savedItems.id) })
    .from(savedItems)
    .where(eq(savedItems.partnerId, partnerId))
    .groupBy(savedItems.url, savedItems.title)
    .orderBy(desc(count(savedItems.id)))
    .limit(10);

  const totalSaves = totals?.totalSaves ?? 0;
  const itemsClicked = clickTotals?.itemsClicked ?? 0;

  return {
    totalSaves,
    uniqueSavers: totals?.uniqueSavers ?? 0,
    savesToday: todayRow?.savesToday ?? 0,
    topPages,
    optInReturns: await partnerReturnMetrics(partnerId),
    // Direct destination links without opt-in are not observable here. Historical tracked
    // confirmations have no reliable eligible-save denominator.
    returnVisits: {
      itemsClicked,
      totalClicks: clickTotals?.totalClicks ?? 0,
      conversionRate: null,
      measurementScope: "tracked-link-confirmations" as const,
    },
  };
}

interface SearchResultRow extends Record<string, unknown> {
  id: string;
  shortId: string;
  title: string;
  url: string;
  aiSummary: string | null;
  createdAt: Date;
}

// Passing a JS array directly into a raw sql template without formatting
// produces Postgres's own array syntax ({0.1,0.2}), which pgvector does
// NOT accept — it expects bracketed syntax ([0.1,0.2]). JSON.stringify
// naturally produces the bracketed form; the explicit ::vector cast
// removes any ambiguity about the parameter's type. This is different
// from enrichSavedItem's write path above, which uses Drizzle's typed
// query builder and handles serialization automatically — raw SQL
// templates carry no such automatic handling.
export async function searchSavedItems(userId: string, query: string, limit = 5): Promise<SearchResultRow[]> {
  const embedding = await generateEmbedding(query);

  if (embedding) {
    const result = await db.execute<SearchResultRow>(sql`
      SELECT
        id, short_id AS "shortId", title, url, ai_summary AS "aiSummary", created_at AS "createdAt",
        (1 - (embedding <=> ${JSON.stringify(embedding)}::vector)) * 0.7 +
        COALESCE(ts_rank(
          setweight(to_tsvector('english', COALESCE(title, '')), 'A') ||
          setweight(to_tsvector('english', COALESCE(description, '')), 'B') ||
          setweight(to_tsvector('english', COALESCE(ai_summary, '')), 'B'),
          plainto_tsquery('english', ${query})
        ), 0) * 0.3 AS score
      FROM saved_items
      WHERE user_id = ${userId} AND embedding IS NOT NULL
      ORDER BY score DESC
      LIMIT ${limit}
    `);
    // node-postgres returns { rows: [...] }, not an array to destructure
    // directly off the result — same shape already proven correct back in
    // Phase 4's atomic partner-save-limit query.
    if (result.rows.length > 0) return result.rows;
  }

  // Fallback: pre-Phase-8 items with no embedding yet, or a transient
  // OpenAI failure. Full-text only, so LIBRARY <term> degrades gracefully
  // rather than breaking outright.
  const fallback = await db.execute<SearchResultRow>(sql`
    SELECT id, short_id AS "shortId", title, url, ai_summary AS "aiSummary", created_at AS "createdAt"
    FROM saved_items
    WHERE user_id = ${userId}
      AND to_tsvector('english', COALESCE(title,'') || ' ' || COALESCE(description,'') || ' ' || COALESCE(ai_summary,''))
          @@ plainto_tsquery('english', ${query})
    ORDER BY created_at DESC
    LIMIT ${limit}
  `);
  return fallback.rows;
}

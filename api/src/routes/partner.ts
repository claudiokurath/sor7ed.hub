import type { FastifyInstance } from "fastify";
import crypto from "node:crypto";
import { sql } from "drizzle-orm";
import { eq } from "drizzle-orm";
import {
  db,
  partnerDomainChallenge,
  verifyPartnerDomain,
  partners,
  partnerMembers,
  getPartnerForUser,
  createPartnerForUser,
  getPartnerAnalytics,
  listPartnerMembers,
  listPendingInvites,
  createPartnerInvite,
  revokePartnerInvite,
  acceptPartnerInvite,
  removePartnerMember,
} from "@sor7ed/core";
import { createPartnerBodySchema, updateAllowedDomainsBodySchema, createInviteBodySchema } from "../schemas/partner.js";
import { parseBody } from "../schemas/validate.js";

interface RotatedKeyRow extends Record<string, unknown> {
  apiKey: string;
}

export async function partnerRoutes(app: FastifyInstance) {
  // Used by the dashboard on load to decide between the analytics view
  // and the setup wizard.
  app.get("/api/partner", { preHandler: app.requireAuth }, async (req, reply) => {
    const partner = await getPartnerForUser(req.userId!);
    if (!partner) return reply.code(404).send({ error: "No partner account found" });
    return reply.send(partner);
  });

  // Creation and invitation acceptance serialize on the same account row.
  app.post("/api/partner", { preHandler: app.requireAuth }, async (req, reply) => {
    const body = parseBody(createPartnerBodySchema, req.body, reply);
    if (!body) return;
    const { name, brandName, allowedDomains } = body;
    if (allowedDomains?.length) return reply.code(400).send({ error: 'Create your account first, then verify your domain from the dashboard.' });

    const partner = await createPartnerForUser(req.userId!, name, brandName);
    if (!partner) return reply.code(409).send({ error: 'You already have a partner account' });
    return reply.code(201).send(partner);
  });

  app.put('/api/partner/return-tracking', { preHandler: app.requirePartnerAuth }, async (req, reply) => {
    if (req.headers.origin !== (process.env['WEB_ORIGIN'] ?? 'http://localhost:3000')) return reply.code(403).send({error:'Open your publisher dashboard to continue.'});
    const body = req.body as { enabled?: unknown } | null;
    if (!body || typeof body.enabled !== 'boolean' || Object.keys(body).some(key=>key!=='enabled')) return reply.code(400).send({error:'Choose whether to enable return tracking.'});
    const [partner] = await db.select({domains:partners.allowedDomains}).from(partners).where(eq(partners.id,req.partnerId!));
    if (body.enabled && !partner?.domains.length) return reply.code(400).send({error:'Verify your website domain first.'});
    await db.update(partners).set({returnTrackingEnabled:body.enabled}).where(eq(partners.id,req.partnerId!));
    return {enabled:body.enabled};
  });

  app.get("/api/partner/analytics", { preHandler: app.requirePartnerAuth }, async (req, reply) => {
    return reply.send(await getPartnerAnalytics(req.partnerId!));
  });

  // Replaces the full list rather than appending — the dashboard sends
  // its complete current list on every save, same pattern as apiKey
  // rotation below (single source of truth, no partial-update ambiguity).
  app.post<{ Body: { domain?: string } }>("/api/partner/domain-challenge", {
    preHandler: app.requirePartnerAuth,
    config: { rateLimit: { max: 30, timeWindow: '1 hour' } },
  }, async (req, reply) => {
    if (typeof req.body?.domain !== 'string') return reply.code(400).send({ error: 'Enter your website domain.' });
    try { return reply.send(partnerDomainChallenge(req.partnerId!, req.body.domain)); }
    catch { return reply.code(400).send({ error: 'Enter a valid public domain, such as example.com.' }); }
  });

  app.put("/api/partner/allowed-domains", { preHandler: app.requirePartnerAuth }, async (req, reply) => {
    const body = parseBody(updateAllowedDomainsBodySchema, req.body, reply);
    if (!body) return;

    const checks = await Promise.all(body.allowedDomains.map(domain => verifyPartnerDomain(req.partnerId!, domain)));
    if (checks.some(valid => !valid)) return reply.code(400).send({ error: 'Domain ownership is not verified yet. Add the TXT record shown below and retry after DNS updates.' });
    await db.update(partners).set({ allowedDomains: body.allowedDomains }).where(eq(partners.id, req.partnerId!));
    return reply.send({ allowedDomains: body.allowedDomains });
  });

  // Single atomic statement — avoids a window where neither the old nor
  // the new key is reliably the source of truth.
  app.post("/api/partner/rotate-key", { preHandler: app.requirePartnerAuth }, async (req, reply) => {
    const result = await db.execute<RotatedKeyRow>(sql`
      UPDATE partners
      SET api_key = encode(gen_random_bytes(24), 'hex')
      WHERE id = ${req.partnerId}
      RETURNING api_key AS "apiKey"
    `);
    const newKey = result.rows[0]?.apiKey;
    if (!newKey) return reply.code(500).send({ error: "Failed to rotate key" });
    return reply.send({ apiKey: newKey });
  });

  // --- Team management -----------------------------------------------
  // Everything below lets a partner bring teammates onto their dashboard
  // account. There's no outbound email sending anywhere in this product
  // (auth is Google OAuth only) — inviting works the same way the
  // WhatsApp CONNECT flow does: mint a token, return a shareable link,
  // and the admin sends it themselves. Acceptance is restricted to the
  // Google-verified email named on the invitation.

  app.get("/api/partner/members", { preHandler: app.requirePartnerAuth }, async (req, reply) => {
    const [members, invites] = await Promise.all([
      listPartnerMembers(req.partnerId!),
      listPendingInvites(req.partnerId!),
    ]);
    return reply.send({ members, invites });
  });

  app.post(
    "/api/partner/invites",
    {
      preHandler: app.requirePartnerAuth,
      config: {
        rateLimit: {
          // Keyed per-partner (not per-IP) via partnerId, same reasoning
          // as /api/whatsapp/connect: an unbounded caller could otherwise
          // flood partner_invites with rows for one partner account.
          max: 20,
          timeWindow: "1 hour",
          hook: "preHandler",
          keyGenerator: (req) => req.partnerId ?? req.ip,
        },
      },
    },
    async (req, reply) => {
      const body = parseBody(createInviteBodySchema, req.body, reply);
      if (!body) return;

      // Seven-day invitations use 256-bit random tokens.
      const token = crypto.randomBytes(32).toString("hex");
      await createPartnerInvite(req.partnerId!, body.email, req.userId!, token);

      const webOrigin = process.env["WEB_ORIGIN"] ?? "http://localhost:3000";
      return reply.code(201).send({ inviteUrl: `${webOrigin}/dashboard/invite/${token}` });
    }
  );

  app.delete<{ Params: { inviteId: string } }>(
    "/api/partner/invites/:inviteId",
    { preHandler: app.requirePartnerAuth },
    async (req, reply) => {
      await revokePartnerInvite(req.partnerId!, req.params.inviteId);
      return reply.code(204).send();
    }
  );

  app.delete<{ Params: { memberId: string } }>(
    "/api/partner/members/:memberId",
    { preHandler: app.requirePartnerAuth },
    async (req, reply) => {
      const result = await removePartnerMember(req.partnerId!, req.params.memberId, req.userId!);
      if ("error" in result) return reply.code(result.error === "forbidden" ? 403 : 400).send({
        error: result.error === "forbidden" ? "Partner admin access is required" : "Can't remove the last admin on a partner account",
      });
      return reply.code(204).send();
    }
  );

  // Deliberately just requireAuth, not requirePartnerAuth — accepting an
  // invite is exactly how a signed-in user WITHOUT a partner yet gains
  // one, so requiring req.partnerId to already be set would make this
  // route uncallable for the person it's designed for.
  app.post<{ Params: { token: string } }>(
    "/api/partner/invites/:token/accept",
    { preHandler: app.requireAuth },
    async (req, reply) => {
      const result = await acceptPartnerInvite(req.params.token, req.userId!);
      if ("error" in result) {
        const errors = {
          not_found: [404, "Invite not found"],
          expired: [410, "This invite has expired or was already used"],
          identity_mismatch: [403, "Sign in with the Google account matching the invited email."],
          other_partner: [409, "This account already belongs to another partner."],
        } as const;
        const [status, error] = errors[result.error];
        return reply.code(status).send({ error });
      }
      return reply.send(result);
    }
  );
}

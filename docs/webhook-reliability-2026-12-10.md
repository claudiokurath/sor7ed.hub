# Inbound reliability and publisher onboarding

The central API previously acknowledged failed command processing and consumed relay event IDs before work succeeded. Both signed inbound paths now persist a pending `webhook_inbox` record before processing and commit its completed receipt only after processing. Failed attempts remain retryable and return HTTP 503; duplicate completed provider message IDs return success without another command or reply. A database row lock serializes concurrent deliveries across API instances. Missing message IDs fail closed. Raw-body Meta verification and signed relay verification are unchanged.

STOP/UNSUBSCRIBE/OPT OUT/OPTOUT persist the opt-out before ancillary session work. The upstream Planet gateway now awaits central forwarding and returns 503 if it fails, processes every text message in a batch and checks legacy consent-write errors. Duplicate session deliveries still reapply legacy consent writes, but suppress a second acknowledgement. Crisis handling stays first and plain text.

Inbound replies through the existing outbound relay reuse a stable event/sequence/body identity. Its existing outbound receipts suppress uncertain repeated sends. An explicitly uncertain provider reply is recorded as `reply_unconfirmed` after primary command writes and acknowledged without automatically sending it again. This is not an exactly-once delivery promise: direct Meta sends have no provider idempotency key, and external sends plus database commits cannot be one atomic transaction. Provider acceptance remains distinct from delivery.

Successful receipts immediately clear phone/text/token payloads. The existing authenticated daily retention job clears remaining payloads after 24 hours (at most one additional daily scheduling interval), and receipts after eight days. No IP address is added. Pending/failed rows retain status, timestamps and attempt counts for diagnosis. Provider retries drive prompt recovery; there is no new paid queue, Redis, cron plan or service. Monitor failed rows and provider retries; a manually lost provider event is not automatically invented or resent.

Partner onboarding locks the same user row as invitation acceptance, checks membership inside the transaction and returns 409 for the losing concurrent request. `partner_members_user_idx` enforces the existing one-dashboard-per-user policy for every database writer. No memberships or partner accounts are automatically deleted.

## Release procedure

1. Run the disposable PostgreSQL tests, API/core tests, types, builds and gateway tests.
2. In production, run the read-only duplicate-membership preflight below. If nonzero, stop and reconcile ownership explicitly; do not delete memberships or customer data blindly.
3. Apply `0011_webhook_inbox_partner_members.sql` and `0012_optional_partner_returns.sql` transactionally before deploying the API. This is an additive inbox table and unique index; no customer save or consent data is changed. Do not run unrelated historical migrations against the drifted production schema.
4. Ensure the existing daily retention cron has a strong production `CRON_SECRET` (currently not present in the environment metadata), then deploy the API from the reviewed commit; verify health and unsigned webhook rejection without sending a real message.
5. Deploy the gateway webhook change to the existing `planetsorted` Vercel project (`planetsorted.vercel.app`) as well as public Planet. The legacy gateway owns the Meta subscription/provider secrets; deploying only the public site does not repair the live ingress. Retain its outbound endpoint and custom rewrite paths. Use the monorepo `planet/` root for this deployment; do not change account authority or copy Meta secrets.
6. Manually verify a real STOP/retry and greeting in the owner's WhatsApp test conversation. Mocked tests are not a provider-delivery verification.

```sql
SELECT count(*) AS users_with_multiple_partners
FROM (SELECT user_id FROM partner_members GROUP BY user_id HAVING count(*) > 1) conflicts;
```

Production credential access/migration requires the approval currently blocked by automatic approval review. No production database mutation has been performed as part of preparing this change.

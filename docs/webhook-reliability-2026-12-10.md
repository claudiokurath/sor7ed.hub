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

## Verified production release — 10 December 2026

The owner explicitly approved the membership check, both migrations and deployment. Vercel protects the database URL as write-only, so `scripts/apply-approved-audit-migrations.mjs` ran inside the production API build without exporting the credential. The guarded runner was separately tested against clean and conflicting local fixtures, including a repeated run.

- Membership preflight: zero conflicting accounts. Both approved migrations applied transactionally, with zero existing publishers opted in.
- API: `dpl_D1zvinPC7tsBMn16ehho9TEVPdxS`, source `321f0fa156d3e21e8372e34aeb8ae715a23e81ba`, serving `api.sor7ed.com`. Daily retention `CRON_SECRET` configured. The one-off build command did not persist to project settings.
- Hub/web: PR #83 merged as `a5d2c4aa1ec97aa80496d2c4ff2a6a4323e9efab`, then gateway role guard PR #84 merged as `0a192c2ba5097ead08db9dd75dd3b74576716ea2`. Public Planet and hub deployments are ready.
- Dedicated gateway: `dpl_6cDzUmn9rCRPG3Z5Z5L5FPz3v25V`, source `0a192c2ba5097ead08db9dd75dd3b74576716ea2`, serving `planetsorted.vercel.app`. Its production `SOR7ED_WHATSAPP_GATEWAY=1` prevents self-rewrites; use `planet/` as the explicit deployment root.
- Live checks: API/database health 200; direct and publicly rewritten unsigned webhook/outbound relay requests 401; unknown optional return reference 403; updated privacy notice and widget 200. These checks sent no real WhatsApp message and created no customer save/return.
- Validation: 116 API and 130 core tests passed with local PostgreSQL and no database skips; lean integration, widget/extension checks, gateway tests, mobile types/nine tests/SDK check/all-platform exports, full root build and CI passed.

The gateway's legacy Git connection remains unchanged. Automatic approval review rejected a separate persistent unlink/relink operation; its original project root setting was restored. Continue deploying the maintained hub commit explicitly with the gateway root/role above until the owner approves reconnecting its automatic Git integration. Do not treat old-repository automatic builds as releases of the maintained source.

Actual owner/device WhatsApp STOP/START and delivery flows remain manual release verification; mocked tests are not real provider delivery. The mobile dependency changes are source changes for the next native app build; the uploaded Play Store 1.1.1 (5) bundle was not replaced.

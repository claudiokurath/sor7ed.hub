# SOR7ED — Roadmap

Prioritized next work for the SOR7ED Save-to-WhatsApp product . Lean mode is the current production path.

## Now (high value, low risk)

- **Widget observability & UX** — clearer delivery statuses, data-status attributes, better timeout/failed messaging, and live-region announcements (in progress on this branch).
- **Release validation** — the 10 December audit fixes are deployed: durable inbound receipts, synchronous gateway forwarding, retryable STOP handling, duplicate suppression, one-partner membership enforcement and default-off publisher return references. Remaining manual checks are actual WhatsApp delivery and physical-device/browser UI flows. See `docs/webhook-reliability-2026-12-10.md`.
- **HubSpot CRM handoff** — contact schema and import preparation are under way; retain the current account authority and CRM synchronization until the handoff is verified. See `docs/hubspot-crm-setup.md`.
- **Branch protection** — require the Save flow check through a repository administrator. The connected integration returns GitHub 403 for branch-protection administration.

- **Extension store readiness** — finish Chrome Web Store listing, privacy-policy alignment, and the real-device verification checklist already noted in the docs.
- **Brand consistency** — follow `AGENTS.md`: SOR7ED for the company and Links by SOR7ED for the extension and mobile app. Technical identifiers, domains and Meta template names remain unchanged.

## Next

- **Account completeness** — WhatsApp number migration / history merge. Changing number currently orphans history; this will become a support request once real users exist.
- **Widget isolation** — optional Shadow DOM (or stronger scoping) so host CSS cannot affect the button. Current scoped CSS is intentional but limited; make any change opt-in to avoid surprising existing partners.
- **Archive cleanup** — the large `Archive/` tree is historical. Move or remove it once lean mode is fully stable to simplify navigation.

## Later (full mode)

- Re-enable enrichment (AI summary/tags/embeddings + consistent 1200×630 cards), reminders, and R2 uploads when richer cards or scheduled messages are desired. The code paths exist; lean mode deliberately skips them.
- Observability dashboard or simple metrics endpoint for partner save volume, delivery success rate, and quota usage.

## Done recently

- Lean launch path (Vercel + Neon, no worker/Redis/R2).
- WhatsApp-proven consumer sign-in and extension capture flow.
- Click-tracking confirmation page (no silent redirects).
- Brand yellow unification and consistent save-card fallbacks.

See `LEAN_DEPLOY.md`, `docs/consumer-account-extension.md`, and `AGENTS.md` for implementation constraints.

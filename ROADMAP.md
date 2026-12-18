# SOR7ED — Roadmap

Prioritized next work for the SOR7ED Save-to-WhatsApp product . Lean mode is the current production path.

## Now (high value, low risk)

- **Personal context** — optional one-line save notes, existing descriptions in WhatsApp, and private snapshots from the two native member tools. Migration 0013 is required before release; no production rollout is performed by this change.

- **In-product library value** — Links, save review and publisher maker explain keeping useful pages close. Homepage stays restored: HeroVideo → Live your life / The SOR7ED way. → quizzes. See `docs/product-library.md`.
- **First-save clarity** — early illustrative card previews, one-time CONNECT guidance and calmer reopening instructions retain existing approval, idempotency and delivery guarantees.
- **Free-to-paid foundation** — expose the existing personal 100-save rolling daily allowance and publisher monthly usage. Future unlimited saves, richer cards, reminders and more tool-result formats are labelled roadmap ideas, with no checkout, pricing or entitlement change.
- **Light retention** — surface verified LIBRARY/search and manual chat-pinning guidance. Lean mode still has no automatic reminders, worker or AI. Validate usability and return behaviour with early publishers before scaling acquisition.

- **Widget observability & UX** — clearer delivery statuses, data-status attributes, better timeout/failed messaging, and live-region announcements (in progress on this branch).
- **Release validation** — the 10 December audit fixes are deployed: durable inbound receipts, synchronous gateway forwarding, retryable STOP handling, duplicate suppression, one-partner membership enforcement and default-off publisher return references. Remaining manual checks are actual WhatsApp delivery and physical-device/browser UI flows. See `docs/webhook-reliability-2026-12-10.md`.
- **HubSpot CRM handoff** — contact schema and import preparation are under way; retain the current account authority and CRM synchronization until the handoff is verified. See `docs/hubspot-crm-setup.md`.
- **Branch protection** — require the Save flow check through a repository administrator. The connected integration returns GitHub 403 for branch-protection administration.

- **Extension store readiness** — finish Chrome Web Store listing, privacy-policy alignment, and the real-device verification checklist already noted in the docs.
- **Brand consistency** — follow `AGENTS.md`: SOR7ED for the company and Links by SOR7ED for the extension and mobile app. Technical identifiers, domains and Meta template names remain unchanged.

## Next

- **Member-requested protocols and fresh content (owner idea):** explore requests for two or three personalised protocols and manually curated weekly or fortnightly releases. Define scope and capacity before promising an allowance or schedule. No new automated WhatsApp messages or lean-mode templates are enabled by this note.

- **Owner design follow-up — implemented, 17 December 2026:** supplied Workshop/Links and Tools/Guides pairs, Account in burger navigation, matching guide title artwork, white introduction/audio and ending, restored internal preview motion and a mobile protocol action that yields to the ending card. Shared width and mobile/desktop visual checks retained. The earlier protocol/sign-in fix is live via PR #134; physical Safari verification still requires the owner's device check. SEO/discoverability remains next.

- **SEO and extension discovery (owner request, 17 December 2026)** — make Links the primary searchable extension name, with SOR7ED secondary; review store titles/descriptions and ordinary spelling searches so people do not need to type the 7. Keep extension IDs, existing installs and account connections intact. Implement after the guide-content outage is restored.

- Validate the paid-plan benefits and fair-use terms with users before building billing or promising unlimited saves. Two member tools now offer private text snapshots through central save review; expand formats only after validating usefulness.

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


## 16 December 2026 — reusable website pages (preview)

- Extend the existing Notion Website Pages CMS to the hub at `/pages/<slug>`, using the shared design, optional video, safe cards and CTA. Published SOR7ED rows only; no new account system or public HTML execution.
- Preview-only demonstration: `/pages/cms-demo`. Production connection and optional Notion fields still need configuration after review. See `docs/website-pages-cms.md`.

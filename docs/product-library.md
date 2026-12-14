# Useful pages in the chat you already open

Product direction — 14 December 2026.

## Current outcome and entrances

SOR7ED helps people keep useful public-page links in their SOR7ED WhatsApp
conversation and return to the original website when ready. Practical support
for brains that work differently and no shame remain the framing. The alternative
is another bookmark folder or reading app to remember. It is not a promise that
every save is delivered or every publisher gets a return visit.

The public homepage is unchanged: HeroVideo, “Live your life / The SOR7ED way.”
copy, then quizzes. Links retains its video-first layout and simulated demo.
In-product framing: “Keep the useful bit close so you can return to it when you’re ready. Less hunting, less pressure.” Quizzes remain optional
and secondary. Workshop and Links image navigation cards stay removed; the
existing navigation and footer links stay available. No video files are changed.
The publisher maker explains the personal library, original-page destination and
default-off return measurement, links prominently to `/links#demo`, and retains
its styling controls, embed code and copy button. Domain verification is required.

## Current usage and future paid plans

`GET /api/account` adds an owner-scoped `usage` object:
`{ used, limit, remaining, windowHours }`. The existing personal budget is 100
stored `source=extension` saves made in the last rolling 24 hours, including
phone-app personal captures. It excludes publisher saves, other accounts and
older personal saves. The history list is still capped at 100 entries; it must
not be used to infer usage. Removing a stored item changes the current budget
under the existing policy. Reading usage does not reserve capacity; simultaneous
saves can make the display stale. The locked save transaction remains authoritative.

The publisher dashboard retains its existing monthly quota, plan and lazy reset
semantics. Consumer and publisher pages explain allowances and link to practical
library guidance. A separate “What’s next” section labels unlimited saves,
more card options, reminders and more tool-result formats as ideas for a future paid plan.
No checkout, billing integration, price, entitlement, promise of availability,
quota increase or extra reminder job is added. The private-context migration below is required.

## Preview and connection expectations

Both `/save` and `/save/extension` display an illustrative card before sending,
using existing selected-page metadata and a local brand fallback. The preview
shows the source hostname and link and is labelled “Preview, not sent”. The final
WhatsApp image and layout can differ. The preview performs no server-side fetch
or enrichment and is not a delivery receipt. Captured content is untrusted text;
React escapes it, and image sources are restricted to HTTPS without credentials.

First-time CONNECT identifies the correct WhatsApp conversation. Later reopening
requires the prepared inbound message after a break. The page stays selected
while the person switches apps. The manual connection check reuses the existing
single-flight session check; it does not create a new action. Authentication,
extension approval, idempotency, opt-outs, polling, status-only checks and
provider-accepted versus delivered distinctions stay unchanged. The WhatsApp
service remains the sole authority for its existing session-window policy.

## WhatsApp commands

These commands are implemented by the signed inbound webhook. Local fixtures
verify responses; they are not proof of real-provider delivery or the presence
of the full-mode worker in production.

| Command | Lean mode | Full mode |
| --- | --- | --- |
| `LIBRARY` | Five most recent saved pages for the sending number’s account | Same |
| `LIBRARY recipes` | Owner-scoped full-text search, up to five results; no AI call | Existing embedding search with full-text fallback |
| `STOP` / `START` | Pause / resume messaging preference; START does not send queued saves | Same |
| `REMIND tomorrow`, `REMIND 2 hours`, `REMIND friday 10am` | Replies that reminders are unavailable; schedules nothing | Schedules a reminder for the quoted saved card, or the latest save as fallback |

Full-mode reminders require the existing worker/Redis setup and provider template
configuration. They remain unavailable in lean mode. No automatic weekly nudge,
new template or AI feature is enabled. Only LIBRARY/search and consent guidance
are lightly surfaced on account and Links pages, alongside the explicit absence
of automatic reminders. Pinning the SOR7ED conversation is a suggested manual
WhatsApp action, not a feature operated by this website.

## Private notes and tool snapshots

Migration `0013_saved_item_context.sql` adds an optional companion record keyed by
saved-item ID with cascading deletion. It stores a one-line note (160 characters)
and an allowlisted tool snapshot (2,000 characters), independently of public page
metadata. `/api/account` joins it only for the authenticated owner. Public item
lookup, OG/image rendering and publisher analytics do not read this table.
Explicit account resends read context with both owner ID and item ID.

Both save surfaces now offer an explicit review/Keep action before the first save,
including captures approved by Links by SOR7ED. Draft notes survive sign-in and
reconnection in the same tab for the existing 30-minute draft lifetime. Once a
save starts the payload is frozen: changing context on the same action conflicts
instead of silently changing a stored item or sending twice. No-context hashes
remain compatible with deployed clients. Extension approval still governs
closing only the matching extension progress tab after provider acceptance.

Existing descriptions/AI summaries (if already present) enrich WhatsApp body text;
no enrichment job is enabled. Private notes and a bounded result excerpt appear
only in the owner's chosen WhatsApp message. Full snapshots remain in the account.
Public source links, explicit `/s` continuation and delivery semantics stay intact.

The member-granted native ADHD Tax Calculator and Decision Paralysis Solver add
an optional “Keep this result” action. Public tool previews remain unchanged.
The action opens the existing central capture/review flow; it never saves on load.
Result text travels in a URL fragment, cleared into tab session storage, rather
than in query parameters. The API validates the two supported slugs and derives
canonical public tool URLs/titles itself. No new identity system is introduced.
Snapshots are text, not stored interactive inputs; opening the tool starts fresh.
These snapshots use the existing personal-save allowance. More formats remain
future ideas. There is no purchase or premium entitlement involved.

Release order: review/apply migration 0013, deploy API, then web and Planet.
This work does not apply a production migration or deploy anything. No-context
saves remain backward compatible; account reads require the companion table.

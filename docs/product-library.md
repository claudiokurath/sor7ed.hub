# Useful pages in the chat you already open

Product direction — 14 December 2026.

## Current outcome and entrances

SOR7ED helps people keep useful public-page links in their SOR7ED WhatsApp
conversation and return to the original website when ready. Practical support
for brains that work differently and no shame remain the framing. The alternative
is another bookmark folder or reading app to remember. It is not a promise that
every save is delivered or every publisher gets a return visit.

Home and Links have visible outcome-led headings, existing videos, a clear
first-save entrance and an explicitly simulated demo. Quizzes remain optional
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
richer cards, reminders and saved tool results as ideas for a future paid plan.
No checkout, billing integration, price, entitlement, promise of availability,
quota increase, extra reminder job or new migration is added.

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

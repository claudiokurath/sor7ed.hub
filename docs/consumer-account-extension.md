# Consumer account and extension — lean implementation

Built on feat/lean-button. This is a new implementation against the actual
repository, not the unavailable patch described in the supplied handover.

## Product boundary

PlanetSorted remains the public content site. The Button's `/signin`, `/account`
and `/save/extension` belong to www.sor7ed.com. Existing partner widgets keep
using `/save`; when Google is unconfigured, their return URL is carried through
the central WhatsApp sign-in. No PlanetSorted credentials or code were copied.

## Authentication

The browser requests a 10-minute challenge and retains a random browser proof.
The user sends a prepared SIGNIN message to the business WhatsApp number. Only
a raw-signature-verified Meta webhook can associate that challenge with a phone
and issue a six-digit code. The user types the code into the initiating browser.
Tokens, browser proofs and codes are HMAC-hashed in Postgres; the proof never
enters WhatsApp. The challenge locks after five wrong codes and is consumed in
a row-locked transaction. Replayed webhooks cannot issue a second code. No user
is created until code verification succeeds. Existing opt-outs remain in force.

A 30-day HttpOnly session cookie uses Secure in production, SameSite=Lax and
COOKIE_DOMAIN for the Button's sibling subdomains. Account changes require the
configured WEB_ORIGIN. Google OAuth remains optional in lean mode and available
for existing installations. SIGNIN_SECRET may be set independently; otherwise
JWT_SECRET is used. Configure real Meta credentials; fake credentials are not a
production substitute. No live message was sent during this implementation.

## Account

14 December 2026: the account API also reports the actual personal rolling-window
usage separately from its capped history list. The existing 100-save allowance
is unchanged. Account and Links now explain LIBRARY/search and the absence of
automatic reminders in lean mode. Future paid-plan ideas are labelled unavailable
and have no checkout. See [product-library.md](product-library.md).

- Latest 100 saved pages shown as compact cards, with websites used.
- No fabricated recommendations or populated empty history.
- Display-name edit, masked phone, pause/resume and sign-out.
- Owner-scoped removal and transactional account deletion with cascading owned
  history; pending sign-in challenges for the number are removed too.
- Website team members must remove/transfer membership before deleting the
  consumer account, so website administration is not orphaned silently.
- Changing number currently means signing out and verifying a different number;
  history is not transferred or merged. Full account recovery/number migration
  is not implemented.

## Capture and saving

The MV3 extension uses activeTab, scripting and contextMenus, plus one host
permission for https://www.sor7ed.com/* (never all websites). A toolbar or
context-menu click opens a first-party progress window and injects a short-lived
approval bound to that capture's flow and URL. A generated URL alone cannot
approve delivery. Once signed in with a verified, active WhatsApp conversation,
the selected page is reviewed with an optional personal note before the explicit Keep action. After a started save reconnects, that same frozen action resumes.
The progress window signals acceptance back to its own extension-created tab;
the extension closes only a matching first-party flow. Sign-in or reconnect
resumes the same capture and action key. No login cookies or session tokens
are copied into extension storage.

Messages contain the original destination URL. WhatsApp resolves the source's
native preview where that website permits it. Short-link confirmation pages
remain for historical links, but new messages do not route through them.
Consequently, new direct links do not contribute to redirect-based return-click
analytics. Captured metadata remains available in account history.

The capture arrives in a fragment, is persisted in sessionStorage before any
sign-in redirect, and is removed from the address bar. The draft expires after
30 minutes. Its action identity derives from the random flow UUID, surviving
reload and sign-in. After persistence succeeds, the draft is removed and a local
receipt prevents reload from creating another save. A new explicit capture is
a new action. The database partial unique index plus user-row lock arbitrates
concurrent saves; the personal budget is 100 new saves per rolling 24 hours.
Source image metadata may be retained in history; this save flow does not fetch,
resize or upload it. Private pages may not provide usable preview images.

Only a newly claimed action may send. Checking status never sends. An explicit
resend has its own durable unique action key, requires confirmation and cannot
claim accepted or pending items. Unknown outcomes warn that a previous message
may already exist. Direct save delivery retains session-window and opt-out checks in both modes;
reopen the conversation before sending instead of using an indirect template.
Lean mode still runs no reminder or AI jobs.

## Database and release

Migration 0007 remains unchanged. Drizzle generated
0008_consumer_account_extension.sql with its journal and snapshot. It adds
sign-in challenges, resend action records, display name, source metadata and
an extension-only partial idempotency index. Existing rows retain partner
source. The optional old handover's partner discovery/listed catalog was not
recreated: recommendations currently link only to PlanetSorted, not invented
participating websites. Apply 0008 before deploying this branch's API. It has
only been applied to disposable local test databases, not the live Neon project.

Keep the API and web origins consistent with LEAN_DEPLOY.md. Before release,
configure Meta, deploy the API, check health and signed webhook subscription,
then deploy web and run a real-device sign-in/save/STOP/reopen test. A genuine
production HTTPS test and Meta delivery test remain outstanding. The Button
homepage redesign is separate PR #4; this branch does not replace it.

## Extension artifact

Run `npm run extension:package`. Output is dist/send-to-sorted-extension.zip.
Extract it and use Chrome/Edge's developer mode → Load unpacked. This is not a
browser-store release. For isolated local tests only, packaging accepts
`--dev-origin http://localhost:PORT` and emits a distinctly named DEVELOPMENT
ZIP; the production ZIP contains no localhost destination. A store release
still needs developer-account access, store listing/review and a privacy policy.

## Verification

- Complete typecheck and production build.
- Existing 126 API/core tests with disposable Postgres, no database skips.
- Mandatory CI lean HTTP suite: signed WhatsApp sign-in, correct browser proof,
  expiry, five-attempt lock, replay/single-use protection, a real signed session
  cookie, concurrent personal-save and resend claims, ownership, pause, deletion,
  closed windows, quota races and shared Postgres limits across two processes.
- `npm run test:extension`: restored/expired drafts, immutable content per flow,
  stable action identity, mocked toolbar/context handlers and manifest limits.
- Chromium production web build at 390 and 1280px with API fixtures: capture
  survives sign-in, fragment is cleared, exactly one save occurs, reload does
  not resend, history removal works, no overflow or JavaScript errors.

The actual browser toolbar UI was not clicked, and no extension store was
contacted. Handler tests and capture tests are not a claim of that verification.
The API tests use real Postgres and a local Meta stand-in, not live WhatsApp.

## SORTED-only chat account navigation — 4 November 2026

The shared number routes Hi/Hello/Hey and account/sign-in/sign-up/sign-out menu
requests to this product. The reply is plain text without a link preview and
links only to `https://www.sor7ed.com/account`. This page sends signed-out visitors
to `/signin`; its existing number-verification flow creates a new Button account
only after proof. Existing members manage saves, profile and Sign out in their
account. Chat “sign out” supplies these instructions; it cannot identify or end
a specific browser session. PlanetSorted accounts/content are not advertised,
created or linked by this response. Generic unrecognised notes remain silent.
STOP/START consent, signed relay deduplication and crisis-first gateway routing
remain unchanged. No real WhatsApp tests are sent automatically.

## Personal context — 14 December 2026

See `product-library.md` for migration 0013, private notes, immutable retry hashes,
and owner-only tool snapshots. The review step now precedes the first save for
extension captures too. Drafts stay in tab session storage through central sign-in;
notes freeze on the first attempt. A matching extension approval can still close
its own progress tab after provider acceptance. Tool snapshots use the same path
and require central authentication and explicit confirmation. No homepage changes.

## Returning to a protocol from sign-in

The sign-in page first checks the central `/api/auth/me` session. A signed-in
ordinary member returns to the existing allowlisted `next` path without creating
a new WhatsApp challenge. Review accounts still use the isolated review rules.
A failed account check is shown as an account-check error, not treated as proof
that the user is signed out.

Stored challenges are resumed only when their ID, token, browser proof, expiry
and prepared WhatsApp link are complete and consistent. Extra old metadata is
not sent to the strict verification endpoint; only `id`, `token`, `proof` and
`code` are submitted. Storage failure does not prevent a fresh in-memory flow.
Visiting a sign-in URL alone does not approve a save. An exactly bound Planet button action may finish after returning from sign-in only when its original trusted opener approves it again; other flows keep the explicit Keep action.


## Protocol button handoff

Planet's explicit button click opens the central first-party save window. That
window announces its exact flow ID, slug and context back to the actual opener.
Only the trusted Planet origin and that exact window may acknowledge the selected
action; the popup then continues after its normal session/WhatsApp checks. The
key binds all four values, so changing the URL identity invalidates approval.

No cookies, phone numbers, proof or account identity are exchanged with Planet.
A copied URL, forged origin, unrelated window, or missing opener cannot approve
sending; the normal explicit Keep button remains. Authentication, review-account
isolation, server-side session enforcement, idempotency and quota checks stay
unchanged. Only an accepted send resolves the scribble to a tick. The waiting
mark has a subtle pulse, disabled by reduced-motion preferences.

The live API was independently pinned to older commit
`321f0fa156d3e21e8372e34aeb8ae715a23e81ba` during investigation. Its strict
protocol-save schema does not accept `note`, whereas the newer popup submitted
`note: ""` by default. Blank optional notes are now omitted to retain compatibility;
nonempty notes are never silently dropped. A later API rollout must verify/apply
migration `0013_saved_item_context` before enabling that newer API. This change
does not modify production API settings or apply migrations.


## Completed protocol actions

Protocol button identity is retained across interrupted, failed or unconfirmed handoffs. After the central API confirms provider acceptance, that action is complete: its cached browser identity is removed and a later deliberate press starts a new action. Sticky and ending controls share the completion marker within the page so neither can replay an old accepted receipt as a new send. This does not retry uncertain sends or bypass the API's idempotency/session rules.

A trusted, exact-resource popup handoff shows a brief sending status rather than another card/note/Keep form, then closes shortly after acceptance. Sign-in, reopening WhatsApp, direct-URL confirmation and error/status-check flows remain explicit when needed. Provider acceptance is distinct from delivery on the recipient's device.

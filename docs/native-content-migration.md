# Native SOR7ED content and Button access

Owner policy: guides and quizzes remain public. Protocol bodies and working tools open through the existing central Button account. Notion supplies the article, protocol and their separate audio. New resource opening has no Gamma dependency.

## Hosting

The hub owns sor7ed.com, account, sign-in, save, library and partner routes. Public content routes are served by the content app through Next.js external rewrites. Its JavaScript, CSS, fonts and image optimiser use `/content-assets` (renamed from `/planet-static` in December 2026 after some CDN regions cached old files as missing; the old path still resolves), preventing collisions between the two Next.js applications. Cross-app links use document navigation.

Deploy in order:

1. Prepare native resource gates and the content asset namespace.
2. Route SOR7ED content paths to the prepared production content app and verify them.
3. Set content canonical URLs to SOR7ED and activate matching permanent redirects on the old Planet website hosts.

Only old Planet **website pages** redirect. Backend Vercel aliases, service APIs, webhooks, callbacks, static files and legacy Planet `/s` saved cards remain operational. Planet `/s` and central SOR7ED `/s` are different namespaces; do not redirect one over the other. Historical `/intelligence` URLs map to `/guidebooks`. Query strings are preserved.

## Access

The existing central Button handles identity, WhatsApp connection, consent, quotas, personal library and send idempotency. It resolves currently published resources through the existing authenticated server-to-server endpoint. Native tool and protocol grants are short-lived and bound to the resource and purpose. Guest protocol requests read public metadata only; the private body is queried after grant verification. Working tool components and Tone Check provider requests require a valid tool grant.

Permanent library URLs use `/resource?slug=…&context=…`; temporary access grants are never the saved destination. `/resource` checks the central account and opens the native destination. Protected responses are private, non-cacheable, noindex and do not send referrers.

Open tool sessions do not periodically reload an expired entry link. Tone Check renews its resource grant with a read-only central account request only after a rejected access check; it never retries an ambiguous provider or network result. Drafts stay in the open tool.

A Button tick means WhatsApp accepted the message. It does not mean delivery to a handset. Unknown/failed/skipped results must not become success. No existing account records are moved, and local device libraries are not uploaded.

## Verification

Run Planet tests/lint, web tests, and both TypeScript/build checks. Verify public CMS guide text, guest protocol/tool gates, publication checks, API access checks, exact trusted Button opener behavior, both applications' assets, native media, canonical tags, combined sitemap, redirects and query preservation. Live delivery to a physical WhatsApp/Safari device is a separate test; unit/provider fixtures cannot prove it.

## Native resource connection configuration

Set the same sensitive `NATIVE_RESOURCE_SECRET` in the central API and content app production environments, then redeploy both. It authenticates read-only resource resolution and native access grants. It is separate from the existing WhatsApp transport relay key; do not rotate the working sender/gateway credentials to fix content access. Legacy configurations fall back to their existing relay secret. Never expose either key in browser code, logs, commits or downloaded release packs.

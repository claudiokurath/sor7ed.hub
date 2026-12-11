# The Tone Check

Owner-approved integration of `The Tone Check.html` into the SOR7ED Workshop.

## Routes and discovery

- Planet public tool: `/tone-check`, category **Connection**.
- SOR7ED hub: `/tone-check` redirects to the Planet public tool on the existing production hosts.
- A direct feature link is added to `/workshop` and the Planet Tools page. Existing Notion catalogue/published-content checks are unchanged; the newly approved local tool is not inserted into or substituted for synced Notion records.
- The tone tool uses the existing standalone navigation treatment, with its own Workshop return link and inline privacy link. No account or WhatsApp save UI is added.

## Behaviour

The uploaded draft/goal/recipient layout is adapted to React, existing local site fonts and responsive light/dark styling. Before any request, the sample is explicitly labelled as an example. Sample output no longer invents a cancellation count. The original draft stays on-screen through provider errors or quota denial. Editing during an outstanding request prevents its result from being presented as current; subsequent edits mark old results as stale and disable their Copy actions. A blocked clipboard selects the suggestion and explains manual copying.

The public `POST /api/tools/tone-check` handler accepts same-origin JSON, reads at most 24 KB, validates a nonempty draft of at most 4,000 characters and allowlisted choices, and reserves existing atomic database quota before calling OpenAI. The response must contain exactly Direct, Warm and Concise suggestions in order, with bounded plain text. Output is rendered as React text, not HTML. Input, output and provider errors are not logged by the handler.

The OpenAI request uses `gpt-4o-mini`, a strict JSON schema, `store:false`, an 1,800-token output ceiling and a 20-second timeout. The quota request has a five-second timeout; the browser has a 25-second request timeout. There is no automatic retry or WhatsApp send. Suggested wording remains something the user must review and choose themselves; the model is instructed not to invent facts, turn refusals into agreement, diagnose, shame or weaken a safety boundary.

## Configuration and data

Required **server-only** configuration on the Planet Vercel project:

- `OPENAI_API_KEY`
- existing `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`

No credentials are included in source, URLs, browser bundles, screenshots or this document. Provider configuration and live provider verification remain pending explicit authorisation for credential reuse. Do not merge/publish the Workshop entry until the live provider setup has been authorised and a synthetic end-to-end rewrite succeeds.

Quota reservations reuse the existing service-role-only `reserve_signup_send(jsonb)` function and expiry cleanup, with an independent `tone-check:v1` HMAC namespace. Limits: 3 requests/minute and 20/day per ingress IP, and 200/day for the tool overall. Raw IP addresses and message text never enter these counters. Only the Vercel-overwritten ingress header is used for IP differentiation; missing ingress identity falls into a conservative shared bucket. This does not change sign-in quota keys or the central member database. No migration or new service is needed. The production function was checked read-only: service-role execution allowed, anonymous/authenticated execution denied.

The tool never saves drafts or rewrites to a SOR7ED database, localStorage or sessionStorage. OpenAI necessarily processes the submitted draft; `store:false` is not a promise of zero provider retention. Provider processing and temporary keyed security counters are disclosed before the submit button action and in both site privacy notices. Avoid suggesting that all text stays on-device or that a rewrite is sent automatically.

## Verification

- Seven domain/route/quota tests in `planet/lib/tools/toneCheck.test.js`: validation, untrusted-data separation, bounded private responses, origin/format/body-size rejection before provider use, quota denial, unavailable protection/configuration, malformed/refused/truncated/provider/network failures and keyed quota isolation.
- `planet/scripts/verify-tone-check.py`: synthetic Chromium responses, no load-time requests or storage, selected goal/recipient, results, clipboard failure/manual selection, stale copy prevention, edits during pending requests, HTTP/network recovery, empty-input feedback, 320/390/860/1280px light/dark layouts and Workshop discovery. Local Axe WCAG A/AA check passed for the tool.
- Planet lint/tests/typecheck, both website production builds and root workspace typecheck. No real user drafts or WhatsApp messages were sent in these tests.
- No live OpenAI call or credential change has been performed. The provider setup must be completed before this can be called a live working rewrite tool.

Run the browser test with local Planet on 127.0.0.1:3182 and hub web on 127.0.0.1:3180, Python Playwright and Chromium installed. It mocks only the local Tone Check API. Do not point its synthetic fixture at production to claim real-provider verification.

# Error-path audit follow-up — 10 December 2026

The supplied interaction audit reviewed `6818f38`. The webhook inbox, STOP retry/deduplication and one-partner-per-member fixes were already released through PRs 83–84, with both production migrations applied and no membership conflicts. This follow-up addresses the remaining reproduced interaction defects. No additional database migration or provider message is needed.

## Changes

- Saved-link Continue retains the same-origin POST and passive-load exclusion. The POST returns a non-cacheable landing document whose script opens the validated destination, with a real link as the no-JavaScript fallback. This avoids Chromium applying `form-action 'self'` to an external HTTP redirect chain. The global CSP is unchanged; it is not expanded to allow arbitrary form targets or framed account pages.
- A demo widget inside the builder asks its trusted parent to navigate after popup blocking. The builder checks the frame source, exact origin and `/save/demo` path. Clipboard failures offer manual copying. Radio groups support arrows, Home/End and a single tab stop.
- Mobile local library writes are awaited and serialised against the latest durable state. Failed writes leave both the visible saved library and disk unchanged; add/edit/delete/restore/clear no longer announce success prematurely. The global storage alert covers favourite and sort changes. Corrupt/partially invalid initial data is preserved, available for manual copying, and blocks ordinary mutations. Only explicitly confirmed restore/clear can replace it. Backup preview and restore use the same record, ID and URL validation. Save/delete return to On device, whitespace/credential/unsafe URLs are rejected, and browser Account navigation uses the same tab.
- Household disables writes after a read/validation failure, preserves the warning, and offers reload rather than a destructive Retry save. In-memory edits are explicitly described as unsaved.
- Team removals/revocations update rows only after server success, handle network failures and timeouts, and retain failed rows. Newly created invites are refreshed using their real server IDs. Invite acceptance handles network failures with Retry. Account loading has Retry, failed analytics display Unavailable, and a successful extension status retry clears stale errors.
- Self-Perception round-two Back returns to the previous round's reveal. Failed session persistence stays visible with Retry. Brain Type, Self-Perception, Money Reset scripts and Task Breakdown display manual-copy feedback on clipboard failure.
- All five legacy history readers retain prior entries and surface load errors. The Decision Journal delete error is visible without an assessment result. Current no-account tool routes remain unchanged.
- Extension acceptance clears the global error badge. Chrome/Firefox packages are version **0.2.11**; packaging does not publish to either store.

## Validation

- Root workspace and mobile TypeScript checks; web production build; Planet production build using Webpack; Planet lint/tests; mobile Android/iOS/web JavaScript export.
- Seven new library-store tests cover quota failures, all mutation types, queued writes, malformed/partially invalid data, read failure, backup validation and URL validation. Existing mobile tests, widget navigation suite and extension packaging/capture suites also pass.
- Chromium with synthetic local API: external Continue navigation with the production-equivalent same-origin header and unchanged CSP; blocked demo popup; radio keyboard; clipboard failure; corrupt Household data; team HTTP/network failure; account and invite retry.
- Chromium against mobile web export: initial library smoke test, invalid URL, failed save retaining form, successful save returning to On device, corrupt data preservation and full backup preview validation. The supplied `audit-mobile-test.cjs` was adapted to the available Chromium/Playwright installation and extensionless Expo routes.
- Chromium Self-Perception: round-two Back/forward and injected quota failure.

A pre-existing React #418 hydration warning on direct mobile-web navigation to Add link was reproduced in both the previous export and this export. It is separate from the tested storage failures. Physical Android/iOS, native share sheets, hardware Back and real WhatsApp delivery remain manual release checks. **The Google Play 1.1.1 (5) binary already in review is unchanged**: these mobile source changes require a new native release. No store submission was performed.

## Browser regression commands

Python Playwright and Chromium are required. These tests use local synthetic data; never point the mock flows at production.

1. Start `python3 scripts/fixtures/error-paths-api.py` on 127.0.0.1:3181.
2. Start web on 127.0.0.1:3180 with `API_INTERNAL_URL=http://127.0.0.1:3181`, `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:3181`, `NEXT_PUBLIC_WEB_ORIGIN=http://127.0.0.1:3180` and a synthetic `CLICK_TRACKING_SECRET`.
3. Run `python3 scripts/verify-web-error-paths.py`.
4. Start Planet on 127.0.0.1:3182 and run `python3 planet/scripts/verify-reflection-errors.py`.
5. Export mobile web, serve it with extensionless route-to-HTML mapping on 127.0.0.1:3184, then run `python3 mobile/tests/browser-error-paths.py`. `/local` must serve `local.html` without changing the URL; navigating to `/local.html` is not a valid Expo route.

The browser scripts accept `ERROR_WEB_BASE`, `ERROR_PLANET_BASE` and `ERROR_MOBILE_BASE`; the web fixture is intentionally fixed to ports 3180/3181. The existing native tests are not replaced by these browser checks.

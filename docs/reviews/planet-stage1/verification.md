# Stage 1 verification

- Source histories: both old Planet main and the nine-commit design tip are ancestors of the review merge.
- Locked paths: all eight match hub baseline; six existing files are byte-identical and two absent paths were not recreated. Owner confirmed the current hub webhook.
- Hub boundary: no changes to `web/`, `api/`, `core/`, `types/`, `worker/`, mobile, extension or production workflows.
- Full dependency installation: attempted; failed with workspace `ENOSPC`. Existing dependencies with an identical package lock and Next.js 16.4.4 were reused through an ignored local symlink. No dependency upgrade was made.
- `npx tsc --noEmit -p .`: passed.
- `npm test`: 253 tests passed, 0 failed. Includes fresh-publication read-only tests, public/private-field projection tests and request isolation tests.
- `npx next build`: local Turbopack could not resolve the external shared dependency symlink.
- `npx next build --webpack`: passed, including TypeScript and all generated routes.
- Fresh-install Vercel/default build: passed on code snapshot `4c535336f7da976b7dc75c806fa444455b10c2e5`, deployment `dpl_AED36Ky4W9NMC7j8DC9zY4nEeXBo` (Preview target, never promoted).
- Planet CI typecheck, all 253 tests and lint: passed on that code snapshot. Hub CI and both Vercel builds also passed.
- Actual Vercel browser checks at 390px and 1440px: real Published Guide, catalogue, About and Brain Type render successfully; no horizontal overflow or JavaScript errors.
- Read-only checks: save controls open no popup; browser write attempts are blocked; server-side save and auth routes return the preview-only response. No client writes were observed.
- Guide example: `/guidebooks/financial-avoidance-trauma-response`, selected dynamically from fresh Published Notion data (not a hard-coded publication bypass).
- Screenshots: `guide-390.png`, `guide-1440.png`, and corresponding About/catalogue/quiz captures are retained in workspace Stage 1 review artifacts.
- Production verification after preview deployment: hub main remains `9c99409`; Planet alias remains `dpl_DNZBqpksfAbTxZ87tnj7uB64Fcpq`; hub alias remains `dpl_DBqrpEpLJ2DnqKciAzuBazMypb3t`. Draft PR remains open and unmerged.
- Vercel authentication stays enabled. A temporary, scoped share link was created for the review alias; its access token is not committed.

No migration, Notion edit, production promotion, alias change, repository archival or source-job cutover was performed.

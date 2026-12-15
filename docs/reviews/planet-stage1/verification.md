# Stage 1 verification

- Source histories: both old Planet main and the nine-commit design tip are ancestors of the review merge.
- Locked paths: all eight match hub baseline; six existing files are byte-identical and two absent paths were not recreated. Owner confirmed the current hub webhook.
- Hub boundary: no changes to `web/`, `api/`, `core/`, `types/`, `worker/`, mobile, extension or production workflows.
- Full dependency installation: attempted; failed with workspace `ENOSPC`. Existing dependencies with an identical package lock and Next.js 16.4.4 were reused through an ignored local symlink. No dependency upgrade was made.
- `npx tsc --noEmit -p .`: passed.
- `npm test`: 253 tests passed, 0 failed. Includes fresh-publication read-only tests, public/private-field projection tests and request isolation tests.
- `npx next build`: local Turbopack could not resolve the external shared dependency symlink.
- `npx next build --webpack`: passed, including TypeScript and all generated routes.
- Fresh-install Vercel/default build: passed for the first review deployment, including the default Turbopack build. A subsequent review-only public-content adapter is being verified on the updated deployment.
- Planet CI typecheck/tests/lint and hub CI: passed on the first review commit.
- Browser checks: pending updated deployment; this report will be updated with their results.

No migration, Notion edit, production promotion, alias change, repository archival or source-job cutover was performed.

# Audit follow-up — 8 December 2026

The report audited `9050e442`; this change starts from `315d76a` after the Links naming update.

## Resolved in source

- Removed the return-visit percentage. API `returnVisits.conversionRate` is now `null`; counts are explicitly historical tracked-link confirmations. Direct WhatsApp/account destinations remain direct, and passive loads/crawlers still cannot count as opens.
- Normalize only the known production apex script origin to `https://www.sor7ed.com`. Exact popup source, canonical origin, flow ID, demo flag and accepted status remain required. Embed examples and the builder use www.
- Publisher API-key onboarding returns to `/dashboard` after sign-in.
- Builder foreground/background colours provide readable controls and copy on its black page. Widget accessible names use all visible label text.
- Demo shows the original destination and Open card action, with explicit simulation wording.
- Invitations use 256-bit tokens and require the invited Google-verified email. Transactional locks prevent duplicate acceptance and serialize acceptance across partners for one identity. Existing 16-character links still work through auth; new links use 64 characters.
- Member removal locks the partner row and rechecks the caller and remaining admins inside one transaction.
- Runtime requires Node >=22.13. Added Workshop and builder to sitemap, canonicals for builder/demo/terms, specific sign-in metadata, and fixed flex alignment warnings. Documentation reflects direct-link delivery and lean-mode limits.

## Dependencies

Next.js 15.5.29, glob 14.0.8, minimatch 11.0.11, cross-spawn 7.1.2, Drizzle Kit 0.31.11 and PostCSS 8.5.34. Removed the minimatch override. An explicit root glob dependency and override keep fresh installs on the patched 14.0.8 release while @fastify/static stays on CommonJS-compatible 10.1.3: later 10.1.x versions pull content-disposition 3, which fails the Vercel-compatible import check. Scoped PostCSS keeps Next's older exact dependency on the compatible patched 8.x release. Mobile cross-spawn updated within its existing 7.x range.

Root production `npm audit --omit=dev`: zero advisories. Full root audit retains four moderate findings through Drizzle's deprecated esbuild loader. Mobile retains four moderate findings through Expo fingerprint/minimatch. Suggested major downgrades were not applied. Resolve those with a separately tested toolchain upgrade; zero production advisories does not prove absence of vulnerabilities.

## Repository and release limits

GitHub refused access to branch protection with HTTP 403 (`Resource not accessible by integration`). An administrator must apply required Save flow `test` checks and disable force pushes/deletion on main. Save flow CI now runs on every PR/push, including Planet-only changes, so that check can safely be required. Active branches/worktrees were retained rather than deleting unreviewed work.

Still required: real-device WhatsApp save/session reopening/STOP/resend/delivery tests, actual browser toolbar UI, physical Android/iPhone sharing, a real publisher installation and exhaustive Planet Sorted testing. No live WhatsApp messages were sent by these tests. Browser verification used a third-party fixture, not a customer installation.

## Verification

- 225 API/core tests passed, including real disposable-Postgres invitation and removal races.
- Extension/widget suites, typecheck, lean-mode integration and production builds passed.
- Mobile typecheck, nine tests, SDK dependency compatibility and all three platform exports passed.
- Real Chromium publisher fixtures completed using both apex and canonical script URLs. Builder WCAG A/AA checks and phone-width layout checks cover all supplied presets.

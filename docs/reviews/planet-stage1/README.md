# Stage 1 — Planet consolidation review

**Preview only. Nothing merged to main, promoted, migrated, archived or changed in production.**

## Source snapshots and preserved history

- Hub baseline: `9c9940928c3148524f61f9b63a775b2c48a4459e`.
- Old Planet main: `87a7efc116f8313e706d6bbea0366015ad2e0c0b`.
- Guide design: `c19bbd89287f60a72fd169821aa9232a6b042191`.
- Shared imported ancestor: `4a407e9858887a8b2b989ae790b3a44ad6718bd8`.
- Main assets imported in a two-parent subtree merge (`4ea543b`); all nine guide-design commits remain ancestors through the second merge (`cd935bc`).
- The design branch was 9 commits ahead and 2 behind old Planet main. Both source tips are preserved; no upstream history was rewritten.
- Old main contributed 255 image assets and no application-code changes. The working tree retains the hub's existing application updates and intentionally removed media/gitlink.

## Deployment correction

The handover's old-repository deployment claim was stale. Both Planet domains already point to Vercel project `planet`, whose production deployment uses `claudiokurath/sor7ed.hub` main. The verified production snapshot was `9c99409` (`dpl_DNZBqpksfAbTxZ87tnj7uB64Fcpq`). No Git connection, environment, domain or production alias was changed for Stage 1. Old-repository jobs/archival have **not** been migrated or completed.

## Locked files

All eight locked paths match the hub production baseline, including paths already absent (not recreated). Every existing locked file is byte-identical. All but the webhook also match the old source. The WhatsApp webhook differs between copies: the hub handles all inbound messages, awaits delivery forwarding, checks consent writes and returns retryable failures; the old source handles the first message and acknowledges errors. The owner explicitly confirmed **keep the current live hub webhook**. No locked file was edited.

## Merge conflicts

27 files changed on both lines of development. Git automatically combined nine without textual conflicts. Eighteen conflicted. Three naming-only conflicts follow the handover's explicit Tools / Guides labels. The other fifteen files are held at the current hub versions **for the preview only**, pending owner decisions. This is not a claim that every design change is reconciled.

Guide detail pages and non-conflicting pages use the imported design. Conflicted catalogue/category/legal/tool sections may still use their current hub layout or wording. In particular, the preview does not silently discard analytics disclosures, clipboard errors or saved-history failure states.

| File | Current hub side | Incoming design side | Preview status |
|---|---|---|---|
| `planet/app/category/[slug]/page.tsx` | Existing category header and ContentCard grid. | S7Cover and new PreviewCard category grids. | Current hub file retained; owner decision pending. |
| `planet/app/cookies/page.tsx` | 14 December policy with optional analytics consent and withdrawal. | August policy framed with Guide parts; says only necessary cookies. | Current hub file retained; owner decision pending. |
| `planet/app/globals.css` | Current logo dimensions, existing global styles and branding. | New logo dimensions/background treatment and high-contrast global styles. | Current hub file retained; owner decision pending. |
| `planet/app/install/page.tsx` | Current install instructions, Guides wording and standalone page. | Shared Guide frame/action card; older Guidebooks wording. | Current hub file retained; owner decision pending. |
| `planet/app/manifest.ts` | Toolbox and Guides shortcut labels. | Tools and Guidebooks shortcut labels. | Naming rule applied: Tools / Guides; remaining behavior kept. |
| `planet/app/privacy/page.tsx` | 14 December policy including optional website analytics disclosure. | August policy on the new frame, with different data-sharing claims. | Current hub file retained; owner decision pending. |
| `planet/components/BiometricStateApp.tsx` | Keeps the saved-history error state rather than pretending history is empty. | White high-contrast styling, but omits that error-state branch. | Current hub file retained; owner decision pending. |
| `planet/components/BrainDumpSorterApp.tsx` | Keeps the saved-history failure message. | White high-contrast styling, but omits that error-state branch. | Current hub file retained; owner decision pending. |
| `planet/components/CatalogBrowser.tsx` | Current ContentCard grid with synced cover images and copy fallback. | New PreviewCard grid and motion component. | Current hub file retained; owner decision pending. |
| `planet/components/CollectionCatalog.tsx` | Current collection headings and existing catalogue presentation. | New S7 heading treatment and shared-frame catalogue. | Current hub file retained; owner decision pending. |
| `planet/components/DecisionParalysisApp.tsx` | Keeps the saved-journal failure message. | White high-contrast styling, but omits that error-state branch. | Current hub file retained; owner decision pending. |
| `planet/components/FinancialAutopilotApp.tsx` | Keeps the saved-plan history failure message. | White high-contrast styling, but omits that error-state branch. | Current hub file retained; owner decision pending. |
| `planet/components/GammaCollectionPage.tsx` | Current authored collection introduction and existing catalogue shell. | Wide S7Page with cover, summary and new preview cards. | Current hub file retained; owner decision pending. |
| `planet/components/SmartNav.tsx` | Current navigation implementation, with Toolbox label. | Same overlapping entry renamed Tools. | Naming rule applied: Tools / Guides; remaining behavior kept. |
| `planet/components/TaskBreakdownWizardClient.tsx` | Keeps the copy-error alert before the tool heading. | Adds the data-s7-hero marker to the heading, omitting the alert in that hunk. | Current hub file retained; owner decision pending. |
| `planet/components/WeeklyWinsApp.tsx` | Keeps the saved-history failure message. | White high-contrast styling, but omits that error-state branch. | Current hub file retained; owner decision pending. |
| `planet/docs/planet-sorted-master.md` | Existing hub-integrated product history and preview decisions. | New native Guide/shared-template design history. | Current hub file retained; owner decision pending. |
| `planet/lib/seo.ts` | Existing structured-data breadcrumbs call Tools Toolbox. | Breadcrumb label becomes Tools. | Naming rule applied: Tools / Guides; remaining behavior kept. |

The retained collection component needs its original `GammaCollectionPage.module.css`; that supporting stylesheet is restored with it rather than leaving a broken import.

The zero-context source comparison for these files is in [source-conflicts.patch](source-conflicts.patch). It is a review artifact, **not** a patch to apply wholesale.

## Read-only preview protection

On Vercel preview target **and** branch `planet-merge` only:

- Publication checks read fresh Published Notion slugs without database reconciliation, unpublishing, storage uploads or audio copies. Source failures still fail closed.
- Mutating requests, member/auth redirect routes and non-image API routes (including auth, cron, payment and messaging) are blocked before handlers run.
- Browser forms, outbound account/resource navigation and save controls are disabled. A visible review notice explains this; no credentials are exposed to clients.
- Production and other branches retain existing behavior. No migrations were applied.

The protected review index is `/stage-1-review`; it does not exist on production. Normal guide/tool pages still use fresh publication checks, not hard-coded publication bypasses.

Vercel exposes the Supabase credentials to production only. This preview therefore reads a strict allowlist of public Published Notion fields directly (title, public Blog Post, summary, category and public media). It excludes private Protocol and Protocol Gamma fields. No credentials were copied, no preview database was provisioned, and no live reconciliation was run. The catalogue and guide/tool route data adapters are review-only; production data paths remain unchanged.

## Stage boundaries

This is Stage 1 only. The `Neat scale` block from the design branch is intentionally still present; its removal belongs to Stage 3. No Pages database, CMS table, schema migration, Notion content edit, repository archival, job cutover or hub-template rollout was performed. The `larger-videos` branch remains untouched. The imported deep-dive-audio migration is not applied or trimmed; dependency/security upgrades remain a separate task.

## Verification

See `verification.md` for install, typecheck, test, build and browser results. The full dependency install hit the workspace disk limit; checks reused an existing installation with the identical lockfile and matching Next.js version. Local Turbopack cannot resolve that external dependency symlink, so the local production check uses Webpack; the Vercel deployment uses a fresh install/default build.

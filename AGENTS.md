# Current product name

Owner decision: the app and extensions are **Keep It**, with **Save to WhatsApp** as subtitle/action copy. SOR7ED remains the parent/account brand. Preserve all existing app, extension, Expo, signing and deep-link identifiers. This supersedes older “Links by SOR7ED” display-name instructions below.

# Latest owner decision — native Button content

Guides and quizzes stay public. Protocol text and tool runtimes require the central Button resource grant. All public content moves to sor7ed.com, with matching permanent Planet redirects. Notion supplies native content and audio; do not depend on Gamma. Central account/WhatsApp/library authority remains unchanged. This supersedes older separate-host/public-tool instructions. Roll out prepared content assets first, hub routing second, Planet redirects last.

# Agent notes — SOR7ED

Latest Workshop decision: remove the Tools/Guides navigation-card pair from Workshop too. After its video and white introduction, show the tool/guide preview catalogue directly. Keep Tools and Guides in the burger navigation.

Latest owner consistency decision: homepage = aligned video, white introduction, short quiz introduction, quizzes, white Keep It ending. Remove the Tools/Guides entrance pair from the homepage and keep both links in the burger menu. Quiz results bridge to relevant published tools/guides. All public content families use cover/title → separate white explanation → black/outlined content → white next-step ending. No standalone Tone Check promotion. Landscape preview grids are three/two/one at desktop/tablet/phone widths, preserving artwork. The 1240px content rail with 28px gutters remains authoritative. See docs/design/public-page-system.md for templates and existing Notion CMS fields. This supersedes older homepage entrance-pair and Tone Check promotion instructions.

Latest homepage decision: replace the Workshop/Links entrance pair with the existing supplied Tools/Guides navigation cards, linking directly to Planet public collections. Keep the video and white introduction first, then the cards and quizzes. Mention Links by SOR7ED in the final white card instead of the opening introduction. Preserve supplied card artwork, dimensions, motion and shared alignment.


## Product boundary
Owner decision, 28 November 2026: keep the button's existing member database as the account authority. Move legacy website member records into it; Planet Sorted remains a separate public project with no signup. One SOR7ED account includes the button, extension and app. The existing Notion CRM projection remains in place until the HubSpot handoff is verified. Do not migrate the button database to Supabase. See `docs/member-database-consolidation.md` for transfer and verification.
SOR7ED's main hub is sor7ed.com: central member account, Button and SOR7ED Links extension. PlanetSorted remains a separate public tools/guidebooks website, with no separate member sign-in.
Owner decision, 4 December 2026: one repository. Planet Sorted's code now lives in `planet/` (imported with full history). Deployments, domains, databases and auth stay separate. `planet/AGENTS.md` holds Planet Sorted's own rules and applies to everything under `planet/`. See `docs/monorepo.md`.

Owner decision, 6 December 2026: SOR7ED.com is the main entrance. The Planet homepage redirects to it, while existing public content routes continue working. Quiz previews appear only on the hub homepage at `#quizzes`; tools and guidebooks have their own links.

Owner decision, 10 December 2026: HubSpot is the chosen member/contact CRM. The central SOR7ED database remains the authority for identity, saved history and WhatsApp consent. Notion continues supplying public tools/guides content. Prepare and verify the HubSpot contact mapping/import before changing the existing CRM synchronization; no automatic HubSpot sync is configured yet. CRM edits must not authenticate a person, merge accounts or silently change WhatsApp consent. See `docs/hubspot-crm-setup.md`.

## Brand
Owner card finish, 17 December 2026: black homepage and Workshop navigation cards use pure #000 backgrounds without a whole-card colour filter, with a persistent yellow outline and no offset shadow. Desktop pointer hover/focus has a small 4px lift; touch cards keep still edges and internal artwork motion. The two-card groups use compact 380px desktop tracks instead of filling half a 1240px rail. Remove the homepage “Optional reflections…” line; keep reflection guidance inside the quiz experiences.
Owner follow-up, 17 December 2026: the homepage has the re-uploaded Workshop/Links card pair with full-size labels; Account stays in the burger menu. Workshop starts with its aligned video, then white introduction, Tone Check, the supplied Tools/Guides pair and separate catalogues (no Account shortcut). Use the latest uploaded Workshop/Links, Tools/Guides, quiz and tool/guide-preview HTML artwork; source scripts are replaced with scoped motion hooks. Keep the black canvas and 1240px content rail with 28px gutters. Guide title cards reuse catalogue SVG artwork, followed by a white description/audio panel and the existing public Blog Post body, ending in the white protocol card. Mobile protocol actions remain reachable without changing delivery/session rules. This supersedes the older three-item homepage/Workshop navigation groups.
Account media update: the supplied 1.mp4 is the Account hero (1920×1080, about 32 seconds), above the white introduction. Keep its full 16:9 frame on phones as no portrait variant was supplied. Use the shared loop, mute, play controls and reduced-motion behavior. Keep existing sign-in and account data behavior. Account shortcuts use compact readable cards on small screens. Navigation card backgrounds stay black on hover.
Links steps update, 16 December 2026: three equal white cards across on desktop; readable 16px-minimum supporting text and compact equal-height phone cards instead of oversized empty squares. Preserve supplied SVGs and internal animations. No interactive demo on the Links page.
Mobile symmetry: keep animated card containers on the shared rail on touch screens; animate their internal artwork, without lateral card translation or offset shadows. Preserve desktop behaviour and original artwork.
Latest owner alignment decision, 16 December 2026: page titles and section headings are left-aligned consistently on desktop and mobile, including the Links steps heading. Preserve text alignment inside supplied card artwork. The shared 1240px content width stays unchanged.
Latest owner finishing decision, 16 December 2026: keep every preview page on the same rail and responsive block layout, including Links. Its steps use the full shared rail. Square blocks are three/two/one at desktop/tablet/mobile. Remove the quiz eyebrow “Optional · A little curiosity, no pressure”. End main page content with an aligned white Button/Links action container; Links keeps its existing white install container instead of duplicating the ending.

Latest owner width decision, 16 December 2026: every visible media card, description card and card grid shares a 1240px content width with 28px outer gutters (1296px total rail). Do not retain a separate 680px hero/description column. Keep the supplied cards/artwork intact.

Latest owner page-layout decision, 16 December 2026: page canvases stay black. Main and supporting page templates use a yellow video/image card, a white description card, then three small outlined square blocks. Keep supplied SVGs, captions, card text and artwork proportions unchanged. Landscape content grids use three columns and portrait grids four on desktop; reduce to two/one at tablet/phone widths. The catalogue canvas is black; individual uploaded card designs remain intact. This supersedes earlier white catalogue canvases and large portrait homepage entrance cards. Links keeps the owner's supplied three square steps directly below its description instead of duplicating that group. Firefox is publicly available at the official Mozilla listing and appears alongside Chrome.

Product direction, 15 December 2026 (latest owner clarification): the supplied `SOR7ED-Design-System.zip` / single-file Markdown is the visual master for the whole website, including actual dimensions, not only guide articles. Use one 680px outer content rail with 24px gutters, supplied Anton / Roboto / Jost / JetBrains Mono, 18px/1.65 Roboto body, the reference heading scale, #000 / #141414 / #fff / #FDBA2F, 14px title/action-card corners and a 64px sticky header with a 34px-high centred logo. Do not invent independent spacing or typography per page. Homepage content order (owner update, 16 December 2026): compact landscape video → white introduction card → Account/Workshop/Links cards → quizzes. Apply one modest saturation/contrast lift to cards and media without changing their geometry. Preserve portrait navigation/quiz artwork and 8:5 tool/guide cards; responsive grids must not stretch artwork. Tools and Guides remain separate. Owner-supplied yellow MP4s stay uncropped and aligned to the shared content width: latest 9:16 films on phones up to 600px, existing 16:9 films above 600px. Baked captions are not changed by CSS. Apply the master to the hub public pages, consumer account shell and Planet page frames. Work on `design/supplied-guide-reference` is preview-only until the owner reviews it; no automatic live promotion.
Card design update, 16 December 2026: the owner's `SOR7ED — Three small steps cards.html` and `PLANET SOR7ED — all tools and guides.html` override the shared page rail for those sections only. Use their exact scoped CSS, white square step cards (660px grid, 260px phone grid), white catalogue background, 1240px grid with 520px minimum tracks, 8:5 cards, original SVG artwork and motion. Do not apply shared card colours, filters, typography or dimensions to `.exact-steps` / `.exact-tools`. Production keeps the existing selected published resources. On the isolated owner review branch only, the complete original documents are served through `/design-reference/[name]` and embedded without page CSS overrides; the catalogue includes all 212 supplied previews with status labels. The reference route must return 404 in production or unrelated previews, and must never feed drafts into the live catalogue.

Library direction, 14 December 2026 (still applies): in-product language “Keep the useful bit close so you can return to it when you’re ready. Less hunting, less pressure.” Personal notes and explicitly saved tool snapshots belong to the owner’s library and chosen WhatsApp message, never public metadata, image cards or publisher analytics. No checkout or automatic reminders in lean mode. See `docs/product-library.md`.

Use **SOR7ED** in visible product names, controls, taglines and brand references. Display headings in capitals using Anton. Use black backgrounds, #141414 charcoal panels, white text and #FDBA2F yellow accents. Leave ordinary uses of “sorted” in prose and registered legal names unchanged. Technical identifiers (repo name, package scopes, cookie names, domain `sor7ed.com`, Meta template names) remain unchanged.

The extension and phone sharing app's customer-facing name is **Links by SOR7ED**, with **Links** as the extension short name (owner decision, 8 December 2026). Put Links first in product titles and OS share entries. Keep the existing extension IDs, mobile bundle/package IDs, URLs and central SOR7ED account. The hub uses SOR7ED in company prose and the original logo. See docs/sorted-hub.md for the current public/member boundary.

## Layout
- `planet/` Planet Sorted website (planetsorted.com) — its own Next.js app, npm install and Vercel project; NOT an npm workspace of this root
- `api/` Fastify — public REST + Meta webhook
- `web/` Next.js — partner dashboard, /save popup, /s/[shortId] OG cards, widget.js
- `worker/` BullMQ consumers
- `core/` Drizzle schema, WhatsApp client/service, enrichment, storage
- `types/` shared DTOs

## Immutable-ish rules
1. WhatsApp 24h session window is enforced only in `core/src/whatsapp/service.ts` + `isWhatsAppSessionOpen`.
2. Meta webhook signature verification must stay on raw body bytes (`api/src/index.ts` content-type parser + `webhook.ts`).
3. Partner save limit is atomic SQL in `api/src/routes/saves.ts` — do not split into check-then-update.
4. CONNECT verify is transactional in `core/src/queries.ts`.
5. `/s/[shortId]` serves OG with the actual destination hostname and shows a destination-confirmation page to people. Only the explicit same-origin POST Continue action redirects; crawlers and passive page loads must never count as opens. This deliberately replaces the old silent redirect after the November 2026 link-disguise audit.

## Secrets
Never commit `.env`, `secrets_for_claude.txt`, or `all_notion_secrets.json`.
If secrets appear in a zip or chat, treat as compromised and rotate.

## Deploy
See **LEAN_DEPLOY.md** for the current lean launch (Vercel API + web, Neon, no worker/Redis/R2). **DEPLOY.md** documents the optional full stack. Quick map: web → Vercel; api+worker → Fly (`fly.api.toml` / `fly.worker.toml`); Postgres → Neon + pgvector; Redis → Upstash.
When web/api are on sibling subdomains, `COOKIE_DOMAIN=.sor7ed.com` must be set on the API.
Production uploads require shared R2 storage for api and worker. Local-disk uploads are development-only; do not add Fly upload volumes.

## Mobile
`mobile/` is a standalone Expo package with its own lockfile, outside the root npm workspaces. Replit is not required. The Account tab displays the existing hosted account using its browser session and WhatsApp sign-in; it must not introduce a second user database or extract session cookies into JavaScript. Original local links remain separate under On device and must not be silently uploaded or deleted. Run mobile typecheck, tests, SDK compatibility and all-platform JS export from `mobile/`. See `mobile/README.md` for Expo/EAS setup and physical-device checks. Android incoming shares and the iOS Share Extension use `expo-share-intent` and require a new native build. An explicit OS share may approve only its matching first-party capture; retain the same flow identity on WhatsApp return and never authorize delivery from an arbitrary deep-link flag.


Owner update: Planet public content works independently of the Button. Blog Post supplies guides; Protocol supplies /protocols/[slug] with the same native guide layout, shared cover artwork, optional existing audio and white closing card. Published interactive tools have public /tools/[slug]/use routes. Public pages do not inject account/save controls; partner integration is a later stage. The central Button service and authenticated embed endpoints remain unchanged.

# SOR7ED

See it. Send it. SOR7ED.

**Useful pages in the WhatsApp chat you already open.** Keep a link now and return to the original page when ready. Publishers add the SOR7ED Button; Links by SOR7ED captures a chosen page from the browser or app. Practical support for brains that work differently, without shame. See [the product scope](docs/product-library.md) for current allowances, commands and future paid-plan ideas.

> **One repository, two websites.** This root is the SOR7ED hub, Button, API and extension (`sor7ed.com`).
> [`planet/`](./planet) is Planet Sorted (`planetsorted.com`), imported with full history on 4 Dec 2026.
> Each keeps its own deployment, database and domain. See [docs/monorepo.md](./docs/monorepo.md).

**Current launch path:** lean mode (Vercel + Neon, no worker/Redis/R2). See [LEAN_DEPLOY.md](./LEAN_DEPLOY.md) and the prioritized next steps in [ROADMAP.md](./ROADMAP.md).

---

## What it does

1. Partner pastes an embed snippet from the dashboard  
2. Visitor clicks **Save to WhatsApp** → popup `/save`  
3. Sign in to the existing SOR7ED account and connect or reopen WhatsApp when prompted.
4. An active WhatsApp conversation receives a card opening the original website directly. Provider acceptance is distinct from delivery.
5. Lean mode has no enrichment worker, scheduled reminders or paid template fallback. The optional full stack can enrich cards and schedule reminders; commands depend on that deployment.
6. Historical `/s/[shortId]` links display the destination. Only an explicit Continue POST records a tracked open; passive loads and crawlers do not count. Uninstrumented destination opens and account-history links are not tracked. Publishers can separately enable seven-day reference tokens on new partner WhatsApp cards; the current widget reports a return only after a visible, focused page receives a trusted interaction. This is off by default and respects Do Not Track and Global Privacy Control. No interstitial or silent redirect is added.

Partner dashboard: saves, unique savers, limited historical tracked-link open counts plus optional 30-day counts of instrumented pages and observed returns (no overall return-visit percentage), monthly save limits, API key rotation, verified allowed domains, embed snippets and team management. Invitations require the named Google-verified email, expire after seven days, and must be shared by the inviting admin. Concurrent removals cannot remove the last admin.

**No-signup demo**: `/demo` embeds the real widget with
`data-demo="true"` — routes to `/save/demo`, a fully client-side
simulation (no account, no real WhatsApp send, nothing written to the
DB) ending in a mockup of the WhatsApp card a real visitor would
receive. Sales/marketing entry point only.

---

## Architecture

```
api/      Fastify  — auth, webhook, saves, partner REST     :3001
web/      Next.js  — /save popup, /s/[id] OG cards, dashboard :3000
worker/   BullMQ   — enrichment, reminders, monthly reset
core/     Shared   — Drizzle schema, WhatsApp, OpenAI, sharp
types/    Shared DTOs
```

**Stack:** Postgres 16 + pgvector · Redis 7 · Google OAuth · Meta WhatsApp Cloud API · OpenAI · sharp

```
Partner site
   │  <script src="https://www.sor7ed.com/widget.js" data-api-key="…">
   ▼
web /save  ──JWT cookie──►  api  ──►  Postgres
                              │
                              ├── Meta WhatsApp (save card)
                              └── Redis/BullMQ ──► worker (enrich)
```

---

## Quick start (local)

**Requirements:** Node 22.13+, Docker (Postgres + Redis)

```bash
cp .env.example .env
# fill JWT_SECRET at minimum:  openssl rand -hex 32
# optional for full flow: Meta + Google + OpenAI keys

npm install
npm run dev:infra          # postgres + redis
DOTENV_CONFIG_PATH="$PWD/.env" npm run db:migrate  # pgvector + schema

# three terminals
node --env-file=.env --import tsx --watch api/src/index.ts  # :3001
node --env-file=.env node_modules/next/dist/bin/next dev web # :3000
node --env-file=.env --import tsx --watch worker/src/index.ts
```

Open http://localhost:3000/dashboard → Google login → create partner → copy embed.

### Meta webhook (local)

Point Meta at a public tunnel to `POST/GET /webhook/whatsapp` on the API  
(e.g. `cloudflared tunnel --url http://localhost:3001`).

Verify token = `META_WEBHOOK_VERIFY_TOKEN`. App secret = `META_APP_SECRET`.

### WhatsApp templates (production)

Approve in Meta Business Manager (language `en_GB`):

| Name | Use |
|---|---|
| `sor7ed_saved_card` | Outside 24h window — header IMAGE + body (partner, title) + URL button → `s/<shortId>` |
| `sor7ed_reminder` | Scheduled reminders — body (title, url) |

Template URL button base must match `BASE_URL` (e.g. `https://sor7ed.com/`).

---

## Production deploy

**Full step-by-step:** see **[DEPLOY.md](./DEPLOY.md)** (Vercel + Fly.io + Neon + Upstash).  
**Lean launch:** see **[LEAN_DEPLOY.md](./LEAN_DEPLOY.md)**.

### Recommended split

| Piece | Host |
|---|---|
| `web` | Vercel → `sor7ed.com` (`web/vercel.json`) |
| `api` | Fly.io → `api.sor7ed.com` (`fly.api.toml`) |
| `worker` | Fly.io background (`fly.worker.toml`) |
| Postgres | Neon (pgvector enabled) |
| Redis | Upstash |
| Uploads | Shared Cloudflare R2 bucket/public URL for API and worker; local disk is development-only |

```bash
# API
fly deploy -c fly.api.toml --app sor7ed-button-api

# Worker
fly deploy -c fly.worker.toml --app sor7ed-button-worker

# Web — import repo in Vercel, Root Directory = web
```

### Required production env

See `.env.example` and the env matrix in DEPLOY.md. Fail-fast checks run at api/worker boot when `NODE_ENV=production`.

Critical:

- Both processes: `DATABASE_URL`, `REDIS_URL`, `BASE_URL` (public web), `API_BASE_URL` (public API), `META_WHATSAPP_TOKEN`, `META_WHATSAPP_PHONE_ID`
- Both processes: `R2_BUCKET`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_PUBLIC_URL`; use the same bucket and publicly reachable image URL
- API: `JWT_SECRET`, `WEB_ORIGIN`, `META_WEBHOOK_VERIFY_TOKEN`, `META_APP_SECRET`, `META_WHATSAPP_DISPLAY_NUMBER`, Google OAuth (authorized redirect: `{API_BASE_URL}/api/auth/google/callback`)
- API: `COOKIE_DOMAIN=.sor7ed.com` when web + api are sibling subdomains (so `sor7ed_session` is shared)

### Google OAuth

Authorized JavaScript origins: web origin  
Authorized redirect URI: `{API_BASE_URL}/api/auth/google/callback`

### Embed for partners

```html
<script
  src="https://www.sor7ed.com/widget.js"
  data-api-key="PARTNER_KEY"
  data-style="pill"
  data-label="Save it"
  data-sub="to WhatsApp"
  data-color="#FFBA2E"
  async
></script>
```

Publishers can build their own version (style, size, corners, colours, words) at `/button/make`
or in their dashboard. All options: [docs/button-styles.md](docs/button-styles.md).

Optional: place buttons with `<div data-sor7ed data-title="…" data-url="…"></div>`.

---

## Commands

| Script | What |
|---|---|
| `npm run dev:infra` | Postgres + Redis |
| `npm run dev:api` / `dev:web` / `dev:worker` | Local processes |
| `npm run db:migrate` | Apply Drizzle migrations |
| `npm run typecheck` | All workspaces |
| `docker compose up -d --build` | api + worker + infra |

---

## Security notes

- Meta webhook HMAC (`META_APP_SECRET`) on every inbound POST  
- Partner monthly limits atomic (`UPDATE … WHERE saves < limit`)  
- CONNECT tokens single-use, 15 min expiry, transactional verify  
- Session JWT in httpOnly cookie (`sor7ed_session`)  
- Rate limits on authenticated save routes  
- **Never commit `.env`**. Rotate any keys that ever lived in a local zip or chat upload.

---

## Relationship to Planet Sorted

| | Sorted (this repo) | planetsorted |
|---|---|---|
| Purpose | Partner save-any-URL → WA library | Lab tools/articles → WA |
| Auth | Google OAuth | Magic link (Supabase) |
| DB | Own Postgres + pgvector | Supabase |
| Domain | sor7ed.com (rename pending) | planetsorted.com |

Do not merge codebases casually. Cross-link products in product/marketing only.

---

## License

Private — all rights reserved.

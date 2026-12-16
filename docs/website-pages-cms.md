# SOR7ED Website Pages CMS

The existing Notion **Website Pages** database is the content editor. The hub adds a reusable public page template at `/pages/<slug>`. This extends the existing CMS; it does not create another admin account, member database or publishing service.

This work is on the design review branch. No production settings or Notion schema have been changed. The new hub reader needs the existing integration to have access to Website Pages, with server-only `NOTION_SECRET` and optionally `NOTION_PAGES_DB_ID` configured for that deployment. Never put the secret in a `NEXT_PUBLIC_` variable.

## Create a future page

1. Duplicate a row in Website Pages.
2. Set **Site** to `SOR7ED` and a unique lowercase hyphenated **Slug** (for example `getting-started`).
3. Fill **Title**, **Tag**, **Lede**, **Body** and **Meta Description**.
4. Optionally set **Video URL**, **Poster URL**, **Cards**, **Button Text** and **Button Link**.
5. Keep **Status** as `Draft` while editing. `Published` makes `/pages/getting-started` available after the five-minute cache expires, once this feature is deployed.
6. To withdraw a page, change it back to Draft. Allow up to five minutes for cached content to expire.

Only a single Published SOR7ED row matching the slug is accepted. Duplicates, drafts, missing required fields and upstream failures show the normal unavailable page; no private body is used as a fallback. Existing hardcoded pages, legal pages, the homepage and all account/save routes are not replaced by CMS content.

## Fields

| Field | Notion type | Required |
| --- | --- | --- |
| Title | Title | Yes |
| Slug | Rich text | Yes |
| Site | Select: `SOR7ED` | Yes |
| Status | Select: `Draft`, `Published` | Yes |
| Tag, Lede, Body, Meta Description | Rich text | Body required |
| Video URL, Poster URL | URL | No; add these optional properties to the database when ready |
| Cards | Rich text, JSON array | No; add this optional property when ready |
| Button Text | Rich text | No |
| Button Link | URL or rich text | No |

Body supports paragraphs separated by a blank line, `## ` headings, `### ` headings and groups of `- ` list lines. It is rendered as React text, never injected HTML. This first version deliberately does not accept arbitrary HTML, CSS or JavaScript. The layout, typography and spacing stay in the shared design system.

Optional Cards example:

```json
[
  {"label":"SOR7ED Workshop","title":"Find your next step.","text":"Tools and guides. Your pace.","href":"/workshop","image":""},
  {"label":"Links by SOR7ED","title":"Keep what matters.","text":"Less hunting, less pressure.","href":"/links","image":""}
]
```

Use up to 12 cards. URLs accept same-site paths or HTTPS, with executable URLs and embedded credentials rejected. Use public licensed media only; never put private files, credentials, protocol content or member information into public CMS fields. Videos remain uncropped, muted and looped; autoplay respects reduced motion and has native controls.

## Preview and scope

`/pages/cms-demo` shows an explicitly labelled public sample **only** on the isolated design preview branch. It is unavailable in production. It does not fetch or publish Notion content.

This is a content CMS for future pages on the existing hub. Deploying a separate future website still needs its domain/deployment and explicit site configuration; this does not create or deploy new websites automatically. No Notion write access is added to the application. Account authority, auth, lean mode, webhook verification and WhatsApp session rules remain unchanged.

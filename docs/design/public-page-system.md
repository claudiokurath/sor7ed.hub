# Public page system

The public site has one presentation sequence: title/preview, separate white explanation, black content with outlined interactive sections, then a white next-step card. The canvas stays black. Card artwork is preserved; a page layout must not stretch or crop it.

## Shared dimensions

- Outer rail: 1296px, including 28px gutters; visible content: up to 1240px.
- Covers, videos, white panels, grids and ending cards share those edges.
- Prose retains a readable inner measure; this does not narrow the outer cards.
- Tool/guide previews: three columns above 1000px, two above 640px, one on smaller screens. Original 8:5 artwork remains intact.
- Headings: Anton, uppercase and left aligned. Article section headings are yellow; white-panel headings are black.
- Persistent header, touch targets, keyboard focus and reduced-motion behavior remain supported.

## Routes and page families

| Family | Implementation |
| --- | --- |
| Hub homepage | Video, white CMS introduction, short quiz introduction, quiz previews, white Keep It ending. Tools and Guides are in the burger menu, not entrance cards. |
| Hub Workshop | Video, white introduction and compact preview grids directly. No Tools/Guides navigation-card pair or standalone Tone Check promotion. |
| Planet Tools / Guides | `GammaCollectionPage`: aligned video, white CMS introduction, three/two/one preview grid, white cross-link. |
| Categories | `S7Page`: cover, white explanation, the same published preview cards, white next-category card. |
| Four quizzes | `QuizPage` and `QuizIntro`: cover, separate white explanation, outlined activity, white ending. Questions, scoring and task rules remain in their existing engines. |
| Quiz results | Relevant tool/guide suggestions, shown only for currently published resources. No automatic navigation or diagnostic inference. |
| Money Reset | Same quiz frame and introduction sequence; existing financial inputs, calculations, sample isolation and browser storage remain unchanged. Removed outdated free/premium marketing from its old landing screen. |
| Guides / protocols | `GuideArticle`: matching preview art, white summary, optional controls-only white audio panel, white-on-black article with yellow headings, white guide/protocol cross-link. Each keeps its own Notion text and audio source. |
| Native interactive tools / Tone Check | `StandaloneToolShell`: matching cover, white explanation, existing functional form/results, white next-step card. |
| About / Start / Contact / Membership / FAQ / Sounds | Existing Website Pages CMS and `CmsPage`; built-in fallbacks use shared page parts. |
| Privacy / Terms / Cookies / Install | Shared frame and white introduction/ending; legal text and installation behavior are retained. Published CMS rows can override the page. |
| Legacy content URLs | Existing redirects remain in place. |

Account, sign-in, grant/embed, administration, send and API routes remain separate functional flows. This layout work does not alter authentication, publication checks, quiz scoring, calculations, consent or delivery behavior.

## CMS editing

Use the existing Notion **Website Pages** database, not a second CMS:
https://www.notion.so/4370d6014acc819587bbc72b766f6e6c

- `Site = SOR7ED`, `Slug = home`: Title and Body control the homepage white introduction. Body supports safe bold formatting.
- `Site = Planet Sorted`, slugs `tools` and `guidebooks`: Title, Tag, Lede and closing Card/Button fields control collection copy.
- Quiz slugs `brain-type`, `hidden-strength`, `self-perception-gap`, `procrastination-animal`: Title, Tag, Lede and closing Card/Button fields control presentation. They do not change questions or scoring.
- Optional `tools/<slug>` rows override native tool presentation; otherwise the tool's published Workshop row supplies its title and summary.
- Presentation-only rows may omit Body; ordinary CMS pages still require Body.
- Only Published rows are eligible. Duplicate page slugs fail closed to built-in copy. Copy failures fall back to built-in text; content publication failures do not expose stale resources.
- CMS copy is cached for five minutes. Workshop publication checks remain independent.

Guides still use **Blog Post**, protocols use **Protocol**, and their audio fields remain **Deep Dive Audio** and **Protocol Audio**. The Button stays a separate integration.

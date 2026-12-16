/** Public presentation data only. Never put account, consent or delivery state in this CMS. */
export interface WebsiteCard { title: string; text: string; label: string; href: string; image: string }
export interface WebsitePage { slug: string; title: string; tag: string; lede: string; body: string; metaDescription: string; video: string; poster: string; cards: WebsiteCard[]; buttonText: string; buttonLink: string }
type Text = { plain_text?: string };
type Prop = { type?: string; title?: Text[]; rich_text?: Text[]; url?: string | null; select?: { name?: string } | null };
function text(p?: Prop): string { return p?.type === 'url' ? p.url?.trim() ?? '' : (p?.title ?? p?.rich_text ?? []).map(t => t.plain_text ?? '').join('').trim(); }
export function safePageLink(value: unknown): string {
 if (typeof value !== 'string' || /[\u0000-\u0020\\]/.test(value)) return '';
 if (/^\/(?!\/)/.test(value)) return value;
 try { const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password ? u.href : ''; } catch { return ''; }
}
export function parseWebsitePage(props: Record<string, Prop>, expectedSlug: string): WebsitePage | null {
 if (props.Status?.select?.name !== 'Published' || props.Site?.select?.name !== 'SOR7ED') return null;
 const slug = text(props.Slug), title = text(props.Title), body = text(props.Body);
 if (slug !== expectedSlug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !title || !body) return null;
 let cards: WebsiteCard[] = [];
 try { const input: unknown = JSON.parse(text(props.Cards) || '[]'); if (Array.isArray(input)) cards = input.slice(0,12).flatMap(c => {
  if (!c || typeof c !== 'object' || typeof c.title !== 'string') return [];
  const href = safePageLink(c.href); if (!href) return [];
  return [{ title:c.title.slice(0,160), text:typeof c.text === 'string' ? c.text.slice(0,600) : '', label:typeof c.label === 'string' ? c.label.slice(0,80) : '', href, image:safePageLink(c.image) }];
 }); } catch { /* Malformed optional cards must never take down a page. */ }
 return { slug,title:title.slice(0,200),tag:text(props.Tag).slice(0,100),lede:text(props.Lede).slice(0,1000),body:body.slice(0,50000),metaDescription:text(props['Meta Description']).slice(0,300),video:safePageLink(text(props['Video URL'])),poster:safePageLink(text(props['Poster URL'])),cards,buttonText:text(props['Button Text']).slice(0,100),buttonLink:safePageLink(text(props['Button Link'])) };
}

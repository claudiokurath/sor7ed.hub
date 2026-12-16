import { isDesignPreview } from '../../../lib/design-preview';

/** Never expose the owner’s full unpublished preview catalogue on production. */
export async function GET(_request: Request, {params}: {params: Promise<{name:string}>}) {
 if (!isDesignPreview()) return new Response('Not found',{status:404});
 const {name} = await params;
 if (name !== 'steps' && name !== 'catalogue') return new Response('Not found',{status:404});
 const {html} = name === 'steps' ? await import('../../../lib/design-reference/steps') : await import('../../../lib/design-reference/catalogue');
 return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':"default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'"}});
}

import 'server-only';
import { parseWebsitePage, type WebsitePage } from './page-model';
import { isDesignPreview } from '../design-preview';

/** Reuses the existing Website Pages database; no second CMS or user system. */
export async function getWebsitePage(slug: string): Promise<WebsitePage | null> {
 // Explicit, public sample only on the isolated review branch; never a live CMS fallback.
 if (slug === 'cms-demo' && isDesignPreview()) return {
  slug,title:'Your next useful page.',tag:'SOR7ED · CMS preview',lede:'One shared design. Content you can edit in Notion.',
  body:'This is a preview sample, not a published Notion page. Future pages use the same typography, widths and spacing.\n\n## Keep the useful bit close.\n\nEdit the title, introduction, body and cards in Website Pages. Set a page to Published when it is ready; drafts stay hidden. Existing account and delivery flows stay separate.',
  metaDescription:'Private demonstration of the reusable SOR7ED page template.',video:'/media/hero-desktop-music-v5.mp4',poster:'/media/hero-desktop-music-v5-poster.jpg',
  cards:[{label:'SOR7ED Workshop',title:'Find a useful next step.',text:'Tools and guides. Your pace.',href:'/workshop',image:''},{label:'Links by SOR7ED',title:'Keep what matters.',text:'Less hunting. Less pressure.',href:'/keepit',image:''}],buttonText:'Explore Workshop',buttonLink:'/workshop'
 };
 const secret = process.env.NOTION_SECRET;
 if (!secret || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
 const database = process.env.NOTION_PAGES_DB_ID ?? '4370d6014acc819587bbc72b766f6e6c';
 try {
  const response = await fetch(`https://api.notion.com/v1/databases/${database}/query`, {
   method:'POST', headers:{Authorization:`Bearer ${secret}`,'Notion-Version':'2022-06-28','Content-Type':'application/json'},
   body:JSON.stringify({filter:{and:[{property:'Slug',rich_text:{equals:slug}},{property:'Status',select:{equals:'Published'}},{property:'Site',select:{equals:'SOR7ED'}}]},page_size:2}),
   next:{revalidate:300,tags:['website-pages']},signal:AbortSignal.timeout(8000),
  });
  if (!response.ok) return null;
  const data = await response.json();
  // Ambiguous duplicate slugs fail closed rather than showing an arbitrary page.
  if (!Array.isArray(data.results) || data.results.length !== 1) return null;
  return parseWebsitePage(data.results[0].properties,slug);
 } catch { return null; }
}

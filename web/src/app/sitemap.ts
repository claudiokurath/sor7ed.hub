import type { MetadataRoute } from "next";

export const revalidate = 3600;

/** Combine public CMS entries and hub pages; never include grant-bearing URLs. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const response = await fetch('https://planet-mauve-sigma.vercel.app/sitemap.xml', { next: { revalidate: 3600 } });
  if (!response.ok) throw new Error('The content sitemap is temporarily unavailable');
  const xml = await response.text();
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => {
    const url = new URL(match[1]!.replaceAll('&amp;', '&'));
    if (!['www.planetsorted.com', 'www.sor7ed.com'].includes(url.hostname) || url.search || url.hash) throw new Error('Invalid content sitemap entry');
    return url.pathname;
  });
  if (!paths.includes('/guidebooks') || !paths.includes('/tools')) throw new Error('Incomplete content sitemap');
  const all = ['', '/keepit', '/workshop', '/button/make', '/about', '/privacy-policy', '/button-terms', ...paths];
  return [...new Set(all.map(path => `https://www.sor7ed.com${path === '/' ? '' : path}`))].map(url => ({ url }));
}

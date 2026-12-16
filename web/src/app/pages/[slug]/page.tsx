import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { ReferenceSite, ReferenceTitle } from '../../_brand/ReferenceSite';
import { getWebsitePage } from '../../../lib/cms/pages';
import CmsVideo from './video';
const readPage = cache(getWebsitePage);
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata> {
 const page = await readPage((await params).slug);
 return page ? {title:`${page.title} — SOR7ED`,description:page.metaDescription || page.lede,alternates:{canonical:`https://www.sor7ed.com/pages/${page.slug}`}} : {title:'Page unavailable — SOR7ED'};
}
/** CMS owns content, never arbitrary HTML/CSS, code, auth or the existing homepage. */
export default async function WebsitePage({params}:{params:Promise<{slug:string}>}) {
 const page = await readPage((await params).slug);if (!page) notFound();
 return <ReferenceSite>
  {page.video ? <section className="ref-column ref-video"><CmsVideo src={page.video} poster={page.poster} title={page.title} /></section> : null}
  <ReferenceTitle media={!page.video} tone="white" tag={page.tag || 'SOR7ED'} title={page.title}>{page.lede}</ReferenceTitle>
  <article className="ref-column ref-section ref-cms-body">{page.body.split(/\n\s*\n/).map((block,i)=>{
   if(block.startsWith('## '))return <h2 className="ref-heading" key={i}>{block.slice(3)}</h2>;
   if(block.startsWith('### '))return <h3 key={i}>{block.slice(4)}</h3>;
   if(block.split('\n').every(line=>line.startsWith('- ')))return <ul key={i}>{block.split('\n').map((line,j)=><li key={j}>{line.slice(2)}</li>)}</ul>;
   return <p key={i}>{block}</p>;
  })}</article>
  {page.cards.length ? <nav className="ref-column ref-cms-cards" aria-label="Explore related pages">{page.cards.map((card,i)=><a className="ref-cms-card" href={card.href} key={i}>{card.label ? <span className="ref-tag">{card.label}</span> : null}{card.image ? <img src={card.image} alt="" loading="lazy" /> : null}<h2>{card.title}</h2><p>{card.text}</p></a>)}</nav> : null}
  {page.buttonText && page.buttonLink ? <div className="ref-column ref-section"><a className="ref-btn" href={page.buttonLink}>{page.buttonText}</a></div> : null}
 </ReferenceSite>;
}

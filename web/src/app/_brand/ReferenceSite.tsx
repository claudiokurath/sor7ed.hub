import type { ReactNode } from "react";
import HomeNav from "../_home/HomeNav";
import {entranceArtwork} from "../_home/entrance-art";
import { Footer } from "../_home/Sections";
import "./reference-site.css";

/** All public pages share the supplied reference's measurements and page parts. */
export function ReferenceSite({ children, mainId = "main", endCard = true, endCardTag = "The SOR7ED Button", endCardDescription = "Keep the useful bit close, ready for when you need it." }: { children: ReactNode; mainId?: string; endCard?:boolean; endCardTag?:string; endCardDescription?:string }) {
  return <div className="s7 s7-reference-site" id="top">
    <a className="s7-skip" href={`#${mainId}`}>Skip to content</a>
    <HomeNav innerPage />
    <main id={mainId}>{children}
      {endCard ? <div className="ref-column"><section className="ref-next ref-end-card" aria-labelledby="end-card-title">
        <span className="ref-tag">{endCardTag}</span>
        <a className="ref-end-mark" href="/keepit" aria-label="Explore Keep It by SOR7ED"><img src="/design-system/assets/tangle.png" alt="" width="1024" height="1024" /></a>
        <h2 id="end-card-title">See it. Send it. SOR7ED.</h2>
        <p>{endCardDescription}</p>
        <a className="ref-btn" href="/keepit">Explore Keep It by SOR7ED</a>
      </section></div> : null}
    </main>
    <Footer />
  </div>;
}
export type OverviewBlock = {title:string;copy:string;href:string;art?:ReactNode};
const defaultBlocks: OverviewBlock[] = [
  {title:"Account",copy:"Your saved things.",href:"/account",art:entranceArtwork.account},
  {title:"Workshop",copy:"Tools and guides.",href:"/workshop",art:entranceArtwork.workshop},
  {title:"Links",copy:"Keep useful links.",href:"/keepit",art:entranceArtwork.links},
];
export function OverviewBlocks({items=defaultBlocks}:{items?:OverviewBlock[]}) {
  return <nav className="ref-column ref-overview" aria-label="Choose your next step">{items.map(item=><a className="ref-overview-block" href={item.href} key={item.href}>{item.art ? <span className="ref-overview-art" aria-hidden="true">{item.art}</span> : null}<h2>{item.title}</h2><p>{item.copy}</p></a>)}</nav>;
}
export function ReferenceTitle({ tag, title, children, tone = "white", media = true, blocks = defaultBlocks }: { tag: string; title: ReactNode; children?: ReactNode; tone?: "yellow" | "white"; media?:boolean; blocks?:OverviewBlock[]|false }) {
  return <>
    {media ? <section className="ref-column ref-video" aria-label="SOR7ED"><div className="ref-image-card"><img src="/design-system/assets/tangle.png" alt="SOR7ED" width="1024" height="1024" /></div></section> : null}
    <div className="ref-column"><section className={`ref-titlecard${tone === "white" ? " ref-titlecard-white" : ""}`}>
      <span className="ref-tag">{tag}</span><h1>{title}</h1>{children ? <p>{children}</p> : null}
    </section></div>
    {blocks ? <OverviewBlocks items={blocks} /> : null}
  </>;
}
export function ReferenceHeading({ children }: { children: string }) {
  const words = children.trim().split(/\s+/); const last = words.pop();
  return <>{words.join(" ")} <span className="ref-highlight">{last}</span></>;
}

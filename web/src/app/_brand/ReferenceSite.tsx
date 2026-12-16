import type { ReactNode } from "react";
import HomeNav from "../_home/HomeNav";
import { Footer } from "../_home/Sections";
import "./reference-site.css";

/** All public pages share the supplied reference's measurements and page parts. */
export function ReferenceSite({ children, mainId = "main" }: { children: ReactNode; mainId?: string }) {
  return <div className="s7 s7-reference-site" id="top">
    <a className="s7-skip" href={`#${mainId}`}>Skip to content</a>
    <HomeNav innerPage />
    <main id={mainId}>{children}</main>
    <Footer />
  </div>;
}
export function ReferenceTitle({ tag, title, children, tone = "yellow" }: { tag: string; title: ReactNode; children?: ReactNode; tone?: "yellow" | "white" }) {
  return <div className="ref-column"><section className={`ref-titlecard${tone === "white" ? " ref-titlecard-white" : ""}`}>
    <span className="ref-tag">{tag}</span><h1>{title}</h1>{children ? <p>{children}</p> : null}
  </section></div>;
}
export function ReferenceHeading({ children }: { children: string }) {
  const words = children.trim().split(/\s+/); const last = words.pop();
  return <>{words.join(" ")} <span className="ref-highlight">{last}</span></>;
}

"use client";

import { useRef } from "react";
import { usePreviewCards } from "./usePreviewCards";
import entrances from "./owner-entrances.json";
import navigation from "./owner-navigation.json";
import "./owner-entrances.css";
import "./owner-navigation.css";

/** Static, reviewed SVG/markup from the owner's HTML; uploaded scripts are not executed. */
export default function SuppliedNavigationCards({kind="entrances"}:{kind?:"entrances"|"navigation"}) {
  const root = useRef<HTMLDivElement>(null);
  usePreviewCards(root, `.owner-${kind}-card`);
  const cards = kind === "entrances" ? entrances : navigation;
  return <nav className="ref-column ref-supplied-navigation" aria-label={kind === "entrances" ? "Explore SOR7ED" : "Tools and Guides"}>
    <div ref={root} className={`owner-${kind}-quiz`} dangerouslySetInnerHTML={{__html:cards.join("\n")}} />
  </nav>;
}

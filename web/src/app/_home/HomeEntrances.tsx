"use client";

import { useRef } from "react";
import { usePreviewCards } from "./usePreviewCards";
import { entranceArtwork } from "./entrance-art";
import "./home-entrances.css";

const entrances = [
  { key: "account", href: "/account", label: "SOR7ED account", question: "What have you saved so far?", note: "Your links, all in one place.", action: "Open it" },
  { key: "workshop", href: "/workshop", label: "SOR7ED Workshop", question: "Where do you even start?", note: "Tools and guides. Your pace.", action: "Open it" },
  { key: "links", href: "/keepit", label: "Links by SOR7ED", question: "Where did that link go?", note: "One tap. Straight to WhatsApp.", action: "Get it" },
] as const;

export default function HomeEntrances() {
  const grid = useRef<HTMLDivElement>(null);
  usePreviewCards(grid, ".hc-card");
  return <nav className="hc-surface" aria-label="Explore SOR7ED">
    <div className="hc-grid" ref={grid}>
      {entrances.map(card => <a className="hc-card" href={card.href} aria-label={card.label} key={card.key}>
        <span className="hc-tag">{card.label}</span>
        <div className="hc-art" aria-hidden="true">{entranceArtwork[card.key]}</div>
        <h2 className="hc-question">{card.question}</h2>
        <div className="hc-foot"><span>{card.note}</span><span className="hc-go">
          <span>{card.action}</span>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </span></div>
      </a>)}
    </div>
  </nav>;
}

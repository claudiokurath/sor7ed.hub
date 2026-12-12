"use client";

import { useRef } from "react";
import { usePreviewCards } from "../_home/usePreviewCards";
import { workshopResources } from "./workshop-resources";
import { workshopPreviews } from "./workshop-previews";
import "../_home/quiz-cards.css";
import "./workshop-cards.css";

export default function WorkshopResources() {
  const catalogue = useRef<HTMLDivElement>(null);
  usePreviewCards(catalogue);
  return (
    <div className="wc-catalogue s7-wrap" ref={catalogue}>
      <p className="wc-intro">Hover a card, or scroll on your phone, to see it move. Each one opens the live page.</p>
      <nav className="wc-section-nav" aria-label="Tools and guides">
        <a href="#workshop-tools">Tools <span>{workshopResources.filter(resource => resource.kind === "tool").length}</span></a>
        <a href="#workshop-guides">Guides <span>{workshopResources.filter(resource => resource.kind === "guide").length}</span></a>
      </nav>
      {(["tool", "guide"] as const).map(kind => (
        <section className="wc-group" aria-labelledby={`workshop-${kind}s`} key={kind}>
          <h2 className="s7-h2 wc-heading" id={`workshop-${kind}s`}>The {kind}s</h2>
          <div className="qh-quiz wc-grid">
            {workshopResources.filter(resource => resource.kind === kind).map(resource => (
              <a className="qh-card wc-card" href={resource.href} key={resource.href}>
                <p className="qh-tag wc-tag">{kind} · {resource.category}</p>
                  <div className="qh-art wc-art" aria-hidden="true">
                    {workshopPreviews[resource.href]?.art ?? (
                      <svg viewBox="0 0 500 500" fill="none" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M70 100h360v240H220L120 420v-80H70z" />
                        <path d="M140 170h220M140 230h160M140 290h190" />
                      </svg>
                    )}
                  </div>
                <h3 className="qh-q wc-title">{resource.title}</h3>
                <div className="wc-copy">
                  {resource.subtitle && <p className="wc-subtitle">{resource.subtitle}</p>}
                  <p className="wc-description">{resource.description}</p>
                </div>
                <div className="qh-foot wc-footer">
                  <span className="wc-note">{resource.comingSoon ? "Live rewrites coming soon." : kind === "tool" ? "Free to use." : "Takes a few minutes."}</span>
                  <span className="qh-go">
                    <span>{resource.comingSoon ? "View tool" : kind === "tool" ? "Try it" : "Read it"}</span>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFBA2E" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </span>
                </div>
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

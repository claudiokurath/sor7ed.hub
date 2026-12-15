"use client";

import { useEffect, useRef } from "react";
import { usePreviewCards } from "../_home/usePreviewCards";
import { workshopResources } from "./workshop-resources";
import { workshopPreviews } from "./workshop-previews";
import "./workshop-cards.css";

export default function WorkshopResources() {
  const catalogue = useRef<HTMLDivElement>(null);
  usePreviewCards(catalogue, ".wc-card");
  useEffect(() => {
    const root = catalogue.current;
    if (!root) return;
    let disposed = false;
    const fit = () => {
      if (disposed) return;
      root.querySelectorAll<HTMLElement>(".wc-card").forEach(card => {
        const title = card.querySelector<HTMLElement>(".wc-title");
        if (!title) return;
        const unit = (card.clientWidth - 6) / 100;
        const active = card.classList.contains("is-on");
        card.classList.remove("is-on");
        title.style.transition = "none";
        let size = 8.6;
        title.style.fontSize = `${size}cqw`;
        while (size > 4.4 && (title.scrollHeight > 27 * unit || title.scrollWidth > title.clientWidth + 1)) {
          size -= .3;
          title.style.fontSize = `${size}cqw`;
        }
        card.style.setProperty("--h", `${size}cqw`);
        card.style.setProperty("--subTop", `${13.4 * unit + title.scrollHeight + 2.2 * unit}px`);
        const hoverSize = Math.min(6.4, size * .78);
        card.style.setProperty("--hh", `${hoverSize}cqw`);
        title.style.fontSize = `${hoverSize}cqw`;
        card.style.setProperty("--introTop", `${13.4 * unit + title.scrollHeight + 2.2 * unit}px`);
        title.style.removeProperty("font-size");
        // Commit measurement before restoring animated states.
        void title.offsetHeight;
        title.style.removeProperty("transition");
        if (active) card.classList.add("is-on");
      });
    };
    const observer = new ResizeObserver(fit);
    observer.observe(root);
    void document.fonts.ready.then(fit);
    return () => { disposed = true; observer.disconnect(); };
  }, []);
  return (
    <div className="wc-catalogue" ref={catalogue}>
      <p className="wc-lede">Hover a card, or scroll on your phone, to see it move. Each one opens the live page.</p>
      <nav className="wc-section-nav" aria-label="Tools and guides">
        <a href="#workshop-tools">Tools <span>{workshopResources.filter(resource => resource.kind === "tool").length}</span></a>
        <a href="#workshop-guides">Guides <span>{workshopResources.filter(resource => resource.kind === "guide").length}</span></a>
      </nav>
      {(["tool", "guide"] as const).map(kind => (
        <section className="wc-group" aria-labelledby={`workshop-${kind}s`} key={kind}>
          <h2 className="wc-heading" id={`workshop-${kind}s`}>The <span className="ref-highlight">{kind}s</span></h2>
          <div className="wc-grid">
            {workshopResources.filter(resource => resource.kind === kind).map(resource => (
              <a className="wc-card" href={resource.href} key={resource.href}>
                <p className="wc-tag">{kind} · {resource.category}</p>
                <h3 className="wc-title">{resource.title}</h3>
                {resource.subtitle && <p className="wc-sub">{resource.subtitle}</p>}
                <p className="wc-intro">{resource.description}</p>
                <div className="wc-cta">
                  <span className="wc-pill">{resource.comingSoon ? "View tool" : kind === "tool" ? "Try it" : "Read it"} <b aria-hidden="true">→</b></span>
                  <span className="wc-aside">{resource.comingSoon ? "Live rewrites coming soon." : kind === "tool" ? "Free to use." : "Takes a few minutes."}</span>
                </div>
                <div className={`wc-art ${workshopPreviews[resource.href]?.motion.replace(/\bm-/g, "wc-m-") ?? ""}`} aria-hidden="true">
                  {workshopPreviews[resource.href]?.art}
                </div>
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

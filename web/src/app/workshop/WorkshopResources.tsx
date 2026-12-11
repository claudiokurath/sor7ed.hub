"use client";

import { useEffect, useRef } from "react";
import { workshopResources } from "./workshop-resources";
import "./workshop-cards.css";

export default function WorkshopResources() {
  const catalogue = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const touch = matchMedia("(hover: none)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let observer: IntersectionObserver | undefined;
    const update = () => {
      observer?.disconnect();
      const cards = catalogue.current?.querySelectorAll(".wc-card");
      cards?.forEach(card => card.classList.remove("is-on"));
      if (!touch.matches || reduced.matches || !("IntersectionObserver" in window)) return;
      observer = new IntersectionObserver(entries => entries.forEach(entry => entry.target.classList.toggle("is-on", entry.intersectionRatio > .6)), { threshold: [0, .6, 1] });
      cards?.forEach(card => observer?.observe(card));
    };
    update();
    touch.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => { observer?.disconnect(); touch.removeEventListener("change", update); reduced.removeEventListener("change", update); };
  }, []);
  return (
    <div className="wc-catalogue s7-wrap" ref={catalogue}>
      <p className="wc-intro">Hover a card, or scroll on your phone, to see it move. Each one opens the live page.</p>
      {(["tool", "guide"] as const).map(kind => (
        <section className="wc-group" aria-labelledby={`workshop-${kind}s`} key={kind}>
          <h2 className="s7-h2 wc-heading" id={`workshop-${kind}s`}>The {kind}s</h2>
          <div className="wc-grid">
            {workshopResources.filter(resource => resource.kind === kind).map(resource => (
              <a className="wc-card" href={resource.href} key={resource.href}>
                <p className="wc-tag">{kind} · {resource.category}</p>
                <div className="wc-art" aria-hidden="true">
                  {kind === "tool" ? (
                    <svg viewBox="0 0 160 100" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
                      <path className="wc-tool" d="m51 70 53-53 15 15-53 53H51V70Zm45-45 15 15" />
                      <path className="wc-spark" d="M34 18v18M25 27h18M125 68v18M116 77h18" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 160 100" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M80 23c-17-12-34-12-54-8v65c20-4 37-4 54 8 17-12 34-12 54-8V15c-20-4-37-4-54 8Zm0 0v65" />
                      <path className="wc-lines" d="M40 34c9-1 17 0 25 4M40 50c9-1 17 0 25 4M95 38c8-4 16-5 25-4M95 54c8-4 16-5 25-4" />
                    </svg>
                  )}
                </div>
                <h3 className="wc-title">{resource.title}</h3>
                {resource.subtitle && <p className="wc-subtitle">{resource.subtitle}</p>}
                <p className="wc-description">{resource.description}</p>
                <div className="wc-footer">
                  <span className="wc-action">{resource.comingSoon ? "View tool" : kind === "tool" ? "Try it" : "Read it"} <span aria-hidden="true">→</span></span>
                  <span className="wc-note">{resource.comingSoon ? "Live rewrites coming soon." : kind === "tool" ? "Free to use." : "Takes a few minutes."}</span>
                </div>
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

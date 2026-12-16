"use client";
import { useEffect, useRef } from "react";
import "./step-cards.css";

const STEPS = [
  { n: "01", h: "See something useful.", sub: "An article, a video, a page you want to keep.", more: "Stay on the page you’re browsing.", art: "a1" },
  { n: "02", h: "Press the scribble.", sub: "Click the extension or right-click the link.", more: "Connect WhatsApp the first time.", art: "a2" },
  { n: "03", h: "Find it in your thread.", sub: "The link arrives in WhatsApp.", more: "Your account keeps a backup.", art: "a3" },
] as const;

function Art({ kind }: { kind: (typeof STEPS)[number]["art"] }) {
  if (kind === "a1") return (
    <svg viewBox="0 0 100 100" className="a1">
          <rect x="12" y="10" width="62" height="80" rx="6" fill="#111"/>
          <rect className="line" x="20" y="24" width="40" height="5" fill="#FDBA2F"/>
          <rect className="line" x="20" y="36" width="46" height="5" fill="#FDBA2F"/>
          <rect className="hl" x="18" y="48" width="50" height="9" fill="#fff" stroke="#FDBA2F" strokeWidth="1"/>
          <rect className="line" x="20" y="50" width="34" height="5" fill="#FDBA2F"/>
          <rect className="line" x="20" y="64" width="44" height="5" fill="#FDBA2F"/>
          <rect className="line" x="20" y="76" width="28" height="5" fill="#FDBA2F"/>
          <path className="spark" d="M74 8 L78 18 L88 22 L78 26 L74 36 L70 26 L60 22 L70 18 Z" fill="#FDBA2F" stroke="#111" strokeWidth="2.5"/>
        </svg>
  );
  if (kind === "a2") return (
    <svg viewBox="0 0 100 100" className="a2">
          <circle className="ring" cx="50" cy="50" r="38" fill="none" stroke="#111" strokeWidth="3"/>
          <g className="btn">
            <circle cx="50" cy="50" r="30" fill="#FDBA2F" stroke="#111" strokeWidth="3"/>
            <path className="scrib" d="M70.0 52.5 L70.6 54.6 L70.9 56.9 L70.9 59.1 L70.5 61.3 L69.8 63.4 L68.8 65.3 L67.4 67.0 L65.8 68.5 L63.9 69.6 L61.9 70.3 L59.8 70.7 L57.7 70.8 L55.6 70.6 L53.6 70.1 L51.8 69.4 L50.0 68.6 L48.3 67.7 L46.8 66.8 L45.3 65.8 L43.8 64.8 L42.3 63.7 L40.8 62.6 L39.4 61.4 L37.9 60.1 L36.5 58.6 L35.1 56.9 L33.9 55.0 L32.9 53.0 L32.1 50.8 L31.6 48.5 L31.5 46.2 L31.7 43.8 L32.3 41.6 L33.2 39.4 L34.4 37.5 L35.9 35.8 L37.6 34.5 L39.4 33.4 L41.3 32.5 L43.2 32.0 L45.0 31.7 L46.8 31.5 L48.5 31.5 L50.2 31.6 L51.8 31.7 L53.3 31.9 L54.9 32.1 L56.4 32.4 L58.0 32.7 L59.7 33.2 L61.4 33.9 L63.0 34.7 L64.6 35.8 L66.2 37.1 L67.5 38.7 L68.7 40.5 L69.6 42.5 L70.1 44.7 L70.3 46.9 L70.1 49.2 L69.6 51.5 L68.7 53.6 L67.6 55.6 L66.2 57.4 L64.7 59.0 L63.0 60.3 L61.3 61.5 L59.6 62.5 L57.9 63.3 L56.3 64.1 L54.7 64.8 L53.1 65.4 L51.5 66.0 L49.9 66.6 L48.2 67.2 L46.5 67.7 L44.7 68.0 L42.7 68.2 L40.8 68.2 L38.8 67.9 L36.9 67.3 L35.1 66.4 L33.4 65.3 L32.0 63.8 L30.9 62.2 L30.0 60.3 L29.6 58.3 L29.4 56.3 L29.6 54.3 L30.1 52.4 L30.8 50.6 L31.7 48.9 L32.8 47.4 L33.9 46.0 L35.0 44.7 L36.2 43.5 L37.3 42.4 L38.5 41.3 L39.6 40.2 L40.8 39.1 L42.0 37.9 L43.4 36.8 L44.9 35.7 L46.5 34.8 L48.2 33.9 L50.1 33.3 L52.1 32.9 L54.1 32.8 L56.0 33.1 L57.9 33.6 L59.6 34.5 L61.2 35.6 L62.4 37.0 L63.4 38.5 L64.1 40.1 L64.5 41.8 L64.7 43.4 L64.6 45.1 L64.4 46.6 L64.0 48.0 L63.6 49.3 L63.2 50.5 L62.7 51.7 L62.3 52.9 L61.8 54.0 L61.4 55.2 L60.9 56.5 L60.3 57.8 L59.5 59.1 L58.7 60.4 L57.6 61.6 L56.4 62.8 L55.0 63.7 L53.4 64.5 L51.8 64.9 L50.0 65.1 L48.3 64.9 L46.7 64.5 L45.2 63.7 L43.9 62.7 L42.8 61.5 L41.9 60.2 L41.2 58.8 L40.8 57.3 L40.6 55.9 L40.5 54.6 L40.5 53.4 L40.5 52.2 L40.6 51.1 L40.6 50.0 L40.7 48.9 L40.7 47.9 L40.7 46.7 L40.8 45.5 L40.9 44.3 L41.2 42.9 L41.6 41.6 L42.3 40.3 L43.2 39.0 L44.2 37.9 L45.5 37.0 L47.0 36.4 L48.5 36.0 L50.2 35.9 L51.8 36.2 L53.3 36.7 L54.7 37.5 L56.0 38.5 L57.1 39.7 L57.9 40.9 L58.6 42.2 L59.2 43.5 L59.6 44.7 L59.9 45.8 L60.2 46.9 L60.5 47.9 L60.8 48.9 L61.1 49.9 L61.4 50.9 L61.8 52.0 L62.1 53.2 L62.3 54.4 L62.3 55.8 L62.2 57.2 L61.8 58.6 L61.2 59.9 L60.4 61.2 L59.3 62.3 L57.9 63.2 L56.4 63.8 L54.8 64.1 L53.1 64.2 L51.4 63.9 L49.8 63.4 L48.2 62.7 L46.8 61.8 L45.6 60.8 L44.5 59.8 L43.5 58.7 L42.7 57.7 L41.9 56.7 L41.1 55.8 L40.3 55.0 L39.5 54.1 L38.6 53.2 L37.7 52.3 L36.8 51.3 L36.0 50.2 L35.2 49.0 L34.6 47.6 L34.2 46.2 L34.0 44.7 L34.1 43.1 L34.4 41.7 L35.1 40.3 L36.0 39.1 L37.2 38.1 L38.5 37.3 L39.9 36.9 L41.5 36.7 L43.0 36.7 L44.4 36.9 L45.8 37.3 L47.1 37.9 L48.2 38.4 L49.3 39.0 L50.3 39.6 L51.3 40.1 L52.3 40.6 L53.3 41.1 L54.4 41.6 L55.5 42.1 L56.7 42.7 L57.9 43.4 L59.2 44.2 L60.3 45.2 L61.4 46.4 L62.3 47.8 L63.0 49.2 L63.4 50.8" fill="none" stroke="#111" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" pathLength="1"/>
            <path className="tick2" d="M37 51 L46 60 L64 40" fill="none" stroke="#111" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" pathLength="1"/>
          </g>
          <g className="finger">
            <path d="M66 70 l0-16 a4 4 0 0 1 8 0 l0 10 l8 2 a5 5 0 0 1 4 6 l-3 14 l-16 0 l-6-10 a4 4 0 0 1 5-6 Z" fill="#fff" stroke="#111" strokeWidth="3" strokeLinejoin="round"/>
          </g>
        </svg>
  );
  return (
    <svg viewBox="0 0 100 100" className="a3">
          <rect x="22" y="4" width="56" height="92" rx="9" fill="#111"/>
          <rect x="27" y="14" width="46" height="72" rx="3" fill="#FDBA2F"/>
          <rect x="31" y="20" width="26" height="9" rx="4" fill="#111"/>
          <rect x="31" y="34" width="20" height="9" rx="4" fill="#111"/>
          <g className="msg">
            <rect x="35" y="52" width="34" height="26" rx="5" fill="#fff" stroke="#111" strokeWidth="2.5"/>
            <rect x="40" y="58" width="16" height="7" fill="#111"/>
            <path className="tick" d="M52 72 l4 4 l8-9" fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
          </g>
        </svg>
  );
}

/** Links page “Three small steps”: white square cards that animate on hover, or when scrolled into view on touch screens. */
export default function StepCards() {
  const list = useRef<HTMLElement>(null);
  useEffect(() => {
    const touch = matchMedia("(hover: none)").matches;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!touch || reduced || !("IntersectionObserver" in window) || !list.current) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("is-on", e.intersectionRatio > 0.6)),
      { threshold: [0, 0.6, 1] },
    );
    list.current.querySelectorAll(".card").forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);
  return (
    <section className="exact-steps" ref={list} aria-labelledby="steps-h">
      <h2 id="steps-h">Three small <span>steps.</span></h2>
      <div className="grid">
      {STEPS.map((s) => (
        <article key={s.n} className="card" tabIndex={0}>
          <span className="num">{s.n}</span>
          <h3 className="h">{s.h}</h3>
          <div className="txt">
            <p className="sub">{s.sub}</p>
            <p className="more">{s.more}</p>
          </div>
          <div className="art" aria-hidden="true"><Art kind={s.art} /></div>
        </article>
      ))}
      </div>
      <p className="note">Hover a card, or scroll on a phone, to see it move.</p>
    </section>
  );
}

"use client";

import { useEffect, useRef } from "react";

/** Shared centred wordmark and public navigation menu. */
export default function HomeNav({ linksPage = false, innerPage = false }: { linksPage?: boolean; innerPage?: boolean }) {
  const menuRef = useRef<HTMLDetailsElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => { frame = 0; const max = document.documentElement.scrollHeight - innerHeight; if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`; };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update(); addEventListener("scroll", onScroll, { passive:true }); addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); if (frame) cancelAnimationFrame(frame); };
  }, []);
  const closeMenu = () => menuRef.current?.removeAttribute("open");
  return (
    <header className="s7-nav s7-nav--shared">
      <a className="s7-back" href="/">← Home</a>
      <a className="s7-brand" href={linksPage || innerPage ? "/" : "#top"} aria-label="SOR7ED home" onClick={closeMenu}><img src="/design-system/assets/sor7ed-logo-white.png" alt="SOR7ED" width={1832} height={430} /></a>
      <details ref={menuRef} className="s7-menu" onKeyDown={event => {
        if (event.key === "Escape") {
          closeMenu();
          menuRef.current?.querySelector("summary")?.focus();
        }
      }}>
        <summary aria-label="Navigation menu"><svg width="22" height="18" viewBox="0 0 22 18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M1 2h20M1 9h20M1 16h20" /></svg></summary>
        <nav aria-label="Primary navigation" className="s7-menu-links" onClick={event => {
          if ((event.target as HTMLElement).closest("a")) closeMenu();
        }}>
          <a href="https://www.planetsorted.com/tools">TOOLS</a>
          <a href="https://www.planetsorted.com/guidebooks">GUIDES</a>
          <a href="/workshop">SOR7ED WORKSHOP</a>
          <a href="/keepit">KEEP IT</a>
          <a href="/">SOR7ED HOME</a>
          <a href="/account">YOUR ACCOUNT</a>
        </nav>
      </details>
      <span className="s7-header-progress" ref={progress} aria-hidden="true" />
    </header>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "../_brand/BrandLogo";

/** Shared centred wordmark and public navigation menu. */
export default function HomeNav({ linksPage = false, innerPage = false }: { linksPage?: boolean; innerPage?: boolean }) {
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDetailsElement>(null);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const header = headerRef.current;
    const menu = menuRef.current;
    if (!header || !menu) return;
    let timer: ReturnType<typeof setTimeout>;
    let hovered = false;
    const clear = () => clearTimeout(timer);
    const keepVisible = () => {
      clear();
      setHidden(false);
    };
    const scheduleHide = () => {
      clear();
      timer = setTimeout(() => {
        if (!hovered && !menu.open && !header.contains(document.activeElement)) setHidden(true);
      }, 1800);
    };
    const onScroll = () => {
      keepVisible();
      scheduleHide();
    };
    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === "mouse") {
        hovered = true;
        keepVisible();
      }
    };
    const onLeave = () => {
      hovered = false;
      scheduleHide();
    };
    const onToggle = () => {
      keepVisible();
      if (!menu.open) scheduleHide();
    };
    scheduleHide();
    window.addEventListener("scroll", onScroll, { passive: true });
    header.addEventListener("pointerenter", onEnter);
    header.addEventListener("pointerleave", onLeave);
    header.addEventListener("focusin", keepVisible);
    header.addEventListener("focusout", scheduleHide);
    menu.addEventListener("toggle", onToggle);
    return () => {
      clear();
      window.removeEventListener("scroll", onScroll);
      header.removeEventListener("pointerenter", onEnter);
      header.removeEventListener("pointerleave", onLeave);
      header.removeEventListener("focusin", keepVisible);
      header.removeEventListener("focusout", scheduleHide);
      menu.removeEventListener("toggle", onToggle);
    };
  }, []);
  const closeMenu = () => menuRef.current?.removeAttribute("open");
  return (
    <header ref={headerRef} className={`s7-nav s7-nav--shared${hidden ? " s7-nav--idle" : ""}`}>
      <a className="s7-brand" href={linksPage || innerPage ? "/" : "#top"} aria-label="SOR7ED home" onClick={closeMenu}><BrandLogo /></a>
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
          <a href="/workshop">SOR7ED WORKSHOP</a>
          <a href="/links">LINKS BY SOR7ED</a>
          <a href="/">SOR7ED HOME</a>
        </nav>
      </details>
    </header>
  );
}

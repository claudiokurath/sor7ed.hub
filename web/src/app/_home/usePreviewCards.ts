"use client";

import { useEffect, type RefObject } from "react";

/** One activation behaviour for quiz, tool and guide preview cards. */
export function usePreviewCards(root: RefObject<HTMLDivElement>, selector = ".qh-card") {
  useEffect(() => {
    const touch = window.matchMedia("(hover: none)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer: IntersectionObserver | undefined;
    const update = () => {
      observer?.disconnect();
      const cards = root.current?.querySelectorAll(selector);
      cards?.forEach(card => card.classList.remove("is-on"));
      if (!touch.matches || reduced.matches || !("IntersectionObserver" in window)) return;
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => entry.target.classList.toggle("is-on", entry.isIntersecting));
      }, { rootMargin: "-25% 0px -25% 0px", threshold: 0 });
      cards?.forEach(card => observer?.observe(card));
    };
    update();
    touch.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => {
      observer?.disconnect();
      touch.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
    };
  }, [root, selector]);
}

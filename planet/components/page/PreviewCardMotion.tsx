'use client'

import { useEffect } from 'react'

/** Phones have no hover: play each preview card's motion while it is in view. */
export function PreviewCardMotion() {
  useEffect(() => {
    if (!window.matchMedia('(hover: none)').matches || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle('is-on', entry.intersectionRatio > 0.6)
    }, { threshold: [0, 0.6] })
    const watch = () => document.querySelectorAll('[data-s7p-card]').forEach(card => observer.observe(card))
    watch()
    const added = new MutationObserver(watch)
    added.observe(document.body, { childList: true, subtree: true })
    return () => { observer.disconnect(); added.disconnect() }
  }, [])
  return null
}

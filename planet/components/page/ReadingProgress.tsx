'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useRef } from 'react'

/** Back link, reading time and a thin yellow bar that fills as you scroll. */
export function ReadingProgress({ minutes, backHref, backLabel, workshop = false }: { minutes?: number; backHref: string; backLabel: string; workshop?: boolean }) {
  const bar = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])
  return (
    <header className="s7g-bar">
      <Link href={backHref} className="s7g-bar-back">← {backLabel}</Link>
      {workshop ? <Link href="https://www.sor7ed.com/" className="s7g-bar-logo" aria-label="SOR7ED home"><Image src="/workshop-design/logo.png" alt="SOR7ED" width={1832} height={430} priority /></Link> : null}
      {minutes ? <span className="s7g-bar-time">{minutes} min read</span> : null}
      <span className="s7g-bar-fill" ref={bar} aria-hidden="true" />
    </header>
  )
}

'use client'

import { useEffect, useRef, useState } from 'react'

/** Supplied Workshop clip. A manual pause always wins over viewport playback. */
export function WorkshopIntro() {
  const ref = useRef<HTMLVideoElement>(null)
  const manuallyPaused = useRef(false)
  const [paused, setPaused] = useState(true)
  const [muted, setMuted] = useState(true)
  useEffect(() => {
    const video = ref.current
    if (!video) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    const update = () => {
      if (visible && !motion.matches && !manuallyPaused.current && !document.hidden) void video.play().catch(() => {})
      else video.pause()
    }
    const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; update() }, { threshold: .1 })
    observer.observe(video)
    motion.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
    return () => { observer.disconnect(); motion.removeEventListener('change', update); document.removeEventListener('visibilitychange', update); video.pause() }
  }, [])
  return <section className="s7g-intro" aria-label="Workshop introduction">
    <video ref={ref} src="/workshop-design/intro.mp4" poster="/workshop-design/poster.jpg" width={1920} height={1080}
      loop muted playsInline preload="metadata" onPlay={() => setPaused(false)} onPause={() => setPaused(true)} onVolumeChange={() => setMuted(ref.current?.muted ?? true)} />
    <div className="s7g-intro-controls">
      <button type="button" aria-label={paused ? 'Play intro clip' : 'Pause intro clip'} onClick={() => {
        const v = ref.current; if (!v) return
        manuallyPaused.current = !v.paused
        if (v.paused) void v.play().catch(() => {}); else v.pause()
      }}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">{paused ? <path d="m8 5 11 7-11 7Z" /> : <path d="M8 5v14M16 5v14" />}</svg></button>
      <button type="button" aria-label={muted ? 'Turn sound on' : 'Turn sound off'} aria-pressed={!muted} onClick={() => { if (ref.current) ref.current.muted = !ref.current.muted }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m11 5-5 4H3v6h3l5 4Z" />{muted ? <path d="m17 9 5 6m0-6-5 6" /> : <path d="M16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14" />}</svg>
      </button>
    </div>
  </section>
}

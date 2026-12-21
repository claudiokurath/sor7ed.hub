'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

const BARS = 64
const RATES = [1, 1.25, 1.5, 0.75]

function time(seconds: number) {
  const s = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** A fixed, title-seeded waveform: it decorates the seek bar, it is not real audio data. */
function waveform(seedText: string) {
  let seed = [...seedText].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 233280, 7)
  const next = () => (seed = (seed * 9301 + 49297) % 233280) / 233280
  return Array.from({ length: BARS }, (_, i) => {
    const envelope = Math.sin((Math.PI * (i + 0.5)) / BARS) * 0.55 + 0.45
    return Math.round((0.25 + next() * 0.75) * envelope * 100)
  })
}

/** The spoken version of a page (Notion "Deep Dive Audio"), played inline. */
export function AudioPlayer({ src, title, controlsOnly = false }: { src: string; title: string; controlsOnly?: boolean }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(0)
  const [rate, setRate] = useState(0)
  const [failed, setFailed] = useState(false)
  const heights = useMemo(() => waveform(title), [title])

  useEffect(() => {
    const el = audio.current
    if (!el) return
    const onTime = () => setCurrent(el.currentTime)
    const onMeta = () => setDuration(el.duration)
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    const onError = () => { setFailed(true); setPlaying(false) }
    el.addEventListener('timeupdate', onTime)
    el.addEventListener('loadedmetadata', onMeta)
    el.addEventListener('durationchange', onMeta)
    el.addEventListener('play', onPlay)
    el.addEventListener('pause', onPause)
    el.addEventListener('ended', onPause)
    el.addEventListener('error', onError)
    // The file may have loaded or failed before hydration attached these listeners.
    if (el.error) onError()
    else if (el.readyState >= 1) onMeta()
    return () => {
      el.removeEventListener('timeupdate', onTime)
      el.removeEventListener('loadedmetadata', onMeta)
      el.removeEventListener('durationchange', onMeta)
      el.removeEventListener('play', onPlay)
      el.removeEventListener('pause', onPause)
      el.removeEventListener('ended', onPause)
      el.removeEventListener('error', onError)
    }
  }, [])

  if (failed) return null

  const fraction = duration ? Math.min(1, current / duration) : 0
  const played = Math.round(fraction * BARS)

  function toggle() {
    const el = audio.current
    if (!el) return
    if (el.paused) el.play().catch(() => setPlaying(false))
    else el.pause()
  }
  function seek(to: number) {
    const el = audio.current
    if (!el || !duration) return
    el.currentTime = Math.max(0, Math.min(duration, to))
    setCurrent(el.currentTime)
  }
  function nextRate() {
    const next = (rate + 1) % RATES.length
    setRate(next)
    if (audio.current) audio.current.playbackRate = RATES[next]
  }

  return (
    <section className={`s7g-pod${playing ? ' s7g-pod-on' : ''}`} aria-label={`Listen to ${title}`}>
      <audio ref={audio} src={src} preload="metadata" />
      <button type="button" className="s7g-pod-play" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
        {playing
          ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" /></svg>
          : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>}
      </button>
      <div className="s7g-pod-main">
        {!controlsOnly ? <><p className="s7g-pod-lab">Listen{duration ? <span> · {Math.max(1, Math.round(duration / 60))} min</span> : null}</p>
        <p className="s7g-pod-title">Rather listen? Press play.</p></> : null}
        <div
          className="s7g-pod-wave"
          role="slider"
          tabIndex={0}
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(current)}
          aria-valuetext={`${time(current)} of ${time(duration)}`}
          onClick={e => {
            const box = e.currentTarget.getBoundingClientRect()
            seek(((e.clientX - box.left) / box.width) * duration)
          }}
          onKeyDown={e => {
            if (e.key === 'ArrowRight') { seek(current + 15); e.preventDefault() }
            if (e.key === 'ArrowLeft') { seek(current - 15); e.preventDefault() }
          }}
        >
          {heights.map((h, i) => <i key={i} className={i < played ? 's7g-on' : undefined} style={{ height: `${h}%` }} />)}
        </div>
        <div className="s7g-pod-meta">
          <span>{time(current)}</span>
          <button type="button" className="s7g-pod-rate" onClick={nextRate} aria-label={`Playback speed ${RATES[rate]} times`}>{RATES[rate]}×</button>
          <span>{duration ? time(duration) : '–:––'}</span>
        </div>
      </div>
    </section>
  )
}

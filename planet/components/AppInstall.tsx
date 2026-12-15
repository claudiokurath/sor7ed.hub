'use client'

import { useEffect, useState } from 'react'

type InstallEvent = Event & {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function AppInstall() {
  const [prompt, setPrompt] = useState<InstallEvent | null>(null)
  const [installed, setInstalled] = useState(false)
  useEffect(() => {
    const display = window.matchMedia('(display-mode: standalone)')
    const update = () => setInstalled(display.matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone))
    const available = (event: Event) => { event.preventDefault(); setPrompt(event as InstallEvent) }
    const complete = () => { setInstalled(true); setPrompt(null) }
    update()
    window.addEventListener('beforeinstallprompt', available)
    window.addEventListener('appinstalled', complete)
    display.addEventListener('change', update)
    return () => {
      window.removeEventListener('beforeinstallprompt', available)
      window.removeEventListener('appinstalled', complete)
      display.removeEventListener('change', update)
    }
  }, [])
  async function install() {
    if (!prompt) return
    const current = prompt
    setPrompt(null)
    try { await current.prompt(); if ((await current.userChoice).outcome === 'accepted') setInstalled(true) }
    catch { /* Manual installation instructions remain available below. */ }
  }
  return <>
    {installed ? <p role="status"><strong>SOR7ED is ready to open as an app.</strong></p> : prompt ? <p><button type="button" onClick={() => void install()} className="s7g-btn">Add SOR7ED to your phone</button></p> : null}
    <h2>On <span className="s7g-hl">iPhone</span></h2>
    <p>Open planetsorted.com in Safari. Tap Share, choose Add to Home Screen, then tap Add. Open SOR7ED using the new scribble icon.</p>
    <h2>On <span className="s7g-hl">Android</span></h2>
    <p>Open planetsorted.com in Chrome. Open the browser menu and choose Install app or Add to Home screen. Open SOR7ED using the new scribble icon.</p>
  </>
}

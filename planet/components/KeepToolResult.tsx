'use client'

import { useState } from 'react'

type ToolSlug = 'adhd-tax-calculator' | 'decision-paralysis-solver'
export function KeepToolResult({ slug, text }: { slug: ToolSlug; text: string }) {
  const [error, setError] = useState('')
  function keep() {
    if (!text.trim() || text.length > 2000) {
      setError('This result is too long to keep. Try a shorter result.')
      return
    }
    const payload = { flowId: crypto.randomUUID(), url: `https://www.planetsorted.com/tools/${slug}`, title: slug === 'adhd-tax-calculator' ? 'ADHD Tax Calculator result' : 'Decision Paralysis Solver result', toolResult: { slug, text } }
    // Fragment stays out of HTTP requests/referrers. Central sign-in and an
    // explicit review step authorize the save; no Planet auth is introduced.
    window.open(`https://www.sor7ed.com/save/extension#${encodeURIComponent(JSON.stringify(payload))}`, '_blank', 'noopener,noreferrer')
  }
  return <div className="mt-6">
    <button type="button" onClick={keep} className="min-h-12 bg-[#FFBA2E] px-6 py-3 font-medium text-black">Keep this result</button>
    <p className="mt-2 text-sm text-white">For SOR7ED members. Review a private snapshot in your account before keeping it. Sign in there if needed. Opening the tool later starts a fresh calculation.</p>
    {error ? <p role="alert" className="text-sm text-[#FFBA2E]">{error}</p> : null}
  </div>
}

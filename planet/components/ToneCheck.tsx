'use client'

import {StandaloneToolShell} from './StandaloneToolShell'
import {usePublicPageCopy} from '@/components/page/PublicPageCopy'
import { useRef, useState } from 'react'
import {
  DRAFT_LIMIT,
  parseToneResult,
  SAMPLE_DRAFT,
  TONE_EXAMPLE,
  TONE_GOALS,
  TONE_RECIPIENTS,
} from '@/lib/tools/toneCheck'
import type { ToneInput, ToneResult } from '@/lib/tools/toneCheck'
import styles from './ToneCheck.module.css'

export function ToneCheck() {
  const {resourceGrant}=usePublicPageCopy()
  const [draft, setDraft] = useState(SAMPLE_DRAFT)
  const [goal, setGoal] = useState<ToneInput['goal']>(
    'Clear up a misunderstanding',
  )
  const [recipient, setRecipient] = useState<ToneInput['recipient']>('a friend')
  const [result, setResult] = useState<ToneResult>(TONE_EXAMPLE)
  const [example, setExample] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copyStatus, setCopyStatus] = useState('')
  const [requestInput, setRequestInput] = useState<ToneInput | null>(null)
  const pending = useRef(false)
  const revision = useRef(0)
  const resultHeading = useRef<HTMLHeadingElement>(null)
  const stale =
    requestInput &&
    (draft.trim() !== requestInput.draft ||
      goal !== requestInput.goal ||
      recipient !== requestInput.recipient)
  function edit() {
    revision.current++
    setError('')
    setCopyStatus('')
  }
  async function check(event: React.FormEvent) {
    event.preventDefault()
    if (pending.current) return
    if (!draft.trim()) {
      setError('Paste a message first.')
      return
    }
    if (draft.length > DRAFT_LIMIT) {
      setError('Keep your draft to 4,000 characters or fewer.')
      return
    }
    const input = { draft: draft.trim(), goal, recipient }
    const submittedRevision = revision.current
    pending.current = true
    setBusy(true)
    setError('')
    setCopyStatus('')
    try {
      const response = await fetch('/api/tools/tone-check', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json',...(resourceGrant ? {'x-sor7ed-tool-access':resourceGrant}: {}) },
        body: JSON.stringify(input),
        signal: AbortSignal.timeout(25000),
      })
      const body = await response.json().catch(() => null)
      if (!response.ok)
        throw new Error(
          typeof body?.error === 'string'
            ? body.error
            : 'We could not check this draft. Please try again.',
        )
      const next = parseToneResult(body?.result)
      if (!next)
        throw new Error(
          'We could not read the suggestions. Your draft is still here. Please try again.',
        )
      // Never present old-request results as rewrites of an edited draft.
      if (revision.current !== submittedRevision) {
        setError(
          'Your draft or choices changed during the check. Check again for suggestions that match.',
        )
        return
      }
      setResult(next)
      setExample(false)
      setRequestInput(input)
      requestAnimationFrame(() =>
        resultHeading.current?.focus({ preventScroll: true }),
      )
    } catch (caught) {
      setError(
        caught instanceof Error && caught.name === 'TimeoutError'
          ? 'The check took too long. Your draft is still here. Please try again.'
          : caught instanceof TypeError
            ? 'Could not connect. Your draft is still here. Please try again.'
            : caught instanceof Error
              ? caught.message
              : 'Could not check the tone. Your draft is still here. Please try again.',
      )
    } finally {
      pending.current = false
      setBusy(false)
    }
  }
  async function copy(index: number) {
    setCopyStatus('')
    try {
      await navigator.clipboard.writeText(result.versions[index].text)
      setCopyStatus(`${result.versions[index].style} version copied.`)
    } catch {
      const text = document.getElementById(`tone-version-${index}`)
      if (text) {
        const range = document.createRange()
        range.selectNodeContents(text)
        const selection = window.getSelection()
        selection?.removeAllRanges()
        selection?.addRange(range)
      }
      setCopyStatus(
        'Could not copy automatically. The suggestion is selected; use your browser’s Copy command.',
      )
    }
  }
  return (
    <StandaloneToolShell title="The Tone Check" category="Connection">
    <div className={styles.tone}>
      <header data-tool-legacy-intro className={styles.hero}>
        <p className={styles.eyebrow}>
          <a href="https://www.sor7ed.com/workshop">SOR7ED Workshop</a> ·
          Connection
        </p>
        <h1>The Tone Check</h1>
        <p>
          A pause before you hit send. Paste your draft, choose what you want to
          happen, and get three ways to say it.
        </p>
        <span className={styles.pause}>
          <span className={styles.pauseIcon} aria-hidden="true" /> Nothing is
          sent for you
        </span>
      </header>
      <div className={styles.tool}>
        <form
          className={styles.pad}
          onSubmit={(event) => void check(event)}
          aria-label="Your draft"
        >
          <label className={styles.label} htmlFor="tone-draft">
            Your draft
          </label>
          <textarea
            id="tone-draft"
            value={draft}
            maxLength={DRAFT_LIMIT}
            aria-describedby="tone-privacy tone-count"
            onChange={(event) => {
              edit()
              setDraft(event.target.value)
            }}
          />
          <p id="tone-count" className={styles.note}>
            {draft.length.toLocaleString('en-GB')} / 4,000 characters
          </p>
          <fieldset className={styles.fieldset}>
            <legend className={styles.label}>
              What do you want to happen?
            </legend>
            <div className={styles.goals}>
              {TONE_GOALS.map((value) => (
                <button
                  type="button"
                  key={value}
                  aria-pressed={goal === value}
                  onClick={() => {
                    edit()
                    setGoal(value)
                  }}
                >
                  {value}
                </button>
              ))}
            </div>
          </fieldset>
          <div className={styles.row}>
            <label className={styles.label} htmlFor="tone-recipient">
              Sending to
            </label>
            <select
              id="tone-recipient"
              value={recipient}
              onChange={(event) => {
                edit()
                setRecipient(event.target.value as ToneInput['recipient'])
              }}
            >
              {TONE_RECIPIENTS.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </div>
          <button className={styles.check} type="submit" disabled={busy}>
            {busy ? 'Checking the tone…' : 'Check the tone'}{' '}
            <span aria-hidden="true">→</span>
          </button>
          <p className={styles.note} id="tone-privacy">
            When you press Check the tone, your draft and choices are sent
            securely to OpenAI to write suggestions. We don’t save drafts or
            rewrites to your account, browser storage or our database. Nothing
            is sent to the recipient or WhatsApp. Avoid including sensitive
            details. <a href="/privacy">Privacy details</a>.
          </p>
          <p className={styles.note}>
            These are suggestions, not a verdict on you or your message. Keep
            what fits and edit it before sending.
          </p>
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
        </form>
        <section
          className={styles.output}
          aria-label="Tone suggestions"
          aria-busy={busy}
        >
          {busy && (
            <p role="status" className={styles.note}>
              Taking a breath… Your draft is still here.
            </p>
          )}
          {stale && (
            <p role="status" className={styles.note}>
              These suggestions belong to your previous draft or choices. Check
              again to update them.
            </p>
          )}
          <div className={styles.read}>
            <h2 ref={resultHeading} tabIndex={-1}>
              What it might sound like
            </h2>
            <p>{result.read}</p>
          </div>
          {result.versions.map((version, index) => (
            <article className={styles.version} key={version.style}>
              <h2>
                <span aria-hidden="true" />
                {version.style}
              </h2>
              <p className={styles.text} id={`tone-version-${index}`}>
                {version.text}
              </p>
              <p className={styles.note}>{version.why}</p>
              <button
                className={styles.copy}
                type="button"
                disabled={busy || !!stale}
                aria-label={`Copy ${version.style.toLowerCase()} version`}
                onClick={() => void copy(index)}
              >
                Copy
              </button>
            </article>
          ))}
          <p role="status" className={styles.note}>
            {copyStatus ||
              (example
                ? 'Example suggestions for the sample draft. Check the tone to generate suggestions for your own message.'
                : 'Pick one, tweak it, then send it yourself. Your original is still on the page.')}
          </p>
        </section>
      </div>
    </div>
    </StandaloneToolShell>
  )
}

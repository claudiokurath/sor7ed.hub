"use client";
import { useState } from 'react';
import Shell from '../_consumer/Shell';
import styles from '../_consumer/consumer.module.css';
import { request } from '../_consumer/api';

export default function ReviewAccess() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function signIn(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      await request('/api/review/signin', { method: 'POST', body: JSON.stringify({ username, password }) });
      // Preserve a pending OS share; credentials never go in a URL or local storage.
      const next = new URLSearchParams(location.search).get('next');
      const target = new URL(next ?? '/account', location.origin);
      location.replace(target.origin === location.origin && target.pathname === '/save/extension'
        ? target.pathname + target.search : '/account');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not sign in.'); }
    finally { setBusy(false); setPassword(''); }
  }
  return <Shell>
    <p className={styles.accent}>Links by SOR7ED</p><h1>App review access</h1>
    <p>Use the review credentials supplied in Google Play Console. No WhatsApp code is required.</p>
    <p>This isolated account supports sharing, saved history, profile changes and deletion. Saves stay in this test account; no WhatsApp messages are sent. Normal accounts use verified WhatsApp sign-in and delivery.</p>
    <form className={styles.panel} onSubmit={signIn}>
      <label htmlFor="review-username">Username</label>
      <input id="review-username" autoComplete="username" required value={username} onChange={e => setUsername(e.target.value)} />
      <label htmlFor="review-password">Password</label>
      <input id="review-password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} />
      <button disabled={busy}>{busy ? 'Signing in…' : 'Sign in for review'}</button>
      {error ? <p role="alert" className={styles.error}>{error}</p> : null}
    </form>
    <p><a href="/signin">Use normal WhatsApp sign-in</a></p>
  </Shell>;
}

"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Shell from "../../_consumer/Shell";
import s from "../../_consumer/consumer.module.css";
import { request, ApiError, outcomeText } from "../../_consumer/api";
import { captureDraft, type Draft } from "../../_consumer/draft";
import { hasExtensionApproval } from "../../_consumer/extension-approval";
import { WhatsAppWindowLink } from "../../_consumer/WhatsAppWindowLink";
import { SaveCardPreview } from "../../_library/SaveCardPreview";
import { PersonalNoteField } from "../../_library/PersonalNoteField";
type Receipt = { shortId: string; deliveryStatus: string; deliveryReason?: string | null };
type Connection = { reviewMode?: boolean; whatsappVerified: boolean; whatsappSessionOpen: boolean };
export default function ExtensionSave() {
  const [reviewMode, setReviewMode] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reopen, setReopen] = useState("");
  const [waiting, setWaiting] = useState(false);
  const working = useRef(false);
  const automatic = useRef(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const save = useCallback(async (d: Draft, fromExtension = false) => {
    if (working.current || (fromExtension && !hasExtensionApproval(sessionStorage, d))) return;
    working.current = true;
    automatic.current = fromExtension;
    setBusy(true);
    setError("");
    try {
      const selected: Draft = d.attempted ? d : { ...d, note: (d.note ?? "").trim(), attempted: true };
      setDraft(selected);
      sessionStorage.setItem(`sor7ed:draft:${d.flowId}`, JSON.stringify(selected));
      const me = await request<Connection>("/api/auth/me", { signal: AbortSignal.timeout(15_000) });
      setReviewMode(!!me.reviewMode);
      if (!me.reviewMode && (!me.whatsappVerified || !me.whatsappSessionOpen)) {
        const c = await request<{ url: string }>("/api/whatsapp/connect", { method: "POST", body: "{}" });
        setReopen(c.url);
        setWaiting(true);
        return;
      }
      const result = await request<Receipt>("/api/personal-saves", {
        method: "POST", signal: AbortSignal.timeout(30_000),
        body: JSON.stringify({ url: d.url, title: d.title, idempotencyKey: d.idempotencyKey,
          ...(selected.note ? { note: selected.note } : {}), ...(d.toolResult ? { toolResult: d.toolResult } : {}),
          ...(d.description ? { description: d.description } : {}), ...(d.imageUrl ? { imageUrl: d.imageUrl } : {}),
        }),
      });
      sessionStorage.setItem(`sor7ed:receipt:${d.flowId}`, JSON.stringify(result));
      sessionStorage.removeItem(`sor7ed:draft:${d.flowId}`);
      sessionStorage.removeItem(`sor7ed:approved:${d.flowId}`);
      setReceipt(result);
      setWaiting(false);
      if (fromExtension && result.deliveryStatus === 'accepted') closeTimer.current = setTimeout(() => {
        // The extension closes only its own matching progress tab. The fallback
        // also works where the browser allows the page to close itself.
        history.replaceState(null, '', `/save/extension?flow=${d.flowId}&delivery=accepted`);
        window.close();
      }, 900);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        // Approval/draft stay in this tab's session storage through sign-in.
        location.replace(`/signin?next=${encodeURIComponent(`/save/extension?flow=${d.flowId}`)}`);
      } else setError((e as Error).message || 'Could not confirm this save. Check status before retrying.');
    } finally { working.current = false; setBusy(false); }
  }, []);

  useEffect(() => {
    try {
      const d = captureDraft(sessionStorage, location.search, location.hash);
      const flow = d?.flowId ?? new URLSearchParams(location.search).get("flow");
      if (d) {
        history.replaceState(null, "", `/save/extension?flow=${d.flowId}`);
        setDraft(d);
      }
      if (flow) {
        const saved = sessionStorage.getItem(`sor7ed:receipt:${flow}`);
        if (saved) { setReceipt(JSON.parse(saved)); return; }
      }
      if (!d) throw Error("This capture has expired. Choose the page again in the extension.");
    } catch (e) { setError((e as Error).message); }
    return () => { if (closeTimer.current) clearTimeout(closeTimer.current); };
  }, []);

  useEffect(() => {
    if (!waiting || !draft || receipt) return;
    let cancelled = false, checking = false;
    const refresh = async () => {
      if (checking || document.visibilityState === 'hidden') return;
      checking = true;
      try {
        const me = await request<Connection>('/api/auth/me', { signal: AbortSignal.timeout(15_000) });
        if (!cancelled && me.whatsappVerified && me.whatsappSessionOpen) {
          setWaiting(false);
          void save(draft, automatic.current);
        }
      } catch { /* Reconnection remains explicit; no extra send is attempted. */ }
      finally { checking = false; }
    };
    const resume = () => void refresh();
    const interval = setInterval(resume, 2000);
    const timeout = setTimeout(() => { clearInterval(interval); setWaiting(false); }, 5 * 60_000);
    window.addEventListener('focus', resume);
    return () => { cancelled = true; clearInterval(interval); clearTimeout(timeout); window.removeEventListener('focus', resume); };
  }, [waiting, draft, receipt, save]);

  async function check() {
    if (!receipt) return;
    setError('');
    setBusy(true);
    try { setReceipt(await request<Receipt>(`/api/saves/status/${receipt.shortId}`)); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  return (
    <Shell>
      <p className={s.accent}>SOR7ED</p>
      <h1>{busy ? 'Saving your page…' : receipt ? 'Your saved page.' : 'Keep the useful bit close.'}</h1>
      <p>Return to it when you’re ready. Less hunting, less pressure.</p>
      {draft ? <SaveCardPreview title={draft.title} note={draft.note} result={draft.toolResult?.text} description={draft.description ?? ""} url={draft.url} image={draft.imageUrl ?? null} /> : null}
      {reviewMode ? <p role="status">App review account: saves are stored in your review history. No WhatsApp messages are sent.</p> : null}
      <section className={s.panel}>
        {receipt ? <>
          <p role="status">{outcomeText[receipt.deliveryStatus] ?? outcomeText.unknown}</p>
          <button onClick={check} disabled={busy}>Check status</button>
          <a className={s.button} href="/account">Open your history</a>
        </> : draft ? <>
          <PersonalNoteField note={draft.note ?? ""} locked={!!draft.attempted} onChange={note => {
            const next = { ...draft, note }; setDraft(next);
            try { sessionStorage.setItem(`sor7ed:draft:${draft.flowId}`, JSON.stringify(next)); }
            catch { setError("Your browser could not keep this draft. Allow session storage and try again."); }
          }} />
          {reopen ? <>
            <WhatsAppWindowLink url={reopen} className={s.button} />
            <p>Your selected page is still here. Send the ready-made message in WhatsApp, then return to this window. This connects your chat the first time, or reopens it after a break. Your selected page saves automatically once your conversation is active.</p>
          </> : null}
          {busy ? <p role="status">Sending your selected page…</p> : !waiting ? <button onClick={() => void save(draft, hasExtensionApproval(sessionStorage, draft))} disabled={busy}>{draft.toolResult ? "Keep this result" : "Keep in my library"}</button> : <p role="status">Waiting for your WhatsApp connection…</p>}
        </> : null}
        {error ? <p role="alert" className={s.error}>{error}</p> : null}
      </section>
    </Shell>
  );
}

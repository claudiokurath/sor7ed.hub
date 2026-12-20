"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState, useEffect, useCallback, useRef, type CSSProperties } from "react";
import type { SaveResponse } from "@sor7ed/types";
import { widgetReturnUrl } from "../../lib/widget-return";
import { SaveCardPreview } from "../_library/SaveCardPreview";
import { PersonalNoteField } from "../_library/PersonalNoteField";
import styles from "./save.module.css";
import { planetResourceKey, isPlanetResourceApproval } from "../../lib/planet-resource-approval";

type Stage = "LOADING" | "READY" | "PREVIEW_SIGNED_OUT" | "REVIEW_ACCOUNT" | "PREVIEW_NEEDS_WHATSAPP" | "SAVING" | "SAVED" | "ERROR";
type ErrorAction = "session" | "save";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001";
const AUTO_CLOSE_MS = 1800;
const WHATSAPP_POLL_MS = 4000;
const ACTION_LIFETIME_MS = 30 * 60 * 1000;

interface MeResponse {
  id: string;
  email: string;
  whatsappVerified: boolean;
  requiresActiveSession?: boolean;
  whatsappSessionOpen?: boolean;
  reviewMode?: boolean;
}

interface ConnectionResponse {
  url: string;
  expiresAt: string;
}

function btnStyle(bg: string, color = "#fff"): CSSProperties {
  return { width: "100%", minHeight: 48, padding: "14px 12px", background: bg, color, border: "none", borderRadius: 8, fontSize: 16, fontWeight: 700, cursor: "pointer" };
}

function imageForContent(image: string, url: string): string | undefined {
  if (!image.trim()) return undefined;
  try {
    const parsed = new URL(image, url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : undefined;
  } catch {
    return undefined;
  }
}

function validFlowId(value: string | null): value is string {
  return Boolean(value && /^[A-Za-z0-9_-]{16,100}$/.test(value));
}

function actionIdForContent(contentScope: string, supplied: string | null): string {
  if (validFlowId(supplied)) return supplied;
  // Keep a direct /save link stable across OAuth and reloads in this tab.
  const storageKey = `sor7ed-save-action:v1:${contentScope}`;
  try {
    const stored = JSON.parse(sessionStorage.getItem(storageKey) ?? "null") as { id?: string; expiresAt?: number } | null;
    if (stored && validFlowId(stored.id ?? null) && Number(stored.expiresAt) > Date.now()) return stored.id!;
  } catch {
    // Private/sandboxed storage may be unavailable. The ref still keeps
    // the action stable during this mounted flow.
  }
  const id = crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join("");
  try {
    sessionStorage.setItem(storageKey, JSON.stringify({ id, expiresAt: Date.now() + ACTION_LIFETIME_MS }));
  } catch {}
  return id;
}

function notifyOpener(result: SaveResponse, flowId: string, openerOrigin: string | null) {
  if (!openerOrigin) return;
  try {
    const parsed = new URL(openerOrigin);
    if ((parsed.protocol !== "https:" && parsed.protocol !== "http:") || parsed.origin !== openerOrigin) return;
    window.opener?.postMessage({ source: "sor7ed-widget", type: result.deliveryStatus === "accepted" ? "saved" : "save-status", flowId, deliveryStatus: result.deliveryStatus }, parsed.origin);
  } catch {
    // A blocked opener suppresses host-page feedback only.
  }
}

function deliveryCopy(result: SaveResponse): { title: string; detail: string } {
  switch (result.deliveryStatus) {
    case "accepted":
      return { title: "sent. SOR7ED.", detail: "Saved in your library. WhatsApp has accepted the message; delivery is not yet confirmed." };
    case "pending":
      return { title: "Saved — sending to WhatsApp", detail: "The item is in your library. We’re still checking the send result." };
    case "failed":
      return { title: "Saved. WhatsApp sending failed.", detail: "Your item is safe in your library. No new message will be sent when you check its status." };
    case "skipped":
      if (result.deliveryReason === "session_closed") return {
        title: "Saved — WhatsApp conversation needs reopening",
        detail: "Your page is saved, but no WhatsApp message was sent. Send LIBRARY in your SOR7ED chat to find it, or open your account history. Checking status will not send it again.",
      };
      return { title: "Saved in your library", detail: result.deliveryReason === "opted_out" ? "WhatsApp messages are paused for your account." : "A WhatsApp message could not be sent for this save." };
    default:
      return { title: "Saved. WhatsApp status is unconfirmed.", detail: "The message may have been sent. Check its status without sending it again." };
  }
}

function SaveFlow() {
  const params = useSearchParams();
  const isPlanetResource = params.get("source") === "planet-sorted";
  const resourceSlug = params.get("slug") ?? "";
  const resourceContext = params.get("context") ?? "";
  const title = params.get("title") ?? (isPlanetResource ? "Your requested resource" : "Untitled");
  const description = params.get("description") ?? "";
  const url = params.get("url") ?? "";
  const apiKey = params.get("apiKey") ?? "";
  const image = imageForContent(params.get("image") ?? "", url);
  const contentScope = JSON.stringify([apiKey, url, title, description, image ?? null, isPlanetResource, resourceSlug, resourceContext]);
  const suppliedFlowId = params.get("flowId");
  const openerOrigin = params.get("openerOrigin");
  const returnTo = widgetReturnUrl(params.get("returnTo"), openerOrigin);
  const sameTab = params.get("navigation") === "redirect";

  const approvalKey = isPlanetResource ? planetResourceKey({flowId:suppliedFlowId ?? "",slug:resourceSlug,context:resourceContext},openerOrigin) : null;
  const [approvedResource, setApprovedResource] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>("LOADING");
  const [note, setNote] = useState("");
  const [noteLocked, setNoteLocked] = useState(false);
  const [noteReady, setNoteReady] = useState(false);
  const submittedNote = useRef<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [errorAction, setErrorAction] = useState<ErrorAction>("session");
  const [connection, setConnection] = useState<ConnectionResponse | null>(null);
  const [connectExpired, setConnectExpired] = useState(false);
  const [refreshingConnection, setRefreshingConnection] = useState(false);
  const [connectTapped, setConnectTapped] = useState(false);
  const [requiresActiveSession, setRequiresActiveSession] = useState(false);
  const [whatsappLinked, setWhatsappLinked] = useState(false);
  const [result, setResult] = useState<SaveResponse | null>(null);
  const [statusError, setStatusError] = useState("");
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [isPopup, setIsPopup] = useState(false);
  const actionIdRef = useRef<string | null>(null);
  const sessionFlight = useRef<Promise<void> | null>(null);
  const connectFlight = useRef<Promise<void> | null>(null);
  const saveFlight = useRef<Promise<void> | null>(null);
  const statusFlight = useRef<Promise<void> | null>(null);
  const connectionRef = useRef<ConnectionResponse | null>(null);
  const resultRef = useRef<SaveResponse | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    actionIdRef.current ??= actionIdForContent(contentScope, suppliedFlowId);
    try {
      const old = JSON.parse(sessionStorage.getItem(`sor7ed:note:${actionIdRef.current}`) ?? "null");
      if (old && Date.now() - old.savedAt < ACTION_LIFETIME_MS) {
        setNote(String(old.note || "").slice(0,160));
        if (old.locked) { submittedNote.current = String(old.note || "").slice(0,160); setNoteLocked(true); }
      }
    } catch {}
    setNoteReady(true);
  }, [contentScope, suppliedFlowId]);

  function editNote(value: string) {
    if (noteLocked) return;
    setNote(value);
    try { sessionStorage.setItem(`sor7ed:note:${actionIdRef.current}`, JSON.stringify({note:value,locked:false,savedAt:Date.now()})); } catch {}
  }

  useEffect(() => {
    setIsPopup(!sameTab && Boolean(window.opener));
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, [sameTab]);

  const recordResult = useCallback((saved: SaveResponse) => {
    resultRef.current = saved;
    setResult(saved);
    setStage("SAVED");
    setStatusError("");
    if (!sameTab && actionIdRef.current) notifyOpener(saved, actionIdRef.current, openerOrigin);
    // Pending, failed and unconfirmed outcomes stay visible.
    if (!sameTab && saved.deliveryStatus === "accepted" && window.opener && !closeTimer.current) {
      const quick = approvalKey && approvedResource === approvalKey;
      closeTimer.current = setTimeout(() => window.close(), quick ? 250 : AUTO_CLOSE_MS);
    }
  }, [openerOrigin, sameTab, approvalKey, approvedResource]);

  useEffect(() => {
    if (!approvalKey || !window.opener || !openerOrigin) return;
    const item = {flowId:suppliedFlowId ?? "",slug:resourceSlug,context:resourceContext};
    let approved = false;
    const receive = (event: MessageEvent) => {
      if (isPlanetResourceApproval(event, window.opener, item, openerOrigin)) {
        approved = true;
        setApprovedResource(approvalKey);
      }
    };
    const ready = () => {
      if (!approved) window.opener?.postMessage({source:"sor7ed-save",type:"resource-ready",...item},openerOrigin);
    };
    window.addEventListener("message",receive);
    ready();
    const interval = setInterval(ready,750);
    return () => { window.removeEventListener("message",receive); clearInterval(interval); };
  }, [approvalKey,openerOrigin,suppliedFlowId,resourceSlug,resourceContext]);

  const performSave = useCallback((): Promise<void> => {
    if (resultRef.current) return Promise.resolve();
    if (saveFlight.current) return saveFlight.current;
    const operation = (async () => {
      setStage("SAVING");
      submittedNote.current ??= note.trim();
      setNoteLocked(true);
      try { sessionStorage.setItem(`sor7ed:note:${actionIdRef.current}`, JSON.stringify({note:submittedNote.current,locked:true,savedAt:Date.now()})); } catch {}
      setErrorMsg("");
      actionIdRef.current ??= actionIdForContent(contentScope, suppliedFlowId);
      try {
        const res = await fetch(`${API_BASE}${isPlanetResource ? "/api/planet-sorted/saves" : "/api/saves"}`, {
          method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
          // Empty optional fields must stay absent: older deployed resource APIs
          // reject unknown note fields even when their value is an empty string.
          body: JSON.stringify(isPlanetResource ? { slug: resourceSlug, context: resourceContext, idempotencyKey: actionIdRef.current, ...(submittedNote.current ? { note: submittedNote.current } : {}) } : { partnerApiKey: apiKey, url, title, description, ...(image ? { imageUrl: image } : {}), idempotencyKey: actionIdRef.current, ...(submittedNote.current ? { note: submittedNote.current } : {}) }),
        });
        if (res.status === 401) {
          setErrorMsg("Your session expired. Sign in again to continue this save.");
          setStage("PREVIEW_SIGNED_OUT");
          return;
        }
        if (!res.ok) {
          const body = (await res.json().catch(() => ({}))) as { error?: string };
          const message = res.status === 429 ? "This site has reached its save limit. Please try later."
            : res.status === 403 ? "This save button isn’t configured correctly. Let the site owner know."
              : (body.error ?? "We couldn’t confirm this save. Please check again.");
          throw new Error(message);
        }
        const saved = (await res.json()) as SaveResponse;
        if (!saved.shortId || saved.saveStatus !== "saved" || !["pending", "accepted", "failed", "skipped", "unknown"].includes(saved.deliveryStatus)) {
          throw new Error("We couldn’t confirm the send status. Check this save again.");
        }
        recordResult(saved);
      } catch (err) {
        setErrorAction("save");
        setErrorMsg(err instanceof Error && !(err instanceof TypeError) ? err.message : "We couldn’t confirm this save. Check again without creating another save.");
        setStage("ERROR");
      }
    })();
    saveFlight.current = operation;
    void operation.finally(() => { saveFlight.current = null; });
    return operation;
  }, [apiKey, url, suppliedFlowId, title, description, image, contentScope, recordResult, isPlanetResource, resourceSlug, resourceContext, note]);

  // A genuine guide-button click can continue after sign-in/CONNECT. Arbitrary
  // URLs, blocked openers and other widgets retain the explicit Keep action.
  useEffect(() => {
    if (approvalKey && approvedResource === approvalKey && stage === "READY" && noteReady) void performSave();
  }, [approvalKey,approvedResource,stage,noteReady,performSave]);

  const prepareConnection = useCallback((refresh = false): Promise<void> => {
    if (connectFlight.current) return connectFlight.current;
    if (connectionRef.current && !refresh) return Promise.resolve();
    const operation = (async () => {
      setRefreshingConnection(true);
      try {
        const res = await fetch(`${API_BASE}/api/whatsapp/connect`, {
          method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refresh }),
        });
        if (res.status === 401) { setStage("PREVIEW_SIGNED_OUT"); return; }
        if (!res.ok) throw new Error("We couldn’t prepare your WhatsApp connection. Please check your connection and try again.");
        const nextConnection = (await res.json()) as ConnectionResponse;
        if (!nextConnection.url || !Number.isFinite(Date.parse(nextConnection.expiresAt))) throw new Error("The WhatsApp connection link is unavailable. Please try again.");
        const parsed = new URL(nextConnection.url);
        if (parsed.protocol !== "https:" || parsed.hostname !== "wa.me") throw new Error("The WhatsApp connection link is invalid. Please try again.");
        connectionRef.current = nextConnection;
        setConnection(nextConnection);
        setConnectExpired(Date.parse(nextConnection.expiresAt) <= Date.now());
        setConnectTapped(false);
        setErrorMsg("");
        setStage("PREVIEW_NEEDS_WHATSAPP");
      } catch (err) {
        setErrorAction("session");
        setErrorMsg(err instanceof Error ? err.message : "We couldn’t prepare WhatsApp. Please try again.");
        setStage("ERROR");
      } finally {
        setRefreshingConnection(false);
      }
    })();
    connectFlight.current = operation;
    void operation.finally(() => { connectFlight.current = null; });
    return operation;
  }, []);

  const checkSession = useCallback((): Promise<void> => {
    if (resultRef.current || saveFlight.current) return Promise.resolve();
    if (sessionFlight.current) return sessionFlight.current;
    const operation = (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/auth/me`, { credentials: "include" });
        if (res.status === 401) { setStage("PREVIEW_SIGNED_OUT"); return; }
        if (!res.ok) throw new Error("We couldn’t check your account. Please try again.");
        const user = (await res.json()) as MeResponse;
        if (!user || typeof user.whatsappVerified !== "boolean") throw new Error("We couldn’t check your account. Please try again.");
        if (user.reviewMode) { setStage("REVIEW_ACCOUNT"); return; }
        setRequiresActiveSession(user.requiresActiveSession === true);
        setWhatsappLinked(user.whatsappVerified);
        if (user.whatsappVerified && (!user.requiresActiveSession || user.whatsappSessionOpen)) { setStage("READY"); return; }
        if (!connectionRef.current) await prepareConnection();
        else {
          setConnectExpired(Date.parse(connectionRef.current.expiresAt) <= Date.now());
          setStage("PREVIEW_NEEDS_WHATSAPP");
        }
      } catch (err) {
        setErrorAction("session");
        setErrorMsg(err instanceof Error ? err.message : "We couldn’t reach your account. Please check your connection and try again.");
        setStage("ERROR");
      }
    })();
    sessionFlight.current = operation;
    void operation.finally(() => { sessionFlight.current = null; });
    return operation;
  }, [prepareConnection]);

  useEffect(() => { void checkSession(); }, [checkSession]);

  useEffect(() => {
    if (stage !== "PREVIEW_NEEDS_WHATSAPP") return;
    const poll = () => {
      if (connectionRef.current) setConnectExpired(Date.parse(connectionRef.current.expiresAt) <= Date.now());
      if (document.visibilityState === "visible") void checkSession();
    };
    const interval = setInterval(poll, WHATSAPP_POLL_MS);
    document.addEventListener("visibilitychange", poll);
    window.addEventListener("focus", poll);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", poll);
      window.removeEventListener("focus", poll);
    };
  }, [stage, checkSession]);

  const checkDeliveryStatus = useCallback((): Promise<void> => {
    if (statusFlight.current) return statusFlight.current;
    const current = resultRef.current;
    if (!current || current.deliveryStatus === "accepted") return Promise.resolve();
    const operation = (async () => {
      setCheckingStatus(true);
      try {
        const res = await fetch(`${API_BASE}/api/saves/status/${encodeURIComponent(current.shortId)}`, { credentials: "include" });
        if (res.status === 401) throw new Error("Sign in again to check this item in your library.");
        if (!res.ok) throw new Error("The send status is unavailable. Your saved item is still in your library.");
        const next = (await res.json()) as SaveResponse;
        if (next.shortId !== current.shortId || next.saveStatus !== "saved" || !["pending", "accepted", "failed", "skipped", "unknown"].includes(next.deliveryStatus)) throw new Error("The send status is unavailable. Please check again later.");
        recordResult(next);
      } catch (err) {
        setStatusError(err instanceof Error ? err.message : "We couldn’t check the send status.");
      } finally {
        setCheckingStatus(false);
      }
    })();
    statusFlight.current = operation;
    void operation.finally(() => { statusFlight.current = null; });
    return operation;
  }, [recordResult]);

  useEffect(() => {
    if (result?.deliveryStatus !== "pending") return;
    let checks = 0;
    const interval = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (++checks > 32) { clearInterval(interval); return; }
      void checkDeliveryStatus();
    }, WHATSAPP_POLL_MS);
    return () => clearInterval(interval);
  }, [result?.deliveryStatus, checkDeliveryStatus]);

  function handleSignin() {
    const returnUrl = new URL(window.location.href);
    actionIdRef.current ??= actionIdForContent(contentScope, suppliedFlowId);
    returnUrl.searchParams.set("flowId", actionIdRef.current);
    window.location.assign(`/signin?next=${encodeURIComponent(returnUrl.pathname + returnUrl.search)}`);
  }

  const copy = result ? deliveryCopy(result) : null;

  // The actual guide-button press already approved this exact item. Keep its
  // handoff brief instead of presenting another preview/note/confirmation form.
  const quickResource = approvalKey && approvedResource === approvalKey;
  if (quickResource && (["LOADING", "READY", "SAVING"].includes(stage) || (stage === "SAVED" && result?.deliveryStatus === "accepted"))) {
    return <div className={styles.page}><main role="status" aria-live="polite">
      <h1 style={{fontSize:28,margin:"0 0 12px"}}>{stage === "SAVED" ? "WhatsApp accepted your request." : "Sending to WhatsApp…"}</h1>
      <p>{stage === "SAVED" ? "Returning to your guide…" : "Keeping the selected resource in your library and checking the send result."}</p>
    </main></div>;
  }

  return (
    <div className={styles.page}><main>
      <h1 style={{ fontSize: 28, margin: "0 0 8px" }}>Keep the useful bit close.</h1>
      <p>{stage === "REVIEW_ACCOUNT" ? "Sign in with your WhatsApp account to receive this item." : "Return when you’re ready. Less hunting, less pressure."}</p>
      <SaveCardPreview title={title} description={description} url={url} image={image ?? null} note={note} />
      {noteReady && !result && <PersonalNoteField note={note} onChange={editNote} locked={noteLocked} />}
      {stage === "READY" && !(approvalKey && approvedResource === approvalKey) && <button disabled={!noteReady} onClick={() => void performSave()} style={btnStyle("#FFBA2E", "#000")}>Keep in my library</button>}

      <div role="status" aria-live="polite" aria-atomic="true">
        {stage === "LOADING" && <p style={{ textAlign: "center", color: "#d4d4d4" }}>Checking your account…</p>}
        {stage === "SAVING" && <p style={{ textAlign: "center", color: "#d4d4d4" }}>Saving and checking the WhatsApp send result…</p>}
        {stage === "SAVED" && copy && (
          <div style={{ textAlign: "center" }}>
            <p style={{ color: result?.deliveryStatus === "accepted" ? "#FFBA2E" : "#fff", fontWeight: 700, fontSize: 17 }}>{copy.title}</p>
            <p style={{ color: "#d4d4d4", fontSize: 14, lineHeight: 1.5 }}>{copy.detail}</p>
            {isPopup && result?.deliveryStatus === "accepted" && <p style={{ color: "#d4d4d4", fontSize: 12, marginTop: 8 }}>Closing this window…</p>}
          </div>
        )}
      </div>

      {stage === "REVIEW_ACCOUNT" && (
        <div>
          <p role="status">You’re signed in to the app review account. This test account cannot connect WhatsApp or receive messages.</p>
          <button onClick={handleSignin} style={btnStyle("#FFBA2E", "#000")}>Sign in with your WhatsApp account</button>
          <p style={{ color: "#d4d4d4", fontSize: 14 }}>To test the app’s review library without sending messages, <a href="/account">open the review account</a>.</p>
        </div>
      )}

      {stage === "PREVIEW_SIGNED_OUT" && (
        <div>
          {errorMsg && <p role="alert" style={{ color: "#FFBA2E" }}>{errorMsg}</p>}
          <button onClick={handleSignin} style={btnStyle("#FFBA2E", "#000")}>Continue with WhatsApp</button>
          <p style={{ color: "#d4d4d4", fontSize: 12, marginTop: 12, textAlign: "center", lineHeight: 1.5 }}>
            Sign in using your WhatsApp number to receive this item. No Google account is required.
            Stop WhatsApp messages anytime by replying <strong>STOP</strong>.
          </p>
        </div>
      )}

      {stage === "PREVIEW_NEEDS_WHATSAPP" && (
        <div style={{ textAlign: "center" }}>
          <p style={{ color: "#fff", fontWeight: 600, marginBottom: 4 }}>{whatsappLinked ? "Your page is here. Reopen your WhatsApp chat." : "One quick connection, so we know which chat is yours."}</p>
          {requiresActiveSession && <p style={{ color: "#d4d4d4", fontSize: 14 }}>{whatsappLinked ? "After a break, WhatsApp needs a message from you before SOR7ED can send again. Nothing has been lost." : "For the one-time connection, send the ready-made CONNECT message. You don’t need to type your number or make a new WhatsApp account."}</p>}
          <p style={{ color: "#d4d4d4", marginBottom: 20, fontSize: 14, lineHeight: 1.5 }}>
            Tap below, then hit <strong>send</strong> on the pre-filled WhatsApp message. We’ll check your connection when you return.
          </p>
          {connectExpired ? (
            <div>
              <p role="status" style={{ color: "#d4d4d4" }}>Your connection link has expired. Get a fresh link to continue.</p>
              <button disabled={refreshingConnection} onClick={() => void prepareConnection(true)} style={btnStyle("#FFBA2E", "#000")}>
                {refreshingConnection ? "Preparing link…" : "Get a new connection link"}
              </button>
            </div>
          ) : connection ? (
            <a href={connection.url} target="_blank" rel="noreferrer" onClick={() => setConnectTapped(true)} style={{ ...btnStyle("#FFBA2E", "#000"), display: "flex", alignItems: "center", justifyContent: "center", gap: 8, textDecoration: "none", boxSizing: "border-box" }}>
              <span aria-hidden="true">💬</span> {whatsappLinked ? "Reopen WhatsApp" : "Connect WhatsApp"}
            </a>
          ) : <p role="status">Preparing your connection link…</p>}
          {!connectExpired && <p role="status" style={{ color: "#d4d4d4", fontSize: 13, marginTop: 16 }}>{connectTapped ? "Waiting for you to send the message…" : "Nothing to type — the message is already filled in for you."}</p>}
          {connectTapped && <button onClick={() => void checkSession()} style={btnStyle("#141414")}>I’ve sent it — check connection</button>}
        </div>
      )}

      {stage === "SAVED" && result?.deliveryStatus !== "accepted" && (
        <div style={{ textAlign: "center" }}>
          <button disabled={checkingStatus} onClick={() => void checkDeliveryStatus()} style={btnStyle("#111")}>{checkingStatus ? "Checking status…" : "Check send status"}</button>
          {statusError && <p role="alert" style={{ color: "#FFBA2E", fontSize: 14 }}>{statusError}</p>}
          <p style={{ marginTop: 16 }}><a href={result?.cardUrl}>Open saved item</a></p>
        </div>
      )}

      {stage === "ERROR" && (
        <div style={{ textAlign: "center" }}>
          <p role="alert" style={{ color: "#FFBA2E" }}>{errorMsg}</p>
          <button onClick={() => void (errorAction === "save" ? performSave() : checkSession())} style={btnStyle("#111")}>{errorAction === "save" ? "Check this save again" : "Try account check again"}</button>
        </div>
      )}
      {returnTo && <p style={{ marginTop: 24 }}><a href={returnTo} rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", minHeight: 44 }}>Back to {new URL(returnTo).hostname}</a></p>}
      <p><a href="/account">Open your saved history</a></p>
    </main></div>
  );
}

export default function SavePage() {
  return <Suspense><SaveFlow /></Suspense>;
}

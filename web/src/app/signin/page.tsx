"use client";
import { useEffect, useRef, useState } from "react";
import Shell from "../_consumer/Shell";
import {ReferenceTitle} from "../_brand/ReferenceSite";
import styles from "../_consumer/consumer.module.css";
import { request, ApiError } from "../_consumer/api";
import { signinChallenge, signinVerification, type SigninChallenge } from "../../lib/signin-challenge";
import { WhatsAppWindowLink } from "../_consumer/WhatsAppWindowLink";
import { WhatsAppQr } from "../_consumer/WhatsAppQr";
import { parseWhatsAppUrl } from "../../lib/whatsapp-window";
type Challenge = SigninChallenge;
const STORE = "sor7ed:signin";

/** Phones and tablets get a tap-to-open button; everything else gets a QR. */
function useIsPhone(): boolean | null {
  const [phone, setPhone] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia("(hover: none) and (pointer: coarse)");
    const mobileUa = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    const update = () => setPhone(mq.matches || mobileUa);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return phone;
}

function useSecondsLeft(expiresAt: string | undefined): number | null {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!expiresAt) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [expiresAt]);
  if (!expiresAt) return null;
  return Math.max(0, Math.floor((Date.parse(expiresAt) - now) / 1000));
}

export default function Signin() {
  const [reviewHref, setReviewHref] = useState('/review');
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // Signed in, but the account has no name yet: ask before moving on.
  const [askName, setAskName] = useState(false);
  const [name, setName] = useState("");
  const started = useRef(false);
  const phone = useIsPhone();
  const secondsLeft = useSecondsLeft(challenge?.expiresAt);
  const expired = secondsLeft === 0;

  // Resume a sign-in already in progress, otherwise start one straight away.
  useEffect(() => {
    setReviewHref('/review' + location.search);
    if (started.current) return;
    started.current = true;
    void restoreOrBegin();
  }, []);

  async function restoreOrBegin() {
    setBusy(true);
    setError("");
    // This is the central first-party session, never a Planet/Supabase login.
    // A valid returning member should not be asked to verify WhatsApp again.
    try {
      const session = await request<{ id: string; reviewMode?: boolean }>("/api/auth/me");
      if (typeof session.id === "string" && session.id && !session.reviewMode) { goNext(); return; }
    } catch (failure) {
      if (!(failure instanceof ApiError && failure.status === 401)) {
        setError("We couldn’t check your existing sign-in. Please try again.");
        setBusy(false);
        return;
      }
    }
    try {
      const saved = signinChallenge(JSON.parse(sessionStorage.getItem(STORE) ?? "null"));
      if (saved) { setChallenge(saved); setBusy(false); return; }
      sessionStorage.removeItem(STORE);
    } catch { /* Storage is optional, including in private Safari windows. */ }
    await begin();
  }
  async function begin() {
    setBusy(true);
    setError("");
    try {
      const raw = await request<unknown>("/api/signin/challenge", {
        method: "POST",
        body: "{}",
      });
      const c = signinChallenge(raw);
      if (!c) throw new Error("We couldn’t prepare your sign-in. Please try again.");
      try { sessionStorage.setItem(STORE, JSON.stringify(c)); } catch { /* The in-memory challenge still works. */ }
      setChallenge(c);
      setCode("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign-in unavailable.");
    } finally {
      setBusy(false);
    }
  }
  async function verify(event: React.FormEvent) {
    event.preventDefault();
    if (!challenge || expired) return;
    setBusy(true);
    setError("");
    try {
      await request("/api/signin/verify", {
        method: "POST",
        body: JSON.stringify(signinVerification(challenge, code)),
      });
      try { sessionStorage.removeItem(STORE); } catch {}
      const account = await request<{ profile: { displayName: string | null } }>(
        "/api/account",
      ).catch(() => null);
      if (account && !account.profile.displayName?.trim()) {
        setAskName(true);
        return;
      }
      goNext();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  }
  function goNext() {
    const next =
      new URLSearchParams(location.search).get("next") ?? "/account";
    const target = new URL(next, location.origin);
    location.assign(
      target.origin === location.origin &&
        (["/resource", "/account", "/save", "/save/extension", "/dashboard", "/dashboard/setup"].includes(target.pathname) || /^\/dashboard\/invite\/(?:[a-f0-9]{16}|[a-f0-9]{64})$/.test(target.pathname))
        ? target.pathname + target.search
        : "/account",
    );
  }
  async function saveName(event: React.FormEvent) {
    event.preventDefault();
    const displayName = name.trim();
    if (!displayName) return;
    setBusy(true);
    setError("");
    try {
      await request("/api/account/name", {
        method: "POST",
        body: JSON.stringify({ displayName }),
      });
      goNext();
    } catch {
      setError("Could not save your name. Please try again.");
      setBusy(false);
    }
  }

  if (askName) {
    return (
      <Shell>
        <ReferenceTitle tag="You’re in." title="What should we call you?">We use your first name when we message you. You can change it in your account.</ReferenceTitle>
        <section className={styles.panel}>
          <form onSubmit={saveName}>
            <label htmlFor="signin-name">Your first name</label>
            <input
              id="signin-name"
              autoComplete="given-name"
              autoFocus
              required
              maxLength={80}
              placeholder="First name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <button disabled={busy || !name.trim()}>Continue</button>
          </form>
          <p className={styles.small}>
            We use it when we message you. You can change it any time in your account.
          </p>
          <p className={styles.small}><a href={reviewHref}>App review access</a></p>
        {error ? (
            <p className={styles.error} role="alert">
              {error}
            </p>
          ) : null}
        </section>
      </Shell>
    );
  }

  let waHref = "";
  if (challenge) {
    try {
      waHref = parseWhatsAppUrl(challenge.whatsappUrl).href;
    } catch {}
  }
  const clock =
    secondsLeft === null
      ? ""
      : `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`;

  return (
    <Shell>
      <ReferenceTitle tag="Your Button. Your thread." title={<>Keep useful things.<br />Come back when you’re ready.</>}>Sign in to your SOR7ED account to return to what you saved.</ReferenceTitle>
      <section className={styles.panel}>
        <h2>Sign in or create your account</h2>
        <p>
          Open WhatsApp and send the prepared sign-in message. SOR7ED replies
          with a six-digit code to enter here. No password or Google account
          needed. New here? Your SOR7ED account is created after you verify your number.
        </p>

        {!challenge ? (
          busy ? (
            <p className={styles.small} aria-live="polite">
              Getting your sign-in ready…
            </p>
          ) : (
            <button onClick={() => void restoreOrBegin()}>Try again</button>
          )
        ) : expired ? (
          <>
            <p>This sign-in has expired.</p>
            <button disabled={busy} onClick={begin}>
              Get a new one
            </button>
          </>
        ) : (
          <ol className={styles.steps}>
            <li>
              <h3>Send the message in WhatsApp</h3>
              {phone === null ? null : phone ? (
                <>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${styles.button} ${styles.big}`}
                  >
                    Open WhatsApp
                  </a>
                  <p className={styles.small}>
                    The message is already written. Just tap Send, then come
                    back here.
                  </p>
                </>
              ) : (
                <>
                  <div className={styles.qrRow}>
                    {waHref ? (
                      <div className={styles.qr}>
                        <WhatsAppQr url={waHref} />
                      </div>
                    ) : null}
                    <p>
                      Scan with your phone’s camera. WhatsApp opens with the
                      message already written. Just tap Send.
                    </p>
                  </div>
                  <WhatsAppWindowLink
                    url={challenge.whatsappUrl}
                    className={`${styles.button} ${styles.quiet}`}
                    label="Or use WhatsApp on this computer"
                  />
                </>
              )}
            </li>
            <li>
              <h3>Enter the 6-digit code</h3>
              <form onSubmit={verify}>
                <label htmlFor="signin-code" className={styles.srOnly}>
                  Code from WhatsApp
                </label>
                <input
                  id="signin-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  placeholder="123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  className={styles.code}
                />
                <button disabled={busy || code.length !== 6}>Sign in</button>
              </form>
            </li>
          </ol>
        )}

        {challenge && !expired ? (
          <p className={styles.small}>
            <span className={styles.countdown} aria-live="off">
              Expires in {clock}
            </span>{" "}
            · Only enter a code for a sign-in you started. Five wrong tries
            locks it.{" "}
            <button
              type="button"
              className={styles.linkButton}
              onClick={begin}
              disabled={busy}
            >
              Start again
            </button>
          </p>
        ) : null}

        <p className={styles.small}><a href={reviewHref}>App review access</a></p>
        {error ? (
          <p className={styles.error} role="alert">
            {error}
          </p>
        ) : null}
      </section>
    </Shell>
  );
}

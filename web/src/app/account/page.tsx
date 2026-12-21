"use client";
import { useEffect, useState } from "react";
import Shell from "../_consumer/Shell";
import AccountHero from "../_consumer/AccountHero";
import { ReferenceTitle } from "../_brand/ReferenceSite";
import s from "../_consumer/consumer.module.css";
import { request, ApiError, outcomeText } from "../_consumer/api";
import { FuturePlans } from "../_library/FuturePlans";
import { LibraryGuide } from "../_library/LibraryGuide";
type Item = {
  description?: string | null; summary?: string | null; note?: string | null; toolResult?: string | null;
  shortId: string;
  title: string;
  url: string;
  imageUrl: string | null;
  deliveryStatus: string;
  createdAt: string;
};
type Account = {
  reviewMode?: boolean;
  profile: {
    displayName: string | null;
    email: string | null;
    number: string | null;
    pausedAt: string | null;
  };
  items: Item[];
  usage?: { used: number; limit: number; remaining: number; windowHours: number };
};
function publicPage(raw: string): URL | null {
  try {
    const url = new URL(raw);
    return ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password
      ? url
      : null;
  } catch {
    return null;
  }
}
export default function AccountPage() {
  const [data, setData] = useState<Account | null>(null),
    [name, setName] = useState(""),
    [paused, setPaused] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  async function load() {
    setError("");
    try {
      const d = await request<Account>("/api/account");
      setData(d);
      setName(d.profile.displayName ?? "");
      setPaused(!!d.profile.pausedAt);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401)
        location.replace("/signin");
      else setError(e instanceof Error ? e.message : "Could not load account.");
    }
  }
  useEffect(() => {
    void load();
  }, []);
  async function change(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    // Send the WhatsApp setting only when it was toggled here, together with
    // the state this page showed, so saving a name never undoes a STOP sent
    // in WhatsApp after the page loaded.
    const shown = !!data?.profile.pausedAt;
    const toggled = paused !== shown;
    try {
      const result = await request<{ paused?: boolean }>("/api/account/profile", {
        method: "POST",
        body: JSON.stringify(
          toggled ? { displayName: name, paused, pausedWas: shown } : { displayName: name },
        ),
      });
      const nowPaused = result.paused ?? paused;
      setPaused(nowPaused);
      setData((d) =>
        d
          ? {
              ...d,
              profile: {
                ...d.profile,
                pausedAt: nowPaused ? (d.profile.pausedAt ?? new Date().toISOString()) : null,
              },
            }
          : d,
      );
      setNotice("Profile updated.");
    } catch (e) {
      setError((e as Error).message);
      if (e instanceof ApiError && e.status === 409) {
        // Show the setting as it is now; keep the name being edited.
        try {
          const d = await request<Account>("/api/account");
          setData(d);
          setPaused(!!d.profile.pausedAt);
        } catch {
          /* The message above already asks for a reload. */
        }
      }
    } finally {
      setBusy(false);
    }
  }
  async function remove(item: Item) {
    if (
      !confirm(
        "Remove this page from your SOR7ED history? Messages already in WhatsApp stay there.",
      )
    )
      return;
    try {
      await request(`/api/account/items/${item.shortId}`, { method: "DELETE" });
      setData((d) =>
        d
          ? { ...d, items: d.items.filter((i) => i.shortId !== item.shortId) }
          : d,
      );
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function resend(item: Item) {
    if (
      !confirm(
        item.deliveryStatus === "unknown"
          ? "The previous send may already be in WhatsApp. Check your thread first. Request another send anyway?"
          : "Request another WhatsApp send for this saved page?",
      )
    )
      return;
    setBusy(true);
    try {
      const keyName = `sor7ed:resend:${item.shortId}`;
      const actionKey = sessionStorage.getItem(keyName) ?? crypto.randomUUID();
      sessionStorage.setItem(keyName, actionKey);
      const result = await request<{ deliveryStatus: string }>(
        `/api/account/items/${item.shortId}/resend`,
        {
          method: "POST",
          body: JSON.stringify({ actionKey, confirmed: true }),
        },
      );
      sessionStorage.removeItem(keyName);
      setData((d) =>
        d
          ? {
              ...d,
              items: d.items.map((i) =>
                i.shortId === item.shortId
                  ? { ...i, deliveryStatus: result.deliveryStatus }
                  : i,
              ),
            }
          : d,
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function signout() {
    try {
      await request("/api/auth/signout", { method: "POST", body: "{}" });
      location.replace("/signin");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function deleteAccount() {
    if (
      !confirm(
        "Permanently delete your SOR7ED account and saved history? This does not delete messages already in WhatsApp.",
      )
    )
      return;
    setBusy(true);
    try {
      await request("/api/account", { method: "DELETE" });
      location.replace("/signin");
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }
  const sites = data
    ? [
        ...new Set(
          data.items.map((i) => publicPage(i.url)?.hostname).filter(Boolean),
        ),
      ]
    : [];
  return (
    <Shell>
      <AccountHero />
      <ReferenceTitle media={false} tag="Your SOR7ED account" title={name ? `Welcome back, ${name}.` : "All your useful things."}>
        Your WhatsApp thread is the main home for your saves. This history is your backup.
      </ReferenceTitle>
      {data?.reviewMode ? <p role="status">App review account. You can test sharing, history, profile changes and deletion. No WhatsApp messages are sent. Sign in again with the supplied review credentials after testing deletion.</p> : null}
      {error ? (
        <p role="alert" className={s.error}>
          {error}
        </p>
      ) : null}
      {notice ? <p role="status">{notice}</p> : null}
      {!data ? (
        error ? <button onClick={() => void load()}>Retry loading account</button> : <p>Loading your account…</p>
      ) : (
        <>
          <section className={s.panel} aria-labelledby="usage-heading">
            <p className={s.accent}>Your current allowance</p>
            <h2 id="usage-heading">Personal saves</h2>
            {data.usage ? <>
              <p><strong>{data.usage.used} of {data.usage.limit}</strong> personal saves in the last {data.usage.windowHours} hours · {data.usage.remaining} remaining.</p>
              <meter className={s.usageMeter} min={0} max={data.usage.limit} value={Math.min(data.usage.used,data.usage.limit)} aria-label="Personal saves used in the last 24 hours" />
              <p className={s.small}>This is a rolling window, not a midnight reset. Space becomes available as older saves leave the window. Website Button saves use that website’s allowance.</p>
              {data.usage.remaining === 0 ? <p role="status">Your personal allowance is used for now. Your saved pages are still available; try a new save later.</p> : null}
            </> : <p>Usage is temporarily unavailable. Your existing save limit still applies.</p>}
            <a className={s.button} href="/keepit">Save your next useful page →</a>
          </section>
          <section className={s.panel}>
            <h2>Your websites</h2>
            {sites.length ? (
              <div className={s.row}>
                {sites.map((host) => (
                  <span key={host}>{host}</span>
                ))}
              </div>
            ) : (
              <p>
                No websites yet. Save your first page with the Button or
                extension.
              </p>
            )}
            <p className={s.small}>Based on your latest 100 saves.</p>
            <a href="/demo">
              See how to save a page with SOR7ED
            </a>
          </section>
          <h2 id="recent-saves">Recent saves</h2>
          {data.items.length ? (
            <div className={s.cards}>
              {data.items.map((item) => (
                <article className={s.card} key={item.shortId}>
                    <img
                      src={item.imageUrl || '/static/sor7ed-card-fallback.png'}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={event => {
                        const image = event.currentTarget;
                        if (image.dataset.fallback === 'true') return;
                        image.dataset.fallback = 'true';
                        image.src = '/static/sor7ed-card-fallback.png';
                      }}
                    />
                  <h3>
                    <a
                      href={publicPage(item.url)?.href ?? undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {item.title}
                    </a>
                  </h3>
                  {item.summary || item.description ? <p>{item.summary || item.description}</p> : null}
                  {item.note ? <p><strong>For later:</strong> {item.note}</p> : null}
                  {item.toolResult ? <details><summary>Your saved result</summary><p>A snapshot of your result; opening the tool starts a fresh calculation.</p><p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{item.toolResult}</p></details> : null}
                  <p className={s.small}>
                    {publicPage(item.url)?.hostname ??
                      "Unavailable page address"}
                  </p>
                  <p className={s.small}>
                    {outcomeText[item.deliveryStatus] ?? outcomeText.unknown}
                  </p>
                  {["failed", "skipped", "unknown"].includes(
                    item.deliveryStatus,
                  ) ? (
                    <button disabled={busy} onClick={() => resend(item)}>
                      Request another send
                    </button>
                  ) : null}
                  <button className={s.remove} onClick={() => remove(item)}>
                    Remove
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <p>
              No saved pages yet. Nothing is added until you choose to save it.
            </p>
          )}
          <LibraryGuide />
          <FuturePlans />
          <section className={s.panel}>
            <h2>Edit profile</h2>
            <p>WhatsApp {data.profile.number ?? "not connected"}</p>
            <p className={s.small}>
              To use a different number, sign out and verify that number.
              Existing history stays with this account.
            </p>
            <form onSubmit={change}>
              <label htmlFor="display-name">Your name</label>
              <input
                id="display-name"
                maxLength={80}
                autoComplete="nickname"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <label>
                <input
                  type="checkbox"
                  checked={paused}
                  onChange={(e) => setPaused(e.target.checked)}
                />{" "}
                Pause WhatsApp messages
              </label>
              <button disabled={busy}>Save changes</button>
            </form>
            <button className={s.quiet} onClick={signout}>
              Sign out
            </button>
            <button className={s.quiet} onClick={deleteAccount} disabled={busy}>
              Delete account
            </button>
          </section>
        </>
      )}
    </Shell>
  );
}

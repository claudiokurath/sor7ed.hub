import { FuturePlans } from "../_library/FuturePlans";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { PartnerKeyPanel } from "./partner-key-panel";
import { AllowedDomainsPanel } from "./allowed-domains-panel";
import { ReturnTrackingPanel } from "./return-tracking-panel";
import { TeamPanel } from "./team-panel";

const API = process.env["API_INTERNAL_URL"] ?? "http://localhost:3001";
const API_PUBLIC = process.env["NEXT_PUBLIC_API_BASE_URL"] ?? API;
const WEB_ORIGIN = process.env["NEXT_PUBLIC_WEB_ORIGIN"] ?? "http://localhost:3000";

interface Partner {
  id: string;
  name: string;
  brandName: string | null;
  apiKey: string;
  buttonLabel: string;
  plan: string;
  monthlySaveLimit: number;
  savesThisMonth: number;
  allowedDomains: string[];
  returnTrackingEnabled: boolean;
}
interface Analytics {
  totalSaves: number;
  uniqueSavers: number;
  savesToday: number;
  topPages: Array<{ url: string; title: string; saves: number }>;
  optInReturns: { instrumentedItems:number; observedReturns:number; windowDays:number; retentionDays:number };
  returnVisits: { itemsClicked: number; totalClicks: number; conversionRate: null };
}
interface Member {
  id: string;
  userId: string;
  email: string | null;
  role: string;
  createdAt: string;
}
interface Invite {
  id: string;
  email: string;
  createdAt: string;
}

async function serverFetch<T>(path: string): Promise<{ ok: true; data: T } | { ok: false }> {
  const jar = await cookies();
  const session = jar.get("sor7ed_session")?.value;
  if (!session) return { ok: false };
  const res = await fetch(`${API}${path}`, { headers: { Cookie: `sor7ed_session=${session}` }, cache: "no-store" });
  if (!res.ok) return { ok: false };
  return { ok: true, data: (await res.json()) as T };
}

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div style={{ background: "#141414", border: "1px solid #777", borderRadius: 10, padding: "20px 24px", minWidth: 140 }}>
      <div style={{ fontSize: 28, fontWeight: 700 }}>{value}</div>
      <div style={{ fontSize: 13, color: "#d4d4d4", marginTop: 4 }}>{label}</div>
    </div>
  );
}

export default async function DashboardPage() {
  // Check 1: is there a valid session at all? If not, go through Google.
  const me = await serverFetch<{ id: string }>("/api/auth/me");
  if (!me.ok) {
    const returnTo = encodeURIComponent(`${WEB_ORIGIN}/dashboard`);
    redirect(`${API_PUBLIC}/api/auth/login?returnTo=${returnTo}`);
  }

  // Check 2: session is valid — but does a partner account exist yet?
  // If not, this is NOT an auth problem, so it goes to the setup form,
  // not back through OAuth (which would loop, as explained above).
  const partnerResult = await serverFetch<Partner>("/api/partner");
  if (!partnerResult.ok) redirect("/dashboard/setup");
  const partner = partnerResult.data;

  const analyticsResult = await serverFetch<Analytics>("/api/partner/analytics").catch(() => ({ ok: false as const }));
  const analytics = analyticsResult.ok ? analyticsResult.data : null;

  const membersResult = await serverFetch<{ members: Member[]; invites: Invite[] }>("/api/partner/members");
  const members = membersResult.ok ? membersResult.data.members : [];
  const invites = membersResult.ok ? membersResult.data.invites : [];

  const usagePercent = partner.monthlySaveLimit > 0 ? Math.min(100, Math.round((partner.savesThisMonth / partner.monthlySaveLimit) * 100)) : 0;

  return (
    <div style={{background:"#000",color:"#fff",minHeight:"100vh"}}><main style={{ fontFamily: "system-ui,sans-serif", maxWidth: 900, margin: "0 auto", padding: "40px 24px", overflowWrap:"anywhere" }}>
      <h1 style={{ margin: "0 0 24px" }}>{partner.brandName ?? partner.name}</h1>
      <p>Readers can keep your page in the chat they already open instead of losing it. Return signals are optional and off by default.</p>
      <p><a href="/links#demo" style={{color:"#FFBA2E",display:"inline-flex",alignItems:"center",minHeight:44}}>Try the interactive demo →</a></p>

      {partner.allowedDomains.length === 0 && (
        // New accounts cannot save until DNS ownership is verified.
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            background: "#141414",
            border: "1px solid #FFBA2E",
            borderRadius: 8,
            padding: "12px 16px",
            marginBottom: 24,
            fontSize: 14,
          }}
        >
          <span style={{ fontSize: 18 }} aria-hidden="true">
            ⚠️
          </span>
          <span style={{ flex: 1 }}>
            <strong>Your embed key is disabled</strong> — verify ownership of your domain before your website can save links.
          </span>
          <a href="#allowed-domains" style={{ color: "#FFBA2E", fontWeight: 600, whiteSpace: "nowrap" }}>
            Verify your domain →
          </a>
        </div>
      )}

      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 32 }}>
        <StatCard label="Total saves" value={analytics?.totalSaves ?? "Unavailable"} />
        <StatCard label="Saves today" value={analytics?.savesToday ?? "Unavailable"} />
        <StatCard label="Unique savers" value={analytics?.uniqueSavers ?? "Unavailable"} />
        <StatCard label="Monthly usage" value={`${partner.savesThisMonth} / ${partner.monthlySaveLimit}`} />
      </div>

      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 13, color: "#d4d4d4", marginBottom: 6 }}>{partner.plan} website plan · {Math.max(0, partner.monthlySaveLimit-partner.savesThisMonth)} saves remaining this calendar month — {usagePercent}% used</div>
        <div role="progressbar" aria-label="Monthly website save usage" aria-valuenow={usagePercent} aria-valuemin={0} aria-valuemax={100} style={{ height: 8, background: "#777", borderRadius: 4, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${usagePercent}%`, background: "#FFBA2E" }} />
        </div>
      </div>

      <p style={{color:"#d4d4d4"}}>Your website allowance renews each calendar month. Reaching the limit pauses new Button saves; existing saved links remain available.</p>
      <FuturePlans publisher />
      {analytics && analytics.totalSaves > 0 && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            background: "#141414",
            border: "1px solid #777",
            borderRadius: 10,
            padding: "18px 24px",
            marginBottom: 32,
          }}
        >
          <div style={{ fontSize: 13, color: "#d4d4d4", lineHeight: 1.5 }}>
            <strong>Historical tracked-link opens</strong> — {analytics.returnVisits.itemsClicked} saved
            items with {analytics.returnVisits.totalClicks} confirmed opens through SOR7ED tracked links.
            <p style={{ margin: "6px 0 0" }}>Uninstrumented direct links and account-history opens are not measured here.
              These counts do not represent an overall return-visit rate or identify where a visit started.</p>
          </div>
        </div>
      )}

      {analytics?.optInReturns ? <section style={{marginBottom:32}}>
        <h2>Observed returns from opt-in cards</h2>
        <p>{analytics.optInReturns.observedReturns} saved pages with an observed interaction, from {analytics.optInReturns.instrumentedItems} instrumented pages issued in the last 30 days.</p>
        <p>References last seven days. Missing widgets, blocked requests, privacy preferences, other direct links and visits without an interaction are not measured. Shared links can produce a return; these counts do not prove that the original saver returned.</p>
      </section> : null}
      <ReturnTrackingPanel initialEnabled={partner.returnTrackingEnabled ?? false} />

      {analytics && analytics.topPages.length > 0 && (
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Top saved pages</div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #777" }}>
                <th style={{ textAlign: "left", padding: "8px 0", color: "#d4d4d4" }}>Page</th>
                <th style={{ textAlign: "right", padding: "8px 0", color: "#d4d4d4" }}>Saves</th>
              </tr>
            </thead>
            <tbody>
              {analytics.topPages.map((p) => (
                <tr key={p.url} style={{ borderBottom: "1px solid #f0f0f0" }}>
                  <td style={{ padding: "10px 0" }}>
                    <div style={{ fontWeight: 500 }}>{p.title}</div>
                    <div style={{ fontSize: 12, color: "#d4d4d4" }}>{p.url}</div>
                  </td>
                  <td style={{ textAlign: "right", fontWeight: 600, padding: "10px 0" }}>{p.saves}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Your embed snippet</div>
        <PartnerKeyPanel initialApiKey={partner.apiKey} buttonLabel={partner.buttonLabel} />
      </div>

      <div id="allowed-domains" style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Allowed domains</div>
        <p style={{ color: "#d4d4d4", fontSize: 13, marginBottom: 12 }}>
          Your embed key only works for saves from these domains (and their subdomains).
        </p>
        <AllowedDomainsPanel initialDomains={partner.allowedDomains} />
      </div>

      <div>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Team</div>
        <p style={{ color: "#d4d4d4", fontSize: 13, marginBottom: 12 }}>
          Anyone listed here can sign in and manage this dashboard.
        </p>
        <TeamPanel initialMembers={members} initialInvites={invites} currentUserId={me.data.id} />
      </div>
    </main></div>
  );
}

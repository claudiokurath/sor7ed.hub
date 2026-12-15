import { createHmac, timingSafeEqual } from "node:crypto";
import { Resolver } from "node:dns/promises";

const resolver = new Resolver({ timeout: 2000, tries: 1 });
const verified = new Map<string, number>();
const defaultResolve = resolver.resolveTxt.bind(resolver);

export function canonicalPartnerDomain(value: string): string {
  const host = value
    .trim()
    .toLowerCase()
    .replace(/^www\./, "");
  if (
    host.length > 253 ||
    !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{1,62}$/.test(
      host,
    )
  )
    throw new Error("Enter a public hostname such as example.com.");
  return host;
}

/** Partner-bound proof cannot be reused by another account on the same host. */
export function partnerDomainChallenge(
  partnerId: string,
  rawDomain: string,
  secret = process.env["JWT_SECRET"],
) {
  if (!secret) throw new Error("Domain verification is unavailable.");
  const domain = canonicalPartnerDomain(rawDomain);
  const digest = createHmac("sha256", secret)
    .update(`sor7ed-domain-v1:${partnerId}:${domain}`)
    .digest("hex");
  return {
    domain,
    name: `_sor7ed-verify.${domain}`,
    type: "TXT" as const,
    value: `sor7ed-verification=${digest}`,
  };
}

type ResolveTxt = (name: string) => Promise<string[][]>;

/** verified: the partner's TXT record is present.
 *  absent: DNS answered and the record is missing or wrong (NXDOMAIN, no
 *    TXT data, or no matching value). Ownership is not (or no longer) proven.
 *  unavailable: DNS did not answer (timeout, server failure, refused). This
 *    says nothing about ownership either way. */
export type PartnerDomainStatus = "verified" | "absent" | "unavailable";

// Resolver codes for a definite DNS answer that the record does not exist.
const DEFINITE_ABSENCE = new Set(["ENOTFOUND", "ENODATA"]);

export async function partnerDomainStatus(
  partnerId: string,
  domain: string,
  resolveTxt: ResolveTxt = defaultResolve,
): Promise<PartnerDomainStatus> {
  let challenge: ReturnType<typeof partnerDomainChallenge>;
  try {
    challenge = partnerDomainChallenge(partnerId, domain);
  } catch {
    // Invalid domain or missing secret: nothing can be proven.
    return "absent";
  }
  const key = challenge.value;
  const cached = resolveTxt === defaultResolve;
  if (cached && (verified.get(key) ?? 0) > Date.now()) return "verified";
  let records: string[][];
  try {
    records = await resolveTxt(challenge.name);
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    return code && DEFINITE_ABSENCE.has(code) ? "absent" : "unavailable";
  }
  const valid = records.some((parts) => {
    const value = parts.join("");
    return (
      value.length === challenge.value.length &&
      timingSafeEqual(Buffer.from(value), Buffer.from(challenge.value))
    );
  });
  if (valid && cached) {
    if (verified.size > 1000) verified.clear();
    verified.set(key, Date.now() + 5 * 60_000);
  }
  return valid ? "verified" : "absent";
}

/** Strict proof, used before a domain is stored on a partner: only a
 * present record counts, and a DNS failure is never treated as proof. */
export async function verifyPartnerDomain(
  partnerId: string,
  domain: string,
  resolveTxt: ResolveTxt = defaultResolve,
): Promise<boolean> {
  return (await partnerDomainStatus(partnerId, domain, resolveTxt)) === "verified";
}

/** Re-check for a save on a domain already stored on the partner, which was
 * proven by DNS when it was stored. A definite DNS answer that the record is
 * gone blocks the save (ownership revoked, for example a sold domain). A DNS
 * failure does not: it says nothing about ownership, and failing closed
 * turned every resolver hiccup into "This website must verify its domain"
 * for partners who had. Do not call this while holding a database connection. */
export async function verifyPartnerUrl(
  partnerId: string,
  rawUrl: string,
  domains: readonly string[],
  resolveTxt: ResolveTxt = defaultResolve,
): Promise<boolean> {
  let host: string;
  try {
    host = new URL(rawUrl).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return false;
  }
  for (const raw of domains) {
    let domain: string;
    try {
      domain = canonicalPartnerDomain(raw);
    } catch {
      continue;
    }
    if (host !== domain && !host.endsWith(`.${domain}`)) continue;
    if ((await partnerDomainStatus(partnerId, domain, resolveTxt)) !== "absent") return true;
  }
  return false;
}

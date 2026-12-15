import { describe, it, expect } from "vitest";
import {
  canonicalPartnerDomain,
  partnerDomainChallenge,
  partnerDomainStatus,
  verifyPartnerDomain,
  verifyPartnerUrl,
} from "./domain-verification.js";

const dnsError = (code: string) => async (): Promise<string[][]> => {
  throw Object.assign(new Error(`queryTxt ${code}`), { code });
};
async function withSecret<T>(run: () => Promise<T>): Promise<T> {
  const secret = process.env["JWT_SECRET"];
  process.env["JWT_SECRET"] = "fixture-domain-secret";
  try {
    return await run();
  } finally {
    if (secret === undefined) delete process.env["JWT_SECRET"];
    else process.env["JWT_SECRET"] = secret;
  }
}

describe("partner-bound domain ownership", () => {
  it("normalizes real hostnames and rejects URL, IP and record-name injection", () => {
    expect(canonicalPartnerDomain("WWW.Example.COM")).toBe("example.com");
    for (const domain of [
      "example.com/path",
      "https://example.com",
      "example.com:443",
      "127.0.0.1",
      "localhost",
      "example.com\nTXT",
    ])
      expect(() => canonicalPartnerDomain(domain)).toThrow();
  });
  it("proof for one partner cannot authorize another partner on the same domain", async () => {
    const secret = process.env["JWT_SECRET"];
    process.env["JWT_SECRET"] = "fixture-domain-secret";
    try {
      const a = partnerDomainChallenge("partner-a", "example.com");
      const b = partnerDomainChallenge("partner-b", "example.com");
      expect(a.value).not.toBe(b.value);
      expect(a.name).toBe("_sor7ed-verify.example.com");
      expect(
        await verifyPartnerDomain("partner-a", "example.com", async () => [
          [a.value],
        ]),
      ).toBe(true);
      expect(
        await verifyPartnerDomain("partner-b", "example.com", async () => [
          [a.value],
        ]),
      ).toBe(false);
      expect(
        await verifyPartnerDomain("partner-a", "example.com", async () => {
          throw new Error("DNS unavailable");
        }),
      ).toBe(false);
    } finally {
      if (secret === undefined) delete process.env["JWT_SECRET"];
      else process.env["JWT_SECRET"] = secret;
    }
  });
  it("tells a missing record apart from DNS that did not answer", () =>
    withSecret(async () => {
      for (const code of ["ENOTFOUND", "ENODATA"])
        expect(await partnerDomainStatus("partner-a", "example.com", dnsError(code))).toBe("absent");
      for (const code of ["ETIMEOUT", "ESERVFAIL", "EREFUSED", "ECONNREFUSED"])
        expect(await partnerDomainStatus("partner-a", "example.com", dnsError(code))).toBe("unavailable");
      expect(await partnerDomainStatus("partner-a", "example.com", async () => [["unrelated"]])).toBe("absent");
    }));
  it("never stores a domain on a DNS failure", () =>
    withSecret(async () => {
      expect(await verifyPartnerDomain("partner-a", "example.com", dnsError("ETIMEOUT"))).toBe(false);
      expect(await verifyPartnerDomain("partner-a", "example.com", dnsError("ESERVFAIL"))).toBe(false);
    }));
  it("keeps saving on a stored domain through a DNS failure, but not once the record is gone", () =>
    withSecret(async () => {
      const url = "https://blog.example.com/post";
      const domains = ["example.com"];
      const proof = partnerDomainChallenge("partner-a", "example.com").value;
      expect(await verifyPartnerUrl("partner-a", url, domains, async () => [[proof]])).toBe(true);
      expect(await verifyPartnerUrl("partner-a", url, domains, dnsError("ETIMEOUT"))).toBe(true);
      expect(await verifyPartnerUrl("partner-a", url, domains, dnsError("ESERVFAIL"))).toBe(true);
      expect(await verifyPartnerUrl("partner-a", url, domains, dnsError("ENOTFOUND"))).toBe(false);
      expect(await verifyPartnerUrl("partner-a", url, domains, dnsError("ENODATA"))).toBe(false);
      expect(await verifyPartnerUrl("partner-b", url, domains, async () => [[proof]])).toBe(false);
      // A DNS failure never extends to a host outside the stored domains.
      expect(await verifyPartnerUrl("partner-a", "https://example.org/", domains, dnsError("ETIMEOUT"))).toBe(false);
      expect(await verifyPartnerUrl("partner-a", "https://notexample.com/", domains, dnsError("ETIMEOUT"))).toBe(false);
    }));
});

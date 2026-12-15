import Fastify from "fastify";
import cookie from "@fastify/cookie";
import { beforeEach, afterEach, it, expect, vi } from "vitest";
const { resolveGoogleSignin } = vi.hoisted(() => ({ resolveGoogleSignin: vi.fn() }));
vi.mock("@sor7ed/core", () => ({
  db: {},
  users: {},
  resolveGoogleSignin,
  isLeanMode: () => true,
  isWhatsAppSessionOpen: async () => false,
}));
vi.mock("@fastify/oauth2", () => ({ default: async () => {} }));
import { authRoutes, googleCallbackFailure } from "./auth.js";
const before = {
  id: process.env["GOOGLE_CLIENT_ID"],
  secret: process.env["GOOGLE_CLIENT_SECRET"],
  origin: process.env["WEB_ORIGIN"],
};
beforeEach(() => {
  vi.clearAllMocks();
  process.env["GOOGLE_CLIENT_ID"] = "fixture";
  process.env["GOOGLE_CLIENT_SECRET"] = "fixture";
  process.env["WEB_ORIGIN"] = "https://www.sor7ed.com";
  resolveGoogleSignin.mockResolvedValue({ status: "signed_in", userId: "fixture-user" });
});
afterEach(() => {
  vi.unstubAllGlobals();
  for (const [key, value] of [
    ["GOOGLE_CLIENT_ID", before.id],
    ["GOOGLE_CLIENT_SECRET", before.secret],
    ["WEB_ORIGIN", before.origin],
  ]) {
    if (value === undefined) delete process.env[key!];
    else process.env[key!] = value;
  }
});
async function app(exchange: () => Promise<unknown> = async () => ({ token: { access_token: "fixture-google-token" } })) {
  const a = Fastify();
  await a.register(cookie);
  a.decorate("requireAuth", async () => {});
  a.decorate("googleOAuth2", { getAccessTokenFromAuthorizationCodeFlow: exchange } as any);
  a.decorateReply("jwtSign", async () => "fixture-session");
  await authRoutes(a);
  return a;
}
it("unverified Google email never creates or links an account", async () => {
  vi.stubGlobal(
    "fetch",
    async () =>
      new Response(
        JSON.stringify({
          id: "google-user",
          email: "member@example.invalid",
          verified_email: false,
        }),
      ),
  );
  const a = await app();
  try {
    const r = await a.inject({ url: "/api/auth/google/callback" });
    expect(r.statusCode).toBe(403);
    expect(resolveGoogleSignin).not.toHaveBeenCalled();
  } finally {
    await a.close();
  }
});
it("verified Google login revalidates a tampered return cookie", async () => {
  vi.stubGlobal(
    "fetch",
    async () =>
      new Response(
        JSON.stringify({
          id: "google-user",
          email: "member@example.invalid",
          verified_email: true,
        }),
      ),
  );
  const a = await app();
  try {
    const r = await a.inject({
      url: "/api/auth/google/callback",
      headers: { cookie: "returnTo=https%3A%2F%2Fevil.example" },
    });
    expect(r.statusCode).toBe(302);
    expect(r.headers.location).toBe("https://www.sor7ed.com/account");
    expect(resolveGoogleSignin).toHaveBeenCalledExactlyOnceWith("google-user", "member@example.invalid");
  } finally {
    await a.close();
  }
});

for (const status of ["email_unproven", "google_mismatch", "email_conflict"] as const) {
  it(`${status} signs nobody in and sets no session`, async () => {
    resolveGoogleSignin.mockResolvedValue({ status });
    vi.stubGlobal(
      "fetch",
      async () =>
        new Response(
          JSON.stringify({ id: "google-user", email: "member@example.invalid", verified_email: true }),
        ),
    );
    const a = await app();
    try {
      const r = await a.inject({ url: "/api/auth/google/callback" });
      expect(r.statusCode).toBe(409);
      expect(String(r.headers["set-cookie"] ?? "")).not.toContain("sor7ed_session");
    } finally {
      await a.close();
    }
  });
}
it("a sign-in race asks for a retry without a session", async () => {
  resolveGoogleSignin.mockRejectedValue(new Error("raced"));
  vi.stubGlobal(
    "fetch",
    async () =>
      new Response(
        JSON.stringify({ id: "google-user", email: "member@example.invalid", verified_email: true }),
      ),
  );
  const a = await app();
  try {
    const r = await a.inject({ url: "/api/auth/google/callback" });
    expect(r.statusCode).toBe(503);
    expect(String(r.headers["set-cookie"] ?? "")).not.toContain("sor7ed_session");
  } finally {
    await a.close();
  }
});

function boom(statusCode: number) {
  return Object.assign(new Error(`Response Error: ${statusCode}`), { isBoom: true, output: { statusCode } });
}
it("classifies token exchange failures", () => {
  expect(googleCallbackFailure(new Error("Invalid state"))).toBe("restart");
  expect(googleCallbackFailure(boom(400))).toBe("restart");
  expect(googleCallbackFailure(boom(401))).toBe("restart");
  expect(googleCallbackFailure(boom(500))).toBe("unavailable");
  expect(googleCallbackFailure(boom(502))).toBe("unavailable");
  expect(googleCallbackFailure(Object.assign(new Error("connect ECONNREFUSED"), { code: "ECONNREFUSED" }))).toBe("unavailable");
  expect(googleCallbackFailure(null)).toBe("unavailable");
});
for (const [name, error, code] of [
  ["a stale state cookie", new Error("Invalid state"), 400],
  ["a used or expired code", boom(400), 400],
  ["Google being unreachable", Object.assign(new Error("socket hang up"), { code: "ECONNRESET" }), 502],
] as const) {
  it(`${name} answers ${code}, not 500, and signs nobody in`, async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const a = await app(async () => { throw error; });
    try {
      const r = await a.inject({ url: "/api/auth/google/callback?code=x&state=y" });
      expect(r.statusCode).toBe(code);
      expect(r.json().error).toMatch(/start again|did not respond/);
      expect(String(r.headers["set-cookie"] ?? "")).not.toContain("sor7ed_session");
      expect(fetchSpy).not.toHaveBeenCalled();
      expect(resolveGoogleSignin).not.toHaveBeenCalled();
    } finally {
      await a.close();
    }
  });
}
it("Cancel on Google's screen returns to sign-in with the safe destination", async () => {
  const exchange = vi.fn();
  const a = await app(exchange);
  try {
    const r = await a.inject({
      url: "/api/auth/google/callback?error=access_denied&state=y",
      cookies: { returnTo: "https://evil.example/steal" },
    });
    expect(r.statusCode).toBe(302);
    const location = new URL(String(r.headers.location));
    expect(location.origin + location.pathname).toBe("https://www.sor7ed.com/signin");
    expect(location.searchParams.get("next")).not.toContain("evil.example");
    expect(exchange).not.toHaveBeenCalled();
    expect(String(r.headers["set-cookie"] ?? "")).not.toContain("sor7ed_session");
  } finally {
    await a.close();
  }
});
for (const [name, fetchImpl] of [
  ["a network failure", async () => { throw new TypeError("fetch failed"); }],
  ["a profile that is not JSON", async () => new Response("<html>oops</html>")],
] as const) {
  it(`${name} fetching the profile answers 502`, async () => {
    vi.stubGlobal("fetch", fetchImpl);
    const a = await app();
    try {
      const r = await a.inject({ url: "/api/auth/google/callback" });
      expect(r.statusCode).toBe(502);
      expect(resolveGoogleSignin).not.toHaveBeenCalled();
    } finally {
      await a.close();
    }
  });
}
it("a JSON null profile is refused, not a crash", async () => {
  vi.stubGlobal("fetch", async () => new Response("null"));
  const a = await app();
  try {
    const r = await a.inject({ url: "/api/auth/google/callback" });
    expect(r.statusCode).toBe(403);
  } finally {
    await a.close();
  }
});

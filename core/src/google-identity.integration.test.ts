// Real PostgreSQL checks for Google sign-in identity rules. Uses the same
// explicit test database as the CONNECT suite:
// SOR7ED_CONNECTION_TEST_DATABASE_URL=postgresql://... npm run test --workspace=core
// Each run creates and drops only its own randomly named schema.
import crypto from "node:crypto";
import pg from "pg";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import * as schema from "./schema.js";

const fixture = vi.hoisted(() => ({ db: null as NodePgDatabase<typeof schema> | null }));
vi.mock("./client.js", () => ({
  db: new Proxy({}, {
    get(_target, property) {
      if (!fixture.db) throw new Error("Test database is not ready");
      const value = Reflect.get(fixture.db, property);
      return typeof value === "function" ? value.bind(fixture.db) : value;
    },
  }),
}));
import { resolveGoogleSignin } from "./google-identity.js";

const connectionString = process.env["SOR7ED_CONNECTION_TEST_DATABASE_URL"];
const suite = connectionString ? describe : describe.skip;

suite("Google sign-in identity with real PostgreSQL", () => {
  const testSchema = `google_identity_test_${crypto.randomBytes(8).toString("hex")}`;
  let admin: pg.Pool;
  let pool: pg.Pool;

  beforeAll(async () => {
    admin = new pg.Pool({ connectionString });
    await admin.query(`CREATE SCHEMA ${testSchema}`);
    pool = new pg.Pool({ connectionString, options: `-c search_path=${testSchema}`, max: 10 });
    await pool.query(`
      CREATE TABLE users (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        email text UNIQUE,
        google_id text UNIQUE,
        display_name text,
        whatsapp_number text UNIQUE,
        whatsapp_verified boolean NOT NULL DEFAULT false,
        whatsapp_opted_out_at timestamptz,
        last_inbound_message_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE legacy_member_imports (
        source_id uuid PRIMARY KEY,
        member_id uuid REFERENCES users(id) ON DELETE SET NULL,
        verified_email text,
        imported_at timestamptz NOT NULL DEFAULT now()
      );
    `);
    fixture.db = drizzle(pool, { schema });
  });

  beforeEach(async () => {
    await pool.query("TRUNCATE legacy_member_imports, users CASCADE");
  });

  afterAll(async () => {
    fixture.db = null;
    if (pool) await pool.end();
    if (admin) {
      await admin.query(`DROP SCHEMA IF EXISTS ${testSchema} CASCADE`);
      await admin.end();
    }
  });

  async function importedMember(email: string, verifiedEmail: string | null) {
    const { rows } = await pool.query<{ id: string }>(
      "INSERT INTO users (email, whatsapp_number, whatsapp_verified) VALUES ($1, '447700900123', true) RETURNING id",
      [email],
    );
    await pool.query("INSERT INTO legacy_member_imports (source_id, member_id, verified_email) VALUES (gen_random_uuid(), $1, $2)", [rows[0]!.id, verifiedEmail]);
    return rows[0]!.id;
  }
  const googleIdOf = async (id: string) =>
    (await pool.query<{ google_id: string | null }>("SELECT google_id FROM users WHERE id = $1", [id])).rows[0]!.google_id;

  it("creates a new account when nobody holds the address", async () => {
    const result = await resolveGoogleSignin("google-1", "New@Example.test");
    expect(result.status).toBe("signed_in");
    const { rows } = await pool.query("SELECT email, google_id FROM users");
    expect(rows).toEqual([{ email: "new@example.test", google_id: "google-1" }]);
  });

  it("returns the account already linked to this Google login", async () => {
    const first = await resolveGoogleSignin("google-1", "member@example.test");
    expect(await resolveGoogleSignin("google-1", "member@example.test")).toEqual(first);
    expect((await pool.query("SELECT count(*)::int AS n FROM users")).rows[0].n).toBe(1);
  });

  it("never opens an imported account whose email was not verified", async () => {
    const id = await importedMember("member@example.test", null);
    expect(await resolveGoogleSignin("google-1", "member@example.test")).toEqual({ status: "email_unproven" });
    expect(await googleIdOf(id)).toBeNull();
    expect((await pool.query("SELECT count(*)::int AS n FROM users")).rows[0].n).toBe(1);
  });

  it("never opens an account with an email and no proof at all", async () => {
    const { rows } = await pool.query<{ id: string }>("INSERT INTO users (email) VALUES ('reviewer@example.test') RETURNING id");
    expect(await resolveGoogleSignin("google-1", "reviewer@example.test")).toEqual({ status: "email_unproven" });
    expect(await googleIdOf(rows[0]!.id)).toBeNull();
  });

  it("links an imported account whose email the ledger records as verified", async () => {
    const id = await importedMember("member@example.test", "Member@Example.test");
    expect(await resolveGoogleSignin("google-1", "MEMBER@example.test")).toEqual({ status: "signed_in", userId: id });
    expect(await googleIdOf(id)).toBe("google-1");
  });

  it("never replaces another Google login on the same address", async () => {
    const id = await importedMember("member@example.test", "member@example.test");
    await pool.query("UPDATE users SET google_id = 'google-original' WHERE id = $1", [id]);
    expect(await resolveGoogleSignin("google-other", "member@example.test")).toEqual({ status: "google_mismatch" });
    expect(await googleIdOf(id)).toBe("google-original");
  });

  it("refuses when accounts hold the address in different letter cases", async () => {
    await pool.query("INSERT INTO users (email) VALUES ('member@example.test'), ('Member@example.test')");
    expect(await resolveGoogleSignin("google-1", "member@example.test")).toEqual({ status: "email_conflict" });
    expect((await pool.query("SELECT count(*)::int AS n FROM users WHERE google_id IS NOT NULL")).rows[0].n).toBe(0);
  });

  it("concurrent first sign-ins create one account and never two sessions for different accounts", async () => {
    const results = await Promise.allSettled(Array.from({ length: 8 }, () => resolveGoogleSignin("google-1", "race@example.test")));
    const ids = new Set(results.flatMap((r) => (r.status === "fulfilled" && r.value.status === "signed_in" ? [r.value.userId] : [])));
    expect(ids.size).toBe(1);
    expect((await pool.query("SELECT count(*)::int AS n FROM users")).rows[0].n).toBe(1);
  });
});

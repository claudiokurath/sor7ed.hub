// Real PostgreSQL checks for the reminder worker. Uses the same explicit
// test database as the CONNECT suite, in its own random schema:
// SOR7ED_CONNECTION_TEST_DATABASE_URL=postgresql://... npm run test --workspace=core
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
import { processDueReminders } from "./reminders.js";
import { WhatsAppSendError } from "./whatsapp/client.js";

const connectionString = process.env["SOR7ED_CONNECTION_TEST_DATABASE_URL"];
const suite = connectionString ? describe : describe.skip;

suite("reminder worker with real PostgreSQL", () => {
  const testSchema = `reminders_test_${crypto.randomBytes(8).toString("hex")}`;
  let admin: pg.Pool;
  let pool: pg.Pool;
  let userId: string;
  const quiet = () => undefined;

  beforeAll(async () => {
    admin = new pg.Pool({ connectionString });
    await admin.query(`CREATE SCHEMA ${testSchema}`);
    pool = new pg.Pool({ connectionString, options: `-c search_path=${testSchema}`, max: 10 });
    await pool.query(`
      CREATE TABLE users (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        whatsapp_number text UNIQUE,
        whatsapp_verified boolean NOT NULL DEFAULT false
      );
      CREATE TABLE saved_items (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL REFERENCES users(id),
        short_id text NOT NULL,
        title text NOT NULL,
        url text NOT NULL,
        reminder_at timestamptz,
        reminder_sent boolean NOT NULL DEFAULT false
      );
    `);
    fixture.db = drizzle(pool, { schema });
  });

  beforeEach(async () => {
    await pool.query("TRUNCATE saved_items, users CASCADE");
    userId = (await pool.query<{ id: string }>("INSERT INTO users (whatsapp_number, whatsapp_verified) VALUES ('447700900001', true) RETURNING id")).rows[0]!.id;
  });

  afterAll(async () => {
    fixture.db = null;
    if (pool) await pool.end();
    if (admin) {
      await admin.query(`DROP SCHEMA IF EXISTS ${testSchema} CASCADE`);
      await admin.end();
    }
  });

  async function reminder(title: string, minutesAgo: number, owner = userId) {
    const { rows } = await pool.query<{ id: string }>(
      "INSERT INTO saved_items (user_id, short_id, title, url, reminder_at) VALUES ($1, $2, $3, 'https://example.org/', now() - make_interval(mins => $4)) RETURNING id",
      [owner, `s${crypto.randomBytes(4).toString("hex")}`, title, minutesAgo],
    );
    return rows[0]!.id;
  }
  const sentFlag = async (id: string) =>
    (await pool.query<{ reminder_sent: boolean }>("SELECT reminder_sent FROM saved_items WHERE id = $1", [id])).rows[0]!.reminder_sent;

  it("claims each reminder before sending it, oldest first", async () => {
    const newer = await reminder("Newer", 5);
    const older = await reminder("Older", 60);
    await reminder("Future", -60);
    const order: string[] = [];
    const send = vi.fn(async (_u: string, _p: string, item: { title: string }) => {
      order.push(item.title);
      expect(await sentFlag(item.title === "Older" ? older : newer)).toBe(true);
    });
    expect(await processDueReminders(send, quiet)).toMatchObject({ claimed: 2, sent: 2 });
    expect(order).toEqual(["Older", "Newer"]);
    expect((await processDueReminders(send, quiet)).claimed).toBe(0);
  });

  it("never resends a reminder whose send outcome was uncertain or rejected", async () => {
    await reminder("Uncertain", 10);
    await reminder("Rejected", 5);
    const send = vi.fn(async (_u: string, _p: string, item: { title: string }) => {
      throw new WhatsAppSendError("x", item.title === "Uncertain" ? "unknown" : "failed", item.title === "Uncertain" ? 503 : 400);
    });
    expect(await processDueReminders(send, quiet)).toMatchObject({ claimed: 2, dropped: 2 });
    expect((await processDueReminders(send, quiet)).claimed).toBe(0);
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("reminders that always fail cannot block newer ones", async () => {
    for (let i = 0; i < 60; i++) await reminder(`Broken ${i}`, 120 + i);
    await reminder("Healthy", 1);
    const delivered: string[] = [];
    const send = vi.fn(async (_u: string, _p: string, item: { title: string }) => {
      if (item.title.startsWith("Broken")) throw new WhatsAppSendError("rejected", "failed", 400);
      delivered.push(item.title);
    });
    await processDueReminders(send, quiet);
    await processDueReminders(send, quiet);
    expect(delivered).toEqual(["Healthy"]);
    expect((await processDueReminders(send, quiet)).claimed).toBe(0);
  });

  it("retries a reminder that failed before any send, within a day only", async () => {
    const recent = await reminder("Recent", 30);
    const stale = await reminder("Stale", 25 * 60);
    const send = vi.fn(async () => { throw new Error("database unavailable"); });
    expect(await processDueReminders(send, quiet)).toMatchObject({ claimed: 2, retrying: 1, dropped: 1 });
    expect(await sentFlag(recent)).toBe(false);
    expect(await sentFlag(stale)).toBe(true);
    const ok = vi.fn(async () => undefined);
    expect(await processDueReminders(ok, quiet)).toMatchObject({ claimed: 1, sent: 1 });
  });

  it("skips accounts without a verified number without retrying", async () => {
    const unverified = (await pool.query<{ id: string }>("INSERT INTO users (whatsapp_number, whatsapp_verified) VALUES ('447700900002', false) RETURNING id")).rows[0]!.id;
    await reminder("Unverified", 5, unverified);
    const send = vi.fn(async () => undefined);
    expect(await processDueReminders(send, quiet)).toMatchObject({ claimed: 1, skipped: 1 });
    expect(send).not.toHaveBeenCalled();
    expect((await processDueReminders(send, quiet)).claimed).toBe(0);
  });

  it("overlapping runs send each reminder exactly once", async () => {
    for (let i = 0; i < 30; i++) await reminder(`Item ${i}`, 10 + i);
    const sent: string[] = [];
    const send = vi.fn(async (_u: string, _p: string, item: { title: string }) => {
      await new Promise(resolve => setTimeout(resolve, 5));
      sent.push(item.title);
    });
    await Promise.all([processDueReminders(send, quiet), processDueReminders(send, quiet), processDueReminders(send, quiet)]);
    expect(sent).toHaveLength(30);
    expect(new Set(sent).size).toBe(30);
  });

  it("a new REMIND set during a send is kept, not marked sent", async () => {
    const id = await reminder("Rescheduled", 5);
    const send = vi.fn(async () => {
      await pool.query("UPDATE saved_items SET reminder_at = now() + interval '1 day', reminder_sent = false WHERE id = $1", [id]);
    });
    await processDueReminders(send, quiet);
    expect(await sentFlag(id)).toBe(false);
  });
});

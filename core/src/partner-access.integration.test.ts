import crypto from "node:crypto";
import { readFile } from "node:fs/promises";
import pg from "pg";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import * as schema from "./schema.js";
const fixture = vi.hoisted(() => ({ db: null as NodePgDatabase<typeof schema> | null }));
vi.mock("./client.js", () => ({ db: new Proxy({}, { get(_target, property) {
  if (!fixture.db) throw new Error("Test database is not ready");
  const value = Reflect.get(fixture.db, property);
  return typeof value === "function" ? value.bind(fixture.db) : value;
} }) }));
import { acceptPartnerInvite, removePartnerMember, getPartnerAnalytics } from "./queries.js";
const raw = process.env["SOR7ED_PARTNER_TEST_DATABASE_URL"];
if (raw) {
  const url = new URL(raw);
  if (!["localhost", "127.0.0.1"].includes(url.hostname) || url.pathname !== "/sor7ed_partner_tests") throw new Error("Partner tests require their local disposable database");
}
const pool = raw ? new pg.Pool({ connectionString: raw, max: 10 }) : null;
describe.skipIf(!raw)("partner access and analytics with real PostgreSQL", () => {
  let partner: string;
  let owner: string;
  let invited: string;
  let outsider: string;
  const token = () => crypto.randomBytes(32).toString("hex");
  const membership = async (user: string, role = "admin") => (await pool!.query("INSERT INTO partner_members(user_id,partner_id,role) VALUES($1,$2,$3) RETURNING id", [user, partner, role])).rows[0].id as string;
  const invite = async (code = token()) => { await pool!.query("INSERT INTO partner_invites(partner_id,email,invited_by_user_id,token) VALUES($1,$2,$3,$4)", [partner,"INVITED@example.com",owner,code]); return code; };
  beforeAll(async () => {
    if ((await pool!.query("SELECT to_regclass('public.users') AS users")).rows[0].users) throw new Error("Recreate the disposable database before testing");
    const journal = JSON.parse(await readFile(new URL("./migrations/meta/_journal.json", import.meta.url), "utf8")) as { entries: { tag: string }[] };
    for (const {tag} of journal.entries) await pool!.query(await readFile(new URL(`./migrations/${tag}.sql`, import.meta.url), "utf8"));
    fixture.db = drizzle(pool!, { schema });
  });
  beforeEach(async () => {
    await pool!.query("TRUNCATE users, partners CASCADE");
    const users = await pool!.query("INSERT INTO users(email,google_id) VALUES('owner@example.com','owner'),('invited@example.com','invited'),('outsider@example.com','outsider') RETURNING id");
    [owner, invited, outsider] = users.rows.map(r => r.id) as [string,string,string];
    partner = (await pool!.query("INSERT INTO partners(name) VALUES('Publisher') RETURNING id")).rows[0].id;
    await membership(owner);
  });
  afterAll(async () => { await pool?.end(); });
  it("rejects a forwarded invite without consuming it, then accepts the intended verified email", async () => {
    const code = await invite();
    expect(await acceptPartnerInvite(code, outsider)).toEqual({error:"identity_mismatch"});
    expect((await pool!.query("SELECT status FROM partner_invites WHERE token=$1",[code])).rows[0].status).toBe("pending");
    expect(await acceptPartnerInvite(code, invited)).toMatchObject({partnerId:partner});
  });
  it("rejects an email that has no verified Google identity", async () => {
    await pool!.query("UPDATE users SET google_id=NULL WHERE id=$1",[invited]);
    expect(await acceptPartnerInvite(await invite(), invited)).toEqual({error:"identity_mismatch"});
  });
  it("consumes an invitation only once under concurrent acceptance", async () => {
    const code = await invite(); const results = await Promise.all(Array.from({length:8},()=>acceptPartnerInvite(code, invited)));
    expect(results.filter(r=>"partnerId" in r)).toHaveLength(1);
    expect(results.filter(r=>"error" in r && r.error==="expired")).toHaveLength(7);
  });
  it("does not consume invitations for an identity belonging to another partner", async () => {
    const other = (await pool!.query("INSERT INTO partners(name) VALUES('Other') RETURNING id")).rows[0].id;
    await pool!.query("INSERT INTO partner_members(user_id,partner_id,role) VALUES($1,$2,'admin')",[invited,other]);
    expect(await acceptPartnerInvite(await invite(), invited)).toEqual({error:"other_partner"});
  });
  it("serializes concurrent invitations for the same identity across partners", async () => {
    const a = await invite();
    const other = (await pool!.query("INSERT INTO partners(name) VALUES('Other') RETURNING id")).rows[0].id;
    const b = token();
    await pool!.query("INSERT INTO partner_invites(partner_id,email,invited_by_user_id,token) VALUES($1,'invited@example.com',$2,$3)",[other,owner,b]);
    const results = await Promise.all([acceptPartnerInvite(a,invited),acceptPartnerInvite(b,invited)]);
    expect(results.filter(r=>"partnerId" in r)).toHaveLength(1);
    expect(results.filter(r=>"error" in r && r.error==="other_partner")).toHaveLength(1);
  });
  it("rejects expired and revoked invitations", async () => {
    const a=await invite();await pool!.query("UPDATE partner_invites SET expires_at=NOW()-INTERVAL '1 second' WHERE token=$1",[a]);
    expect(await acceptPartnerInvite(a,invited)).toEqual({error:"expired"});
    const b=await invite();await pool!.query("UPDATE partner_invites SET status='revoked' WHERE token=$1",[b]);
    expect(await acceptPartnerInvite(b,invited)).toEqual({error:"expired"});
  });
  it("keeps an admin when two admins concurrently remove themselves", async () => {
    const second = await membership(invited);
    const first = (await pool!.query("SELECT id FROM partner_members WHERE user_id=$1",[owner])).rows[0].id;
    const results=await Promise.all([removePartnerMember(partner,first,owner),removePartnerMember(partner,second,invited)]);
    expect(results.filter(r=>"removed" in r)).toHaveLength(1);
    expect(results.filter(r=>"error" in r && r.error==="last_admin")).toHaveLength(1);
    expect((await pool!.query("SELECT count(*)::int AS n FROM partner_members WHERE partner_id=$1 AND role='admin'",[partner])).rows[0].n).toBe(1);
  });
  it("does not count non-admin members as replacement admins", async () => {
    await membership(invited,"viewer");
    const first = (await pool!.query("SELECT id FROM partner_members WHERE user_id=$1",[owner])).rows[0].id;
    expect(await removePartnerMember(partner,first,owner)).toEqual({error:"last_admin"});
    expect(await removePartnerMember(partner,first,invited)).toEqual({error:"forbidden"});
  });
  it("reports tracked counts without inventing a rate for direct-link saves", async () => {
    await pool!.query("INSERT INTO saved_items(user_id,partner_id,url,title) VALUES($1,$2,'https://example.com','Direct save')",[owner,partner]);
    expect(await getPartnerAnalytics(partner)).toMatchObject({totalSaves:1,returnVisits:{itemsClicked:0,totalClicks:0,conversionRate:null,measurementScope:"tracked-link-confirmations"}});
  });
});

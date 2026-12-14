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
import { acceptPartnerInvite, removePartnerMember, getPartnerAnalytics, createPartnerForUser } from "./queries.js";
import { partnerReturnUrl, reportPartnerReturn, partnerReturnMetrics, prunePartnerReturns } from './partner-returns.js';
import { WhatsAppSendError } from './whatsapp/client.js';
import { processWebhookEvent } from './webhook-inbox.js';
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
    await pool!.query("TRUNCATE users, partners, webhook_inbox CASCADE");
    const users = await pool!.query("INSERT INTO users(email,google_id) VALUES('owner@example.com','owner'),('invited@example.com','invited'),('outsider@example.com','outsider') RETURNING id");
    [owner, invited, outsider] = users.rows.map(r => r.id) as [string,string,string];
    partner = (await pool!.query("INSERT INTO partners(name) VALUES('Publisher') RETURNING id")).rows[0].id;
    await membership(owner);
  });
  afterAll(async () => { await pool?.end(); });
  it("keeps direct URLs unchanged by default and limits optional references to verified partner items", async () => {
    const rawUrl='https://publisher.example/article?q=a%20b&literal=~#section';
    const [item]=(await pool!.query('INSERT INTO saved_items(user_id,partner_id,url,title) VALUES($1,$2,$3,$4) RETURNING id,short_id',[owner,partner,rawUrl,'Article'])).rows;
    await pool!.query("UPDATE partners SET allowed_domains=ARRAY['publisher.example'] WHERE id=$1",[partner]);
    expect(await partnerReturnUrl(item.short_id,rawUrl,partner)).toBe(rawUrl);
    expect(await partnerReturnUrl(item.short_id,rawUrl)).toBe(rawUrl);
    await pool!.query('UPDATE partners SET return_tracking_enabled=true WHERE id=$1',[partner]);
    const tracked=await partnerReturnUrl(item.short_id,rawUrl,partner);const parsed=new URL(tracked);const token=parsed.searchParams.get('__s7r')!;
    expect(token).toMatch(/^[a-f0-9]{48}$/);expect(tracked).toContain('?q=a%20b&literal=~&__s7r=');expect(parsed.hash).toBe('#section');
    expect(await partnerReturnUrl(item.short_id,rawUrl,partner)).toBe(tracked);
    expect(await partnerReturnUrl(item.short_id,'https://outside.example/article',partner)).toBe('https://outside.example/article');
    const key=(await pool!.query('SELECT api_key FROM partners WHERE id=$1',[partner])).rows[0].api_key;
    expect(await reportPartnerReturn(token,key,'https://evil.example','https://publisher.example/article')).toBe(false);
    expect(await reportPartnerReturn(token,key,'https://publisher.example','https://publisher.example/other')).toBe(false);
    expect(await reportPartnerReturn(token,'wrong-key','https://publisher.example','https://publisher.example/article')).toBe(false);
    expect(await reportPartnerReturn(token,key,'https://publisher.example','https://publisher.example/article?private=1')).toBe(false);
    const reports=await Promise.all(Array.from({length:8},()=>reportPartnerReturn(token,key,'https://publisher.example','https://publisher.example/article')));
    expect(reports.every(Boolean)).toBe(true);expect(await partnerReturnMetrics(partner)).toMatchObject({instrumentedItems:1,observedReturns:1});
    await pool!.query('UPDATE partners SET return_tracking_enabled=false WHERE id=$1',[partner]);
    expect(await reportPartnerReturn(token,key,'https://publisher.example','https://publisher.example/article')).toBe(false);
    await pool!.query('UPDATE partners SET return_tracking_enabled=true WHERE id=$1',[partner]);
    await pool!.query("UPDATE partner_return_references SET expires_at=now()-interval '1 second'");
    expect(await reportPartnerReturn(token,key,'https://publisher.example','https://publisher.example/article')).toBe(false);
    expect(await partnerReturnUrl(item.short_id,rawUrl,partner)).toBe(rawUrl);
    await pool!.query("UPDATE partner_return_references SET issued_at=now()-interval '31 days'");await prunePartnerReturns();
    expect(await partnerReturnMetrics(partner)).toMatchObject({instrumentedItems:0,observedReturns:0});
  });
  it("creates only one partner and membership under concurrent onboarding", async () => {
    const results = await Promise.all(Array.from({ length: 8 }, () => createPartnerForUser(outsider, 'Concurrent publisher')));
    expect(results.filter(Boolean)).toHaveLength(1);
    expect((await pool!.query('SELECT count(*)::int AS n FROM partner_members WHERE user_id=$1', [outsider])).rows[0].n).toBe(1);
    expect((await pool!.query("SELECT count(*)::int AS n FROM partners WHERE name='Concurrent publisher'")).rows[0].n).toBe(1);
  });
  it("rejects an attempt to attach the same account to another partner at the database boundary", async () => {
    const other = await pool!.query("INSERT INTO partners(name) VALUES('Other') RETURNING id");
    await expect(pool!.query('INSERT INTO partner_members(user_id,partner_id) VALUES($1,$2)', [owner, other.rows[0].id])).rejects.toMatchObject({code:'23505'});
  });
  it("persists failed inbound attempts and retries STOP without consuming the event", async () => {
    const payload = {from:'447000000000',text:{body:'STOP'}};
    await expect(processWebhookEvent('wamid.retry',payload,async()=>{throw new Error('Temporary failure');})).rejects.toThrow();
    let row=(await pool!.query('SELECT * FROM webhook_inbox')).rows[0];
    expect(row.status).toBe('failed');expect(row.attempts).toBe(1);expect(row.payload).toEqual(payload);
    let calls=0;
    expect(await processWebhookEvent('wamid.retry',payload,async()=>{calls++;})).toEqual({duplicate:false});
    expect(await processWebhookEvent('wamid.retry',payload,async()=>{calls++;})).toEqual({duplicate:true});
    expect(calls).toBe(1);
    expect(await processWebhookEvent('wamid.retry',{text:{body:'STOP'},from:'447000000000'},async()=>{calls++;})).toEqual({duplicate:true});
    expect(calls).toBe(1);
    row=(await pool!.query('SELECT * FROM webhook_inbox')).rows[0];expect(row.attempts).toBe(2);expect(row.payload).toBeNull();expect(row.status).toBe('processed');
  });
  it("does not retry a reply whose provider acceptance is uncertain", async () => {
    let calls=0;
    expect(await processWebhookEvent('wamid.uncertain',{text:'STOP'},async()=>{calls++;throw new WhatsAppSendError('Unconfirmed','unknown');})).toEqual({duplicate:false,replyUnconfirmed:true});
    expect(await processWebhookEvent('wamid.uncertain',{text:'STOP'},async()=>{calls++;})).toEqual({duplicate:true});
    expect(calls).toBe(1);
    expect((await pool!.query('SELECT status,payload FROM webhook_inbox')).rows[0]).toEqual({status:'reply_unconfirmed',payload:null});
  });
  it("serializes simultaneous Meta deliveries across database connections", async () => {
    let calls=0;
    const results=await Promise.allSettled(Array.from({length:20},()=>processWebhookEvent('wamid.concurrent',{text:'Hello'},async()=>{
      calls++;await pool!.query('UPDATE users SET display_name=$1 WHERE id=$2',['Inbound handler',owner]);
      await new Promise(resolve=>setTimeout(resolve,80));
    })));
    expect(calls).toBe(1);expect(results.some(r=>r.status==='fulfilled')).toBe(true);
    expect((await pool!.query('SELECT status,attempts FROM webhook_inbox')).rows[0]).toMatchObject({status:'processed',attempts:1});
    await expect(processWebhookEvent('wamid.concurrent',{text:'START'},async()=>{})).rejects.toThrow('identity mismatch');
  });
  it("finishes more simultaneous events than the pool has connections, each handler querying the database", async () => {
    let active=0,peak=0;
    const events=Array.from({length:20},(_,i)=>processWebhookEvent(`wamid.pool-${i}`,{text:'Hello',i},async()=>{
      active++;peak=Math.max(peak,active);
      try{await pool!.query('SELECT pg_sleep(0.05)');}finally{active--;}
    }));
    const outcome=await Promise.race([Promise.allSettled(events),new Promise(resolve=>setTimeout(()=>resolve('stalled'),8000))]);
    expect(outcome).not.toBe('stalled');
    expect((outcome as PromiseSettledResult<unknown>[]).every(r=>r.status==='fulfilled')).toBe(true);
    expect(peak).toBeLessThanOrEqual(4);
    expect((await pool!.query("SELECT count(*)::int AS n FROM webhook_inbox WHERE status='processed'")).rows[0].n).toBe(20);
  }, 15000);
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

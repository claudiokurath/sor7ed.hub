import { readFile } from 'node:fs/promises';
import pg from 'pg';

// One approved release operation, invoked explicitly by its production build.
// No HTTP migration endpoint or credential export is introduced.
if (process.env.SOR7ED_RUN_APPROVED_AUDIT_MIGRATIONS !== '2026-12-10' ||
    process.env.VERCEL_ENV !== 'production' ||
    process.env.VERCEL_PROJECT_ID !== 'prj_9HPtv7OtewXfkQX22fY3jK0LqZCu') {
  throw new Error('Approved audit migrations require the designated production API deployment.');
}
if (!process.env.DATABASE_URL) throw new Error('Production database is not configured.');
const client = new pg.Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 10000 });
try {
  await client.connect();
  await client.query('BEGIN READ ONLY');
  const { rows: [preflight] } = await client.query(`SELECT
    (SELECT count(*)::int FROM (SELECT user_id FROM partner_members GROUP BY user_id HAVING count(*) > 1) conflicts) AS conflicts,
    to_regclass('public.webhook_inbox') IS NOT NULL AS inbox,
    to_regclass('public.partner_return_references') IS NOT NULL AS returns,
    EXISTS(SELECT 1 FROM pg_indexes WHERE schemaname='public' AND indexname='partner_members_user_idx') AS membership_index,
    EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='partners' AND column_name='return_tracking_enabled') AS preference`);
  await client.query('COMMIT');
  console.log(JSON.stringify({ operation:'audit membership preflight', conflictingAccounts:preflight.conflicts }));
  if (preflight.conflicts) throw new Error('Conflicting memberships require explicit ownership reconciliation. No data was deleted.');
  const features=[preflight.inbox,preflight.returns,preflight.membership_index,preflight.preference];
  if (features.every(Boolean)) {
    console.log('Approved audit schema already present; no migration was repeated.');
  } else {
    if (features.some(Boolean)) throw new Error('Partial audit schema requires inspection before applying migrations.');
    const files=['0011_webhook_inbox_partner_members.sql','0012_optional_partner_returns.sql'];
    const sql=(await Promise.all(files.map(name=>readFile(new URL(`../core/src/migrations/${name}`,import.meta.url),'utf8')))).join('\n').replaceAll('--> statement-breakpoint','');
    await client.query('BEGIN');
    await client.query("SET LOCAL lock_timeout='5s'");
    await client.query("SET LOCAL statement_timeout='30s'");
    await client.query('LOCK TABLE partner_members IN SHARE ROW EXCLUSIVE MODE');
    const { rows:[locked] } = await client.query('SELECT count(*)::int AS conflicts FROM (SELECT user_id FROM partner_members GROUP BY user_id HAVING count(*)>1) conflicts');
    if (locked.conflicts) throw new Error('Memberships changed during preflight; no data was deleted.');
    await client.query(sql);
    const { rows:[verified] } = await client.query('SELECT count(*)::int AS enabled FROM partners WHERE return_tracking_enabled=true');
    if (verified.enabled !== 0) throw new Error('New publisher preference was not default-off.');
    await client.query('COMMIT');
    console.log(JSON.stringify({ operation:'approved audit migrations', status:'applied', files, publisherOptIns:verified.enabled }));
  }
} catch (error) {
  try { await client.query('ROLLBACK'); } catch {}
  // Database errors must not leak connection strings, phone numbers or rows.
  console.error(JSON.stringify({operation:'approved audit migrations',status:'failed',code:typeof error.code==='string'?error.code:'migration_preflight_failed'}));
  process.exitCode=1;
} finally { await client.end(); }

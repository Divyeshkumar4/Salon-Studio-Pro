// Default: disposable PGlite. With SALON_TEST_PG_PORT, use a dedicated, fresh
// local PostgreSQL test cluster with the salon_qa role. No hosted connection.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { defaultSalonData } from '../src/data/defaultSalonData.js';
import { partitionSalonPayloadForTeam, recombineOwnerSalonData } from '../src/utils/roleSplit.js';
import { HOT_TABLE_NAMES, SUPABASE_TABLE_SETUP_SQL } from '../src/utils/supabaseStorage.js';

const localRequire = createRequire(resolve(process.argv[2] || '.', 'package.json'));
const port = Number(process.env.SALON_TEST_PG_PORT || 0);
const newClient = async () => {
  const { Client } = localRequire('pg');
  const client = new Client({ host: '127.0.0.1', user: 'salon_qa', database: 'postgres', port,
    password: process.env.SALON_TEST_PG_PASSWORD, connectionTimeoutMillis: 5000, statement_timeout: 10000 });
  await client.connect();
  return client;
};
const client = port ? await newClient() : null;
const db = client ? {
  query: client.query.bind(client), exec: client.query.bind(client), close: () => client.end(),
} : new (localRequire('@electric-sql/pglite').PGlite)();
const roles = ['owner', 'manager', 'stylist', 'receptionist', 'outsider', 'disabled'];
const uid = Object.fromEntries(roles.map((role, i) => [role, '00000000-0000-0000-0000-' + String(i + 1).padStart(12, '0')]));
const fixture = structuredClone(defaultSalonData);
fixture.invoiceSeq = 5;
fixture.sales = [{ id: 'b', billNo: 'INV-9999', staffId: 'staff-1', localDate: '2026-12-01', total: 500, profit: 300 },
  { id: 'c', billNo: 'INV-ABCD987-12345', total: 300 },
  { id: 'd', billNo: 'OFF-ABCD987-12346', total: 250 }];
const sql = readFileSync(new URL('../supabase/phase2-tenancy.sql', import.meta.url), 'utf8');
const firstValue = async (query, params = []) => Object.values((await db.query(query, params)).rows[0])[0];

try {
  if (client) {
    assert.equal(await firstValue("select current_user = 'salon_qa' and to_regnamespace('auth') is null and not exists(select 1 from pg_tables where schemaname='public')"), true,
      'Use a separate empty test cluster');
  }
  await db.exec(`create schema auth;
    create table auth.users(id uuid primary key, email text);
    create role anon; create role authenticated;
    grant usage on schema auth to anon, authenticated;
    create function auth.uid() returns uuid stable language sql as $body$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
    $body$;`);
  for (const role of roles) await db.query('insert into auth.users values ($1,$2)', [uid[role], role + '@example.invalid']);
  await db.exec(SUPABASE_TABLE_SETUP_SQL);
  // Reproduce the earlier rules, including the implicit UPDATE check.
  await db.exec(`alter policy "Users can view own salon" on public.user_salons using (auth.uid() = user_id);
    alter policy "Users can insert own salon" on public.user_salons with check (auth.uid() = user_id);
    drop policy "Users can update own salon" on public.user_salons;
    create policy "Users can update own salon" on public.user_salons for update using (auth.uid() = user_id);
    grant all on public.user_salons to anon, authenticated;`);
  for (const script of ['owner-grants', 'owner-policies']) {
    const migration = readFileSync(new URL('../supabase/' + script + '.sql', import.meta.url), 'utf8');
    await db.exec(migration);
    await db.exec(migration);
  }
  await signIn('owner');
  await db.query("insert into public.user_salons(user_id,salon_data) values ($1,'{}')", [uid.owner]);
  await assert.rejects(db.query('update public.user_salons set user_id=$1', [uid.outsider]), /row-level security/);
  const plan = await db.query('explain select user_id from public.user_salons');
  assert.match(JSON.stringify(plan.rows), /InitPlan/);
  await db.exec('reset role');
  await db.exec(readFileSync(new URL('../supabase/phase2-hot-tables.sql', import.meta.url), 'utf8'));
  await db.exec(sql);
  await signIn('owner');
  await db.query('update public.user_salons set salon_data=$2 where user_id=$1', [uid.owner, JSON.stringify(fixture)]);
  assert.deepEqual(await firstValue('select salon_data from public.user_salons'), fixture);
  console.log('PASS: owner policy upgrade, repeat run, account ownership and per-statement identity check.');
  async function signIn(role) {
    await db.exec('reset role; set role authenticated');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [uid[role]]);
  }
  // Two disposable account identities, including default public-schema grants.
  for (const table of ['user_salons', ...HOT_TABLE_NAMES]) {
    await signIn('owner');
    if (table !== 'user_salons') await db.query(`insert into public.${table} (user_id) values ($1)`, [uid.owner]);
    assert.equal(await firstValue(`select count(*)::int from public.${table}`), 1);
    assert.equal(await firstValue(`select has_table_privilege('anon','public.${table}','select')`), false);
    assert.equal(await firstValue(`select has_table_privilege('authenticated','public.${table}','truncate')`), false);
    await signIn('outsider');
    assert.equal(await firstValue(`select count(*)::int from public.${table}`), 0);
    assert.equal((await db.query(`update public.${table} set updated_at = now() returning user_id`)).rows.length, 0);
    if (table === 'user_salons') {
      await assert.rejects(db.query('delete from public.user_salons returning user_id'), /permission denied/);
      assert.equal(await firstValue("select has_table_privilege('authenticated','public.user_salons','update')"), true);
    } else assert.equal((await db.query(`delete from public.${table} returning user_id`)).rows.length, 0);
    const insert = table === 'user_salons' ? "insert into public.user_salons(user_id,salon_data) values ($1,'{}')"
      : `insert into public.${table}(user_id) values ($1)`;
    await assert.rejects(db.query(insert, [uid.manager]), /row-level security/);
  }
  console.log('PASS: owner data and six operational tables isolated by account, anonymous access disabled.');
  await signIn('owner');
  const salonId = await firstValue('select public.migrate_user_salon_to_team()');
  assert.equal(await firstValue('select public.migrate_user_salon_to_team()'), salonId);
  const team = await firstValue('select payload from public.salon_team_state where salon_id=$1', [salonId]);
  const vault = await firstValue('select payload from public.salon_private_economics where salon_id=$1', [salonId]);
  assert.deepEqual(team, partitionSalonPayloadForTeam(fixture).teamPayload);
  assert.deepEqual(recombineOwnerSalonData(team, vault), fixture);
  assert.equal(await firstValue("select settings ? 'defaultTargetMargin' from public.salons where id=$1", [salonId]), false);
  for (const role of ['manager','stylist','receptionist','disabled']) {
    await db.query('insert into public.salon_members(salon_id,user_id,role,status,staff_id) values($1,$2,$3,$4,$5)',
      [salonId, uid[role], role === 'disabled' ? 'stylist' : role, role === 'disabled' ? 'disabled' : 'active', 'staff-1']);
  }
  for (const role of roles) {
    await signIn(role);
    const visible = await firstValue('select count(*)::int from public.salon_private_economics');
    assert.equal(visible, ['owner','manager'].includes(role) ? 1 : 0, role + ' economics visibility');
    const floor = await firstValue('select count(*)::int from public.salon_team_state');
    assert.equal(floor, ['outsider','disabled'].includes(role) ? 0 : 1, role + ' floor visibility');
    const changed = await db.query('update public.salon_private_economics set payload = payload where salon_id = $1 returning salon_id', [salonId]);
    assert.equal(changed.rows.length, ['owner','manager'].includes(role) ? 1 : 0, role + ' economics update authorization');
    const allocated = db.query('select bill_no from public.allocate_salon_bill_no($1,$2)', [salonId, 'fixture-bill']);
    if (['owner','manager','receptionist'].includes(role)) {
      assert.equal((await allocated).rows[0].bill_no, 'INV-10000');
    } else {
      await assert.rejects(allocated, /Permission denied/);
    }
  }
  await signIn('receptionist');
  const allocate = id => firstValue('select bill_no from public.allocate_salon_bill_no($1,$2)', [salonId, id]);
  assert.equal(await allocate('second'), 'INV-10001');
  assert.equal(await allocate('fixture-bill'), 'INV-10000');
  assert.equal(await allocate('second'), 'INV-10001');
  await assert.rejects(allocate(' '), /p_client_bill_id/);
  await assert.rejects(allocate('a'.repeat(129)), /p_client_bill_id/);
  await db.exec('reset role');
  assert.deepEqual(await firstValue('select salon_data from public.user_salons where user_id=$1', [uid.owner]), fixture);
  assert.equal(await firstValue('select bill_seq::int from public.salons where id=$1', [salonId]), 10001);
  assert.equal(await firstValue('select count(*)::int from public.salon_bill_allocations where salon_id=$1', [salonId]), 2);
  assert.equal(await firstValue("select has_function_privilege('anon','public.migrate_user_salon_to_team()','execute')"), false);
  assert.equal(await firstValue("select has_table_privilege('authenticated','public.salon_private_economics','truncate')"), false);
  if (client) {
    // Independent connections run concurrently against the same salon row.
    const sessions = [];
    try {
      for (let i = 0; i < 8; i++) {
        const session = await newClient();
        sessions.push(session);
        await session.query('set role authenticated');
        await session.query("select set_config('request.jwt.claim.sub',$1,false)", [i % 2 ? uid.owner : uid.receptionist]);
      }
      const issue = async (connection, id) => (await connection.query(
        'select bill_no from public.allocate_salon_bill_no($1,$2)', [salonId, id])).rows[0].bill_no;
      const replay = await Promise.all(sessions.map(c => issue(c, 'parallel-sale')));
      assert.deepEqual([...new Set(replay)], ['INV-10002']);
      const distinct = await Promise.all(sessions.map((c,i) => issue(c, 'different-sale-' + i)));
      assert.equal(new Set(distinct).size, sessions.length);
      assert.equal(await firstValue('select bill_seq::int from public.salons where id=$1', [salonId]), 10010);
      console.log('PASS: eight simultaneous retries used one number, eight simultaneous sales used eight numbers.');
    } finally { await Promise.allSettled(sessions.map(c => c.end())); }
  }
  console.log('PASS: PostgreSQL verified six roles, private records, full owner recovery, retained original, stale counter recovery and replay of invoices 10000 and 10001.');
} finally {
  await db.close();
}

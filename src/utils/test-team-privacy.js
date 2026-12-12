import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { defaultSalonData } from '../data/defaultSalonData.js';
import * as access from '../services/dataAccess.js';
import * as cloud from './supabaseClient.js';
import { configurationForOrigin, validateCloudBuild } from './cloudConfig.js';
import * as cloudStore from './supabaseStorage.js';

export async function checkTeamPrivacy(check) {
  const sql = readFileSync(new URL('../../supabase/phase2-tenancy.sql', import.meta.url), 'utf8').replace(/--[^\n]*/g, '');
  const fixture = structuredClone(defaultSalonData);
  fixture.clients = [{ id: 'c', name: 'Test Client', totalProfit: 130 }];
  fixture.appointments = [{ id: 'a', clientName: 'Test Client', time: '10:00' }];
  fixture.clientPackages = [{ id: 'p', balance: 100 }];
  fixture.staff[0].futureSalaryField = 987654;
  fixture.sales = [{ id: 's', total: 150, paymentReceivedAt: '2026-12-01T12:30:00Z', paymentReceivedDate: '2026-12-01', items: [{ serviceId: 'svc', price: 150, productCost: 20 }], profit: 130 }];

  await check('S8.1 Nested team payload exposes operational prices, appointments, and balances only', () => {
    const { teamPayload, privatePayload } = access.partitionSalonPayloadForTeam(fixture);
    const secrets = /"(expenses|monthlyBaseSalary|packCost|costPerUnit|wastagePercent|materials|targetMarginPercent|defaultTargetMargin|baseCost|profit|totalProfit|costBreakdown|productCost|purchases|activityLog|payouts|futureSalaryField)":/;
    assert.doesNotMatch(JSON.stringify(teamPayload), secrets);
    assert.equal(teamPayload.services[0].durationMinutes, fixture.services[0].durationMinutes);
    assert.deepEqual(teamPayload.services[0].lengthTiers, fixture.services[0].lengthTiers);
    assert.equal(teamPayload.services[0].currentMenuPrice, fixture.services[0].currentMenuPrice);
    assert.deepEqual(teamPayload.appointments, fixture.appointments);
    assert.equal(teamPayload.clients[0].name, 'Test Client');
    assert.deepEqual(teamPayload.clientPackages, fixture.clientPackages);
    assert.equal(teamPayload.sales[0].paymentReceivedDate, fixture.sales[0].paymentReceivedDate);
    assert.equal(teamPayload.sales[0].paymentReceivedAt, fixture.sales[0].paymentReceivedAt);
    assert.deepEqual(access.recombineOwnerSalonData(teamPayload, privatePayload), fixture);
    const edited = structuredClone(teamPayload);
    edited.services.reverse();
    edited.services[0].currentMenuPrice = 123;
    edited.services[0].materials = ['untrusted'];
    edited.clients = [];
    const joined = access.recombineOwnerSalonData(edited, privatePayload);
    assert.deepEqual(joined.clients, []);
    assert.equal(joined.services[0].currentMenuPrice, 123);
    assert.deepEqual(joined.services[0].materials, fixture.services.at(-1).materials);
    assert.throws(() => access.recombineOwnerSalonData(teamPayload, null));
    const malformed = access.partitionSalonPayloadForTeam({ services: [{ id: 'a', name: { profit: 999 }, lengthTiers: { short: { profit: 777 } } }] });
    assert.doesNotMatch(JSON.stringify(malformed.teamPayload), /profit/);
  });

  await check('S8.2 Every tenancy table has RLS and every policy scopes the applicable operation', () => {
    const fields = JSON.parse(readFileSync(new URL('./teamFields.json', import.meta.url), 'utf8'));
    assert.deepEqual(JSON.parse(sql.split('$fields$')[1]), fields);
    const tables = ['salons', 'salon_members', 'salon_invites', 'salon_team_state', 'salon_private_economics', 'salon_bill_allocations'];
    for (const table of tables) assert.ok(sql.includes('alter table public.' + table + ' enable row level security;'));
    const policies = [...sql.matchAll(/create policy\s+"[^"]+"\s+on public\.(\w+) for (\w+)([^;]+);/gi)];
    assert.deepEqual(new Set(policies.map((m) => m[1])), new Set(tables));
    for (const [, table, verb, body] of policies) {
      if (verb !== 'insert') assert.match(body, /\busing\s*\(/i);
      if (['insert', 'update', 'all'].includes(verb)) assert.match(body, /with check\s*\(/i);
      if (table === 'salon_private_economics' && verb !== 'delete') {
        const roleCheck = "public.salon_member_role(salon_id) in ('owner', 'manager')";
        const wanted = verb === 'select' ? ['using'] : verb === 'insert' ? ['with check'] : ['using', 'with check'];
        assert.equal(body.trim().replace(/\s+/g, ' '), wanted.map((predicate) => predicate + ' (' + roleCheck + ')').join(' '));
      }
    }
    assert.doesNotMatch(sql, /(?:update|delete from|alter table|drop table|truncate(?: table)?|insert into)\s+(?:public\.)?user_salons\b/i);
  });
  await check('S8.3 Draft migration fills both records atomically and keeps margin settings private', () => {
    const migration = sql.slice(sql.indexOf('function public.migrate_user_salon_to_team'));
    assert.match(migration, /insert into public\.salon_team_state/i);
    assert.match(migration, /insert into public\.salon_private_economics/i);
    assert.doesNotMatch(migration, /coalesce\(v_blob->'salonInfo',/);
  });
  await check('S8.4 Bill allocator rejects missing membership and serializes retries before reading allocation', () => {
    const rpc = sql.split('function public.allocate_salon_bill_no')[1].split('end;')[0];
    assert.match(rpc, /v_role is null or v_role not in/i);
    assert.ok(rpc.indexOf('for update') >= 0 && rpc.indexOf('for update') < rpc.indexOf('select * into v_existing'));
  });
  await check('S8.5 Unconfigured builds stay local and reject example cloud credentials', () => {
    assert.equal(cloud.readSupabaseConfiguration({}), null);
    assert.equal(cloud.readSupabaseConfiguration({ VITE_SUPABASE_URL: 'https://example.supabase.co', VITE_SUPABASE_ANON_KEY: 'your-anon-publishable-key-here' }), null);
    const env = { VITE_SUPABASE_URL: 'https://example.supabase.co', VITE_SUPABASE_ANON_KEY: 'sb_publishable_dummy0000000000000' };
    const legacy = role => 'eyJhbGciOiJIUzI1NiJ9.' + Buffer.from(JSON.stringify({ role })).toString('base64url') + '.test';
    assert.equal(cloud.readSupabaseConfiguration(env)?.url, env.VITE_SUPABASE_URL);
    assert.doesNotThrow(() => validateCloudBuild({}));
    assert.doesNotThrow(() => validateCloudBuild({ ...env, MODE: 'production' }));
    for (const settings of [{}, env]) {
      const hosted = { ...settings, MODE: 'production', VITE_VERCEL_ENV: 'preview',
        VITE_VERCEL_URL: 'example.vercel.app', VITE_VERCEL_GIT_COMMIT_MESSAGE: 'build metadata' };
      validateCloudBuild(hosted);
      assert.deepEqual(hosted, { ...settings, MODE: 'production' });
      assert.throws(() => validateCloudBuild({ ...settings, VITE_VERCEL_ENV: 'production', VITE_PRIVATE_KEY: 'test-only' }),
        error => /Unexpected public/.test(error.message) && !error.message.includes('test-only'));
    }
    assert.doesNotThrow(() => validateCloudBuild({ ...env, VITE_SUPABASE_ANON_KEY: legacy('anon') }));
    for (const key of ['', 'sb_secret_dummy0000000000000', legacy('service_role'), 'local-invoice-fixture']) {
      assert.throws(() => validateCloudBuild({ ...env, VITE_SUPABASE_ANON_KEY: key }), /Invalid browser/);
    }
    for (const url of ['', 'http://example.supabase.co', 'https://name@example.supabase.co', 'https://example.supabase.co/path']) {
      assert.throws(() => validateCloudBuild({ ...env, VITE_SUPABASE_URL: url }), /Invalid browser/);
    }
  });
  await check('S8.5a The existing production site stays connected without leaking live defaults to previews', () => {
    const site = 'https://salon-studio-pro.vercel.app';
    const production = configurationForOrigin({}, site);
    assert.equal(production?.url, 'https://dqmawlztbooqdcxosndl.supabase.co');
    assert.ok(production?.key.startsWith('sb_publishable_'));
    for (const origin of [undefined, 'http://localhost:4173', site + '.invalid', 'https://preview.vercel.app', site.replace('https:', 'http:')]) {
      assert.equal(configurationForOrigin({}, origin), null);
    }
    assert.equal(configurationForOrigin({ VITE_SUPABASE_ANON_KEY: 'invalid' }, site), null);
    const local = { VITE_SUPABASE_URL: 'http://127.0.0.1:4318', VITE_SUPABASE_ANON_KEY: 'local-invoice-fixture' };
    assert.equal(configurationForOrigin(local, site)?.url, local.VITE_SUPABASE_URL);
  });
  await check('S8.6 Cloud hydration rejects incomplete and oversized records without dropping rows', () => {
    assert.throws(() => cloudStore.validateCloudSnapshot({ sales: [] }));
    assert.throws(() => cloudStore.validateCloudSnapshot({ ...fixture, coupons: Array.from({ length: 1001 }, (_, i) => ({ id: String(i) })) }));
    assert.equal(cloudStore.validateCloudSnapshot(fixture).sales[0].id, 's');
  });
}

-- ============================================================================
-- Phase 2 Multi-User Tenancy, Role-Safe Cost Split & Atomic Bill Sequence
-- STATUS: DRAFT ON PAPER FOR STAGING DRY-RUN & FOUNDER SIGN-OFF (ADR-0011)
-- SAFETY LAW:
--   1. DO NOT run against live Shiv Unisex production before backing up
--      user_salons and running a full staging dry-run.
--   2. Additive only: public.user_salons stays untouched as fallback until
--      100% of active owners are verified migrated.
--   3. Every table enables RLS with explicit USING + WITH CHECK clauses.
-- ============================================================================

-- 1. Salons (tenant root)
create table if not exists public.salons (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid references auth.users(id) on delete restrict not null,
  name text not null,
  market text not null default 'IN' check (market in ('IN', 'US')),
  settings jsonb not null default '{}'::jsonb,
  bill_seq bigint not null default 0,
  schema_version integer not null default 4,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_salons_owner on public.salons(owner_user_id);

-- 2. Salon Members (user <-> salon <-> role mapping)
create table if not exists public.salon_members (
  id uuid primary key default gen_random_uuid(),
  salon_id uuid references public.salons(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  role text not null check (role in ('owner', 'manager', 'receptionist', 'stylist')),
  staff_id text null,
  status text not null default 'active' check (status in ('active', 'disabled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (salon_id, user_id)
);

create index if not exists idx_salon_members_user on public.salon_members(user_id);
create index if not exists idx_salon_members_salon on public.salon_members(salon_id);

-- 3. Salon Invites (email invites per ADR-0011)
create table if not exists public.salon_invites (
  id uuid primary key default gen_random_uuid(),
  salon_id uuid references public.salons(id) on delete cascade not null,
  invited_email text not null,
  role text not null check (role in ('manager', 'receptionist', 'stylist')),
  staff_id text null,
  token_hash text not null unique,
  expires_at timestamptz not null,
  accepted_at timestamptz null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_salon_invites_salon on public.salon_invites(salon_id);
create index if not exists idx_salon_invites_email on public.salon_invites(lower(invited_email));

-- 4. Shared Non-Secret Floor State (visible to all active salon members)
--    STRICT BOUNDARY: never store expenses, product packCost/costPerUnit,
--    staff monthlyBaseSalary, service materials/cost overrides, or sale profit.
create table if not exists public.salon_team_state (
  salon_id uuid primary key references public.salons(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  tombstones jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- 5. Private Owner/Manager Economics Vault (zero access for stylist/receptionist)
--    Holds: expenses, products (with packCost/costPerUnit), purchases, service
--    material recipes & target margins, staff salaries, sale cost/profit, logs.
create table if not exists public.salon_private_economics (
  salon_id uuid primary key references public.salons(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- 6. Idempotent Server Bill Number Allocations (prevents offline/retry collisions)
create table if not exists public.salon_bill_allocations (
  id uuid primary key default gen_random_uuid(),
  salon_id uuid references public.salons(id) on delete cascade not null,
  client_bill_id text not null,
  seq_num bigint not null,
  bill_no text not null,
  allocated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (salon_id, client_bill_id),
  unique (salon_id, seq_num)
);

create index if not exists idx_salon_bill_alloc_salon on public.salon_bill_allocations(salon_id, created_at desc);

-- ============================================================================
-- Helper Triggers & Membership Functions
-- ============================================================================

create or replace function public.phase2_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_salons_touch on public.salons;
create trigger trg_salons_touch
  before update on public.salons
  for each row execute function public.phase2_touch_updated_at();

drop trigger if exists trg_salon_members_touch on public.salon_members;
create trigger trg_salon_members_touch
  before update on public.salon_members
  for each row execute function public.phase2_touch_updated_at();

drop trigger if exists trg_salon_team_state_touch on public.salon_team_state;
create trigger trg_salon_team_state_touch
  before update on public.salon_team_state
  for each row execute function public.phase2_touch_updated_at();

drop trigger if exists trg_salon_private_econ_touch on public.salon_private_economics;
create trigger trg_salon_private_econ_touch
  before update on public.salon_private_economics
  for each row execute function public.phase2_touch_updated_at();

create or replace function public.is_salon_member(p_salon_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.salon_members m
    where m.salon_id = p_salon_id
      and m.user_id = auth.uid()
      and m.status = 'active'
  );
$$;

create or replace function public.salon_member_role(p_salon_id uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select m.role
  from public.salon_members m
  where m.salon_id = p_salon_id
    and m.user_id = auth.uid()
    and m.status = 'active'
  limit 1;
$$;

-- ============================================================================
-- Row Level Security (USING + WITH CHECK on every table)
-- ============================================================================

alter table public.salons enable row level security;
alter table public.salon_members enable row level security;
alter table public.salon_invites enable row level security;
alter table public.salon_team_state enable row level security;
alter table public.salon_private_economics enable row level security;
alter table public.salon_bill_allocations enable row level security;

-- salons
create policy "Members view own salon"
  on public.salons for select
  using (public.is_salon_member(id));

create policy "Owners create own salon"
  on public.salons for insert
  with check (owner_user_id = auth.uid());

create policy "Owners and managers update salon"
  on public.salons for update
  using (public.salon_member_role(id) in ('owner', 'manager'))
  with check (public.salon_member_role(id) in ('owner', 'manager'));

create policy "Only owner deletes salon"
  on public.salons for delete
  using (owner_user_id = auth.uid() and public.salon_member_role(id) = 'owner');

-- salon_members
create policy "Members view salon roster"
  on public.salon_members for select
  using (public.is_salon_member(salon_id));

create policy "Owners manage salon members insert"
  on public.salon_members for insert
  with check (
    public.salon_member_role(salon_id) = 'owner'
    or (
      user_id = auth.uid()
      and role = 'owner'
      and exists (
        select 1 from public.salons s
        where s.id = salon_id and s.owner_user_id = auth.uid()
      )
    )
  );

create policy "Owners manage salon members update"
  on public.salon_members for update
  using (public.salon_member_role(salon_id) = 'owner')
  with check (public.salon_member_role(salon_id) = 'owner');

create policy "Owners manage salon members delete"
  on public.salon_members for delete
  using (public.salon_member_role(salon_id) = 'owner');

-- salon_invites (owner-managed; invited email verified via acceptance RPC)
create policy "Owners and managers view invites"
  on public.salon_invites for select
  using (public.salon_member_role(salon_id) in ('owner', 'manager'));

create policy "Owners create invites"
  on public.salon_invites for insert
  with check (public.salon_member_role(salon_id) = 'owner');

create policy "Owners update invites"
  on public.salon_invites for update
  using (public.salon_member_role(salon_id) = 'owner')
  with check (public.salon_member_role(salon_id) = 'owner');

create policy "Owners delete invites"
  on public.salon_invites for delete
  using (public.salon_member_role(salon_id) = 'owner');

-- salon_team_state (all active members read; owner/manager/receptionist write floor state)
create policy "Members view shared salon team state"
  on public.salon_team_state for select
  using (public.is_salon_member(salon_id));

create policy "Owner or manager inserts shared team state"
  on public.salon_team_state for insert
  with check (public.salon_member_role(salon_id) in ('owner', 'manager'));

create policy "Front desk updates shared team state"
  on public.salon_team_state for update
  using (public.salon_member_role(salon_id) in ('owner', 'manager', 'receptionist'))
  with check (public.salon_member_role(salon_id) in ('owner', 'manager', 'receptionist'));

create policy "Owners delete shared team state"
  on public.salon_team_state for delete
  using (public.salon_member_role(salon_id) = 'owner');

-- salon_private_economics (SECRET COST VAULT — owner & manager ONLY; 0 rows for stylist/receptionist)
create policy "Owner and manager view private economics"
  on public.salon_private_economics for select
  using (public.salon_member_role(salon_id) in ('owner', 'manager'));

create policy "Owner and manager insert private economics"
  on public.salon_private_economics for insert
  with check (public.salon_member_role(salon_id) in ('owner', 'manager'));

create policy "Owner and manager update private economics"
  on public.salon_private_economics for update
  using (public.salon_member_role(salon_id) in ('owner', 'manager'))
  with check (public.salon_member_role(salon_id) in ('owner', 'manager'));

create policy "Only owner deletes private economics"
  on public.salon_private_economics for delete
  using (public.salon_member_role(salon_id) = 'owner');

-- salon_bill_allocations (read for members; allocated via atomic RPC below)
create policy "Members view bill allocations"
  on public.salon_bill_allocations for select
  using (public.is_salon_member(salon_id));

create policy "Front desk inserts bill allocations"
  on public.salon_bill_allocations for insert
  with check (public.salon_member_role(salon_id) in ('owner', 'manager', 'receptionist'));

create policy "Only owner updates bill allocations"
  on public.salon_bill_allocations for update
  using (public.salon_member_role(salon_id) = 'owner')
  with check (public.salon_member_role(salon_id) = 'owner');

create policy "Only owner deletes bill allocations"
  on public.salon_bill_allocations for delete
  using (public.salon_member_role(salon_id) = 'owner');

-- ============================================================================
-- Atomic Bill Number Allocator & Stylist Personal Scorecard RPCs
-- ============================================================================

create or replace function public.allocate_salon_bill_no(
  p_salon_id uuid,
  p_client_bill_id text
)
returns table (seq_num bigint, bill_no text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
  v_existing public.salon_bill_allocations%rowtype;
  v_next bigint;
  v_bill_no text;
begin
  v_role := public.salon_member_role(p_salon_id);
  if v_role not in ('owner', 'manager', 'receptionist') then
    raise exception 'Permission denied for salon bill allocation';
  end if;
  if coalesce(trim(p_client_bill_id), '') = '' then
    raise exception 'p_client_bill_id is required';
  end if;

  select * into v_existing
  from public.salon_bill_allocations a
  where a.salon_id = p_salon_id and a.client_bill_id = p_client_bill_id;

  if found then
    return query select v_existing.seq_num, v_existing.bill_no;
    return;
  end if;

  update public.salons
  set bill_seq = bill_seq + 1
  where id = p_salon_id
  returning bill_seq into v_next;

  v_bill_no := 'INV-' || lpad(v_next::text, 4, '0');

  insert into public.salon_bill_allocations (
    salon_id, client_bill_id, seq_num, bill_no, allocated_by
  ) values (
    p_salon_id, p_client_bill_id, v_next, v_bill_no, auth.uid()
  )
  on conflict (salon_id, client_bill_id) do nothing;

  return query
  select a.seq_num, a.bill_no
  from public.salon_bill_allocations a
  where a.salon_id = p_salon_id and a.client_bill_id = p_client_bill_id;
end;
$$;

-- Returns ONLY the signed-in stylist's own sales count, gross revenue,
-- and attendance entries — never salon expenses, base salaries, or margins.
create or replace function public.get_my_stylist_summary(
  p_salon_id uuid,
  p_month text
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_staff_id text;
  v_team jsonb;
  v_sales jsonb;
  v_att jsonb;
begin
  select m.staff_id into v_staff_id
  from public.salon_members m
  where m.salon_id = p_salon_id
    and m.user_id = auth.uid()
    and m.status = 'active';

  if not found then
    return jsonb_build_object('authorized', false);
  end if;

  select payload into v_team
  from public.salon_team_state
  where salon_id = p_salon_id;

  v_sales := coalesce((
    select jsonb_agg(
      jsonb_build_object(
        'id', s->'id',
        'billNo', s->'billNo',
        'localDate', s->'localDate',
        'total', s->'total',
        'paymentMode', s->'paymentMode'
      )
    )
    from jsonb_array_elements(coalesce(v_team->'sales', '[]'::jsonb)) s
    where v_staff_id is not null
      and s->>'staffId' = v_staff_id
      and left(coalesce(s->>'localDate', ''), 7) = left(coalesce(p_month, ''), 7)
  ), '[]'::jsonb);

  v_att := coalesce((
    select jsonb_agg(a)
    from jsonb_array_elements(coalesce(v_team->'attendance', '[]'::jsonb)) a
    where v_staff_id is not null
      and a->>'staffId' = v_staff_id
      and left(coalesce(a->>'dateISO', ''), 7) = left(coalesce(p_month, ''), 7)
  ), '[]'::jsonb);

  return jsonb_build_object(
    'authorized', true,
    'staffId', v_staff_id,
    'sales', v_sales,
    'attendance', v_att
  );
end;
$$;

-- Accepts an email invite after verifying caller email matches invited_email
-- and invite has not expired or been claimed.
create or replace function public.accept_salon_invite(p_token_hash text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inv public.salon_invites%rowtype;
  v_email text;
begin
  select lower(coalesce(email, '')) into v_email
  from auth.users where id = auth.uid();

  select * into v_inv
  from public.salon_invites
  where token_hash = p_token_hash
    and accepted_at is null
    and expires_at > now()
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'invalid-or-expired');
  end if;

  if lower(v_inv.invited_email) <> v_email then
    return jsonb_build_object('ok', false, 'reason', 'email-mismatch');
  end if;

  insert into public.salon_members (salon_id, user_id, role, staff_id, status)
  values (v_inv.salon_id, auth.uid(), v_inv.role, v_inv.staff_id, 'active')
  on conflict (salon_id, user_id)
  do update set role = excluded.role, staff_id = excluded.staff_id, status = 'active';

  update public.salon_invites set accepted_at = now() where id = v_inv.id;

  return jsonb_build_object('ok', true, 'salonId', v_inv.salon_id, 'role', v_inv.role);
end;
$$;

-- Additive, idempotent backfill from Phase 1 user_salons -> Phase 2 salons.
-- Never deletes or alters user_salons so rollback remains instant.
create or replace function public.migrate_user_salon_to_team()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_existing_salon uuid;
  v_blob jsonb;
  v_salon_id uuid;
  v_name text;
  v_seq bigint;
begin
  select m.salon_id into v_existing_salon
  from public.salon_members m
  where m.user_id = auth.uid() and m.role = 'owner'
  limit 1;

  if found then
    return v_existing_salon;
  end if;

  select salon_data into v_blob
  from public.user_salons
  where user_id = auth.uid()
  limit 1;

  v_name := coalesce(nullif(trim(v_blob->'salonInfo'->>'name'), ''), 'My Salon');
  v_seq := greatest(0, coalesce((v_blob->>'invoiceSeq')::bigint, 0));

  insert into public.salons (owner_user_id, name, market, settings, bill_seq, schema_version)
  values (
    auth.uid(),
    v_name,
    'IN',
    coalesce(v_blob->'salonInfo', '{}'::jsonb),
    v_seq,
    4
  )
  returning id into v_salon_id;

  insert into public.salon_members (salon_id, user_id, role, status)
  values (v_salon_id, auth.uid(), 'owner', 'active');

  return v_salon_id;
end;
$$;

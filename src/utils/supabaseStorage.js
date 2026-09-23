import { supabase, isSupabaseConfigured } from './supabaseClient.js';
import { mergeWithDefaultSalonData } from './storage.js';

export const SUPABASE_TABLE_SETUP_SQL = `-- Run this in your Supabase SQL Editor (supabase.com -> SQL Editor):

create table if not exists public.user_salons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null unique,
  salon_data jsonb not null,
  user_mode text default 'simple',
  updated_at timestamptz default now(),
  created_at timestamptz default now()
);

-- Enable Row Level Security (RLS)
alter table public.user_salons enable row level security;

-- Policies for strictly private user salon access
create policy "Users can view own salon"
  on public.user_salons for select
  using (auth.uid() = user_id);

create policy "Users can insert own salon"
  on public.user_salons for insert
  with check (auth.uid() = user_id);

create policy "Users can update own salon"
  on public.user_salons for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own salon"
  on public.user_salons for delete
  using (auth.uid() = user_id);
`;

/**
 * Loads the user's salon data and preference from Supabase cloud database.
 * Returns null if no record exists yet (e.g. brand new user).
 */
export async function loadCloudSalonData(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return null;
  }

  try {
    const { data, error } = await supabase
      .from('user_salons')
      .select('salon_data, user_mode, updated_at')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error loading cloud salon data:', error);
      throw error;
    }

    if (!data || !data.salon_data) {
      return null;
    }

    return {
      salonData: mergeWithDefaultSalonData(data.salon_data),
      userMode: data.user_mode || 'simple',
      updatedAt: data.updated_at,
    };
  } catch (err) {
    console.error('Cloud load exception:', err);
    throw err;
  }
}

/**
 * Upserts complete salon data to Supabase for the current authenticated user.
 * Explicitly serializes 100% of settings, capacity, expenses, staff, products, and services.
 */
export async function saveCloudSalonData(userId, salonData, userMode = 'simple') {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return false;
  }

  try {
    // Explicit full-fidelity payload ensuring no nested configuration is ever dropped.
    // Every ops array is listed explicitly so future entities can never fall out of cloud sync.
    const arr = (k) => (Array.isArray(salonData[k]) ? salonData[k] : []);
    const payload = {
      user_id: userId,
      salon_data: {
        ...salonData,
        salonInfo: salonData.salonInfo || {},
        capacity: salonData.capacity || {},
        expenses: arr('expenses'),
        staff: arr('staff'),
        products: arr('products'),
        services: arr('services'),
        sales: arr('sales'),
        clients: arr('clients'),
        appointments: arr('appointments'),
        membershipPlans: arr('membershipPlans'),
        clientMemberships: arr('clientMemberships'),
        giftCards: arr('giftCards'),
        coupons: arr('coupons'),
        attendance: arr('attendance'),
        purchases: arr('purchases'),
        packagePlans: arr('packagePlans'),
        clientPackages: arr('clientPackages'),
        activityLog: arr('activityLog'),
        invoiceSeq: Number.isFinite(Number(salonData.invoiceSeq)) ? Number(salonData.invoiceSeq) : 0,
      },
      user_mode: userMode,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from('user_salons')
      .upsert(payload, { onConflict: 'user_id' });

    if (error) {
      console.error('Error saving salon data to Supabase:', error);
      throw error;
    }

    return true;
  } catch (err) {
    console.error('Cloud save exception:', err);
    throw err;
  }
}

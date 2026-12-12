-- Existing owner-only installations. Same ownership checks, once per statement.
begin;
set local lock_timeout = '2s';
alter policy "Users can view own salon" on public.user_salons
  using ((select auth.uid()) = user_id);
alter policy "Users can insert own salon" on public.user_salons
  with check ((select auth.uid()) = user_id);
alter policy "Users can update own salon" on public.user_salons
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
commit;

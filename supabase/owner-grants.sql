-- Restrict the existing owner snapshot. No business rows or policies change.
begin;
revoke all on public.user_salons from public, anon, authenticated;
grant select, insert, update on public.user_salons to authenticated;
commit;

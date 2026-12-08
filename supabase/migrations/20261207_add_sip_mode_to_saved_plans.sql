-- Allow 'sip' plans alongside 'independent' and 'laddering' in public.saved_plans.
-- Run this migration in the Supabase SQL Editor before saving SIP portfolios.

do $$
declare
  constraint_name text;
begin
  select c.conname
    into constraint_name
  from pg_constraint c
  join pg_class t on t.oid = c.conrelid
  join pg_namespace n on n.oid = t.relnamespace
  where n.nspname = 'public'
    and t.relname = 'saved_plans'
    and c.contype = 'c'
    and pg_get_constraintdef(c.oid) ilike '%mode%';

  if constraint_name is not null then
    execute format('alter table public.saved_plans drop constraint %I', constraint_name);
  end if;
end $$;

alter table public.saved_plans
  add constraint saved_plans_mode_check
  check (mode in ('independent', 'laddering', 'sip'));

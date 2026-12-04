-- ============================================================================
-- Siem Reap Temple Guide - Add 'Things to Do' (activity) category to places
-- ============================================================================

alter table public.temples
  add column if not exists category text not null default 'temple'
  check (category in ('temple', 'activity'));

create index if not exists idx_temples_category on public.temples(category);

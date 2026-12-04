-- ============================================================================
-- Siem Reap Temple Guide - Expand place categories
-- ============================================================================

alter table public.temples
  drop constraint if exists temples_category_check;

alter table public.temples
  add constraint temples_category_check
  check (
    category in (
      'temple',
      'activity',
      'bar',
      'cafe',
      'restaurant',
      'local_market',
      'mall',
      'museum',
      'rental'
    )
  );

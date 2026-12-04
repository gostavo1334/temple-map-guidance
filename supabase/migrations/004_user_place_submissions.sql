-- ============================================================================
-- Siem Reap Temple Guide - User Place Submissions & Admin Approval Workflow
-- ============================================================================

-- 1. Add submission & approval columns to public.temples
alter table public.temples
  add column if not exists created_by uuid references auth.users(id) on delete set null,
  add column if not exists submitted_by_email text,
  add column if not exists approval_status text not null default 'approved'
    check (approval_status in ('pending', 'approved', 'rejected'));

create index if not exists idx_temples_approval_status on public.temples(approval_status);
create index if not exists idx_temples_created_by on public.temples(created_by);

-- 2. Update RLS policies on public.temples
drop policy if exists "Public read temples" on public.temples;

-- Public sees approved places; owners see their own pending/rejected places; admins see all
create policy "Read approved or own temples"
  on public.temples for select
  using (
    approval_status = 'approved'
    or auth.uid() = created_by
    or public.is_admin()
  );

-- Authenticated users can submit new places as 'pending'
create policy "Authenticated submit pending place"
  on public.temples for insert
  to authenticated
  with check (
    auth.uid() = created_by
    and approval_status = 'pending'
  );

-- Authenticated users can update their own non-approved places (keeps status pending)
create policy "Authenticated update own pending place"
  on public.temples for update
  to authenticated
  using (
    auth.uid() = created_by
    and approval_status <> 'approved'
  )
  with check (
    auth.uid() = created_by
    and approval_status = 'pending'
  );

-- Authenticated users can delete their own submitted places
create policy "Authenticated delete own submitted place"
  on public.temples for delete
  to authenticated
  using (auth.uid() = created_by);

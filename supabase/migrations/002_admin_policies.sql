-- ============================================================================
-- Siem Reap Temple Guide - Admin Role, Table Policies & Storage Policies
-- ============================================================================

-- 1. Admin users table
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Helper function to check if current user is an admin
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

-- Users can check their own admin row
create policy "Users can read own admin status"
  on public.admin_users for select
  to authenticated
  using (user_id = auth.uid());

-- 2. Admin RLS policies on application tables
create policy "Admin full access temples"
  on public.temples for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admin full access temple_images"
  on public.temple_images for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admin full access posts"
  on public.posts for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admin full access comments"
  on public.comments for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admin read and delete reports"
  on public.reports for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Admin RLS policies on Supabase Storage (`temple-media` & `traveler-photos`)
create policy "Admin upload temple-media"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'temple-media'
    and public.is_admin()
  );

create policy "Admin update temple-media"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'temple-media'
    and public.is_admin()
  );

create policy "Admin delete temple-media"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'temple-media'
    and public.is_admin()
  );

create policy "Admin delete traveler-photos"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'traveler-photos'
    and public.is_admin()
  );

-- ============================================================================
-- HOW TO MAKE YOURSELF AN ADMIN:
-- 1. Create a user in Supabase Auth (Authentication -> Users -> Add user)
--    or sign up on the website.
-- 2. Run this query with your email:
--
-- insert into public.admin_users (user_id, email)
-- select id, email from auth.users where email = 'your-email@example.com'
-- on conflict (user_id) do nothing;
-- ============================================================================

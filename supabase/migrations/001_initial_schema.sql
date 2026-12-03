-- ============================================================================
-- Siem Reap Temple Guide - Initial Schema, RLS & Supabase Storage Buckets
-- ============================================================================

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Tables
-- ----------------------------------------------------------------------------

create table if not exists public.temples (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  short_description text not null,
  history text not null,
  latitude double precision not null,
  longitude double precision not null,
  opening_hours text not null,
  ticket_info text not null,
  tips text,
  cover_image_url text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.temple_images (
  id uuid primary key default gen_random_uuid(),
  temple_id uuid not null references public.temples(id) on delete cascade,
  image_url text not null,
  caption text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  temple_id uuid not null references public.temples(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text,
  title text not null,
  content text not null,
  photo_urls text[] not null default '{}',
  status text not null default 'published' check (status in ('published', 'hidden')),
  created_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text,
  text text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.likes (
  user_id uuid not null references auth.users(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('post', 'comment')),
  target_id uuid not null,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_temples_slug on public.temples(slug);
create index if not exists idx_temple_images_temple_id on public.temple_images(temple_id);
create index if not exists idx_posts_temple_id on public.posts(temple_id);
create index if not exists idx_comments_post_id on public.comments(post_id);
create index if not exists idx_likes_post_id on public.likes(post_id);

-- ----------------------------------------------------------------------------
-- 2. Row Level Security (RLS)
-- ----------------------------------------------------------------------------

alter table public.temples enable row level security;
alter table public.temple_images enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.likes enable row level security;
alter table public.reports enable row level security;

-- Temples & Temple Images: Public Read
create policy "Public read temples"
  on public.temples for select using (true);

create policy "Public read temple_images"
  on public.temple_images for select using (true);

-- Posts: Public read published, Authenticated insert/update/delete own
create policy "Public read published posts"
  on public.posts for select
  using (status = 'published' or auth.uid() = user_id);

create policy "Authenticated insert own posts"
  on public.posts for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Authenticated update own posts"
  on public.posts for update
  to authenticated
  using (auth.uid() = user_id);

create policy "Authenticated delete own posts"
  on public.posts for delete
  to authenticated
  using (auth.uid() = user_id);

-- Comments: Public read, Authenticated insert/delete own
create policy "Public read comments"
  on public.comments for select using (true);

create policy "Authenticated insert own comments"
  on public.comments for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Authenticated delete own comments"
  on public.comments for delete
  to authenticated
  using (auth.uid() = user_id);

-- Likes: Public read, Authenticated toggle own
create policy "Public read likes"
  on public.likes for select using (true);

create policy "Authenticated insert own likes"
  on public.likes for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Authenticated delete own likes"
  on public.likes for delete
  to authenticated
  using (auth.uid() = user_id);

-- Reports: Authenticated insert own
create policy "Authenticated insert reports"
  on public.reports for insert
  to authenticated
  with check (auth.uid() = reporter_id);

-- ----------------------------------------------------------------------------
-- 3. Supabase Storage Buckets & Policies
-- ----------------------------------------------------------------------------

-- Bucket 1: Official temple cover & gallery images
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'temple-media',
  'temple-media',
  true,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

-- Bucket 2: Traveler-uploaded blog post photos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'traveler-photos',
  'traveler-photos',
  true,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

-- Storage Policies: temple-media (public read)
create policy "Public read temple-media"
  on storage.objects for select
  using (bucket_id = 'temple-media');

-- Storage Policies: traveler-photos (public read, auth write/delete in own {user_id}/ folder)
create policy "Public read traveler-photos"
  on storage.objects for select
  using (bucket_id = 'traveler-photos');

create policy "Authenticated upload own traveler-photos"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'traveler-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Authenticated delete own traveler-photos"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'traveler-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

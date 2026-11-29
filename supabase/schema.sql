-- =====================================================================
-- Qodex — Supabase Database Schema
-- Run this entire file in: Supabase Dashboard -> SQL Editor -> New Query
-- =====================================================================

create extension if not exists "pgcrypto";

-- =====================================================================
-- 1. PROFILES
-- =====================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  bio text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Profiles are readable by anyone (needed so "Explore" can show the author's
-- name on public resources), but a user may only modify their own row.
create policy "Profiles are publicly readable"
  on public.profiles for select
  using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Auto-create a profile row whenever a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =====================================================================
-- 2. CATEGORIES
-- =====================================================================
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  color text not null default '#6366F1',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, name)
);

create index if not exists categories_user_id_idx on public.categories(user_id);
create index if not exists categories_name_idx on public.categories(name);

alter table public.categories enable row level security;

create policy "Users can view their own categories"
  on public.categories for select
  using (auth.uid() = user_id);

create policy "Users can create their own categories"
  on public.categories for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own categories"
  on public.categories for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own categories"
  on public.categories for delete
  using (auth.uid() = user_id);

-- =====================================================================
-- 3. SNIPPETS
-- =====================================================================
create table if not exists public.snippets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  description text,
  code text not null,
  language text not null default 'Other',
  tags text[] not null default '{}',
  is_favorite boolean not null default false,
  visibility text not null default 'private' check (visibility in ('private', 'public')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists snippets_user_id_idx on public.snippets(user_id);
create index if not exists snippets_category_id_idx on public.snippets(category_id);
create index if not exists snippets_visibility_idx on public.snippets(visibility);
create index if not exists snippets_language_idx on public.snippets(language);
create index if not exists snippets_tags_idx on public.snippets using gin(tags);

alter table public.snippets enable row level security;

create policy "Users can view their own snippets"
  on public.snippets for select
  using (auth.uid() = user_id);

create policy "Anyone can view public snippets"
  on public.snippets for select
  using (visibility = 'public');

create policy "Users can create their own snippets"
  on public.snippets for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own snippets"
  on public.snippets for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id); -- prevents changing ownership via update

create policy "Users can delete their own snippets"
  on public.snippets for delete
  using (auth.uid() = user_id);

-- =====================================================================
-- 4. BOOKMARKS
-- =====================================================================
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  url text not null,
  description text,
  tags text[] not null default '{}',
  is_favorite boolean not null default false,
  visibility text not null default 'private' check (visibility in ('private', 'public')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists bookmarks_user_id_idx on public.bookmarks(user_id);
create index if not exists bookmarks_category_id_idx on public.bookmarks(category_id);
create index if not exists bookmarks_visibility_idx on public.bookmarks(visibility);
create index if not exists bookmarks_tags_idx on public.bookmarks using gin(tags);

alter table public.bookmarks enable row level security;

create policy "Users can view their own bookmarks"
  on public.bookmarks for select
  using (auth.uid() = user_id);

create policy "Anyone can view public bookmarks"
  on public.bookmarks for select
  using (visibility = 'public');

create policy "Users can create their own bookmarks"
  on public.bookmarks for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own bookmarks"
  on public.bookmarks for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own bookmarks"
  on public.bookmarks for delete
  using (auth.uid() = user_id);

-- =====================================================================
-- 5. NOTES
-- =====================================================================
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  content text not null,
  tags text[] not null default '{}',
  is_favorite boolean not null default false,
  visibility text not null default 'private' check (visibility in ('private', 'public')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists notes_user_id_idx on public.notes(user_id);
create index if not exists notes_category_id_idx on public.notes(category_id);
create index if not exists notes_visibility_idx on public.notes(visibility);
create index if not exists notes_tags_idx on public.notes using gin(tags);

alter table public.notes enable row level security;

create policy "Users can view their own notes"
  on public.notes for select
  using (auth.uid() = user_id);

create policy "Anyone can view public notes"
  on public.notes for select
  using (visibility = 'public');

create policy "Users can create their own notes"
  on public.notes for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own notes"
  on public.notes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own notes"
  on public.notes for delete
  using (auth.uid() = user_id);

-- =====================================================================
-- 6. UPDATED_AT TRIGGERS
-- =====================================================================
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_snippets_updated_at on public.snippets;
create trigger set_snippets_updated_at
  before update on public.snippets
  for each row execute procedure public.set_updated_at();

drop trigger if exists set_notes_updated_at on public.notes;
create trigger set_notes_updated_at
  before update on public.notes
  for each row execute procedure public.set_updated_at();

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at before update on public.profiles
  for each row execute procedure public.set_updated_at();

drop trigger if exists set_categories_updated_at on public.categories;
create trigger set_categories_updated_at before update on public.categories
  for each row execute procedure public.set_updated_at();

drop trigger if exists set_bookmarks_updated_at on public.bookmarks;
create trigger set_bookmarks_updated_at before update on public.bookmarks
  for each row execute procedure public.set_updated_at();

-- =====================================================================
-- Idempotent policy and schema hardening
-- Safe to re-run on an existing Qodex database.
-- =====================================================================

alter table public.profiles add column if not exists updated_at timestamptz not null default now();
alter table public.categories add column if not exists updated_at timestamptz not null default now();
alter table public.bookmarks add column if not exists updated_at timestamptz not null default now();

create index if not exists profiles_full_name_idx on public.profiles(full_name);
create index if not exists categories_name_idx on public.categories(name);

-- Recreate known policies so this file can be run again safely.
drop policy if exists "Profiles are publicly readable" on public.profiles;
drop policy if exists "Users can insert their own profile" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Profiles are publicly readable" on public.profiles for select using (true);
create policy "Users can insert their own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update their own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Users can view their own categories" on public.categories;
drop policy if exists "Users can create their own categories" on public.categories;
drop policy if exists "Users can update their own categories" on public.categories;
drop policy if exists "Users can delete their own categories" on public.categories;
create policy "Users can view their own categories" on public.categories for select using (auth.uid() = user_id);
create policy "Users can create their own categories" on public.categories for insert with check (auth.uid() = user_id);
create policy "Users can update their own categories" on public.categories for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete their own categories" on public.categories for delete using (auth.uid() = user_id);

-- Snippet policies
drop policy if exists "Users can view their own snippets" on public.snippets;
drop policy if exists "Anyone can view public snippets" on public.snippets;
drop policy if exists "Users can create their own snippets" on public.snippets;
drop policy if exists "Users can update their own snippets" on public.snippets;
drop policy if exists "Users can delete their own snippets" on public.snippets;
create policy "Users can view their own snippets" on public.snippets for select using (auth.uid() = user_id);
create policy "Anyone can view public snippets" on public.snippets for select using (visibility = 'public');
create policy "Users can create their own snippets" on public.snippets for insert with check (auth.uid() = user_id);
create policy "Users can update their own snippets" on public.snippets for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete their own snippets" on public.snippets for delete using (auth.uid() = user_id);

-- Bookmark policies
drop policy if exists "Users can view their own bookmarks" on public.bookmarks;
drop policy if exists "Anyone can view public bookmarks" on public.bookmarks;
drop policy if exists "Users can create their own bookmarks" on public.bookmarks;
drop policy if exists "Users can update their own bookmarks" on public.bookmarks;
drop policy if exists "Users can delete their own bookmarks" on public.bookmarks;
create policy "Users can view their own bookmarks" on public.bookmarks for select using (auth.uid() = user_id);
create policy "Anyone can view public bookmarks" on public.bookmarks for select using (visibility = 'public');
create policy "Users can create their own bookmarks" on public.bookmarks for insert with check (auth.uid() = user_id);
create policy "Users can update their own bookmarks" on public.bookmarks for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete their own bookmarks" on public.bookmarks for delete using (auth.uid() = user_id);

-- Note policies
drop policy if exists "Users can view their own notes" on public.notes;
drop policy if exists "Anyone can view public notes" on public.notes;
drop policy if exists "Users can create their own notes" on public.notes;
drop policy if exists "Users can update their own notes" on public.notes;
drop policy if exists "Users can delete their own notes" on public.notes;
create policy "Users can view their own notes" on public.notes for select using (auth.uid() = user_id);
create policy "Anyone can view public notes" on public.notes for select using (visibility = 'public');
create policy "Users can create their own notes" on public.notes for insert with check (auth.uid() = user_id);
create policy "Users can update their own notes" on public.notes for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete their own notes" on public.notes for delete using (auth.uid() = user_id);

-- =====================================================================
-- Done. Verify RLS is enabled: Dashboard -> Authentication -> Policies
-- =====================================================================

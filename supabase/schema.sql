-- PrintVault Supabase Schema
-- Run this in the Supabase SQL editor to set up the database.

-- ─────────────────────────────────────────
-- Profiles (extends Supabase Auth users)
-- ─────────────────────────────────────────
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  username    text unique not null,
  avatar_url  text,
  bio         text,
  created_at  timestamptz default now()
);

-- Auto-create a profile row when a user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, username)
  values (new.id, split_part(new.email, '@', 1));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ─────────────────────────────────────────
-- Models (3D printable files)
-- ─────────────────────────────────────────
create table if not exists public.models (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles(id) on delete cascade,
  title        text not null,
  description  text,
  tags         text[]   default '{}',
  files        text[]   default '{}',   -- storage paths
  preview_url  text,
  published    boolean  default false,
  likes        integer  default 0,
  downloads    integer  default 0,
  remixes      integer  default 0,
  fts          tsvector generated always as (
                 to_tsvector('english', coalesce(title,'') || ' ' || coalesce(description,''))
               ) stored,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

create index if not exists models_fts_idx    on public.models using gin(fts);
create index if not exists models_tags_idx   on public.models using gin(tags);
create index if not exists models_user_idx   on public.models(user_id);
create index if not exists models_pub_idx    on public.models(published, created_at desc);

-- Auto-update updated_at
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists models_updated_at on public.models;
create trigger models_updated_at
  before update on public.models
  for each row execute procedure public.touch_updated_at();


-- ─────────────────────────────────────────
-- Likes (many-to-many: user ↔ model)
-- ─────────────────────────────────────────
create table if not exists public.likes (
  user_id   uuid references public.profiles(id) on delete cascade,
  model_id  uuid references public.models(id)   on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, model_id)
);

-- Keep models.likes count in sync
create or replace function public.sync_like_count()
returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    update public.models set likes = likes + 1 where id = new.model_id;
  elsif tg_op = 'DELETE' then
    update public.models set likes = likes - 1 where id = old.model_id;
  end if;
  return null;
end;
$$;

drop trigger if exists likes_sync on public.likes;
create trigger likes_sync
  after insert or delete on public.likes
  for each row execute procedure public.sync_like_count();


-- ─────────────────────────────────────────
-- Row Level Security
-- ─────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.models   enable row level security;
alter table public.likes    enable row level security;

-- Profiles: anyone can read, only owner can write
create policy "profiles_select" on public.profiles for select using (true);
create policy "profiles_update" on public.profiles for update using (auth.uid() = id);

-- Models: anyone can read published, only owner can insert/update/delete
create policy "models_select_published" on public.models for select using (published = true or auth.uid() = user_id);
create policy "models_insert"           on public.models for insert with check (auth.uid() = user_id);
create policy "models_update"           on public.models for update using (auth.uid() = user_id);
create policy "models_delete"           on public.models for delete using (auth.uid() = user_id);

-- Likes: authenticated users can like/unlike
create policy "likes_select" on public.likes for select using (true);
create policy "likes_insert" on public.likes for insert with check (auth.uid() = user_id);
create policy "likes_delete" on public.likes for delete using (auth.uid() = user_id);


-- ─────────────────────────────────────────
-- Storage bucket (run via Supabase dashboard
-- or Storage API — SQL alone can't create buckets)
-- ─────────────────────────────────────────
-- Bucket name: printables-models
-- Public: true
-- Allowed MIME types: model/stl, application/octet-stream, image/png, image/jpeg
-- Max file size: 50MB

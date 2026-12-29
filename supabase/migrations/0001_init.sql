-- PARKY · Supabase schema
-- Run order matters: profiles -> vehicles -> parking_sessions.

create extension if not exists "pgcrypto";

------------------------------------------------------------------
-- profiles
------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  avatar_url text,
  home_city text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: read own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles: insert own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles: update own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- keep profiles in sync with auth.users
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

------------------------------------------------------------------
-- vehicles
------------------------------------------------------------------
create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  nickname text,
  make text not null,
  model text not null,
  plate text not null,
  colour text,
  vehicle_type text not null default 'car'
    check (vehicle_type in ('car', 'suv', 'motorcycle', 'van', 'ev', 'other')),
  photo_url text,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists vehicles_user_id_idx on public.vehicles (user_id, created_at desc);

alter table public.vehicles enable row level security;

create policy "vehicles: read own" on public.vehicles
  for select using (auth.uid() = user_id);
create policy "vehicles: insert own" on public.vehicles
  for insert with check (auth.uid() = user_id);
create policy "vehicles: update own" on public.vehicles
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "vehicles: delete own" on public.vehicles
  for delete using (auth.uid() = user_id);

-- only one default vehicle per user
create unique index if not exists vehicles_one_default_idx
  on public.vehicles (user_id) where is_default;

------------------------------------------------------------------
-- parking_sessions
------------------------------------------------------------------
create table if not exists public.parking_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  vehicle_id uuid references public.vehicles (id) on delete set null,
  place_name text not null,
  address text,
  bay_code text,
  floor_level text,
  note text,
  photo_url text,
  latitude double precision,
  longitude double precision,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  fee_cents integer,
  currency text not null default 'MYR',
  created_at timestamptz not null default now()
);

create index if not exists parking_sessions_user_started_idx
  on public.parking_sessions (user_id, started_at desc);

-- a user can only have one active session at a time
create unique index if not exists parking_sessions_one_active_idx
  on public.parking_sessions (user_id) where ended_at is null;

alter table public.parking_sessions enable row level security;

create policy "sessions: read own" on public.parking_sessions
  for select using (auth.uid() = user_id);
create policy "sessions: insert own" on public.parking_sessions
  for insert with check (auth.uid() = user_id);
create policy "sessions: update own" on public.parking_sessions
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "sessions: delete own" on public.parking_sessions
  for delete using (auth.uid() = user_id);

------------------------------------------------------------------
-- updated_at triggers
------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists vehicles_touch on public.vehicles;
create trigger vehicles_touch before update on public.vehicles
  for each row execute function public.touch_updated_at();

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

------------------------------------------------------------------
-- storage policies (bucket "parky" must exist)
------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('parky', 'parky', true)
on conflict (id) do nothing;

create policy "parky: public read" on storage.objects
  for select using (bucket_id = 'parky');

create policy "parky: user upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'parky' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "parky: user update" on storage.objects
  for update to authenticated
  using (bucket_id = 'parky' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "parky: user delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'parky' and (storage.foldername(name))[1] = auth.uid()::text);

-- Supabase Schema for Calisthenics 28 (Hardened with RLS, Constraints & Realtime)

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  avatar_color text not null default '#2563eb',
  xp integer not null default 0 check (xp >= 0),
  streak integer not null default 0 check (streak >= 0),
  scaling_factor numeric(3,2) not null default 1.00 check (scaling_factor between 0.70 and 1.00),
  active_program_id text not null default 'calisthenics-28-default',
  current_day integer not null default 1 check (current_day >= 1),
  start_date date not null default '2027-01-01',
  best_max_pushups integer not null default 0 check (best_max_pushups >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.programs (
  id text primary key,
  owner_id uuid references public.profiles(id) on delete set null,
  title text not null check (char_length(title) between 1 and 80),
  subtitle text check (subtitle is null or char_length(subtitle) <= 160),
  duration_days integer not null check (duration_days between 1 and 365),
  days_json jsonb not null,
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  program_id text not null,
  day_number integer not null check (day_number >= 1),
  completion_ratio numeric(4,3) not null check (completion_ratio between 0 and 1),
  scaling_used numeric(3,2) not null check (scaling_used between 0.70 and 1.00),
  xp_earned integer not null default 0 check (xp_earned between 0 and 1000),
  max_test_result integer check (max_test_result is null or max_test_result >= 0),
  status text not null check (status in ('completed', 'partial', 'missed')),
  results_json jsonb not null default '[]'::jsonb,
  completed_at timestamptz not null default now()
);

create table if not exists public.pvp_rooms (
  id uuid primary key default gen_random_uuid(),
  code text unique not null check (char_length(code) between 4 and 12),
  name text not null check (char_length(name) between 1 and 50),
  program_id text not null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.pvp_members (
  room_id uuid not null references public.pvp_rooms(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

-- Enable Row Level Security (RLS) on all tables
alter table public.profiles enable row level security;
alter table public.programs enable row level security;
alter table public.workout_logs enable row level security;
alter table public.pvp_rooms enable row level security;
alter table public.pvp_members enable row level security;

-- Profiles: authenticated users can read profiles (for leaderboard) and only edit their own
create policy "profiles_select_authenticated" on public.profiles
  for select to authenticated using (true);
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Programs: public or own programs readable; only owner can insert/update/delete
create policy "programs_select_public_or_own" on public.programs
  for select to authenticated using (is_public = true or auth.uid() = owner_id);
create policy "programs_insert_own" on public.programs
  for insert to authenticated with check (auth.uid() = owner_id);
create policy "programs_update_own" on public.programs
  for update to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "programs_delete_own" on public.programs
  for delete to authenticated using (auth.uid() = owner_id);

-- Workout Logs: strictly private to owner
create policy "logs_select_own" on public.workout_logs
  for select to authenticated using (auth.uid() = user_id);
create policy "logs_insert_own" on public.workout_logs
  for insert to authenticated with check (auth.uid() = user_id);

-- PvP Rooms & Members
create policy "rooms_select_authenticated" on public.pvp_rooms
  for select to authenticated using (true);
create policy "rooms_insert_own" on public.pvp_rooms
  for insert to authenticated with check (auth.uid() = created_by);

create policy "members_select_authenticated" on public.pvp_members
  for select to authenticated using (true);
create policy "members_insert_self" on public.pvp_members
  for insert to authenticated with check (auth.uid() = user_id);
create policy "members_delete_self" on public.pvp_members
  for delete to authenticated using (auth.uid() = user_id);

-- Global Leaderboard View (respects caller RLS with security_invoker)
create or replace view public.global_leaderboard
with (security_invoker = true) as
select
  p.id as user_id,
  p.display_name,
  p.avatar_color,
  p.xp,
  p.streak,
  p.current_day,
  p.best_max_pushups,
  p.updated_at as last_active_at
from public.profiles p
order by p.xp desc, p.streak desc;

-- Enable Realtime for live sync & PvP leaderboard updates
alter publication supabase_realtime add table public.profiles;
alter publication supabase_realtime add table public.workout_logs;
alter publication supabase_realtime add table public.pvp_members;

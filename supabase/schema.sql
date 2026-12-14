-- Supabase Schema for Calisthenics 28 (Ready to run when API keys are configured)

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  avatar_color text not null default '#2563eb',
  xp integer not null default 0,
  streak integer not null default 0,
  scaling_factor numeric(3,2) not null default 1.00,
  active_program_id text not null default 'calisthenics-28-default',
  current_day integer not null default 1,
  best_max_pushups integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.programs (
  id text primary key,
  owner_id uuid references public.profiles(id) on delete set null,
  title text not null,
  subtitle text,
  duration_days integer not null,
  days_json jsonb not null,
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  program_id text not null,
  day_number integer not null,
  completion_ratio numeric(4,3) not null,
  scaling_used numeric(3,2) not null,
  xp_earned integer not null default 0,
  max_test_result integer,
  status text not null check (status in ('completed', 'partial', 'missed')),
  results_json jsonb not null default '[]'::jsonb,
  completed_at timestamptz not null default now()
);

create table if not exists public.pvp_rooms (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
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

-- Global Leaderboard View (base idea ready for future toggle)
create or replace view public.global_leaderboard as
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

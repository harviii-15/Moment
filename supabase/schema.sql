-- MOMENT Supabase Database Schema
-- Run in your Supabase SQL Editor to provision all tables, foreign keys, and Row Level Security.

create extension if not exists "pgcrypto";

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default 'MOMENT Member',
  initials text not null default 'MM',
  role_title text not null default 'Focused Maker',
  timezone text not null default 'UTC',
  attention_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Workspaces
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null,
  type text not null check (type in ('personal', 'team')),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 3. Workspace Members
create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  display_name text not null,
  initials text not null,
  role text not null check (role in ('Owner', 'Editor', 'Member')) default 'Member',
  accent text not null default '#E8A93A',
  created_at timestamptz not null default now()
);

-- Helper function for RLS: check workspace membership or ownership
create or replace function public.is_workspace_member(ws_id uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.workspaces w
    where w.id = ws_id and w.owner_id = auth.uid()
  ) or exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = ws_id and wm.user_id = auth.uid()
  );
$$;

-- 4. Projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null default '',
  status text not null check (status in ('active', 'planned', 'completed')) default 'active',
  color text not null default '#E8A93A',
  start_date date not null default current_date,
  due_date date not null default (current_date + 30),
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  created_at timestamptz not null default now()
);

-- 5. Tasks
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null default '',
  status text not null check (status in ('todo', 'in_progress', 'done')) default 'todo',
  priority text not null check (priority in ('low', 'important', 'high')) default 'important',
  due_date date not null default current_date,
  estimated_minutes integer not null default 45,
  assignee_initials text,
  is_daily_goal boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

-- 6. Timeline Events
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_date date not null default current_date,
  title text not null,
  category text not null check (category in ('task', 'event', 'focus', 'break')) default 'task',
  priority text not null check (priority in ('low', 'important', 'high')) default 'important',
  start_hour numeric(4,2) not null check (start_hour >= 0 and start_hour < 24),
  end_hour numeric(4,2) not null check (end_hour > start_hour and end_hour <= 24),
  icon text not null default 'pen',
  notes text,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

-- 7. Focus Sessions
create table if not exists public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete set null,
  session_date date not null default current_date,
  label text not null,
  planned_minutes integer not null default 25,
  duration_seconds integer not null default 0,
  pause_count integer not null default 0,
  interruption_count integer not null default 0,
  completed boolean not null default false,
  started_at timestamptz not null default now()
);

-- 8. Habits
create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  cadence text not null default 'Daily',
  target_days_per_week integer not null default 5,
  streak integer not null default 0,
  best_streak integer not null default 0,
  icon text not null default 'sun',
  created_at timestamptz not null default now()
);

-- 9. Habit Logs
create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  log_date date not null,
  completed boolean not null default true,
  unique (habit_id, log_date)
);

-- 10. Goals
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  category text not null default 'Focus',
  target_date date not null default (current_date + 60),
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  created_at timestamptz not null default now()
);

-- 11. Milestones
create table if not exists public.milestones (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

-- 12. Notes
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  content text not null default '',
  tag text not null default 'General',
  pinned boolean not null default false,
  updated_at timestamptz not null default now()
);

-- 13. Dashboard Layouts
create table if not exists public.dashboard_layouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  visible_widgets jsonb not null default '["deep_work","attention_quality","focus_stability","daily_priorities","upcoming_tasks","habit_overview","focus_insights"]'::jsonb,
  widget_order jsonb not null default '["deep_work","attention_quality","focus_stability","daily_priorities","upcoming_tasks","habit_overview","focus_insights"]'::jsonb,
  updated_at timestamptz not null default now(),
  unique (user_id, workspace_id)
);

-- Enable Row Level Security across all tables
alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.projects enable row level security;
alter table public.tasks enable row level security;
alter table public.events enable row level security;
alter table public.focus_sessions enable row level security;
alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;
alter table public.goals enable row level security;
alter table public.milestones enable row level security;
alter table public.notes enable row level security;
alter table public.dashboard_layouts enable row level security;

-- RLS Policies
create policy "Users view own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id);
create policy "Users insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

create policy "Workspace access for members" on public.workspaces
  for all using (public.is_workspace_member(id))
  with check (auth.uid() = owner_id);

create policy "Workspace members readable by workspace members" on public.workspace_members
  for select using (public.is_workspace_member(workspace_id));
create policy "Workspace owners manage members" on public.workspace_members
  for all using (
    exists (
      select 1 from public.workspaces w
      where w.id = workspace_id and w.owner_id = auth.uid()
    )
  );

create policy "Projects accessible to workspace members" on public.projects
  for all using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id) and auth.uid() = user_id);

create policy "Tasks accessible to workspace members" on public.tasks
  for all using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id) and auth.uid() = user_id);

create policy "Events accessible to workspace members" on public.events
  for all using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id) and auth.uid() = user_id);

create policy "Focus sessions accessible to workspace members" on public.focus_sessions
  for all using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id) and auth.uid() = user_id);

create policy "Habits accessible to workspace members" on public.habits
  for all using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id) and auth.uid() = user_id);

create policy "Habit logs accessible to owner" on public.habit_logs
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Goals accessible to workspace members" on public.goals
  for all using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id) and auth.uid() = user_id);

create policy "Milestones accessible to owner" on public.milestones
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Notes accessible to workspace members" on public.notes
  for all using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id) and auth.uid() = user_id);

create policy "Dashboard layouts accessible to owner" on public.dashboard_layouts
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Auto-create profile & personal workspace on user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  new_ws_id uuid;
  user_name text;
begin
  user_name := coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1));
  insert into public.profiles (id, email, full_name, initials)
  values (
    new.id,
    new.email,
    user_name,
    upper(left(user_name, 2))
  );

  insert into public.workspaces (name, slug, type, owner_id)
  values ('Personal Studio', 'personal-studio', 'personal', new.id)
  returning id into new_ws_id;

  insert into public.workspace_members (workspace_id, user_id, display_name, initials, role)
  values (new_ws_id, new.id, user_name, upper(left(user_name, 2)), 'Owner');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

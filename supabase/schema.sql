-- ============================================================
-- Let's See — Supabase Postgres Schema & RLS Setup
-- Run once in Supabase Dashboard -> SQL Editor
-- Tip for Hackathon Demos:
--   In Authentication -> Providers -> Email, turn OFF "Confirm email"
--   so new student accounts sign in immediately.
-- ============================================================

create table if not exists public.user_workspaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  workspace jsonb not null default '{}'::jsonb,
  active_theme text not null default 'daylight',
  updated_at timestamptz not null default now()
);

alter table public.user_workspaces enable row level security;

drop policy if exists "Users can read own workspace" on public.user_workspaces;
create policy "Users can read own workspace"
  on public.user_workspaces
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own workspace" on public.user_workspaces;
create policy "Users can insert own workspace"
  on public.user_workspaces
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own workspace" on public.user_workspaces;
create policy "Users can update own workspace"
  on public.user_workspaces
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own workspace" on public.user_workspaces;
create policy "Users can delete own workspace"
  on public.user_workspaces
  for delete
  using (auth.uid() = user_id);

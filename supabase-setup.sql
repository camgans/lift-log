-- Run this once in your Supabase project's SQL Editor.
-- It makes one table that holds each person's Lift Log data, and rules so people can only see their own.
create table if not exists public.liftlog (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.liftlog enable row level security;

drop policy if exists "Read own data" on public.liftlog;
drop policy if exists "Add own data" on public.liftlog;
drop policy if exists "Change own data" on public.liftlog;

create policy "Read own data" on public.liftlog
  for select to authenticated using (auth.uid() = user_id);
create policy "Add own data" on public.liftlog
  for insert to authenticated with check (auth.uid() = user_id);
create policy "Change own data" on public.liftlog
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

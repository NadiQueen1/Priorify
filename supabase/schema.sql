-- FOR A FRESH DATABASE ONLY. If Developer 1 has existing lists/tasks tables,
-- inspect her schema and policies first. This transaction will not overwrite tables.
begin;

create table public.lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 200),
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  list_id uuid not null,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  is_done boolean not null default false,
  due_date date,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  created_at timestamptz not null default now(),
  foreign key (list_id, user_id) references public.lists(id, user_id) on delete cascade
);

create index lists_by_user on public.lists(user_id);
create index tasks_by_user_and_list on public.tasks(user_id, list_id);

alter table public.lists enable row level security;
alter table public.tasks enable row level security;

revoke all on public.lists, public.tasks from anon, authenticated;
grant select, insert, delete on public.lists, public.tasks to authenticated;
grant update (name) on public.lists to authenticated;
grant update (title, is_done, due_date, priority) on public.tasks to authenticated;

create policy "Own lists only" on public.lists
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Own tasks only" on public.tasks
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

commit;

create extension if not exists vector with schema extensions;

create table if not exists public.entities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('idea','goal','project','person','decision','memory','document','question','opportunity','outcome')),
  label text not null check (char_length(label) between 1 and 240),
  summary text not null default '',
  salience real not null default 0.5 check (salience >= 0 and salience <= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.edges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  from_id uuid not null references public.entities(id) on delete cascade,
  to_id uuid not null references public.entities(id) on delete cascade,
  relation text not null check (relation in ('supports','blocks','part_of','about','decided_by','mentions','contradicts','leads_to')),
  strength real not null default 0.5 check (strength >= 0 and strength <= 1),
  evidence text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, from_id, to_id, relation),
  check (from_id <> to_id)
);
create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source text not null default 'intake',
  content text not null,
  embedding extensions.vector(768),
  kind text not null default 'thought',
  occurred_at timestamptz not null default now()
);
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table if not exists public.rovers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null,
  objective text not null,
  status text not null default 'proposed' check (status in ('proposed','authorized','running','blocked','done')),
  result jsonb,
  created_at timestamptz not null default now()
);
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  presence_name text not null default 'VEA',
  voice_id text,
  palette jsonb not null default '{}'::jsonb,
  motion_level text not null default 'full' check (motion_level in ('full','reduced','static')),
  preferences jsonb not null default '{}'::jsonb
);
create table if not exists public.usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default current_date,
  tokens_in integer not null default 0 check (tokens_in >= 0),
  tokens_out integer not null default 0 check (tokens_out >= 0),
  live_sessions integer not null default 0 check (live_sessions >= 0),
  primary key (user_id, day)
);
create index if not exists entities_user_salience_idx on public.entities(user_id, salience desc, updated_at desc);
create index if not exists edges_user_from_idx on public.edges(user_id, from_id);
create index if not exists edges_user_to_idx on public.edges(user_id, to_id);
create index if not exists memories_user_time_idx on public.memories(user_id, occurred_at desc);
create index if not exists events_user_time_idx on public.events(user_id, created_at desc);
create index if not exists rovers_user_status_idx on public.rovers(user_id, status, created_at desc);
create index if not exists memories_embedding_hnsw_idx on public.memories using hnsw (embedding vector_cosine_ops);
alter table public.entities enable row level security;
alter table public.edges enable row level security;
alter table public.memories enable row level security;
alter table public.events enable row level security;
alter table public.rovers enable row level security;
alter table public.profiles enable row level security;
alter table public.usage enable row level security;
grant select, insert, update, delete on public.entities, public.edges, public.memories, public.events, public.rovers, public.profiles, public.usage to authenticated;
create policy "eldraven entities owner access" on public.entities for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "eldraven edges owner access" on public.edges for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and exists (select 1 from public.entities a where a.id = from_id and a.user_id = (select auth.uid())) and exists (select 1 from public.entities b where b.id = to_id and b.user_id = (select auth.uid())));
create policy "eldraven memories owner access" on public.memories for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "eldraven events owner access" on public.events for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "eldraven rovers owner access" on public.rovers for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "eldraven profiles owner access" on public.profiles for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "eldraven usage owner access" on public.usage for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

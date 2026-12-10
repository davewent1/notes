-- Grid Goal App: initial schema (Weekend 1)
-- Six tables from the spec. RLS on every table: users only see their own rows.

-- ---------- profiles ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text,
  timezone text not null default 'America/New_York',
  plan_tier text not null default 'free' check (plan_tier in ('free', 'plan', 'coach')),
  stripe_customer_id text unique,
  created_at timestamptz not null default now()
);

-- Create a profile row automatically when a user signs up.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- goals (center square) ----------
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (length(title) between 1 and 200),
  target_metric text not null,
  target_value numeric not null,
  start_value numeric not null,
  deadline date not null,
  days_per_week smallint not null check (days_per_week between 1 and 7),
  context text,
  status text not null default 'draft'
    check (status in ('draft', 'active', 'completed', 'archived')),
  created_at timestamptz not null default now()
);
create index goals_user_id_idx on public.goals (user_id);

-- ---------- pillars (8 inner squares) ----------
create table public.pillars (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals (id) on delete cascade,
  position smallint not null check (position between 1 and 8),
  title text not null,
  color text,
  unique (goal_id, position)
);

-- ---------- actions (64 outer squares) ----------
create table public.actions (
  id uuid primary key default gen_random_uuid(),
  pillar_id uuid not null references public.pillars (id) on delete cascade,
  position smallint not null check (position between 1 and 8),
  title text not null,
  type text not null check (type in ('habit', 'milestone', 'mindset')),
  frequency text,
  scheduled_days text[] not null default '{}',
  unique (pillar_id, position)
);

-- ---------- checkins (one per goal per day) ----------
create table public.checkins (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals (id) on delete cascade,
  date date not null,
  completed_action_ids uuid[] not null default '{}',
  metric_value numeric,
  energy smallint check (energy between 1 and 5),
  note text,
  created_at timestamptz not null default now(),
  unique (goal_id, date)
);

-- ---------- weekly_reviews (Claude's weekly output) ----------
create table public.weekly_reviews (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals (id) on delete cascade,
  week_start date not null,
  summary text,
  adherence_pct numeric check (adherence_pct between 0 and 100),
  suggested_changes jsonb not null default '[]',
  accepted boolean,
  created_at timestamptz not null default now(),
  unique (goal_id, week_start)
);

-- ---------- Row-level security ----------
alter table public.profiles enable row level security;
alter table public.goals enable row level security;
alter table public.pillars enable row level security;
alter table public.actions enable row level security;
alter table public.checkins enable row level security;
alter table public.weekly_reviews enable row level security;

-- Ownership helper. security definer so policies on child tables
-- don't re-run RLS on goals for every row.
create function public.owns_goal(gid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.goals g
    where g.id = gid and g.user_id = (select auth.uid())
  );
$$;

-- profiles: read and update own row. Billing fields are locked below.
create policy "profiles: select own" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "profiles: update own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Users may only edit name and timezone. plan_tier and stripe_customer_id
-- are written by the Stripe webhook with the service role key.
revoke update on public.profiles from authenticated, anon;
grant update (name, timezone) on public.profiles to authenticated;

-- goals: full CRUD on own rows.
create policy "goals: select own" on public.goals
  for select to authenticated using (user_id = (select auth.uid()));
create policy "goals: insert own" on public.goals
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "goals: update own" on public.goals
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "goals: delete own" on public.goals
  for delete to authenticated using (user_id = (select auth.uid()));

-- pillars: via parent goal.
create policy "pillars: all own" on public.pillars
  for all to authenticated
  using (public.owns_goal(goal_id)) with check (public.owns_goal(goal_id));

-- actions: via pillar -> goal.
create policy "actions: all own" on public.actions
  for all to authenticated
  using (exists (
    select 1 from public.pillars p
    where p.id = pillar_id and public.owns_goal(p.goal_id)
  ))
  with check (exists (
    select 1 from public.pillars p
    where p.id = pillar_id and public.owns_goal(p.goal_id)
  ));

-- checkins: via parent goal.
create policy "checkins: all own" on public.checkins
  for all to authenticated
  using (public.owns_goal(goal_id)) with check (public.owns_goal(goal_id));

-- weekly_reviews: users read their own and can only flip "accepted".
-- Reviews are created by the Sunday cron job with the service role key.
create policy "weekly_reviews: select own" on public.weekly_reviews
  for select to authenticated using (public.owns_goal(goal_id));
create policy "weekly_reviews: update own" on public.weekly_reviews
  for update to authenticated
  using (public.owns_goal(goal_id)) with check (public.owns_goal(goal_id));
revoke insert, update, delete on public.weekly_reviews from authenticated, anon;
grant update (accepted) on public.weekly_reviews to authenticated;

-- anon gets nothing on app tables.
revoke all on public.profiles, public.goals, public.pillars, public.actions,
  public.checkins, public.weekly_reviews from anon;

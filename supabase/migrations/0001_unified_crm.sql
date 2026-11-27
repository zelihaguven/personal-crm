-- Unified Personal CRM & Journal schema.
-- Prepared for the user's later Supabase connection; this migration is not applied by the app.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  company_name text not null,
  position text not null,
  job_description text not null default '',
  application_date date not null,
  status text not null default 'Beklemede' check (status in ('Beklemede', 'Red', 'Kabul')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.community_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  community_name text not null,
  title text not null,
  weekly_tasks text not null default '',
  notes text not null default '',
  reminder_date date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  project_name text not null,
  subject text not null default '',
  post_description text not null default '',
  blog_title text not null default '',
  blog_subject text not null default '',
  share_date date not null,
  design_status text not null default 'Yapılmadı' check (design_status in ('Yapıldı', 'Yapılmadı')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  course_name text not null,
  instructor text not null default '',
  resource text not null default '',
  description text not null default '',
  midterm_date date,
  final_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('cohort', 'internship', 'thesis', 'personal_project', 'other')),
  title text not null,
  summary text not null default '',
  status text not null default 'planning' check (status in ('planning', 'active', 'paused', 'completed')),
  start_date date not null,
  end_date date not null,
  details jsonb not null default '{}'::jsonb,
  phases jsonb not null default '[]'::jsonb check (jsonb_typeof(phases) = 'array'),
  targets jsonb not null default '[]'::jsonb check (jsonb_typeof(targets) = 'array'),
  tasks jsonb not null default '[]'::jsonb check (jsonb_typeof(tasks) = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint plans_date_order check (end_date >= start_date),
  constraint plans_id_user_unique unique (id, user_id)
);

create table if not exists public.plan_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  kind text not null check (kind in ('cohort', 'internship', 'thesis', 'personal_project', 'other')),
  description text not null default '',
  duration_days integer not null check (duration_days > 0),
  custom boolean not null default true,
  phases jsonb not null default '[]'::jsonb check (jsonb_typeof(phases) = 'array'),
  targets jsonb not null default '[]'::jsonb check (jsonb_typeof(targets) = 'array'),
  tasks jsonb not null default '[]'::jsonb check (jsonb_typeof(tasks) = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  plan_id uuid references public.plans(id) on delete set null,
  entry_date date not null default current_date,
  title text not null default '',
  body text not null check (length(trim(body)) > 0),
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint journal_entries_plan_owner_fkey foreign key (plan_id, user_id)
    references public.plans(id, user_id) on delete set null (plan_id)
);

-- RUN-stage model only: this stores reminder policy and delivery history; no email is sent by this app yet.
create table if not exists public.session_log_reminder_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  plan_id uuid not null,
  enabled boolean not null default false,
  missing_after_hours integer not null default 24 check (missing_after_hours between 1 and 720),
  repeat_interval_hours integer not null default 24 check (repeat_interval_hours between 1 and 720),
  max_attempts integer not null default 3 check (max_attempts between 1 and 20),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint session_log_reminder_settings_plan_owner_fkey foreign key (plan_id, user_id)
    references public.plans(id, user_id) on delete cascade,
  constraint session_log_reminder_settings_plan_unique unique (plan_id, user_id)
);

create table if not exists public.session_log_reminder_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  plan_id uuid not null,
  missing_item_id uuid not null,
  missing_item_kind text not null default 'session_log' check (missing_item_kind in ('session_log', 'pair')),
  recipient_email text not null,
  attempt_number integer not null check (attempt_number > 0),
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed', 'cancelled')),
  scheduled_for timestamptz not null,
  attempted_at timestamptz,
  next_attempt_at timestamptz,
  provider_message_id text,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint session_log_reminder_attempts_plan_owner_fkey foreign key (plan_id, user_id)
    references public.plans(id, user_id) on delete cascade,
  constraint session_log_reminder_attempts_idempotency unique (user_id, missing_item_id, attempt_number)
);
comment on column public.session_log_reminder_attempts.missing_item_id is
  'References a future RUN-stage session-log or pair record; no target table exists in PLAN scope yet.';

create index if not exists applications_owner_date_idx on public.applications(user_id, application_date desc);
create index if not exists community_tasks_owner_reminder_idx on public.community_tasks(user_id, reminder_date);
create index if not exists projects_owner_share_idx on public.projects(user_id, share_date);
create index if not exists courses_owner_idx on public.courses(user_id);
create index if not exists plans_owner_window_idx on public.plans(user_id, start_date, end_date);
create index if not exists plan_templates_owner_kind_idx on public.plan_templates(user_id, kind);
create unique index if not exists plan_templates_owner_name_idx on public.plan_templates(user_id, lower(name));
create index if not exists journal_entries_owner_date_idx on public.journal_entries(user_id, entry_date desc, created_at desc);
create index if not exists journal_entries_tags_idx on public.journal_entries using gin(tags);
create index if not exists session_log_reminder_settings_owner_plan_idx on public.session_log_reminder_settings(user_id, plan_id);
create index if not exists session_log_reminder_attempts_due_idx on public.session_log_reminder_attempts(user_id, status, next_attempt_at);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'applications', 'community_tasks', 'projects', 'courses', 'plans', 'plan_templates', 'journal_entries',
    'session_log_reminder_settings', 'session_log_reminder_attempts'
  ] loop
    execute format('drop trigger if exists %I on public.%I', table_name || '_touch_updated_at', table_name);
    execute format('create trigger %I before update on public.%I for each row execute function public.touch_updated_at()', table_name || '_touch_updated_at', table_name);
    execute format('alter table public.%I enable row level security', table_name);
    execute format('drop policy if exists %I on public.%I', table_name || '_owner_all', table_name);
    execute format('create policy %I on public.%I for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id)', table_name || '_owner_all', table_name);
    execute format('grant select, insert, update, delete on public.%I to authenticated', table_name);
  end loop;
end;
$$;

create extension if not exists pgcrypto;

create table if not exists public.app_config (
  id integer primary key default 1 check (id = 1),
  keywords text[] not null default array['react','typescript','node.js','full stack'],
  excluded_keywords text[] not null default '{}',
  locations text[] not null default array['remote','france'],
  min_salary integer not null default 0,
  auto_apply_enabled boolean not null default false,
  telegram_enabled boolean not null default true,
  remote_only boolean not null default true,
  max_jobs_per_run integer not null default 40,
  allow_paid_providers boolean not null default false,
  providers jsonb not null default '{"remotive":true,"arbeitnow":true,"remoteok":true,"themuse":true,"weworkremotely":true,"adzuna":false,"jooble":false,"jsearch":false,"serpapi_google_jobs":false,"indeed_manual":true,"linkedin_manual":true,"hellowork_manual":true,"greenhouse_boards":false,"lever_boards":false}'::jsonb,
  indeed_countries text[] not null default array['fr','ae','qa','sa','de','gb','us'],
  adzuna_country text not null default 'fr',
  greenhouse_company_slugs text[] not null default '{}',
  lever_company_slugs text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  source_external_id text,
  title text not null,
  company text,
  location text,
  url text not null,
  description text,
  salary_min integer,
  salary_max integer,
  currency text,
  remote boolean not null default false,
  published_at timestamptz,
  score integer,
  matched_keywords text[],
  status text not null default 'discovered',
  proof_url text,
  proof_note text,
  raw jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (source, source_external_id),
  unique (url)
);

create table if not exists public.application_events (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.jobs(id) on delete cascade,
  event_type text not null,
  proof_url text,
  note text,
  created_at timestamptz not null default now()
);

insert into public.app_config (id) values (1)
on conflict (id) do nothing;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists touch_app_config_updated_at on public.app_config;
create trigger touch_app_config_updated_at before update on public.app_config for each row execute function public.touch_updated_at();

drop trigger if exists touch_jobs_updated_at on public.jobs;
create trigger touch_jobs_updated_at before update on public.jobs for each row execute function public.touch_updated_at();

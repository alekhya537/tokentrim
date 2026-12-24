-- TokenTrim by Meterline — Supabase schema (free tier).
-- Run once in the Supabase SQL editor after creating the project.
--
-- Security model: RLS is enabled with NO policies, so the public anon key
-- can read and write nothing. All access goes through Next.js route
-- handlers using the service-role key, which bypasses RLS and never reaches
-- the client bundle. Public report pages read `reports` server-side only;
-- `leads` (email/company) is never selected by any public route.

create table if not exists public.reports (
  id text primary key,
  created_at timestamptz not null default now(),
  -- PII-stripped workload lines only (labels removed in code before insert).
  lines jsonb not null
);

create table if not exists public.leads (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  report_id text not null references public.reports (id),
  email text not null,
  company text,
  role text,
  spend_band text,
  intent text not null default 'save-report',
  monthly_saving numeric not null,
  current_monthly_cost numeric not null
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_monthly_saving_idx on public.leads (monthly_saving desc);

alter table public.reports enable row level security;
alter table public.leads enable row level security;
-- Intentionally no policies: service-role access only.

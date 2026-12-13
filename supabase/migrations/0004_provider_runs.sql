create type public.provider_run_status as enum (
  'pending',
  'running',
  'completed',
  'failed'
);

create table public.provider_runs (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  search_query_id uuid not null references public.search_queries (id) on delete cascade,
  provider text not null,
  model text not null,
  api_config jsonb not null default '{}'::jsonb,
  grounding_enabled boolean not null default false,
  prompt_version text not null,
  status public.provider_run_status not null default 'pending',
  error_message text,
  duration_ms integer,
  usage jsonb,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  constraint provider_runs_provider_check
    check (provider in ('openai', 'gemini', 'perplexity', 'stub')),
  constraint provider_runs_report_query_provider_unique
    unique (report_id, search_query_id, provider)
);

create index provider_runs_report_id_idx on public.provider_runs (report_id);

create table public.provider_answers (
  id uuid primary key default gen_random_uuid(),
  provider_run_id uuid not null references public.provider_runs (id) on delete cascade,
  report_id uuid not null references public.reports (id) on delete cascade,
  answer_text text not null,
  raw_payload jsonb not null,
  created_at timestamptz not null default now(),
  constraint provider_answers_run_unique unique (provider_run_id)
);

create table public.citations (
  id uuid primary key default gen_random_uuid(),
  provider_answer_id uuid not null references public.provider_answers (id) on delete cascade,
  report_id uuid not null references public.reports (id) on delete cascade,
  url text,
  title text,
  excerpt text,
  raw jsonb,
  created_at timestamptz not null default now()
);

create index citations_report_id_idx on public.citations (report_id);
create index provider_answers_report_id_idx on public.provider_answers (report_id);

alter table public.provider_runs enable row level security;
alter table public.provider_answers enable row level security;
alter table public.citations enable row level security;

create policy provider_runs_select_own on public.provider_runs
  for select to authenticated
  using (
    exists (
      select 1 from public.reports r
      where r.id = provider_runs.report_id and r.user_id = auth.uid()
    )
  );

create policy provider_answers_select_own on public.provider_answers
  for select to authenticated
  using (
    exists (
      select 1 from public.reports r
      where r.id = provider_answers.report_id and r.user_id = auth.uid()
    )
  );

create policy citations_select_own on public.citations
  for select to authenticated
  using (
    exists (
      select 1 from public.reports r
      where r.id = citations.report_id and r.user_id = auth.uid()
    )
  );
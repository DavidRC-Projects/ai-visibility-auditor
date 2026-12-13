create type public.search_query_category as enum (
  'discovery',
  'recommendation',
  'service',
  'location',
  'comparison',
  'transactional'
);

create table public.competitors (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  business_name text not null,
  website_url text,
  website_host text,
  location text,
  services text[] not null default '{}',
  selection_reason text not null,
  discovery_source text not null,
  display_order integer not null default 0,
  removed_by_customer boolean not null default false,
  created_at timestamptz not null default now()
);

create index competitors_report_id_idx on public.competitors (report_id);

create table public.search_queries (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  query_text text not null,
  category public.search_query_category not null,
  is_branded boolean not null default false,
  question_set_version text not null,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint search_queries_report_text_unique unique (report_id, query_text)
);

create index search_queries_report_id_idx on public.search_queries (report_id);

alter table public.competitors enable row level security;
alter table public.search_queries enable row level security;

create policy competitors_select_own on public.competitors
  for select to authenticated
  using (
    exists (
      select 1 from public.reports r
      where r.id = competitors.report_id and r.user_id = auth.uid()
    )
  );

create policy search_queries_select_own on public.search_queries
  for select to authenticated
  using (
    exists (
      select 1 from public.reports r
      where r.id = search_queries.report_id and r.user_id = auth.uid()
    )
  );
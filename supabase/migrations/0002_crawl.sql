-- Phase 2: crawl storage and extracted business profile per report

create table public.website_pages (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  url text not null,
  normalized_url text not null,
  http_status integer,
  page_title text,
  meta_description text,
  headings jsonb not null default '[]'::jsonb,
  canonical_url text,
  json_ld jsonb,
  internal_links jsonb not null default '[]'::jsonb,
  fetch_error text,
  crawled_at timestamptz not null default now(),
  constraint website_pages_report_normalized_url_unique
    unique (report_id, normalized_url)
);

create index website_pages_report_id_idx on public.website_pages (report_id);

create table public.report_profiles (
  report_id uuid primary key references public.reports (id) on delete cascade,
  profile jsonb not null,
  confirmed_at timestamptz,
  confirmation_source text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint report_profiles_confirmation_source_check
    check (
      confirmation_source is null
      or confirmation_source in ('auto', 'customer', 'timeout')
    )
);

create trigger report_profiles_updated_at
  before update on public.report_profiles
  for each row execute function public.set_updated_at();

alter table public.website_pages enable row level security;
alter table public.report_profiles enable row level security;

create policy website_pages_select_own on public.website_pages
  for select to authenticated
  using (
    exists (
      select 1
      from public.reports r
      where r.id = website_pages.report_id
        and r.user_id = auth.uid()
    )
  );

create policy report_profiles_select_own on public.report_profiles
  for select to authenticated
  using (
    exists (
      select 1
      from public.reports r
      where r.id = report_profiles.report_id
        and r.user_id = auth.uid()
    )
  );
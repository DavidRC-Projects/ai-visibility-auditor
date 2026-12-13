-- Phase 5–6: scored results (PDF generated on demand, no storage required)

create table public.report_results (
  report_id uuid primary key references public.reports (id) on delete cascade,
  visibility_score smallint not null check (visibility_score between 0 and 100),
  mention_count integer not null,
  answer_count integer not null,
  provider_breakdown jsonb not null default '{}'::jsonb,
  highlights jsonb not null default '[]'::jsonb,
  recommendations jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.report_results enable row level security;

create policy report_results_select_own on public.report_results
  for select to authenticated
  using (
    exists (
      select 1 from public.reports r
      where r.id = report_results.report_id and r.user_id = auth.uid()
    )
  );
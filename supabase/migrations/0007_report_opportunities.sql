-- Opportunity finder + fix plan payloads on scored results

alter table public.report_results
  add column if not exists opportunities jsonb not null default '[]'::jsonb,
  add column if not exists fix_recommendations jsonb not null default '[]'::jsonb;

alter table public.reports
  add column if not exists retest_of_report_id uuid references public.reports (id) on delete set null;

create index if not exists reports_retest_of_report_id_idx
  on public.reports (retest_of_report_id)
  where retest_of_report_id is not null;
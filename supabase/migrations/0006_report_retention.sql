-- Account-backed reports: explicit expiry for 30-day retention cleanup.

alter table public.reports
  add column if not exists expires_at timestamptz not null default (now() + interval '30 days');

update public.reports
set expires_at = created_at + interval '30 days'
where expires_at < created_at;

create index if not exists reports_expires_at_idx on public.reports (expires_at);
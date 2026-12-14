-- Free scan funnel (no auth; token-based results via service role)
-- Idempotent: safe to re-run if a previous attempt stopped partway.

do $enum$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public'
      and t.typname = 'free_scan_status'
  ) then
    create type public.free_scan_status as enum (
      'pending',
      'running',
      'completed',
      'failed'
    );
  end if;
end
$enum$;

create table if not exists public.free_scans (
  id uuid primary key default gen_random_uuid(),
  customer_email text not null,
  business_name text not null,
  website_url text not null,
  website_host text not null,
  industry text not null,
  location text not null,
  service_focus text,
  status public.free_scan_status not null default 'pending',
  access_token_hash text not null,
  results jsonb,
  error_message text,
  ip_hash text,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint free_scans_access_token_hash_unique unique (access_token_hash)
);

create index if not exists free_scans_customer_email_created_idx
  on public.free_scans (customer_email, created_at desc);

create index if not exists free_scans_ip_hash_created_idx
  on public.free_scans (ip_hash, created_at desc)
  where ip_hash is not null;

create index if not exists free_scans_status_idx on public.free_scans (status);

create table if not exists public.free_scan_status_tokens (
  free_scan_id uuid primary key references public.free_scans (id) on delete cascade,
  token text not null,
  constraint free_scan_status_tokens_token_unique unique (token)
);

alter table public.reports
  add column if not exists free_scan_id uuid references public.free_scans (id) on delete set null;

create index if not exists reports_free_scan_id_idx on public.reports (free_scan_id)
  where free_scan_id is not null;

alter table public.free_scans enable row level security;

-- No anon/authenticated policies: access via service role + plaintext token route only.

drop trigger if exists free_scans_updated_at on public.free_scans;
create trigger free_scans_updated_at
  before update on public.free_scans
  for each row execute function public.set_updated_at();
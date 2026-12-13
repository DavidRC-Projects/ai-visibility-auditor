-- Phase 1 intake: businesses, reports, payments, stripe idempotency

create extension if not exists "pgcrypto";

-- Report lifecycle statuses (full map; phase 1 uses payment edges only)
create type public.report_status as enum (
  'pending_payment',
  'paid',
  'queued',
  'crawling',
  'discovering_competitors',
  'researching',
  'analysing',
  'generating_pdf',
  'completed',
  'retrying',
  'failed',
  'cancelled',
  'refunded'
);

create type public.report_coverage as enum ('full', 'partial');

create type public.payment_status as enum (
  'pending',
  'paid',
  'refunded',
  'expired'
);

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  website_url text not null,
  website_host text not null,
  industry text not null,
  location text not null,
  service_focus text,
  customer_email text not null,
  user_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index businesses_website_host_email_idx
  on public.businesses (website_host, customer_email);

create index businesses_user_id_idx on public.businesses (user_id);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  customer_email text not null,
  user_id uuid references auth.users (id) on delete set null,
  status public.report_status not null default 'pending_payment',
  coverage public.report_coverage,
  access_token_hash text not null,
  stripe_checkout_session_id text,
  retry_resume_status public.report_status,
  status_email_error text,
  paid_at timestamptz,
  queued_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reports_access_token_hash_unique unique (access_token_hash)
);

create unique index reports_stripe_checkout_session_id_idx
  on public.reports (stripe_checkout_session_id)
  where stripe_checkout_session_id is not null;

create index reports_status_idx on public.reports (status);
create index reports_user_id_idx on public.reports (user_id);

-- Plaintext status token (service role only). reports.access_token_hash is used for lookup.
create table public.report_status_tokens (
  report_id uuid primary key references public.reports (id) on delete cascade,
  token text not null,
  constraint report_status_tokens_token_unique unique (token)
);

alter table public.report_status_tokens enable row level security;

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  amount_pence integer not null,
  currency text not null default 'gbp',
  stripe_checkout_session_id text not null,
  stripe_payment_intent_id text,
  status public.payment_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint payments_amount_pence_positive check (amount_pence > 0)
);

create unique index payments_stripe_checkout_session_id_idx
  on public.payments (stripe_checkout_session_id);

create unique index payments_stripe_payment_intent_id_idx
  on public.payments (stripe_payment_intent_id)
  where stripe_payment_intent_id is not null;

create table public.stripe_events (
  id text primary key,
  type text not null,
  processed_at timestamptz not null default now()
);

-- updated_at triggers
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger businesses_updated_at
  before update on public.businesses
  for each row execute function public.set_updated_at();

create trigger reports_updated_at
  before update on public.reports
  for each row execute function public.set_updated_at();

create trigger payments_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

-- RLS: customers may read own rows when user_id is set (phase 7)
alter table public.businesses enable row level security;
alter table public.reports enable row level security;
alter table public.payments enable row level security;

create policy businesses_select_own on public.businesses
  for select to authenticated
  using (user_id = auth.uid());

create policy reports_select_own on public.reports
  for select to authenticated
  using (user_id = auth.uid());

create policy payments_select_own on public.payments
  for select to authenticated
  using (user_id = auth.uid());

-- No anon policies: guest access uses service role + status token only
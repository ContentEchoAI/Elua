-- Whop Pro entitlements for Elua.
-- Run this in the Supabase SQL editor before enabling the Whop webhook.
-- The app uses the service role key, so anon/authenticated get no table access.

create table if not exists public.whop_webhook_events (
  webhook_id text primary key,
  event_type text not null,
  processed_at timestamptz not null default now()
);

create table if not exists public.whop_pro_entitlements (
  membership_id text primary key,
  email text,
  plan_id text,
  product_id text,
  whop_user_id text,
  member_id text,
  manage_url text,
  status text not null default 'pending',
  clerk_user_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint whop_pro_entitlements_status_check
    check (status in ('pending', 'active', 'revoked')),
  constraint whop_pro_entitlements_email_lowercase
    check (email is null or email = lower(email))
);

create index if not exists whop_pro_entitlements_email_claim_idx
  on public.whop_pro_entitlements (email)
  where status in ('pending', 'active');

create index if not exists whop_pro_entitlements_clerk_user_id_idx
  on public.whop_pro_entitlements (clerk_user_id)
  where clerk_user_id is not null;

alter table public.whop_webhook_events enable row level security;
alter table public.whop_pro_entitlements enable row level security;

revoke all on table public.whop_webhook_events from anon, authenticated, public;
revoke all on table public.whop_pro_entitlements from anon, authenticated, public;

grant usage on schema public to service_role;

grant select, insert, update, delete
on table public.whop_webhook_events
to service_role;

grant select, insert, update, delete
on table public.whop_pro_entitlements
to service_role;

-- First-touch / last-touch attribution, email opt-out, and the free-user
-- onboarding drip. Run this in the Supabase SQL editor if migrations are
-- applied by hand. Safe to re-run.

create table if not exists public.visitor_attribution (
  visitor_id text primary key,
  first_utm_source text,
  first_utm_medium text,
  first_utm_campaign text,
  first_utm_content text,
  first_utm_term text,
  first_referrer text,
  first_landing_path text,
  first_seen_at timestamptz not null default now(),
  last_utm_source text,
  last_utm_medium text,
  last_utm_campaign text,
  last_utm_content text,
  last_utm_term text,
  last_referrer text,
  last_landing_path text,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_attribution (
  clerk_user_id text primary key,
  email text,
  visitor_id text,
  first_utm_source text,
  first_utm_medium text,
  first_utm_campaign text,
  first_utm_content text,
  first_utm_term text,
  first_referrer text,
  first_landing_path text,
  first_seen_at timestamptz not null default now(),
  last_utm_source text,
  last_utm_medium text,
  last_utm_campaign text,
  last_utm_content text,
  last_utm_term text,
  last_referrer text,
  last_landing_path text,
  last_seen_at timestamptz not null default now(),
  signed_up_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.email_preferences (
  email text primary key,
  clerk_user_id text,
  unsubscribe_token text not null,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint email_preferences_email_lowercase
    check (email = lower(email))
);

create table if not exists public.onboarding_drip (
  clerk_user_id text primary key,
  email text not null,
  status text not null default 'active',
  enrolled_at timestamptz not null default now(),
  day0_sent_at timestamptz,
  day2_sent_at timestamptz,
  day5_sent_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint onboarding_drip_status_check
    check (status in ('active', 'completed', 'skipped_paid', 'unsubscribed')),
  constraint onboarding_drip_email_lowercase
    check (email = lower(email))
);

create index if not exists user_attribution_email_idx
  on public.user_attribution (email)
  where email is not null;

create index if not exists user_attribution_visitor_id_idx
  on public.user_attribution (visitor_id)
  where visitor_id is not null;

create unique index if not exists email_preferences_unsubscribe_token_idx
  on public.email_preferences (unsubscribe_token);

create index if not exists email_preferences_clerk_user_id_idx
  on public.email_preferences (clerk_user_id)
  where clerk_user_id is not null;

create index if not exists onboarding_drip_active_enrolled_idx
  on public.onboarding_drip (enrolled_at)
  where status = 'active';

create index if not exists onboarding_drip_email_idx
  on public.onboarding_drip (email);

alter table public.visitor_attribution enable row level security;
alter table public.user_attribution enable row level security;
alter table public.email_preferences enable row level security;
alter table public.onboarding_drip enable row level security;

revoke all on table public.visitor_attribution from anon, authenticated, public;
revoke all on table public.user_attribution from anon, authenticated, public;
revoke all on table public.email_preferences from anon, authenticated, public;
revoke all on table public.onboarding_drip from anon, authenticated, public;

grant usage on schema public to service_role;

grant select, insert, update, delete
on table public.visitor_attribution
to service_role;

grant select, insert, update, delete
on table public.user_attribution
to service_role;

grant select, insert, update, delete
on table public.email_preferences
to service_role;

grant select, insert, update, delete
on table public.onboarding_drip
to service_role;

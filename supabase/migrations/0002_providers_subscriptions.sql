-- ============================================================================
-- MERIDIA Global Travel Marketplace
-- Migration 0002: Providers, Team Management, Verification & Subscriptions
-- ============================================================================

create table if not exists public.providers (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references public.profiles(id) on delete restrict,
  slug text not null unique,
  legal_name text not null,
  display_name_en text not null,
  display_name_ar text not null,
  provider_type text not null check (
    provider_type in ('hotel', 'car_rental', 'tour_operator', 'travel_agency', 'flight_api')
  ),
  verification_status text not null default 'draft' check (
    verification_status in ('draft', 'pending_review', 'approved', 'rejected', 'suspended')
  ),
  confirmation_strategy text not null default 'request_provider_approval' check (
    confirmation_strategy in ('instant', 'request_provider_approval')
  ),
  business_email text not null,
  business_phone text,
  website_url text,
  tax_registration_number text,
  country_code char(2) not null,
  city text,
  default_currency text not null default 'USD' check (
    default_currency in ('USD', 'EUR', 'GBP', 'AED', 'SAR', 'EGP')
  ),
  agreement_accepted_at timestamptz,
  is_active boolean not null default false,
  is_demo_data boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_providers_owner on public.providers(owner_user_id);
create index if not exists idx_providers_type_status on public.providers(provider_type, verification_status);

create trigger trg_providers_updated_at
before update on public.providers
for each row execute function public.set_updated_at();

-- Provider Team Members (data isolation per provider)
create table if not exists public.provider_users (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  team_role text not null default 'staff' check (
    team_role in ('owner', 'manager', 'operations', 'finance', 'staff')
  ),
  is_active boolean not null default true,
  invited_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  unique (provider_id, user_id)
);

create index if not exists idx_provider_users_user on public.provider_users(user_id);
create index if not exists idx_provider_users_provider on public.provider_users(provider_id);

-- Provider Verification Documents
create table if not exists public.provider_documents (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers(id) on delete cascade,
  document_type text not null check (
    document_type in ('commercial_registration', 'tax_card', 'tourism_license', 'identity_doc', 'bank_letter', 'other')
  ),
  storage_path text not null,
  file_name text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  review_notes text,
  uploaded_by uuid references public.profiles(id) on delete set null,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_provider_documents_provider on public.provider_documents(provider_id);

-- Provider Verification Workflow History
create table if not exists public.provider_verifications (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers(id) on delete cascade,
  from_status text not null,
  to_status text not null check (
    to_status in ('draft', 'pending_review', 'approved', 'rejected', 'suspended')
  ),
  reason text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_provider_verifications_provider on public.provider_verifications(provider_id);

-- Optional Provider Subscription Plans (Independent from Booking Commissions)
create table if not exists public.provider_subscription_plans (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name_en text not null,
  name_ar text not null,
  monthly_price_usd numeric(12, 4) not null default 0 check (monthly_price_usd >= 0),
  annual_price_usd numeric(12, 4) not null default 0 check (annual_price_usd >= 0),
  max_listings integer check (max_listings is null or max_listings > 0),
  featured_search_boost boolean not null default false,
  advanced_analytics boolean not null default false,
  team_management boolean not null default false,
  marketing_tools boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now())
);

-- Provider Active Subscriptions
create table if not exists public.provider_subscriptions (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers(id) on delete cascade,
  plan_id uuid not null references public.provider_subscription_plans(id) on delete restrict,
  billing_cycle text not null default 'monthly' check (billing_cycle in ('monthly', 'annual')),
  status text not null default 'active' check (
    status in ('trialing', 'active', 'past_due', 'cancelled', 'expired')
  ),
  current_period_start timestamptz not null default timezone('utc', now()),
  current_period_end timestamptz not null,
  external_subscription_id text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_provider_subscriptions_provider on public.provider_subscriptions(provider_id);

create trigger trg_provider_subscriptions_updated_at
before update on public.provider_subscriptions
for each row execute function public.set_updated_at();

-- Helper function: checks if current authenticated user belongs to a provider
create or replace function public.is_provider_member(target_provider_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.provider_users pu
    where pu.provider_id = target_provider_id
      and pu.user_id = auth.uid()
      and pu.is_active = true
  );
$$;

-- Seed default optional subscription plans
insert into public.provider_subscription_plans (
  code, name_en, name_ar, monthly_price_usd, annual_price_usd,
  max_listings, featured_search_boost, advanced_analytics, team_management, marketing_tools
) values
  ('starter', 'Starter', 'الباقة الأساسية', 0, 0, 5, false, false, false, false),
  ('pro', 'Growth Pro', 'باقة النمو الاحترافية', 79, 790, 50, true, true, true, false),
  ('enterprise', 'Editorial Enterprise', 'باقة المؤسسات', 249, 2490, null, true, true, true, true)
on conflict (code) do nothing;
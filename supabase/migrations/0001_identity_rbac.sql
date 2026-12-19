-- ============================================================================
-- MERIDIA Global Travel Marketplace
-- Migration 0001: Identity, Profiles, Roles & Permissions (RBAC)
-- ============================================================================

create extension if not exists "pgcrypto";

-- Reusable updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- User Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  phone text,
  avatar_url text,
  preferred_locale text not null default 'ar' check (preferred_locale in ('ar', 'en')),
  preferred_currency text not null default 'USD' check (preferred_currency in ('USD', 'EUR', 'GBP', 'AED', 'SAR', 'EGP')),
  country_code char(2),
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Roles
create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  is_system boolean not null default true,
  created_at timestamptz not null default timezone('utc', now())
);

-- Permissions
create table if not exists public.permissions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  module text not null,
  description text,
  created_at timestamptz not null default timezone('utc', now())
);

-- Role <-> Permission mapping
create table if not exists public.role_permissions (
  role_id uuid not null references public.roles(id) on delete cascade,
  permission_id uuid not null references public.permissions(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (role_id, permission_id)
);

-- User <-> Role mapping
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role_id uuid not null references public.roles(id) on delete cascade,
  assigned_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, role_id)
);

create index if not exists idx_user_roles_user_id on public.user_roles(user_id);
create index if not exists idx_user_roles_role_id on public.user_roles(role_id);

-- Customer Addresses
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default 'Home',
  line_1 text not null,
  line_2 text,
  city text not null,
  state_region text,
  postal_code text,
  country_code char(2) not null,
  is_default boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_addresses_user_id on public.addresses(user_id);

create trigger trg_addresses_updated_at
before update on public.addresses
for each row execute function public.set_updated_at();

-- Helper function: check whether current authenticated user has a role
create or replace function public.has_role(target_role text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.user_id = auth.uid()
      and r.name = target_role
  );
$$;

-- Helper function: check whether current authenticated user is an admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.user_id = auth.uid()
      and r.name in ('super_admin', 'finance_admin', 'support_agent')
  );
$$;

-- Seed system roles
insert into public.roles (name, description, is_system) values
  ('traveler', 'Standard customer / traveler account', true),
  ('provider_owner', 'Primary owner of a marketplace provider organization', true),
  ('provider_staff', 'Team member working inside a provider organization', true),
  ('support_agent', 'Platform customer support agent', true),
  ('finance_admin', 'Platform finance and payouts administrator', true),
  ('super_admin', 'Full platform administrator', true)
on conflict (name) do nothing;

-- Automatically create profile & assign traveler role on auth.users signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  traveler_role_id uuid;
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;

  select id into traveler_role_id
  from public.roles
  where name = 'traveler'
  limit 1;

  if traveler_role_id is not null then
    insert into public.user_roles (user_id, role_id)
    values (new.id, traveler_role_id)
    on conflict (user_id, role_id) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
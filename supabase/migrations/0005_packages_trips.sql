-- ============================================================================
-- MERIDIA Global Travel Marketplace
-- Migration 0005: Curated Travel Packages & Customer Trip Builder (My Trips)
-- ============================================================================

create table if not exists public.travel_packages (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid references public.destinations(id) on delete set null,
  slug text not null unique,
  title_en text not null,
  title_ar text not null,
  description_en text,
  description_ar text,
  duration_days integer not null check (duration_days > 0),
  starting_price numeric(12, 4) not null check (starting_price >= 0),
  currency_code text not null default 'USD' check (
    currency_code in ('USD', 'EUR', 'GBP', 'AED', 'SAR', 'EGP')
  ),
  cover_image_url text,
  is_published boolean not null default false,
  is_demo_data boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_travel_packages_updated_at
before update on public.travel_packages
for each row execute function public.set_updated_at();

create table if not exists public.package_items (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references public.travel_packages(id) on delete cascade,
  service_category text not null check (
    service_category in ('hotel', 'flight', 'car', 'tour', 'transfer')
  ),
  day_number integer not null check (day_number > 0),
  provider_id uuid references public.providers(id) on delete set null,
  reference_service_id uuid,
  title_en text not null,
  title_ar text not null,
  notes text,
  sort_order integer not null default 0
);

-- Customer Trips (Trip Builder + My Trips Timeline Container)
create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  destination_id uuid references public.destinations(id) on delete set null,
  title text not null,
  start_date date,
  end_date date,
  status text not null default 'planning' check (
    status in ('planning', 'partially_booked', 'booked', 'in_progress', 'completed', 'cancelled')
  ),
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  check (end_date is null or start_date is null or end_date >= start_date)
);

create index if not exists idx_trips_user on public.trips(user_id);

create trigger trg_trips_updated_at
before update on public.trips
for each row execute function public.set_updated_at();

-- Items added inside a Trip (not confirmed bookings until linked via booking_id)
create table if not exists public.trip_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  service_category text not null check (
    service_category in ('hotel', 'flight', 'car', 'tour', 'transfer', 'package')
  ),
  provider_id uuid references public.providers(id) on delete set null,
  reference_service_id uuid,
  title text not null,
  scheduled_start timestamptz,
  scheduled_end timestamptz,
  estimated_amount numeric(12, 4) not null default 0 check (estimated_amount >= 0),
  currency_code text not null default 'USD' check (
    currency_code in ('USD', 'EUR', 'GBP', 'AED', 'SAR', 'EGP')
  ),
  is_booked boolean not null default false,
  is_demo_data boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_trip_items_trip on public.trip_items(trip_id);
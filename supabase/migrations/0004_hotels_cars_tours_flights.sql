-- ============================================================================
-- MERIDIA Global Travel Marketplace
-- Migration 0004: Hotels, Car Rentals, Tours & Experiences, Flights Layer
-- ============================================================================

-- -------------------------
-- 1. HOTELS & ACCOMMODATION
-- -------------------------
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers(id) on delete restrict,
  destination_id uuid references public.destinations(id) on delete set null,
  slug text not null unique,
  name_en text not null,
  name_ar text not null,
  description_en text,
  description_ar text,
  category text not null check (
    category in ('hotel', 'luxury_resort', 'boutique_hotel', 'apartment', 'villa', 'chalet', 'suite', 'beach_resort')
  ),
  star_rating numeric(2, 1) check (star_rating >= 1 and star_rating <= 5),
  address text not null,
  city text not null,
  country_code char(2) not null references public.countries(code) on delete restrict,
  latitude numeric(9, 6),
  longitude numeric(9, 6),
  check_in_time text not null default '15:00',
  check_out_time text not null default '12:00',
  cancellation_policy_en text,
  cancellation_policy_ar text,
  amenities jsonb not null default '[]'::jsonb,
  currency_code text not null default 'USD' check (
    currency_code in ('USD', 'EUR', 'GBP', 'AED', 'SAR', 'EGP')
  ),
  is_published boolean not null default false,
  is_demo_data boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_properties_provider on public.properties(provider_id);
create index if not exists idx_properties_destination on public.properties(destination_id) where is_published = true;

create trigger trg_properties_updated_at
before update on public.properties
for each row execute function public.set_updated_at();

create table if not exists public.property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  image_url text not null,
  caption_en text,
  caption_ar text,
  sort_order integer not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  name_en text not null,
  name_ar text not null,
  description_en text,
  description_ar text,
  bed_type text not null,
  max_adults integer not null default 2 check (max_adults > 0),
  max_children integer not null default 0 check (max_children >= 0),
  size_sqm integer check (size_sqm is null or size_sqm > 0),
  breakfast_included boolean not null default false,
  base_nightly_rate numeric(12, 4) not null check (base_nightly_rate >= 0),
  currency_code text not null default 'USD' check (
    currency_code in ('USD', 'EUR', 'GBP', 'AED', 'SAR', 'EGP')
  ),
  total_inventory integer not null default 1 check (total_inventory >= 0),
  amenities jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_rooms_property on public.rooms(property_id);

create trigger trg_rooms_updated_at
before update on public.rooms
for each row execute function public.set_updated_at();

-- Date-level pricing & inventory (prevents double booking via CHECK >= 0)
create table if not exists public.room_availability (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  available_date date not null,
  available_count integer not null check (available_count >= 0),
  held_count integer not null default 0 check (held_count >= 0),
  nightly_price numeric(12, 4) not null check (nightly_price >= 0),
  is_blocked boolean not null default false,
  updated_at timestamptz not null default timezone('utc', now()),
  unique (room_id, available_date)
);

create index if not exists idx_room_availability_lookup on public.room_availability(room_id, available_date);

-- -------------------------
-- 2. CAR RENTALS
-- -------------------------
create table if not exists public.rental_locations (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers(id) on delete cascade,
  country_code char(2) not null references public.countries(code) on delete restrict,
  city text not null,
  name_en text not null,
  name_ar text not null,
  address text not null,
  latitude numeric(9, 6),
  longitude numeric(9, 6),
  is_airport boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers(id) on delete restrict,
  pickup_location_id uuid references public.rental_locations(id) on delete set null,
  slug text not null unique,
  brand text not null,
  model text not null,
  manufacturing_year integer not null check (manufacturing_year >= 2000),
  category text not null check (
    category in ('economy', 'sedan', 'suv', 'luxury', 'sports', 'electric', 'premium_suv', 'chauffeur')
  ),
  transmission text not null check (transmission in ('automatic', 'manual')),
  fuel_type text not null check (fuel_type in ('petrol', 'diesel', 'hybrid', 'electric')),
  passenger_capacity integer not null check (passenger_capacity > 0),
  luggage_capacity integer not null default 2 check (luggage_capacity >= 0),
  daily_rate numeric(12, 4) not null check (daily_rate >= 0),
  deposit_amount numeric(12, 4) not null default 0 check (deposit_amount >= 0),
  currency_code text not null default 'USD' check (
    currency_code in ('USD', 'EUR', 'GBP', 'AED', 'SAR', 'EGP')
  ),
  mileage_policy_en text,
  mileage_policy_ar text,
  cancellation_policy_en text,
  cancellation_policy_ar text,
  total_fleet_count integer not null default 1 check (total_fleet_count >= 0),
  is_published boolean not null default false,
  is_demo_data boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_vehicles_provider on public.vehicles(provider_id);

create trigger trg_vehicles_updated_at
before update on public.vehicles
for each row execute function public.set_updated_at();

create table if not exists public.vehicle_images (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  image_url text not null,
  sort_order integer not null default 0,
  is_cover boolean not null default false
);

create table if not exists public.vehicle_availability (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  available_date date not null,
  available_count integer not null check (available_count >= 0),
  daily_price numeric(12, 4) not null check (daily_price >= 0),
  is_blocked boolean not null default false,
  unique (vehicle_id, available_date)
);

-- -------------------------
-- 3. TOURS & EXPERIENCES
-- -------------------------
create table if not exists public.tours (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers(id) on delete restrict,
  destination_id uuid references public.destinations(id) on delete set null,
  slug text not null unique,
  title_en text not null,
  title_ar text not null,
  description_en text,
  description_ar text,
  category text not null check (
    category in ('city_tour', 'private_tour', 'desert_safari', 'boat_trip', 'yacht', 'adventure', 'cultural', 'family', 'historical', 'food', 'premium')
  ),
  duration_minutes integer not null check (duration_minutes > 0),
  meeting_point text,
  max_participants integer not null check (max_participants > 0),
  price_per_person numeric(12, 4) not null check (price_per_person >= 0),
  currency_code text not null default 'USD' check (
    currency_code in ('USD', 'EUR', 'GBP', 'AED', 'SAR', 'EGP')
  ),
  included_services jsonb not null default '[]'::jsonb,
  excluded_services jsonb not null default '[]'::jsonb,
  cancellation_policy_en text,
  cancellation_policy_ar text,
  is_published boolean not null default false,
  is_demo_data boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_tours_provider on public.tours(provider_id);
create index if not exists idx_tours_destination on public.tours(destination_id) where is_published = true;

create trigger trg_tours_updated_at
before update on public.tours
for each row execute function public.set_updated_at();

create table if not exists public.tour_images (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tours(id) on delete cascade,
  image_url text not null,
  sort_order integer not null default 0,
  is_cover boolean not null default false
);

create table if not exists public.tour_schedules (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tours(id) on delete cascade,
  departure_at timestamptz not null,
  capacity integer not null check (capacity > 0),
  available_seats integer not null check (available_seats >= 0),
  price_override numeric(12, 4) check (price_override is null or price_override >= 0),
  is_cancelled boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  unique (tour_id, departure_at)
);

-- -------------------------
-- 4. FLIGHTS INTEGRATION LAYER
-- -------------------------
create table if not exists public.flight_searches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  trip_type text not null check (trip_type in ('one_way', 'round_trip', 'multi_city')),
  origin_iata char(3) not null,
  destination_iata char(3) not null,
  departure_date date not null,
  return_date date,
  passengers_count integer not null default 1 check (passengers_count > 0),
  cabin_class text not null default 'economy' check (
    cabin_class in ('economy', 'premium_economy', 'business', 'first')
  ),
  supplier_code text not null default 'demo',
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.flight_offers (
  id uuid primary key default gen_random_uuid(),
  search_id uuid references public.flight_searches(id) on delete cascade,
  supplier_code text not null,
  external_offer_id text not null,
  airline_code text not null,
  airline_name text not null,
  stops_count integer not null default 0 check (stops_count >= 0),
  duration_minutes integer not null check (duration_minutes > 0),
  total_price numeric(12, 4) not null check (total_price >= 0),
  currency_code text not null default 'USD' check (
    currency_code in ('USD', 'EUR', 'GBP', 'AED', 'SAR', 'EGP')
  ),
  baggage_allowance jsonb not null default '{}'::jsonb,
  expires_at timestamptz,
  is_demo_data boolean not null default false,
  raw_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.flight_segments (
  id uuid primary key default gen_random_uuid(),
  offer_id uuid not null references public.flight_offers(id) on delete cascade,
  segment_order integer not null,
  origin_iata char(3) not null,
  destination_iata char(3) not null,
  flight_number text not null,
  carrier_code text not null,
  departure_at timestamptz not null,
  arrival_at timestamptz not null,
  cabin_class text not null
);
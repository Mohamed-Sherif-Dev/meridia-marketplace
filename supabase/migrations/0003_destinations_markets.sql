-- ============================================================================
-- MERIDIA Global Travel Marketplace
-- Migration 0003: Countries, Cities, Destinations, Localization & Exchange Rates
-- ============================================================================

create table if not exists public.countries (
  code char(2) primary key,
  name_en text not null,
  name_ar text not null,
  default_currency text not null default 'USD' check (
    default_currency in ('USD', 'EUR', 'GBP', 'AED', 'SAR', 'EGP')
  ),
  phone_dial_code text,
  default_timezone text not null default 'UTC',
  split_payments_supported boolean not null default false,
  tax_rate_percent numeric(6, 3) not null default 0 check (tax_rate_percent >= 0 and tax_rate_percent <= 100),
  is_launch_market boolean not null default false,
  is_active boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_countries_updated_at
before update on public.countries
for each row execute function public.set_updated_at();

create table if not exists public.cities (
  id uuid primary key default gen_random_uuid(),
  country_code char(2) not null references public.countries(code) on delete restrict,
  slug text not null unique,
  name_en text not null,
  name_ar text not null,
  latitude numeric(9, 6),
  longitude numeric(9, 6),
  timezone text not null default 'UTC',
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_cities_country on public.cities(country_code);

create table if not exists public.destinations (
  id uuid primary key default gen_random_uuid(),
  city_id uuid references public.cities(id) on delete set null,
  country_code char(2) not null references public.countries(code) on delete restrict,
  slug text not null unique,
  hero_image_url text,
  latitude numeric(9, 6),
  longitude numeric(9, 6),
  is_featured boolean not null default false,
  featured_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_destinations_featured on public.destinations(is_featured, featured_order) where is_active = true;

create trigger trg_destinations_updated_at
before update on public.destinations
for each row execute function public.set_updated_at();

create table if not exists public.destination_translations (
  destination_id uuid not null references public.destinations(id) on delete cascade,
  locale text not null check (locale in ('ar', 'en')),
  name text not null,
  tagline text,
  description text,
  seo_title text,
  seo_description text,
  primary key (destination_id, locale)
);

-- Exchange Rates (Base currency: USD)
create table if not exists public.exchange_rates (
  currency_code text primary key check (
    currency_code in ('USD', 'EUR', 'GBP', 'AED', 'SAR', 'EGP')
  ),
  rate_from_usd numeric(14, 6) not null check (rate_from_usd > 0),
  source text not null default 'manual_reference',
  updated_at timestamptz not null default timezone('utc', now())
);

-- Seed Launch Markets
insert into public.countries (
  code, name_en, name_ar, default_currency, phone_dial_code, default_timezone,
  split_payments_supported, tax_rate_percent, is_launch_market, is_active
) values
  ('AE', 'United Arab Emirates', 'الإمارات العربية المتحدة', 'AED', '+971', 'Asia/Dubai', true, 5.000, true, true),
  ('SA', 'Saudi Arabia', 'المملكة العربية السعودية', 'SAR', '+966', 'Asia/Riyadh', false, 15.000, true, true),
  ('EG', 'Egypt', 'مصر', 'EGP', '+20', 'Africa/Cairo', false, 14.000, true, true),
  ('IT', 'Italy', 'إيطاليا', 'EUR', '+39', 'Europe/Rome', true, 10.000, true, true),
  ('CH', 'Switzerland', 'سويسرا', 'EUR', '+41', 'Europe/Zurich', true, 3.800, true, true)
on conflict (code) do nothing;

-- Seed Reference Exchange Rates
insert into public.exchange_rates (currency_code, rate_from_usd, source) values
  ('USD', 1.000000, 'base_currency'),
  ('EUR', 0.920000, 'manual_reference'),
  ('GBP', 0.790000, 'manual_reference'),
  ('AED', 3.672500, 'manual_reference'),
  ('SAR', 3.750000, 'manual_reference'),
  ('EGP', 49.500000, 'manual_reference')
on conflict (currency_code) do nothing;
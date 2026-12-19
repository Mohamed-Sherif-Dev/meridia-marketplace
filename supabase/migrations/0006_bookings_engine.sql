-- ============================================================================
-- MERIDIA Global Travel Marketplace
-- Migration 0006: Unified Booking Engine, Items, Holds, Events & Documents
-- ============================================================================

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_reference text not null unique,
  user_id uuid not null references public.profiles(id) on delete restrict,
  trip_id uuid references public.trips(id) on delete set null,
  status text not null default 'draft' check (
    status in (
      'draft',
      'pending_availability',
      'pending_provider_confirmation',
      'awaiting_payment',
      'payment_processing',
      'confirmed',
      'rejected',
      'cancellation_requested',
      'cancelled',
      'refund_pending',
      'partially_refunded',
      'refunded',
      'expired',
      'failed'
    )
  ),
  payment_status text not null default 'unpaid' check (
    payment_status in (
      'unpaid',
      'requires_action',
      'processing',
      'succeeded',
      'failed',
      'partially_refunded',
      'refunded'
    )
  ),
  currency_code text not null default 'USD' check (
    currency_code in ('USD', 'EUR', 'GBP', 'AED', 'SAR', 'EGP')
  ),
  exchange_rate_to_usd numeric(14, 6) not null default 1.000000 check (exchange_rate_to_usd > 0),
  gross_amount numeric(12, 4) not null default 0 check (gross_amount >= 0),
  discount_amount numeric(12, 4) not null default 0 check (discount_amount >= 0),
  tax_amount numeric(12, 4) not null default 0 check (tax_amount >= 0),
  net_payable_amount numeric(12, 4) not null default 0 check (net_payable_amount >= 0),
  idempotency_key text not null unique,
  hold_expires_at timestamptz,
  is_demo_booking boolean not null default false,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_bookings_user on public.bookings(user_id);
create index if not exists idx_bookings_status on public.bookings(status);
create index if not exists idx_bookings_trip on public.bookings(trip_id);

create trigger trg_bookings_updated_at
before update on public.bookings
for each row execute function public.set_updated_at();

-- Individual items inside a booking (supports multi-vendor & mixed categories)
create table if not exists public.booking_items (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  provider_id uuid not null references public.providers(id) on delete restrict,
  service_category text not null check (
    service_category in ('hotel', 'flight', 'car', 'tour', 'package')
  ),
  reference_service_id uuid not null,
  confirmation_strategy text not null default 'request_provider_approval' check (
    confirmation_strategy in ('instant', 'request_provider_approval')
  ),
  item_status text not null default 'pending_availability' check (
    item_status in (
      'pending_availability',
      'pending_provider_confirmation',
      'confirmed',
      'rejected',
      'cancelled',
      'refunded'
    )
  ),
  title_snapshot text not null,
  start_at timestamptz,
  end_at timestamptz,
  quantity integer not null default 1 check (quantity > 0),
  unit_price numeric(12, 4) not null check (unit_price >= 0),
  total_price numeric(12, 4) not null check (total_price >= 0),
  currency_code text not null default 'USD' check (
    currency_code in ('USD', 'EUR', 'GBP', 'AED', 'SAR', 'EGP')
  ),
  external_confirmation_code text,
  cancellation_policy_snapshot jsonb not null default '{}'::jsonb,
  service_details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_booking_items_booking on public.booking_items(booking_id);
create index if not exists idx_booking_items_provider on public.booking_items(provider_id);

create trigger trg_booking_items_updated_at
before update on public.booking_items
for each row execute function public.set_updated_at();

-- Temporary Inventory Holds (released on expiry or booking cancellation)
create table if not exists public.inventory_holds (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  service_category text not null check (service_category in ('hotel', 'car', 'tour')),
  resource_id uuid not null,
  hold_date date,
  quantity integer not null default 1 check (quantity > 0),
  status text not null default 'active' check (status in ('active', 'converted', 'released', 'expired')),
  expires_at timestamptz not null,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_inventory_holds_expiry on public.inventory_holds(expires_at) where status = 'active';

-- Immutable Booking Lifecycle Event Log
create table if not exists public.booking_events (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  booking_item_id uuid references public.booking_items(id) on delete cascade,
  from_status text,
  to_status text not null,
  actor_user_id uuid references public.profiles(id) on delete set null,
  actor_role text,
  reason text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_booking_events_booking on public.booking_events(booking_id);

-- Travelers / Guests / Passengers attached to a booking
create table if not exists public.booking_guests (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  full_name text not null,
  guest_type text not null default 'adult' check (guest_type in ('adult', 'child', 'infant')),
  date_of_birth date,
  nationality char(2),
  document_type text,
  document_number_last4 text,
  is_lead_guest boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

-- Booking Confirmations, Vouchers & Receipts
create table if not exists public.booking_documents (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  document_type text not null check (
    document_type in ('confirmation', 'voucher', 'invoice', 'ticket', 'cancellation_notice', 'refund_receipt')
  ),
  storage_path text not null,
  is_demo_document boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);